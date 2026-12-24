using System;
using Windows.ApplicationModel.Activation;
using Windows.UI.ViewManagement;
using Windows.UI.Xaml;
using Windows.UI.Xaml.Controls;

namespace JardimArcade
{
    sealed partial class App : Application
    {
        // A página principal regista aqui onde mostrar erros no ecrã.
        public static Action<string> ShowError;
        public static string PendingError;

        public App()
        {
            InitializeComponent();
            // Sem o modo rato da Xbox: o comando fica todo para o jogo.
            RequiresPointerMode = ApplicationRequiresPointerMode.WhenRequested;
            // Um erro inesperado aparece no ecrã em vez de fechar a app.
            UnhandledException += (s, e) =>
            {
                e.Handled = true;
                Report("Erro inesperado: " + e.Message + "\n" + (e.Exception != null ? e.Exception.GetType().Name : ""));
            };
            try
            {
                Resources.MergedDictionaries.Add(new Microsoft.UI.Xaml.Controls.XamlControlsResources());
            }
            catch (Exception ex)
            {
                PendingError = "Estilos WinUI indisponíveis: " + ex.Message;
            }
        }

        public static void Report(string msg)
        {
            if (ShowError != null) ShowError(msg); else PendingError = msg;
        }

        protected override void OnLaunched(LaunchActivatedEventArgs e)
        {
            try
            {
                // Usa o ecrã inteiro da TV, sem as margens de segurança do sistema.
                ApplicationView.GetForCurrentView().SetDesiredBoundsMode(ApplicationViewBoundsMode.UseCoreWindow);
            }
            catch { }

            var frame = Window.Current.Content as Frame;
            if (frame == null)
            {
                frame = new Frame();
                Window.Current.Content = frame;
            }
            if (frame.Content == null)
            {
                frame.Navigate(typeof(MainPage), e.Arguments);
            }
            Window.Current.Activate();
        }
    }
}
