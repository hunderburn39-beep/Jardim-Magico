# Jardim Arcade (Xbox, Modo Programador)

App UWP que abre um jogo HTML5 dentro do WebView2, em ecrã inteiro, com o comando livre para o jogo.

## Onde está cada coisa

| Caminho | O que é |
| --- | --- |
| `JardimArcade/Web/index.html` | Menu do Jardim Arcade, com a lista de jogos. Abre em `https://jogo.local/index.html`. |
| `JardimArcade/Web/galo/` | Galo à Solta, jogo de plataformas 2D (5 níveis). |
| `JardimArcade/Web/meteoros/` | Chuva de Meteoros, teste do comando. |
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

## Juntar outro jogo

Cria uma pasta em `JardimArcade/Web/` com o jogo HTML5 (entrada `index.html`) e acrescenta-o à lista `GAMES` em `JardimArcade/Web/index.html`.
Para voltar ao menu, o jogo pode abrir `../index.html`.
Para o comando, usa a Gamepad API (`navigator.getGamepads()`): o botão B não fecha a app, fica para o jogo.

## Notas

- O pacote é assinado com um certificado de teste criado em cada compilação. Serve para o Modo Programador, não para a loja.
- No Modo Programador, um jogo tem no máximo 5 GB de memória e cada ficheiro 2 GB.
