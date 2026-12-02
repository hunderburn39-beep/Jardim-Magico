'use strict';
const frame=document.getElementById('game-frame'),list=document.getElementById('results'),summary=document.getElementById('summary');
const poll=(fn,ms=8000)=>new Promise((resolve,reject)=>{const end=performance.now()+ms;const tick=()=>{try{if(fn())return resolve();if(performance.now()>end)return reject(Error('Tempo esgotado'));setTimeout(tick,25);}catch(e){reject(e);}};tick();});
const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
const assert=(condition,message='Verificação falhou')=>{if(!condition)throw Error(message);};
let rows=[];
const quiet=()=>[['10','J','Q'],['K','A','10'],['J','Q','K'],['A','10','J'],['Q','K','A']];
function get(){return frame.contentWindow.__faraoGame;}
function tap(name){const d=frame.contentDocument,b=[...d.querySelectorAll('button')].find(x=>x.getAttribute('aria-label')===name||x.textContent===name);assert(b,'Botão não encontrado: '+name);b.click();}
function reset(){const g=get(),S=frame.contentWindow.FaraoSession;g.audio.stopMusic();g.ledger=S.fresh();
g.ledger.balanceU=S.units(300);
frame.contentWindow.FaraoEconomy.adjustFund(g.ledger,'add',5000);
g.ledger.settings.music=false;g.ledger.settings.sound=false;g.syncLedger();g.closeModal();g.spinning=false;g.spinObject=null;g.auto=0;g.paused=false;g.superseded=false;g.nextActionAt=0;g.pendingSummary=null;g.featureIntro=null;g.reveal=null;g.v04Celebration=null;g.winCount=null;g.expanded={};g.winCells=[];g.lastResult=null;g._v05QuickStop=false;
 // V1.3.4+/V2.9.1: limpar o estado das boas-vindas e do pergaminho do bónus
 // deixado pelo cenário anterior, para não reabrir a janela PARABÉNS!.
 Object.assign(g,{_welcome:false,_welcomeShown:false,_awaitBonusStart:false,_freeStarted:false,_ritualDelayUntil:0,_ritualPendingSymbol:null,_summaryAck:null,_summaryRequested:false,_ritualRetriggerSerial:(g._ritualRetriggerSerial||0)+1});
 frame.contentDocument.getElementById('modal').classList.remove('farao-ritual-modal','farao-theme');
 g.save();return g;}
function gridRng(grid,next=.95,free=false){
 // makeGrid sorteia sem reposição em cada tambor: o valor de cada linha
 // é calculado sobre os símbolos que ainda restam nesse tambor.
 const F=frame.contentWindow.FaraoEconomy,weights=F.weighted(90,free),values=[];
 for(const column of grid){
  const pool=Object.fromEntries(Object.entries(weights).filter(([,w])=>Number.isFinite(w)&&w>0));
  for(const sym of column){
   const entries=Object.entries(pool),total=entries.reduce((n,[,v])=>n+v,0);let sum=0;
   for(const [key,w] of entries){if(key===sym){values.push((sum+w/2)/total);break;}sum+=w;}
   delete pool[sym];
  }
 }
 let i=0;return()=>i<values.length?values[i++]:next;}
async function spin(grid,{feature=null,next=.95}={}){const g=reset();if(feature){g.ledger.feature=feature;g.syncLedger();}g.rng=gridRng(grid,next,!!feature);g.turbo=true;g.save();g.paused=true;g._v05LastRender=0;g.render(performance.now());await raf();tap('RETOMAR');await poll(()=>g.spinning);const stopLabel=()=>[...frame.contentDocument.querySelectorAll('.touch-target')].map(b=>b.getAttribute('aria-label')).find(l=>l==='PARAR'||l==='AVANÇAR');await poll(()=>stopLabel(),2000);tap(stopLabel());await poll(()=>!g.spinning);g.paused=true;return g;}
async function check(name,fn){try{await fn();rows.push({name,pass:true});}catch(e){rows.push({name,pass:false,error:e.message});}const row=rows.at(-1),li=document.createElement('li');li.className=row.pass?'pass':'fail';li.textContent=(row.pass?'PASSOU · ':'FALHOU · ')+name+(row.error?' — '+row.error:'');list.appendChild(li);}
document.getElementById('run').onclick=async()=>{
 document.getElementById('run').disabled=true;rows=[];list.innerHTML='';summary.textContent='Testes em execução…';
 await poll(()=>get()?.ready);
 await check('Arte HD carregada e versão 1.0',()=>{const g=get();assert(frame.contentDocument.documentElement.dataset.faraoVersion==='1.0','Versão de dados inesperada');const bad=Object.entries(g.images).filter(([,i])=>!(i.complete&&i.naturalWidth>0&&!i.fallback)).map(([k])=>k);assert(!bad.length,'Imagens em falta: '+bad.join(','));assert((g.temple?.naturalWidth||g.temple?.width)>0,'Templo não carregado');});

 await check('Cenário visível através dos cinco tambores',()=>{
  const g=reset(),d=frame.contentDocument,ctx=d.getElementById('canvas').getContext('2d');
  const pixel=(x,y)=>{const v=g.viewport;return [...ctx.getImageData(Math.floor((v.ox+x*v.scale)*v.dpr),Math.floor((v.oy+y*v.scale)*v.dpr),1,1).data];};
  const L=g.visualV11.layout,spot=c=>({x:L.left+c*L.step+5,y:L.top+L.gh-1});
  const draw=g.reelBoard;let expected;
  try{g.reelBoard=()=>{};g._v05LastRender=0;g.render(performance.now());expected=Array.from({length:5},(_,c)=>pixel(spot(c).x,spot(c).y));}
  finally{g.reelBoard=draw;}
  g._v05LastRender=0;g.render(performance.now());
  for(let c=0;c<5;c++){const actual=pixel(spot(c).x,spot(c).y),delta=actual.slice(0,3).reduce((n,v,i)=>n+Math.abs(v-expected[c][i]),0);assert(delta<42,'Fundo opaco no tambor '+(c+1)+': '+delta);}
 });
 await check('Peças deslocam-se em contínuo durante a rotação',()=>{
  const g=reset(),layout=g.visualV11?.layout;
  assert(layout&&layout.gh>100&&layout.step>layout.cw,'Layout V1.1 não carregado');
  const q=quiet(),strip=Array.from({length:45},(_,i)=>q[i%5][i%3]);
  g.spinObject={start:1000,duration:940,reelGap:145,steps:[18,21,24,27,30],
   stopped:[false,false,false,false,false],grid:q,show:Array.from({length:5},()=>strip)};
  g.spinning=true;
  const original=g.drawIcon,coords=[];
  try{
   g.drawIcon=function(sym,x,y,...rest){coords.push([x,y]);return original.call(this,sym,x,y,...rest);};
   g.reelBoard(1250);
  }finally{g.drawIcon=original;g.spinning=false;g.spinObject=null;}
  const first=coords.filter(p=>Math.abs(p[0]-layout.left)<.5);
  assert(first.length>=4,'As células não aparecem durante a rotação');
  assert(first.some(p=>Math.abs((p[1]-layout.top)/layout.gh-Math.round((p[1]-layout.top)/layout.gh))>.025),
   'Os símbolos não se deslocam entre posições');
 });
 await check('GIRAR circular, sem painel duplicado de prémios nem letras sobre os tambores',()=>{
  const g=reset(),ctx=frame.contentDocument.getElementById('canvas').getContext('2d'),original=ctx.fillText,texts=[];
  try{
   ctx.fillText=function(...args){texts.push(String(args[0]));return original.apply(this,args);};
   g._v05LastRender=0;g.render(performance.now());
  }finally{ctx.fillText=original;}
  for(const label of ['SALDO','APOSTA','PRÉMIO'])assert(texts.includes(label),'Falta '+label);
  assert(!texts.some(x=>x.includes('PRÉMIO DA JOGADA')||x.includes('LINHAS  ·')),'Informação redundante desenhada');
  assert(g.targets.some(x=>x.label==='GIRAR'&&x.w===130&&x.h===130),'Botão GIRAR circular não interativo');
  assert(g.visualV11.medallion.width>200,'Medalhão HD não criado');
 });
 await check('Quatro separadores fixos e zoom duplo bloqueado',()=>{
  const g=reset();assert(typeof g.drawReelSeparators==='function');
  let count=0;const draw=g.drawReelSeparators;
  try{const L=g.visualV11.layout;g.drawReelSeparators=function(l,t,i,h){count++;assert(l===L.left&&t===L.top&&i===L.step&&h===L.gh,'Separadores fora da grelha');return draw.call(this,l,t,i,h);};g._v05LastRender=0;g.render(performance.now());}
  finally{g.drawReelSeparators=draw;}
  assert(count>=1,'Separadores não foram desenhados (chamadas: '+count+')');
  const stage=frame.contentDocument.getElementById('stage'),ev=new frame.contentWindow.MouseEvent('dblclick',{cancelable:true,bubbles:true});
  stage.dispatchEvent(ev);assert(ev.defaultPrevented,'Toque duplo não bloqueado');
 });
 await check('Símbolos HD cabem na célula sem deformação',()=>{
  const g=reset(),L=g.visualV11.layout,ctx=frame.contentDocument.getElementById('canvas').getContext('2d'),draw=ctx.drawImage,positions=[];
  try{ctx.drawImage=function(...args){if(args[0]===g.images.KING||args[0]===g.images.A){
    // drawImage(img,dx,dy,dw,dh) ou drawImage(img,sx,sy,sw,sh,dx,dy,dw,dh)
    positions.push(args.length>=9?{img:args[0],x:args[5],y:args[6],w:args[7],h:args[8],sw:args[3],sh:args[4]}
      :{img:args[0],x:args[1],y:args[2],w:args[3],h:args[4],sw:args[0].naturalWidth,sh:args[0].naturalHeight});}
    return draw.apply(this,args);};
   g.drawIcon('KING',L.left,L.top,L.cw,L.gh);g.drawIcon('A',L.left,L.top,L.cw,L.gh);}
  finally{ctx.drawImage=draw;}
  assert(positions.length>=2,'Símbolos não desenhados');
  for(const p of positions){
   assert(p.w<=L.cw+.5&&p.h<=L.gh+.5,'Imagem maior que a célula');
   assert(p.x>=L.left-.5&&p.x+p.w<=L.left+L.cw+.5&&p.y>=L.top-.5&&p.y+p.h<=L.top+L.gh+.5,'Ícone fora da célula');
   assert(Math.abs(p.w/p.h-p.sw/p.sh)<.01,'Imagem deformada');
  }
 });
 for(const [w,h]of [[320,568],[375,667],[390,844],[430,932],[768,1024]])await check(`Formato 9:16 e alvos táteis ≥44 px em ${w}×${h}`,async()=>{frame.style.width=w+'px';frame.style.height=h+'px';await raf();await poll(()=>Math.abs(get().viewport.width-frame.contentDocument.getElementById('stage').clientWidth)<2);const d=frame.contentDocument,b=d.getElementById('stage').getBoundingClientRect();assert(Math.abs(b.width/b.height-9/16)<.002);const buttons=[...d.querySelectorAll('.touch-target')];assert(buttons.length>=5);for(const el of buttons){const r=el.getBoundingClientRect();assert(r.width>=43.9&&r.height>=43.9);assert(r.left>=b.left-1&&r.right<=b.right+1&&r.top>=b.top-1&&r.bottom<=b.bottom+1,'Alvo fora do ecrã');}});
 frame.style.width='390px';frame.style.height='844px';await raf();
 await check('Menu, regras, tabela, dez linhas e histórico',()=>{const g=reset();g.openInfo('pays');assert(frame.contentDocument.querySelectorAll('.farao-pay-card').length===10,'Tabela sem as 10 figuras');assert(frame.contentDocument.querySelectorAll('.paylines figure').length===10,'Faltam desenhos das linhas');g.openInfo('rules');assert(frame.contentDocument.getElementById('modal-content').textContent.includes('8 Free Spins'),'Regras sem as 8 Free Spins');g.openInfo('history');g.closeModal();});
 await check('Aposta e linhas através dos controlos do menu',async()=>{
  const g=reset(),d=frame.contentDocument;g.openInfo('menu');await raf();
  const bet=d.getElementById('bet-slider'),lines=d.getElementById('lines-slider');
  assert(bet&&lines,'Controlos de aposta e linhas em falta');
  const S=frame.contentWindow.FaraoSession,i=S.BETS.indexOf(2);
  bet.value=String(i);bet.dispatchEvent(new frame.contentWindow.Event('input'));
  assert(Math.abs(g.bet-2)<1e-9,'Aposta não mudou para 2: '+g.bet);
  bet.value=String(S.BETS.indexOf(1));bet.dispatchEvent(new frame.contentWindow.Event('input'));
  assert(Math.abs(g.bet-1)<1e-9,'Aposta não voltou a 1');
  lines.value='9';lines.dispatchEvent(new frame.contentWindow.Event('input'));
  assert(g.lines===9,'Linhas não mudaram para 9');
  g.closeModal();
 });
 await check('Giro real e paragem rápida sem duplicar prémio',async()=>{const g=await spin(quiet());assert(!g.spinning&&!g.ledger.pending);assert(g.ledger.sequence===1);assert(g.ledger.stats.paid===1);assert(g.landings.every(Boolean)&&g.landings.every((t,i)=>i===0||t>=g.landings[i-1]),'Tambores não pararam por ordem');const balance=g.balance;g.finishSpin();assert(g.balance===balance);});
 await check('3 Scatter ativam 8 Free Spins e bloqueiam a aposta',async()=>{const grid=quiet();for(let c=0;c<3;c++)grid[c][0]='TOMB';const g=await spin(grid);assert(g.feature?.left===8);const before=g.bet;g.changeBet(1);assert(g.bet===before);assert(g.feature.symbols.length===1);});
 await check('Expansão em tambores separados sem linha de varrimento',async()=>{const grid=quiet();grid[1][2]='ANUBIS';grid[4][0]='ANUBIS';const g=await spin(grid,{feature:{left:8,played:0,totalU:0,symbols:['ANUBIS'],retriggers:0,introSeen:true}});assert(g.reveal?.reels.join(',')==='1,4','Expansão não revelada nos tambores 2 e 5');/* V4: o expansivo paga em todas as linhas, como no Legacy of Dead */assert(Math.abs(g.lastWin-5)<1e-9,'Prémio esperado 5,00: '+g.lastWin);assert(g.lastResult.lineWins.every(w=>w.expanded));});
 await check('Nova ativação soma 8 e outro expansivo',async()=>{const grid=quiet();for(let c=0;c<3;c++)grid[c][0]='TOMB';const g=await spin(grid,{feature:{left:8,played:0,totalU:0,symbols:['KING'],retriggers:0,introSeen:true},next:0});assert(g.feature.left===15);assert(g.feature.symbols.length===2);assert(g.feature.retriggers===1);});
 await check('Oito Free Spins automáticas até ao resumo final',async()=>{const g=reset();g.ledger.feature={left:8,played:0,totalU:0,symbols:['KING'],retriggers:0,introSeen:true};g.syncLedger();g.turbo=true;g.save();const sample=gridRng(quiet(),.95,true);const values=Array.from({length:15},()=>sample());let idx=0;g.rng=()=>values[idx++%15];await poll(()=>frame.contentDocument.getElementById('collect-bonus'),60000); /* V1.3.58: Free Spins lentas de propósito (~4,5 s cada) */assert(g.ledger.stats.free===8);assert(g.feature===null);frame.contentDocument.getElementById('collect-bonus').click();});
 await check('Repor saldo elimina prémios antigos arriscáveis',()=>{const g=reset(),S=frame.contentWindow.FaraoSession;g.ledger.lastBaseWinU=S.units(10);g.syncLedger();g.openReset();frame.contentDocument.getElementById('reset-go').click();assert(g.balance===0&&g.lastBaseWin===0);});
 await check('Recarga recupera exatamente o resultado pendente',async()=>{const g=reset(),S=frame.contentWindow.FaraoSession;g.rng=gridRng(quiet());S.begin(g.ledger,g.rng);g.save();const expected=S.credits(g.ledger.balanceU)+frame.contentWindow.TombEngine.evaluate(g.ledger.pending.grid,1,10).total;frame.contentWindow.location.reload();await poll(()=>get()&&get()!==g&&get().ready);assert(get().ledger.pending===null);assert(Math.abs(get().balance-expected)<1e-8);assert(get().ledger.history.length===1);});
 await check('Conflito de sessão pausa a janela antiga',()=>{const g=reset(),w=frame.contentWindow;w.dispatchEvent(new w.StorageEvent('storage',{key:'farao-eterno-qa-v2',newValue:'{}'}));assert(g.superseded&&g.paused);assert(!frame.contentDocument.getElementById('session-lock').classList.contains('hidden'));frame.contentDocument.getElementById('session-lock').classList.add('hidden');g.superseded=false;g.paused=false;});
 reset();await raf();
 const failed=rows.filter(r=>!r.pass).length;summary.textContent=`${rows.length-failed}/${rows.length} testes passaram${failed?' · há falhas':''}`;summary.className=failed?'fail':'pass';window.FARAO_QA_RESULTS=rows;
 document.getElementById('metrics').textContent=JSON.stringify({viewport:get().viewport,rendering:get().v05Events,tests:rows.length,failed},null,2);document.getElementById('run').disabled=false;
};
document.getElementById('expansion').onclick=async()=>{await poll(()=>get()?.ready);const grid=quiet();grid[1][2]='ANUBIS';grid[4][0]='ANUBIS';await spin(grid,{feature:{left:8,played:0,totalU:0,symbols:['ANUBIS'],retriggers:0,introSeen:true}});};
