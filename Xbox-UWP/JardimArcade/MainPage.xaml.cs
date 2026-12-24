using System;
using System.IO;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;
using Windows.ApplicationModel;
using Windows.UI.Core;
using Windows.UI.Xaml;
using Windows.UI.Xaml.Controls;

namespace JardimArcade
{
    public sealed partial class MainPage : Page
    {
        private Microsoft.UI.Xaml.Controls.WebView2 web2;
        private WebView legacy;
        private string version = "";

        public MainPage()
        {
            InitializeComponent();
            Loaded += OnLoaded;
            // O botão B não fecha a app: fica para o jogo.
            SystemNavigationManager.GetForCurrentView().BackRequested += (s, e) => { e.Handled = true; };
            try
            {
                var v = Package.Current.Id.Version;
                version = v.Major + "." + v.Minor + "." + v.Build;
            }
            catch { }
            Status.Text = "Jardim Arcade " + version + "\nA carregar...";
            App.ShowError = msg => { var _ = Dispatcher.RunAsync(CoreDispatcherPriority.Normal, () => ShowMessage(msg, false)); };
            if (App.PendingError != null) ShowMessage(App.PendingError, false);
        }

        private void ShowMessage(string msg, bool autoHide, int seconds = 8)
        {
            Status.Text = "Jardim Arcade " + version + "\n" + msg;
            Status.Visibility = Visibility.Visible;
            if (autoHide)
            {
                var t = new DispatcherTimer { Interval = TimeSpan.FromSeconds(seconds) };
                t.Tick += (s, e) => { t.Stop(); Status.Visibility = Visibility.Collapsed; };
                t.Start();
            }
        }

        // Na Xbox o jogo corre bem no motor próprio da consola, por isso arranca logo com ele.
        // O motor novo (WebView2) fica disponível em StartWebView2 para experiências futuras.
        private void OnLoaded(object sender, RoutedEventArgs e)
        {
            StartLegacy(null);
        }

        // Motor novo, baseado no Chromium.
        private string step = "início";

        private async Task StartWebView2()
        {
            step = "criar o controlo";
            web2 = new Microsoft.UI.Xaml.Controls.WebView2();
            // Guarda o motivo verdadeiro quando o Chromium não arranca.
            Exception initError = null;
            web2.CoreWebView2Initialized += (s, a) => { if (a.Exception != null) initError = a.Exception; };
            var loaded = new TaskCompletionSource<bool>();
            web2.Loaded += (s, a) => loaded.TrySetResult(true);
            Root.Children.Insert(0, web2);
            step = "esperar pelo ecrã";
            await Task.WhenAny(loaded.Task, Task.Delay(5000));

            step = "iniciar o Chromium";
            var init = web2.EnsureCoreWebView2Async().AsTask();
            if (await Task.WhenAny(init, Task.Delay(15000)) != init)
                throw new TimeoutException("não respondeu em 15 segundos");
            await init;
            if (web2.CoreWebView2 == null)
            {
                if (initError != null)
                    throw new InvalidOperationException("o Chromium não arrancou: " + initError.Message.Trim() + " (0x" + initError.HResult.ToString("X8") + ")");
                throw new InvalidOperationException("o Chromium não arrancou (sem motivo indicado)");
            }
            step = "ligar a pasta do jogo";

            // O jogo vem dentro do pacote, na pasta Web, servido como https://jogo.local/
            string folder = Path.Combine(Package.Current.InstalledLocation.Path, "Web");
            web2.CoreWebView2.SetVirtualHostNameToFolderMapping("jogo.local", folder, CoreWebView2HostResourceAccessKind.Allow);
            web2.CoreWebView2.Settings.AreDefaultContextMenusEnabled = false;
            web2.CoreWebView2.Settings.IsStatusBarEnabled = false;
            web2.CoreWebView2.Settings.IsZoomControlEnabled = false;
            web2.CoreWebView2.ProcessFailed += (s, a) =>
            {
                var _ = Dispatcher.RunAsync(CoreDispatcherPriority.Normal, () => StartLegacy("O motor novo parou (" + a.ProcessFailedKind + ")."));
            };
            web2.NavigationCompleted += (s, a) =>
            {
                if (a.IsSuccess) Status.Visibility = Visibility.Collapsed;
                else ShowMessage("A página não abriu: " + a.WebErrorStatus, false);
            };
            web2.Source = new Uri("https://jogo.local/index.html");
            web2.Focus(FocusState.Programmatic);
        }

        // Motor antigo da Xbox (EdgeHTML), usado só se o novo falhar.
        private void StartLegacy(string why)
        {
            if (legacy != null) return;
            try
            {
                if (web2 != null) { Root.Children.Remove(web2); web2 = null; }
            }
            catch { }
            if (why != null) ShowMessage(why + "\nA usar o motor antigo da Xbox.", true, 20);
            try
            {
                legacy = new WebView(WebViewExecutionMode.SeparateThread);
                Root.Children.Insert(0, legacy);
                legacy.NavigationCompleted += (s, a) =>
                {
                    if (!a.IsSuccess) ShowMessage("A página não abriu: " + a.WebErrorStatus, false);
                    else if (why == null) Status.Visibility = Visibility.Collapsed;
                };
                legacy.Navigate(new Uri("ms-appx-web:///Web/index.html"));
                legacy.Focus(FocusState.Programmatic);
            }
            catch (Exception ex)
            {
                ShowMessage(why + "\nO motor antigo também falhou: " + ex.Message, false);
            }
        }
    }
}
