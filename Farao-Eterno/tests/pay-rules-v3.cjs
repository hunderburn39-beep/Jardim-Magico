/* Faraó Eterno — regras de pagamento das Free Spins (V3 histórico e V4 atual, 02-12-2026). */
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../js/engine.js');
const S=require('../js/session.js');
require('../js/economy.js');
const quiet=()=>[['10','J','Q'],['K','A','10'],['J','Q','K'],['A','10','J'],['Q','K','A']];
test('modo V3 histórico: expansivo paga uma vez o valor da tabela por aposta de linha',()=>{
 // Faraó em 5 tambores, sem outras combinações relevantes.
 const g=quiet().map((col,c)=>{const x=col.slice();x[c%3]='KING';return x;});
 const single=E.evaluate(g,1,10,['KING'],E.LINES,'single','base');
 const legacy=E.evaluate(g,1,10,['KING'],E.LINES,'legacy','base');
 const exp=single.lineWins.filter(w=>w.expanded).reduce((a,w)=>a+w.amount,0);
 assert.ok(Math.abs(exp-E.PAYS.KING[5]*0.1)<1e-9,'5000 × 0,10 = 500 créditos, não 5000');
 assert.ok(legacy.total>single.total);
});
test('modo V3 histórico: com vários expansivos, cada linha paga só o maior',()=>{
 const g=quiet().map((col,c)=>{const x=col.slice();x[0]='KING';x[1]='ANUBIS';return x;});
 const r=E.evaluate(g,1,10,['KING','ANUBIS'],E.LINES,'single','base');
 assert.equal(r.expansionMode,undefined,'Sem pagamento separado');
 for(let line=0;line<10;line++)assert.ok(r.lineWins.filter(w=>w.line===line).length<=1);
});
test('Free Spins novas: torres como no jogo base e expansivo em todas as linhas (V4)',()=>{
 const two=quiet();two[0][0]='TOMB';two[2][1]='TOMB';
 assert.equal(E.evaluate(two,1,10,[],E.LINES,'single','base').scatterWin,0,'2 torres não pagam');
 const s=S.fresh();s.lines=10;s.balanceU=S.units(100);s.economy.prizeU=S.units(1000);
 s.feature={left:8,played:0,totalU:0,symbols:['K'],retriggers:0};
 let n=0;const rng=()=>((n++*0.6180339887)%1);
 const begun=S.begin(s,rng);
 assert.equal(begun.pending.expansionPayVersion,2);
 assert.equal(begun.pending.towerPayVersion,2);
 assert.deepEqual(E.modesFor(begun.pending),{expansionMode:'separate',towerPayMode:'base'});
});
test('jogadas antigas pendentes continuam com as regras antigas',()=>{
 assert.deepEqual(E.modesFor({free:true,expansionPayVersion:3,towerPayVersion:2}),
  {expansionMode:'single',towerPayMode:'base'});
 assert.deepEqual(E.modesFor({free:true,expansionPayVersion:2,towerPayVersion:1}),
  {expansionMode:'separate',towerPayMode:'free-anywhere'});
 assert.deepEqual(E.modesFor({free:true}),{expansionMode:'legacy',towerPayMode:'base'});
});
