using System;
using System.IO;
using Microsoft.Web.WebView2.Core;
using Windows.ApplicationModel;
using Windows.UI.Core;
using Windows.UI.Xaml;
using Windows.UI.Xaml.Controls;

namespace JardimArcade
{
    public sealed partial class MainPage : Page
    {
        public MainPage()
        {
            InitializeComponent();
            Loaded += OnLoaded;
            // O botão B não fecha a app: fica para o jogo.
            SystemNavigationManager.GetForCurrentView().BackRequested += (s, e) => { e.Handled = true; };
        }

        private async void OnLoaded(object sender, RoutedEventArgs e)
        {
            await Web.EnsureCoreWebView2Async();

            // O jogo vem dentro do pacote, na pasta Web, servido como https://jogo.local/
            string folder = Path.Combine(Package.Current.InstalledLocation.Path, "Web");
            Web.CoreWebView2.SetVirtualHostNameToFolderMapping(
                "jogo.local", folder, CoreWebView2HostResourceAccessKind.Allow);

            Web.CoreWebView2.Settings.AreDefaultContextMenusEnabled = false;
            Web.CoreWebView2.Settings.IsStatusBarEnabled = false;
            Web.CoreWebView2.Settings.IsZoomControlEnabled = false;

            Web.Source = new Uri("https://jogo.local/index.html");
            Web.Focus(FocusState.Programmatic);
        }
    }
}
