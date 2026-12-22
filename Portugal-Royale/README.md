# Portugal Royale

Duelo de torres com cartas e personagens do folclore português. Joga-se no browser, sozinho ou contra amigos, sem conta nem instalação.

Endereço: https://hunderburn39-beep.github.io/Jardim-Magico/Portugal-Royale/

## Jogar com amigos

Em **Contra um amigo**, toca em **Convidar amigos** e envia o link. Quem o abrir entra no mesmo grupo (código de 5 letras ou números, até 16 pessoas).
Cada grupo tem os seus torneios. O progresso fica guardado em cada aparelho.

## Contas e perfis

Quem entra com a conta Google fica com um perfil (nome, imagem, cor e frase), o progresso guardado em qualquer aparelho e lugar na classificação. Quem não entra joga contra o computador, na campanha e com amigos, sem pontos.
As contas vivem no Neon, no projeto `portugal-royale` (função `contas`, código em `../Ponte-Brava/servidor/contas`). Da conta Google só se guarda o número que a Google lhe dá; nem o email nem o nome verdadeiro. A entrada com a Apple está preparada e fica desligada até haver conta de programador da Apple.

## Batalhar e classificação

O botão **Batalhar** procura primeiro outra pessoa ligada, de qualquer grupo. Se ninguém aceitar em poucos segundos, a batalha é contra o computador, e quem chegar entretanto pode ser convidado a meio.
Todas estas batalhas, os duelos com amigos e os torneios mexem nos pontos da classificação, que é uma só para todos. Ganhar a quem tem mais pontos vale mais. A campanha e o modo de dois no mesmo aparelho não contam.

## O que está aqui

- `index.html` e os ficheiros ao lado: o jogo completo. O workflow `.github/workflows/publicar-3-jogos.yml` copia esta pasta para o GitHub Pages sempre que algo muda aqui no ramo `main`.
- O servidor das salas está em `../Ponte-Brava/servidor` (nome antigo do jogo). Corre no Render (serviço `ponte-brava-salas`, plano grátis) e não guarda dados em disco: a classificação vive em memória e os jogadores trazem-na de volta, assinada pelo servidor, quando ele acorda. Só aceita ligações vindas dos endereços indicados na variável `ORIGENS`.

No plano grátis o servidor adormece ao fim de 15 minutos sem ninguém e demora cerca de um minuto a acordar. O jogo contra o computador não precisa dele.
