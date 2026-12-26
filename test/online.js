// Huit connexions distinctes au serveur : salon, partie, coupure et retour. Lancer le serveur avant.
import assert from 'node:assert/strict';
import WebSocket from 'ws';

const URL = process.env.URL_JEU || 'ws://localhost:3000';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function client(first) {
  const c = { ws: new WebSocket(URL), log: {}, last: {} };
  c.say = (t, o = {}) => c.ws.send(JSON.stringify({ t, ...o }));
  c.ws.on('open', () => c.say(...first));
  c.ws.on('message', (d) => {
    const m = JSON.parse(d); c.log[m.t] = (c.log[m.t] || 0) + 1; c.last[m.t] = m;
    if (m.t === 'ask' && c.pid(m.pid)) c.say('answer', { id: m.id, v: m.kind === 'tuto' ? 'non' : m.options.find((o) => !o.off).v });
    if (m.t === 'mini' && m.stage === 'intro') c.say('ready');
    if (m.t === 'mini' && m.stage === 'play') { const p = c.last.state.players.find((x) => x.cid === c.last.joined.cid); c.say('in', { pid: p.pid, x: 0, z: 0, a: true }); }
  });
  c.pid = (pid) => c.last.state?.players.some((p) => p.pid === pid && p.cid === c.last.joined.cid);
  return c;
}
const until = async (f, ms, what) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error(`délai dépassé : ${what}`); await wait(40); } };

const host = client(['create', { name: '<b>Hôte</b>' }]);
await until(() => host.last.joined, 3000, 'création');
const code = host.last.joined.code;
const others = Array.from({ length: 7 }, (_, i) => client(['join', { code, name: `Ami ${i + 1}` }]));
await until(() => host.last.state?.players.length === 8, 3000, '8 joueurs');
const ninth = client(['join', { code, name: 'Trop' }]); await until(() => ninth.last.error, 3000, 'refus du 9e'); ninth.ws.close();
console.log('8 joueurs connectés, 9e refusé :', ninth.last.error.text);

others[0].say('settings', { turns: 20 }); others[0].say('start'); await wait(200);
assert.equal(host.last.state.settings.turns, 10, 'un invité ne doit pas changer les réglages');
assert.equal(host.last.state.phase, 'lobby', 'un invité ne doit pas lancer la partie');

host.say('settings', { turns: 30, bonus: 'classique', types: ['tous', 'faux'] }); host.say('settings', { turns: 40 }); await wait(200);
{ const s = host.last.state.settings; assert.equal(s.turns, 30, '30 tours au plus'); assert.equal(s.bonus, 'classique'); assert.deepEqual(s.types, ['tous']); }
host.say('settings', { types: [] }); await wait(100); assert.deepEqual(host.last.state.settings.types, ['tous'], 'il reste toujours un type');
host.say('extend', { n: 5 }); await wait(100); assert.equal(host.last.state.settings.turns, 30, 'pas d’ajout de tours hors partie');
console.log('réglages du guide : OK');

host.say('settings', { turns: 3, mode: 'mini' }); await wait(100); host.say('start');
await until(() => host.log.snap > 20 && others.every((c) => c.log.snap > 20), 15000, 'mini-jeu en direct');
console.log('mini-jeu reçu par les 8 clients :', host.last.mini.id);

const { cid, secret } = others[3].last.joined; others[3].ws.close();
await until(() => host.last.state.players.find((p) => p.cid === cid).away, 3000, 'absence');
const thief = client(['back', { code, cid, secret: 'faux' }]); await until(() => thief.last.gone, 3000, 'refus du faux secret'); thief.ws.close();
const again = client(['back', { code, cid, secret }]);
await until(() => again.last.state && !host.last.state.players.find((p) => p.cid === cid).away, 3000, 'retour');
await until(() => again.log.snap > 5 || again.last.results, 5000, 'reprise du direct');
console.log('coupure puis retour : OK');
for (const c of [host, again, ...others]) c.ws.close();
await wait(200); console.log('OK'); process.exit(0);
