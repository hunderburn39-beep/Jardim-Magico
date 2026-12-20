// Salas do Ponte Brava: junta quem tem o mesmo código de grupo e passa a cada um o que os outros vão fazendo.
// Não guarda nada em disco: nomes e pontos vivem só em memória, enquanto houver alguém no grupo.
const http = require('http'), { WebSocketServer } = require('ws');
const PORTA = process.env.PORT || 8787, ORIGENS = (process.env.ORIGENS || '').split(',').map(s => s.trim()).filter(Boolean);
const MAX_SALAS = 400, MAX_SALA = 16, MAX_IP = 24, MAX_MSG = 8192, MAX_ESTADO = 7000, MSG_S = 45;
const CODIGO = /^[A-HJ-NP-Z2-9]{5}$/, ID = /^[\w-]{6,40}$/, salas = new Map(), ips = new Map();
const num = (v, m) => Math.min(m, Math.max(0, Math.floor(+v) || 0));
const pontos = e => ({ n: String(e?.n ?? 'Jogador').slice(0, 14), p: num(e?.p, 1e6), o: num(e?.o, 1e5), c: num(e?.c, 1e4), t: num(e?.t, 3) });
const manda = (ws, o) => { if (ws.readyState === 1 && ws.bufferedAmount < 262144) ws.send(typeof o === 'string' ? o : JSON.stringify(o)); };
const todos = (S, o, menos) => { const t = JSON.stringify(o); for (const p of S.p.values()) if (p !== menos) manda(p.ws, t); };

const srv = http.createServer((q, r) => {
  r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Cache-Control', 'no-store'); r.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (q.method === 'GET' && (q.url === '/' || q.url.startsWith('/vivo'))) return r.end('Ponte Brava: salas a funcionar'); r.statusCode = 404; r.end('Nada aqui');
});
const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_MSG, perMessageDeflate: false });
srv.on('upgrade', (q, s, h) => {
  const nao = c => { s.write(`HTTP/1.1 ${c} \r\nConnection: close\r\n\r\n`); s.destroy(); }; let u; try { u = new URL(q.url, 'http://x'); } catch { return nao(400); }
  if (u.pathname !== '/sala') return nao(404); if (ORIGENS.length && !ORIGENS.includes(q.headers.origin)) return nao(403);
  const g = u.searchParams.get('g') || '', id = u.searchParams.get('p') || '', eu = u.searchParams.get('u') || '', k = u.searchParams.get('k') || ''; if (!CODIGO.test(g) || !ID.test(id) || !ID.test(eu) || !ID.test(k)) return nao(400);
  const ip = String(q.headers['x-forwarded-for'] || q.socket.remoteAddress).split(',')[0].trim(); if ((ips.get(ip) || 0) >= MAX_IP) return nao(429); if (!salas.has(g) && salas.size >= MAX_SALAS) return nao(503);
  wss.handleUpgrade(q, s, h, ws => entra(ws, g, id, eu, k, ip));
});
function entra(ws, g, id, eu, k, ip) {
  let S = salas.get(g); if (!S) salas.set(g, S = { p: new Map(), r: new Map() }); const velho = S.p.get(id);
  if (velho && velho.k !== k || !velho && S.p.size >= MAX_SALA) { ws.close(velho ? 4003 : 4004); if (!S.p.size) salas.delete(g); return; } // lugar de outra pessoa, ou grupo cheio
  if (velho) { velho.troca = 1; velho.ws.terminate(); } ips.set(ip, (ips.get(ip) || 0) + 1); const p = { ws, k, u: eu, e: velho?.e || {}, n: 0, t: Date.now(), vivo: 1 }; S.p.set(id, p);
  manda(ws, { l: [...S.p].filter(([i]) => i !== id).map(([i, q]) => [i, q.u, q.e]), r: [...S.r] }); if (!velho) todos(S, { f: id, u: eu, d: p.e }, p);
  ws.on('pong', () => { p.vivo = 1; });
  ws.on('message', (b, bin) => {
    const a = Date.now(); p.vivo = 1; if (a - p.t > 1000) { p.t = a; p.n = 0; } if (++p.n > MSG_S) { if (p.n > MSG_S * 6) ws.close(4008); return; } if (bin) return; let m; try { m = JSON.parse(b); } catch { return; } if (!m || typeof m !== 'object') return;
    if (m.d && typeof m.d === 'object' && !Array.isArray(m.d)) { const e = { ...p.e }; for (const c of Object.keys(m.d).slice(0, 24)) { if (!/^[a-z]{1,3}$/.test(c)) continue; if (m.d[c] === null) delete e[c]; else e[c] = m.d[c]; } if (JSON.stringify(e).length > MAX_ESTADO) return; p.e = e; todos(S, { f: id, u: eu, d: m.d }, p); }
    if (Array.isArray(m.r)) { const novo = []; for (const x of m.r.slice(0, 40)) { if (!Array.isArray(x) || !ID.test(x[0])) continue; const e = pontos(x[1]), o = S.r.get(x[0]); if (o && (o.p > e.p || JSON.stringify(o) === JSON.stringify(e)) || !e.p || !o && S.r.size >= 60) continue; S.r.set(x[0], e); novo.push([x[0], e]); } if (novo.length) todos(S, { r: novo }); }
  });
  const sai = () => { if (p.fora) return; p.fora = 1; const n = (ips.get(ip) || 1) - 1; n > 0 ? ips.set(ip, n) : ips.delete(ip); if (p.troca || S.p.get(id) !== p) return; S.p.delete(id); if (S.p.size) todos(S, { x: id }); else salas.delete(g); }; ws.on('close', sai); ws.on('error', () => ws.terminate());
}
setInterval(() => { for (const S of salas.values()) for (const p of S.p.values()) { if (!p.vivo) { p.ws.terminate(); continue; } p.vivo = 0; try { p.ws.ping(); } catch { } } }, 20000);
srv.listen(PORTA, () => console.log('salas em', PORTA));
process.on('SIGTERM', () => { for (const S of salas.values()) for (const p of S.p.values()) p.ws.close(1012); srv.close(() => process.exit(0)); setTimeout(() => process.exit(0), 3000); });
