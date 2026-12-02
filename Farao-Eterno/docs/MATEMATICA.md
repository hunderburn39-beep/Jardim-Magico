# Matemática — Faraó Eterno V1.3.29

## Origem e limites da referência

Preserva os **multiplicadores, símbolos, pesos e regras de avaliação** da V0.6 publicada no commit `7222903bb4e780b6e5aa0e632d43adaad5eeab5b`. **As 10 linhas foram ajustadas na V1.3.22 à fotografia enviada pelo utilizador.** A cópia anterior está em `tests/engine-v06.cjs` e em `LEGACY_LINES`; a comparação automática usa as linhas antigas para verificar que os pagamentos e as restantes regras continuam iguais. As jogadas iniciadas antes da atualização são liquidadas usando as suas linhas anteriores, sem alterar créditos nem prémios históricos.

Legacy of Dead, da Play’n GO, é a referência de mecânicas: santuário que combina Wild e Scatter, Free Spins com expansivos e novas ativações. [Página oficial consultada](https://www.playngo.com/games/legacy-of-dead). A arte, os pesos e o gerador desta demonstração são independentes. Não se atribui a este jogo qualquer RTP do título de referência.

## Apostas e linhas

Apostas totais: 0,10; 0,20; 0,40; 0,50; 1; 2; 5; 10 créditos. Entre 1 e 10 linhas, ativadas por ordem. Aposta por linha = aposta total ÷ linhas ativas. A aposta e as linhas ficam bloqueadas durante os giros e toda a série de Free Spins.

Filas: 0 = cima, 1 = centro, 2 = baixo. Cada coluna da lista representa um tambor, da esquerda para a direita.

| Linha | Filas |
|---|---|
| 1 | 1, 1, 1, 1, 1 |
| 2 | 0, 0, 0, 0, 0 |
| 3 | 2, 2, 2, 2, 2 |
| 4 | 0, 1, 2, 1, 0 |
| 5 | 2, 1, 0, 1, 2 |
| 6 | 1, 0, 0, 0, 1 |
| 7 | 1, 2, 2, 2, 1 |
| 8 | 0, 0, 1, 2, 2 |
| 9 | 2, 2, 1, 0, 0 |
| 10 | 1, 0, 1, 2, 1 |

## Tabela de prémios aprovada (inalterada)

Multiplicadores da aposta **por linha**, exceto os pagamentos Scatter descritos abaixo.

| Símbolo / código | 2 | 3 | 4 | 5 | Peso |
|---|---:|---:|---:|---:|---:|
| 10 | — | 5 | 20 | 80 | 18 |
| J | — | 5 | 20 | 80 | 17 |
| Q | — | 5 | 20 | 80 | 16 |
| K | — | 5 | 30 | 120 | 15 |
| A | — | 5 | 30 | 120 | 14 |
| Hórus / HORUS | 5 | 20 | 80 | 600 | 8 |
| Máscara / MASK | 5 | 20 | 80 | 600 | 7 |
| Anúbis / ANUBIS | 5 | 30 | 300 | 1600 | 5 |
| Faraó / KING | 10 | 100 | 1000 | 5000 | 3 |
| Santuário / TOMB | 10 | 100 | 1000 | 5000 | 3,85 |

As combinações normais começam no primeiro tambor, em tambores consecutivos. O santuário substitui os nove símbolos normais. Sem vários expansivos elegíveis, avaliam-se todos os candidatos e paga-se apenas o maior prémio por linha. Em Free Spins com duas ou mais figuras expansivas elegíveis, cada figura expansiva paga separadamente por linha, segundo as regras seguintes. Os multiplicadores individuais não mudaram.


> **Nota V1.3.22:** a alteração das linhas muda as combinações elegíveis e pode alterar a frequência de prémios e o RTP global. Os resultados de simulações anteriores à V1.3.22, quando referidos abaixo, não constituem uma medição da nova geometria. É necessária uma simulação específica para atualizar essas estimativas.

## Geração da grelha e Scatter

No jogo base, a soma dos pesos é 106,85. Nas Free Spins V1.3.29, apenas o peso do Scatter muda de 3,85 para 6,5; os pesos das outras figuras mantêm-se. Cada posição recebe uma escolha proporcional ao peso. Existe no máximo um santuário em cada tambor: se outro santuário for sorteado no mesmo tambor, há uma nova escolha, excluindo esse símbolo. Os tambores são independentes; as posições de um mesmo tambor não são independentes devido a esta restrição. Não são usadas tiras privadas de outro jogo. As tiras do efeito visual não determinam o resultado.

`crypto.getRandomValues` fornece o sorteio no navegador; há fallback para `Math.random` em ambientes sem Web Crypto. O simulador usa uma sequência determinística com semente publicada. Nenhum sorteio depende do saldo, dos prémios anteriores ou da animação.

No **jogo base**, 3/4/5 santuários em qualquer posição pagam respetivamente 2×/20×/200× a aposta **total**, além das linhas, e iniciam 8 Free Spins. Com p = 3,85 / 106,85, a probabilidade de um tambor conter um santuário é q = 1 − (1 − p)³. A probabilidade exata de ativação é:

`10q³(1−q)² + 5q⁴(1−q) + q⁵ = 0,009631424776602065`, cerca de **0,96314%**, ou 1 em 103,83 giros. Esta probabilidade não depende da aposta nem das linhas.

## Free Spins e múltiplos expansivos

Um dos nove símbolos normais é sorteado uniformemente à entrada. Cada nova ativação de 3+ santuários acrescenta 8 giros e um dos símbolos ainda não desbloqueados, também uniformemente. Até nove símbolos diferentes; depois, novas ativações continuam a dar +8 sem adicionar símbolos. Sem limite artificial de novas ativações. Sem o teto de prémio, o número médio esperado de giros por bónus seria `8 / (1 − 8 × P(ativação)) ≈ 8,66787`.

Conta-se o número de **tambores distintos** que contêm cada expansivo. Se a respetiva entrada da tabela pagar, o símbolo expande nas três posições dos seus tambores. Pode pagar com intervalos e sem começar no tambor esquerdo. Santuários não substituem expansivos nesta contagem. Três cópias no mesmo tambor contam apenas uma vez. Cartas precisam de três tambores; os quatro símbolos premium, de dois.

**V1.3.28 — várias figuras expansivas na mesma Free Spin.** Quando duas ou mais figuras distintas estão qualificadas para expandir, o motor atribui os respetivos prémios **a cada figura**, por cada linha ativa, e soma-os. A contagem e animação seguem a ordem `10 → J → Q → K → A → HORUS → MASK → ANUBIS → KING` e só terminam após a última figura. Uma combinação normal de símbolo não expansivo também pode pagar na mesma linha; não se duplica uma combinação normal de um símbolo já pago como expansivo. Com zero ou um expansivo elegível, conserva-se a avaliação anterior de maior prémio por linha. O limite de 5.000× do total de cada bónus continua obrigatório; os passos visuais somam exatamente o crédito efetivamente atribuído, mesmo quando o limite reduz o resultado. Cada figura em expansão pode aparecer nos mesmos tambores em momentos diferentes; a animação não cria prémios adicionais. Jogadas pendentes anteriores a esta versão são pagas pela matemática anterior.

## Torres pagas pela quantidade nas Free Spins — V1.3.38

Nas **novas** Free Spins, os cinco tambores são verificados pela contagem total de torres `TOMB`, **sem precisar de uma linha nem de posição específica**. A tabela `PAYS.TOMB` já existente define 2 torres = 10×, 3 = 100×, 4 = 1000× e 5 = 5000× a **aposta por linha** (`aposta total ÷ linhas ativas`). Uma só torre não dá prémio Scatter. Os valores são pagos **uma única vez por rodada** e **substituem**, não acumulam, a anterior tabela Scatter 2×/20×/200× da aposta total. As torres continuam a funcionar como Wild nas combinações normais, sem duplicar o prémio específico das torres.

Em qualquer posição, 3 ou mais torres continuam a ativar **+8 Free Spins** e um expansivo adicional elegível. Os créditos somam-se ao histórico da sessão única de Free Spins e obedecem ao limite acumulado de **5000×** do bónus. Esta alteração não muda os pagamentos no jogo base nem reavalia jogadas iniciadas anteriormente: as transações pendentes guardam `towerPayVersion`, e a ausência desse campo significa a matemática anterior.

**Estimativas anteriores de RTP e volatilidade não são válidas para a nova modalidade até haver simulação atualizada.**

## Retriggers e teases nas Free Spins — V1.3.29

A partir desta versão, o peso do símbolo `TOMB` nas Free Spins é **6,5** (jogo base: **3,85**), tornando os retriggers de três ou mais Scatters mais frequentes, **sem nunca os garantir**. O sorteio continua independente, com três símbolos diferentes por tambor e no máximo um Scatter por tambor. Os valores da tabela de prémios e as probabilidades do jogo base não foram alterados nesta atualização.

Numa amostra determinística de **12.000 grelhas por modo**, registaram-se 198 ativações no jogo base (1,65%) e 677 retriggers nas Free Spins (5,64%), com 2.373 resultados de exatamente dois Scatters nas Free Spins. Estes são resultados de amostra, **não** probabilidades exatas nem uma nova medição de RTP.

O **tease** só começa se dois Scatters já tiverem parado e ainda restar pelo menos um tambor em movimento. Nesse momento, os tambores restantes abrandam ligeiramente, surge a mensagem «FALTA 1 SCATTER!» e toca um aviso de suspense. Se aparecer o terceiro, os resultados reais somam **+8 Free Spins** e, quando ainda houver símbolos disponíveis, acrescentam um novo expansivo sem repetição. A contagem do prémio e o histórico são guardados normalmente; um tease sem terceiro Scatter não adiciona giros, mas **duas torres continuam a pagar** o prémio por quantidade nas novas Free Spins.

Esta mudança pode alterar significativamente o RTP e a duração média do bónus; a simulação histórica de 1.000.000 de rondas apresentada abaixo **não é válida para estimar a V1.3.29**.

## Tetos e precisão

O teto preservado da V0.6 é **5.000× por jogada base**, e **5.000× para o total de uma série de Free Spins**. O prémio da jogada que ativa o bónus é pago separadamente. Assim, o limite superior conjunto de uma ronda paga que ativa um bónus é 10.000×, não 5.000×. Não foi reduzido silenciosamente para igualar uma alegação sobre o jogo de referência. Quando o total do bónus atinge o teto, o crédito final é limitado ao que falta e os giros restantes terminam.

Um crédito = 252.000 unidades inteiras. Este fator representa exatamente todas as apostas aprovadas divididas por 1–10 linhas. O saldo guarda as frações válidas; a interface apresenta duas casas decimais. A conta não acumula erros de ponto flutuante. Grelha e escolha de bónus são guardadas com a aposta descontada, antes da animação. Liquidar remove a transação pendente, de forma idempotente.

Arriscar: cor = 50% para 2×; naipe = 25% para 4×; cinco tentativas máximas. Apenas sobre o último prémio base elegível, com teto de 5.000× da aposta **original**, mesmo se a aposta seguinte for alterada. Sem teto, o retorno esperado isolado desta escolha seria 100%; o teto pode reduzi-lo. Não faz parte da simulação abaixo.

> **Atenção:** a alteração de V1.3.28 muda os prémios nas Free Spins com múltiplos expansivos e, portanto, pode alterar o RTP e a volatilidade. A simulação histórica abaixo é apenas da versão anterior e **não** constitui RTP medido para V1.3.28. Não foi ainda executada aqui uma simulação de 1.000.000 de rondas para esta versão.

## Simulação reproduzível de 1.000.000 de rondas

Comando: `node tests/simulate.cjs 1000000 20261109 docs/simulation-1000000.json`. Dez linhas, aposta de 1 crédito, cada bónus completamente terminado antes de iniciar a ronda seguinte; inclui os tetos e as novas ativações. [Dados completos](simulation-1000000.json).

| Medida | Observado |
|---|---:|
| Retorno total da amostra | 96,0005% |
| Contributo das jogadas base | 66,0035% |
| Contributo dos bónus | 29,9970% |
| Intervalo normal aproximado de 95% | 94,6785% a 97,3225% |
| Rondas com algum prémio | 35,5252% |
| Bónus iniciados | 9.425 |
| Free Spins executadas | 81.504 |
| Novas ativações no bónus | 763 |
| Maior ronda observada | 1.610,5× |
| Bónus mais longo observado | 40 giros |

**96,0005% é o retorno desta amostra, não um RTP teórico exato, certificado ou garantido.** A distribuição tem caudas pesadas; o intervalo normal é aproximado e ganhos raros afetam fortemente o resultado. Não se calculou aqui o RTP exato para todos os números de linhas. Séries curtas podem divergir muito. Não existe ajuste dinâmico dos resultados para forçar uma percentagem por jogador.

> **Atualização de 02-12-2026:** a simulação acima é da V1.0 (pesos fixos do motor, sem cofre) e já não descreve a versão atual. Ver a secção seguinte.

## Simulação da versão atual pelo caminho real (02-12-2026)

Comando: `node tests/simulate-real.cjs 1000000 20261202 NIVEL MODO` (`npm run simulate:real` corre o nível 90 com cofre). O script usa `S.begin`/`S.settle` com `economy.js`, ou seja: pesos do nível administrativo, ajuste do jogo base de 13-11-2026, pesos das Free Spins (torre 6,5), torres a pagar em qualquer posição nas Free Spins, expansivos separados e teto de 5000×. Dez linhas, aposta 1, sem arriscar nem comprar bónus. [Dados completos](simulation-real-1000000.json).

**Com o cofre (como no jogo):** o fundo começa vazio e recebe *nível*% de cada aposta; grelhas que não cabem no fundo são rejeitadas.

| Nível | Retorno | IC 95% aprox. | Base | Bónus | Rondas com prémio | 1 bónus a cada | Maior ronda |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 85 | 85,00% | 84,13–85,86% | 59,62% | 25,38% | 39,1% | 100,6 | 256× |
| 90 | 90,00% | 89,31–90,69% | 67,81% | 22,19% | 42,2% | 76,5 | 183× |
| 95 | 95,00% | 94,46–95,54% | 78,67% | 16,33% | 47,1% | 67,4 | 104× |

**Sem o cofre (matemática pura dos pesos de cada nível, fundo ilimitado):**

| Nível | Retorno | Base | Bónus | 1 bónus a cada | Free Spins por bónus | Maior ronda |
|---:|---:|---:|---:|---:|---:|---:|
| 85 | 184,6% | 66,4% | 118,2% | 90,8 | 11,7 | 4.593,5× |
| 90 | 365,3% | 91,1% | 274,2% | 64,2 | 14,5 | 5.012,5× |
| 95 | 857,9% | 134,2% | 723,7% | 48,6 | 17,8 | 5.162,5× |

**Leitura:** na versão atual, o retorno é fixado pelo cofre e fica igual ao nível administrativo (85–95%). A matemática pura paga muito mais do que a aposta, sobretudo nas Free Spins, e é o cofre que a trava ao rejeitar as grelhas que o fundo não consegue pagar. Por isso, com o cofre, os prémios muito grandes praticamente não aparecem (maior ronda observada em 1 milhão: 104× a 256×, longe do teto de 5000×) e, ao contrário do que diz a secção anterior, **existe** regulação dinâmica: o fundo decide que grelhas são aceites. São estimativas de amostra, não certificação.

**Correções no cofre (02-12-2026):** (1) uma grelha cujo prémio passa o teto de 5000× deixou de ser rejeitada; paga até ao teto e termina o bónus, como `S.settle` já fazia. Antes, perto do teto, o jogo podia bloquear com «Fundo de prémios insuficiente» mesmo com fundo. (2) Nas Free Spins com fundo baixo, a grelha fixa de recurso podia pagar por causa dos expansivos e bloquear o bónus; agora procura-se uma grelha sem prémio com um gerador próprio, validada pelo avaliador real. Testes: `tests/vault-cap.cjs`.


## V3 — pagamentos das Free Spins recalibrados (02-12-2026) · substituída pela V4

Objetivo: a matemática pura ficar perto do nível do cofre, para o cofre ser só uma rede de segurança. A margem da casa não muda: o fundo continua a receber *nível*% de cada aposta e nunca paga acima do que tem.

**Regras novas (jogadas novas; as pendentes antigas mantêm as suas regras pelas versões guardadas):**
1. **Símbolo expansivo paga uma vez** o valor da tabela × aposta por linha, repartido pelas linhas (`expansionPayVersion: 3`, modo `single`). Ex.: 5 Faraós, aposta 1, 10 linhas = 500, não 5000.
2. **Vários expansivos:** cada linha paga só o maior (sem pagamento separado).
3. **Pirâmides nas Free Spins** pagam como no jogo base: 3/4/5 = 2×/20×/200× a aposta; 2 pirâmides não pagam (`towerPayVersion: 2`).
4. **Pesos por nível** (`economy.js`): figuras com reforço fixo 0,58; o nível só ajusta as pirâmides (`0,727 + 0,0043 × (nível − 85)`). Peso das torres nas Free Spins mantém-se em 6,5.
5. **Fundo esgotado nas Free Spins:** se nenhuma grelha couber no fundo (por exemplo, com as 9 figuras a expandir num Super Scatter longo), faz-se um último giro limitado ao fundo e o bónus termina, em vez de o jogo bloquear com «Fundo de prémios insuficiente».

**Simulação de 1 milhão de rondas** (`tests/simulate-real.cjs`, agora com o Super Scatter incluído; [dados](simulation-v3-1000000.json)).

Com o cofre (como no jogo):

| Nível | Retorno | IC 95% aprox. | Base | Bónus | 1 bónus a cada | Maior ronda |
|---:|---:|---:|---:|---:|---:|---:|
| 85 | 84,65% | 83,05–86,26% | 59,07% | 25,58% | 116 | 3590× |
| 90 | 89,76% | 88,15–91,38% | 60,66% | 29,10% | 107 | 2726× |
| 95 | 94,87% | 93,01–96,74% | 62,10% | 32,77% | 100 | 3428× |

Sem o cofre (matemática pura):

| Nível | Retorno | IC 95% aprox. | Base | Bónus | Maior ronda |
|---:|---:|---:|---:|---:|---:|
| 85 | 84,67% | 83,10–86,23% | 59,17% | 25,49% | 3044× |
| 90 | 90,57% | 88,90–92,25% | 60,76% | 29,81% | 2372× |
| 95 | 95,85% | 93,80–97,90% | 62,27% | 33,58% | 3810× |

**Leitura:** com e sem cofre os valores praticamente coincidem — o cofre quase não intervém e os prémios grandes voltam a ser possíveis (até ~3.800× observados). A face do dado Super Scatter usa `Math.random`, por isso repetições do simulador variam ligeiramente. Estimativas de amostra, não certificação.


## V4 — matemática do Legacy of Dead com cofre (02-12-2026)

**Substitui a V3.** A V3 fazia o expansivo pagar uma só vez; isso afastava o jogo do Legacy of Dead e foi revertido.

**Regras das jogadas novas** (as pendentes antigas mantêm as suas pelas versões guardadas):
1. **Expansivo paga em todas as linhas ativas**, como no Legacy of Dead (`expansionPayVersion: 2`). Vários expansivos pagam separadamente.
2. **Pirâmides pagam igual no jogo base e nas Free Spins**: 3/4/5 = 2×/20×/200× a aposta total (`towerPayVersion: 2`).
3. **8 Free Spins**, retriggers ilimitados com +8 e um novo expansivo, até 9 — como no Legacy of Dead.
4. **Nível do cofre de 85% a 97%.** O nível só ajusta a frequência das pirâmides (tabela `TOMB_FACTOR` em `economy.js`), para a matemática pura seguir as versões de RTP oficiais do Legacy of Dead: 84,55 / 87,56 / 91,51 / 94,51 / 96,58%. Níveis intermédios interpolados.
5. Último giro limitado ao fundo quando nenhuma grelha cabe (V3) e prémios acima do teto limitados ao teto visto pelo cofre (inclui Super Scatter).

**Simulação** (`tests/simulate-real.cjs`, com Super Scatter): sem cofre 3 M rondas por nível (semente 20261204); com cofre 2 M rondas (semente 20261205). [Dados](simulation-v4.json).

| Nível | Alvo LoD | Sem cofre | Com cofre | Base | Bónus | 1 bónus a cada | Maior ronda |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 85 | 84,55% | 83,66% ± 1,57 | 84,06% ± 2,04 | 48,75% | 35,31% | 265 | 4854× |
| 88 | 87,56% | 86,14% ± 1,70 | 87,60% ± 2,18 | 49,27% | 38,33% | 250 | 5004× |
| 92 | 91,51% | 90,30% ± 1,76 | 91,56% ± 2,16 | 49,99% | 41,57% | 230 | 5002× |
| 95 | 94,51% | 94,58% ± 1,91 | 94,57% ± 2,29 | 50,49% | 44,08% | 220 | 5007× |
| 97 | 96,58% | 96,58% ± 1,88 | 96,53% ± 2,34 | 50,87% | 45,66% | 213 | 5007× |

**Leitura:** com cofre o retorno fica nas versões do Legacy of Dead (diferenças dentro da margem estatística de ~±2%). O jogo base dá cerca de metade e o bónus a outra metade, com um bónus a cada ~215–265 rondas e prémios de 5.000× possíveis. A margem da casa é 100% − nível. A volatilidade é muito alta: séries curtas variam muito. Não são as tiras originais do Legacy of Dead (privadas) nem uma certificação.
