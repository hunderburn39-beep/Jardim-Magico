# Jardim Arcade (Xbox, Modo Programador)

App UWP que abre um jogo HTML5 dentro do WebView2, em ecrã inteiro, com o comando livre para o jogo.

## Onde está cada coisa

| Caminho | O que é |
| --- | --- |
| `JardimArcade/Web/` | O jogo. Tudo o que estiver aqui entra na app e abre em `https://jogo.local/index.html`. |
| `JardimArcade/MainPage.xaml.cs` | Abre o WebView2 e liga a pasta `Web` ao endereço `jogo.local`. |
| `JardimArcade/App.xaml.cs` | Desliga o modo rato da Xbox e usa o ecrã inteiro. |
| `JardimArcade/Package.appxmanifest` | Nome, ícones e identidade da app. |
| `LEIA-ME.txt` | Passos para instalar na Xbox pelo Device Portal. Vai dentro do zip. |
| `../.github/workflows/xbox-uwp.yml` | Compila num servidor Windows do GitHub e publica o pacote. |

## Compilar

O GitHub compila sozinho sempre que algo muda nesta pasta no ramo `main`.
Também dá para correr à mão em **Actions → Xbox UWP (Jardim Arcade) → Run workflow**.

O pacote fica em **Releases → xbox-latest**:
https://github.com/hunderburn39-beep/Jardim-Magico/releases/tag/xbox-latest

## Trocar o jogo

Substitui o conteúdo de `JardimArcade/Web/` pelo teu jogo HTML5. O ficheiro de entrada tem de ser `index.html`.
Para o comando, usa a Gamepad API (`navigator.getGamepads()`): o botão B não fecha a app, fica para o jogo.

## Notas

- O pacote é assinado com um certificado de teste criado em cada compilação. Serve para o Modo Programador, não para a loja.
- No Modo Programador, um jogo tem no máximo 5 GB de memória e cada ficheiro 2 GB.
