/* Faraó Eterno — simulação pelo caminho REAL do jogo (V2.x).
 * Usa S.begin/S.settle com o cofre (economy.js): pesos do nível
 * administrativo, pesos das Free Spins, torres a pagar em qualquer
 * posição nas Free Spins, expansivos separados e limite de 5000×.
 *
 * Dois modos:
 *   vault  — cofre normal: começa vazio e recebe nivel% de cada aposta;
 *            grelhas acima do fundo são rejeitadas (como no jogo).
 *   raw    — fundo praticamente infinito: mede a matemática pura
 *            dos pesos desse nível, sem a regulação do cofre.
 *
 * Uso: node tests/simulate-real.cjs RONDAS SEMENTE NIVEL MODO [saida.json] [fator_piramides]
 * Ex.: node tests/simulate-real.cjs 1000000 20261202 90 vault docs/sim.json
 * Créditos fictícios. Estimativa de amostra, não certificação.
 */
'use strict';
const E = require('../js/engine.js');
const S = require('../js/session.js');
const A = require('../js/economy.js');
// Super Scatter (figura SUPER e Free Spins multiplicadas) carrega como no browser.
globalThis.TombEngine = E; globalThis.FaraoSession = S;
require('../js/super-scatter-core.js');
const fs = require('node:fs');

const count = Number(process.argv[2] || 200000);
const seed = Number(process.argv[3] || 20261202);
const level = Number(process.argv[4] || 90);
const mode = process.argv[5] || 'vault';
const out = process.argv[6];
// Calibração: 7.º argumento opcional substitui o fator das pirâmides deste nível.
if (process.argv[7]) A.TOMB_FACTOR[level] = Number(process.argv[7]);

let state = seed;
const rng = () => { state |= 0; state = state + 0x6D2B79F5 | 0; let t = Math.imul(state ^ state >>> 15, 1 | state);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const s = S.fresh();
s.lines = 10;
s.betIndex = 4; s.betMultiplier = 1;           // aposta 1 crédito (como a simulação V1.0)
const bet = S.stake(s);
const U1 = S.units(1);
s.balanceU = S.units(5e8);
s.economy.level = level;
if (mode === 'raw') s.economy.prizeU = S.units(1e9);

let sumU = 0, sqSum = 0, baseU = 0, bonusU = 0, hits = 0, features = 0, freeSpins = 0,
  retriggers = 0, maxRound = 0, zeroFallback = 0, rejectedSpins = 0;
const started = Date.now();
const fundStart = s.economy.prizeU;

let superFeatures = 0;
function play() {
  const before = s.balanceU;
  const begun = S.begin(s, rng);
  const stakeU = before - s.balanceU;
  const out = S.settle(s);
  out.prizeU = s.balanceU - before + stakeU;   // tudo o que entrou no saldo nesta jogada
  // Pagamentos faseados (Free Spins) já estão no saldo; limpar a apresentação.
  if (s.payout) throw Error("pagamento faseado inesperado sem defer");
  return { begun, out };
}

for (let n = 0; n < count; n++) {
  let roundU = 0;
  const { out } = play();
  const b = out.prizeU || 0; roundU += b; baseU += b;
  if (s.feature) {
    features++;
    if (s.feature.superMultiplier) superFeatures++;
    while (s.feature) {
      const leftBefore = s.feature.left;
      const r = play();
      freeSpins++;
      const w = r.out.prizeU || 0; roundU += w; bonusU += w;
      if (s.feature && s.feature.left > leftBefore - 1) retriggers++;
    }
  }
  if (s.history.length > 100) s.history.length = 100;
  sumU += roundU; const x = roundU / U1; sqSum += x * x;
  if (roundU > 0) hits++;
  if (x > maxRound) maxRound = x;
}

const mean = sumU / U1 / count;
const variance = (sqSum - count * mean * mean) / (count - 1), se = Math.sqrt(variance / count);
const report = {
  model: 'Faraó Eterno V3 — sessão + cofre + Super Scatter reais',
  mode, level, tombFactor: A.TOMB_FACTOR[level], seed, paidRounds: count, lines: 10, bet,
  rtpPercent: mean * 100,
  approx95CI: [(mean - 1.96 * se) * 100, (mean + 1.96 * se) * 100],
  baseRtpPercent: baseU / U1 / count * 100,
  bonusRtpPercent: bonusU / U1 / count * 100,
  paidRoundHitPercent: hits / count * 100,
  features, superFeatures, featureFrequency: features ? count / features : null,
  freeSpins, retriggers,
  largestObservedRound: maxRound,
  fundEndCredits: S.credits(s.economy.prizeU - (mode === 'raw' ? fundStart : 0)),
  elapsedSeconds: (Date.now() - started) / 1000,
  notes: 'Estimativa de amostra de rondas completas, sem arriscar nem comprar bónus. ' +
    'Modo vault: o cofre recebe nivel% de cada aposta e rejeita grelhas que não pode pagar, ' +
    'por isso o retorno a longo prazo fica limitado a cerca de nivel%. IC normal aproximado; ' +
    'distribuição com caudas pesadas; não é certificação nem garantia.'
};
const json = JSON.stringify(report, null, 2);
console.log(json);
if (out) fs.writeFileSync(out, json + '\n');
