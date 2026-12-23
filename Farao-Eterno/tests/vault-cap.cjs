/* Cofre e teto de 5000×: perto do teto, o sorteio não pode bloquear o bónus. */
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../js/engine.js');
const S=require('../js/session.js');
require('../js/economy.js');
function seeded(seed){
 return()=>{seed|=0;seed=seed+0x6D2B79F5|0;
  let t=Math.imul(seed^seed>>>15,1|seed);
  t=t+Math.imul(t^t>>>7,61|t)^t;
  return((t^t>>>14)>>>0)/4294967296;};
}
test('perto do teto 5000×, uma grelha acima do teto é aceite e termina o bónus no limite',()=>{
 let reachedCap=0;
 for(let seed=1;seed<=40;seed++){
  const s=S.fresh();s.lines=10;s.balanceU=S.units(1000);
  s.economy.prizeU=S.units(1e6);
  const capU=S.units(5000*S.stake(s));
  // Só falta 0,5 crédito para o teto e todas as figuras expandem.
  s.feature={left:8,played:0,totalU:capU-S.units(.5),symbols:[...E.NORMAL],retriggers:0};
  const rng=seeded(seed);
  let guard=0;
  while(s.feature&&guard++<40){
   assert.doesNotThrow(()=>S.begin(s,rng));
   S.settle(s);
  }
  assert.equal(s.feature,null,'O bónus termina');
  const done=s.last.bonusDone;
  assert(done.totalU<=capU,'Nunca paga acima do teto');
  if(done.totalU===capU)reachedCap++;
 }
 assert(reachedCap>0,'Um prémio acima do teto deve ser pago até ao teto');
});
test('Free Spins com fundo vazio não bloqueiam: escolhe-se uma grelha sem prémio',()=>{
 for(let seed=1;seed<=30;seed++){
  const s=S.fresh();s.lines=10;s.balanceU=S.units(1000);
  s.economy.prizeU=0;
  s.feature={left:8,played:0,totalU:0,symbols:['10','J','Q'],retriggers:0};
  const rng=seeded(seed);
  while(s.feature){
   assert.doesNotThrow(()=>S.begin(s,rng));
   const out=S.settle(s);
   assert.equal(out.prizeU,0,'Sem fundo, nenhuma Free Spin paga');
  }
 }
});
