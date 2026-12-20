# ExploreXS

Explorador não oficial da placa-mãe da Xbox Series S: componentes, tensões, medições, avarias e datasheets.
Depois da primeira visita funciona sem internet e pode ser instalado no ecrã principal.

Endereço: https://hunderburn39-beep.github.io/Jardim-Magico/ExploreXS/

## Como é publicado

Esta pasta faz parte do site do Jardim Mágico. O workflow `.github/workflows/publicar-3-jogos.yml`
copia a pasta `ExploreXS` para o site e publica-o sempre que algo muda aqui no ramo `main`.

## Instalar no ecrã principal

- **iPad e iPhone (Safari):** abre o endereço, toca em **Partilhar → Adicionar ao ecrã principal**.
- **Android (Chrome):** abre o endereço e toca em **Instalar app**, ou no menu ⋮ → **Adicionar ao ecrã principal**.
- **Computador (Chrome ou Edge):** usa o ícone de instalar na barra do endereço.

Abre a app uma vez com internet. A partir daí abre também sem rede.

## Atualizar

Substitui o `index.html` desta pasta. Da próxima vez que abrires a app com internet, ela carrega a versão nova.
Se mudares ícones ou fontes, aumenta também a versão em `sw.js` (por exemplo `explorexs-v1` → `explorexs-v2`).

## As tuas medições

As medições e as sessões do histórico ficam guardadas só no aparelho e no browser onde as escreveste.
No iPhone e no iPad, a app instalada no ecrã principal tem um armazenamento separado do Safari.
Para guardar uma sessão fora do aparelho, usa **Copiar** no histórico.

## Ficheiros

| Ficheiro | Para que serve |
| --- | --- |
| `index.html` | A app inteira |
| `sw.js` | Guarda a app no aparelho para funcionar sem internet |
| `manifest.webmanifest` | Nome, cores e ícones para instalar |
| `icon-*.png`, `apple-touch-icon.png`, `favicon-32.png` | Ícones |
| `fonts/` | Inter e Space Grotesk (licença SIL Open Font License, incluída) |

## Aviso

O ExploreXS é um guia independente, sem ligação à Microsoft. Os desenhos da placa são originais e aproximados.
Mexer numa consola ligada à corrente é perigoso: a fonte interna trabalha com a tensão da tomada.
