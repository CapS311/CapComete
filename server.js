// Serveur de Cap Comète : fichiers du jeu + salons en ligne (WebSocket).
import http from 'node:http';
import { readdirSync, statSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { promisify } from 'node:util';
import zlib from 'node:zlib';
import { networkInterfaces } from 'node:os';
import { randomBytes, randomInt } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { Room, validTurns } from './game/room.js';
import { MINIS, MINI_TYPES } from './shared/content.js';
import { MAPS } from './shared/maps.js';
import { persoValide } from './shared/personnages.js';
import { ouvrir } from './game/memoire.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
ouvrir(process.env.MEMOIRE || path.join(ROOT, 'sauvegardes', 'gaz.json')); // record et animations déjà vues
const LOCAL = process.argv.includes('--local'); // --local : accessible depuis ce PC uniquement
// Fichiers du serveur modifiés depuis son lancement : la page demande alors de relancer le jeu.
const BOOT = Date.now(), CODE = ['server.js', ...['game', 'shared'].flatMap((d) => readdirSync(path.join(ROOT, d)).map((f) => path.join(d, f)))];
const outdated = () => CODE.some((f) => { try { return statSync(path.join(ROOT, f)).mtimeMs > BOOT; } catch { return false; } });
const PORT = Number(process.env.PORT || 3000);
const DIRS = {
  '/shared/': 'shared', '/three/': 'node_modules/three/build', '/addons/': 'node_modules/three/examples/jsm',
  '/fonts/': 'node_modules/@fontsource', '/': 'public',
};
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.json': 'application/json', '.bin': 'application/octet-stream', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg' };

// Fichiers compressés une seule fois, puis gardés en mémoire tant qu'ils ne changent pas.
const PACK = { br: (b) => promisify(zlib.brotliCompress)(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6, [zlib.constants.BROTLI_PARAM_LGWIN]: 22 } }), gzip: (b) => promisify(zlib.gzip)(b, { level: 6 }) }, packed = new Map();
async function encoded(file, tag, enc) {
  const key = `${enc} ${file}`, old = packed.get(key); if (old?.tag === tag) return old.body;
  const body = readFile(file).then(PACK[enc]); packed.set(key, { tag, body }); body.catch(() => packed.delete(key)); return body;
}

const server = http.createServer(async (req, res) => {
  try {
    let url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (url === '/') url = '/index.html';
    const prefix = Object.keys(DIRS).find((d) => url.startsWith(d));
    const base = path.join(ROOT, DIRS[prefix]), file = path.join(base, url.slice(prefix.length));
    const type = MIME[path.extname(file)];
    if (!file.startsWith(base + path.sep) || !type) throw new Error('refusé');
    const info = await stat(file), tag = `"${info.size.toString(36)}-${Math.round(info.mtimeMs).toString(36)}"`, head = { 'Content-Type': type, 'Cache-Control': 'no-cache', ETag: tag, Vary: 'Accept-Encoding', 'X-Content-Type-Options': 'nosniff', 'X-Taille': info.size };
    if (req.headers['if-none-match'] === tag) { res.writeHead(304, head); return res.end(); }
    const ok = String(req.headers['accept-encoding'] || ''), enc = /\.(js|css|html|svg|json|bin|glb)$/.test(file) ? ['br', 'gzip'].find((e) => ok.includes(e)) : null;
    const body = enc ? await encoded(file, tag, enc) : await readFile(file);
    res.writeHead(200, enc ? { ...head, 'Content-Encoding': enc } : head); res.end(body);
  } catch { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Introuvable'); }
});

const rooms = new Map(), socks = new Map(); // socks : identifiant du client -> connexion
const send = (cid, s) => { const ws = socks.get(cid); if (ws?.readyState === 1 && ws.bufferedAmount < 1e6) ws.send(s); };
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
function newCode() {
  let c; do c = Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join(''); while (rooms.has(c));
  return c;
}

const wss = new WebSocketServer({ server, maxPayload: 4096 });
wss.on('connection', (ws) => {
  let cid = null, secret = null, room = null, budget = 400;
  const refill = setInterval(() => { budget = 400; }, 1000);
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  ws.send(JSON.stringify({ t: 'hello', boot: BOOT, vieux: outdated() }));
  const err = (text) => ws.send(JSON.stringify({ t: 'error', text }));
  const enter = (r) => {
    room = r; socks.set(cid, ws);
    clearTimeout(room.idle);
    ws.send(JSON.stringify({ t: 'joined', code: room.code, cid, secret }));
  };
  const fresh = () => { cid = randomBytes(6).toString('hex'); secret = randomBytes(16).toString('hex'); };

  const on = {
    create(m) {
      if (rooms.size >= 200) return err('Trop de salons ouverts sur ce serveur.');
      fresh();
      const r = new Room(newCode(), { send });
      r.secrets = new Map([[cid, secret]]); rooms.set(r.code, r);
      r.join(cid); r.addPlayer(cid, m.name).perso = persoValide(m.perso); enter(r); r.sync();
    },
    // Lien d'essai : /?essai=bousculade&total=6&niveau=1&ecran=1
    essai(m) {
      if (rooms.size >= 200 || !Object.hasOwn(MINIS, m.id) || MINIS[m.id].format === 'objet') return err('Ce mini-jeu ne peut pas être essayé seul.');
      on.create(m); for (let i = 1; i < Math.min(8, m.ecran | 0); i++) room.addPlayer(cid, '');
      room.trial(m.id, { total: m.total | 0, level: m.level | 0 });
    },
    join(m) {
      const r = rooms.get(String(m.code || '').toUpperCase());
      if (!r) return err('Aucun salon avec ce code.');
      if (r.phase !== 'lobby') return err('La partie a déjà commencé.');
      if (r.players.length >= 8) return err('Ce salon est complet.');
      fresh(); r.secrets.set(cid, secret);
      r.join(cid); r.addPlayer(cid, m.name).perso = persoValide(m.perso); enter(r); r.sync();
    },
    // Retour après une coupure ou un rechargement de page.
    back(m) {
      const r = rooms.get(String(m.code || ''));
      if (!r || !r.secrets.has(m.cid) || r.secrets.get(m.cid) !== m.secret) return ws.send('{"t":"gone"}');
      if (!r.players.some((p) => p.cid === m.cid)) {
        if (r.phase !== 'lobby' || r.players.length >= 8) return ws.send('{"t":"gone"}');
        r.addPlayer(m.cid, m.name).perso = persoValide(m.perso);
      }
      ({ cid, secret } = m);
      const old = socks.get(cid); enter(r); if (old && old !== ws) old.close();
      r.setAway(cid, false); r.resume(cid);
    },
  };
  const inRoom = {
    addLocal(m) { if (!room.addPlayer(cid, m.name)) return err('Il n’y a plus de place.'); room.sync(); },
    remove(m) {
      const p = room.byId(m.pid);
      const mine = room.players.filter((q) => q.cid === cid).length;
      if (p && ((p.cid === cid && mine > 1) || (p.bot && room.host === cid))) { room.removePlayer(p.pid); room.sync(); }
    },
    rename(m) { const p = room.byId(m.pid), n = String(m.name || '').trim().slice(0, 12); if (p?.cid === cid && n && room.phase === 'lobby') { p.name = n; room.sync(); } },
    perso(m) { const p = room.byId(m.pid); if (p?.cid === cid && room.phase === 'lobby') { p.perso = persoValide(m.perso); room.sync(); } },
    color(m) {
      const p = room.byId(m.pid);
      if (p?.cid !== cid || room.phase !== 'lobby' || !Number.isInteger(m.color) || m.color < 0 || m.color > 7) return;
      const other = room.players.find((q) => q.color === m.color);
      if (other && other !== p) { if (!other.bot) return; other.color = p.color; }
      p.color = m.color; room.sync();
    },
    addBot() { if (room.host === cid) { room.addPlayer(null, '', true); room.sync(); } },
    settings(m) {
      if (room.host !== cid || room.phase !== 'lobby') return;
      if (MAPS.some((x) => x.id === m.map)) room.settings.map = m.map;
      if (['plateau', 'mini'].includes(m.mode)) room.settings.mode = m.mode;
      if (validTurns(room.settings.mode, m.turns)) room.settings.turns = m.turns;
      if (!validTurns(room.settings.mode, room.settings.turns)) room.settings.turns = 10;
      if (['toutes', 'classique', 'aucune'].includes(m.bonus)) room.settings.bonus = m.bonus;
      if (Array.isArray(m.types)) { const types = Object.keys(MINI_TYPES).filter((k) => m.types.includes(k)); if (types.length) room.settings.types = types; }
      if ([0, 1, 2].includes(m.level)) room.settings.level = m.level;
      room.sync();
    },
    head(m) { const p = room.byId(m.pid); if (p && room.host === cid && room.phase === 'lobby') { p.head = (p.head + 1) % 4; room.sync(); } },
    regler(m) { if (room.host === cid) room.tuneTrial({ total: m.total, level: m.level }); },
    quitter() { if (room.host === cid && room.essai && room.phase === 'intro') { room.again = true; room.goNow?.(); room.settings.mode = 'plateau'; room.toLobby(); } },
    start() { if (room.host === cid) room.start(); },
    lobby() { if (room.host === cid && room.phase === 'end') room.toLobby(); },
    passer() { room.passer(cid); },
    ready(m) { room.ready(cid, Number.isInteger(m.pid) ? m.pid : undefined); },
    extend(m) { if (room.host === cid) room.extend(m.n); },
    answer(m) { room.answer(cid, m.id, m.v); },
    touche(m) { if (['intro', 'mini'].includes(room.phase) && room.byId(m.pid)?.cid === cid) room.mini?.touche(m.pid, m.d); },
    choix(m) { if (['intro', 'mini'].includes(room.phase) && room.byId(m.pid)?.cid === cid) room.mini?.choix(m.pid, m.n); },
    in(m) {
      if (!['intro', 'mini'].includes(room.phase) || !Number.isFinite(m.x) || !Number.isFinite(m.z)) return;
      if (room.byId(m.pid)?.cid === cid) room.mini?.input(m.pid, m.x, m.z, !!m.a, !!m.b);
    },
  };

  ws.on('message', (raw) => {
    if (--budget < 0) return;
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    const table = room ? inRoom : on;
    if (Object.hasOwn(table, m.t)) table[m.t](m);
  });
  ws.on('error', () => {});
  ws.on('close', () => {
    clearInterval(refill);
    if (!room || socks.get(cid) !== ws) return;
    socks.delete(cid);
    const r = room;
    r.setAway(cid, true);
    if (!r.clients.size) r.idle = setTimeout(() => { r.destroy(); rooms.delete(r.code); }, 120000);
  });
});
setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); } }, 20000);

server.listen(PORT, LOCAL ? '127.0.0.1' : '0.0.0.0', () => {
  console.log(`\n  Cap Comète est lancé : http://localhost:${PORT}`);
  if (!LOCAL) for (const list of Object.values(networkInterfaces())) for (const i of list) {
    if (i.family === 'IPv4' && !i.internal) console.log(`  Même Wi-Fi : http://${i.address}:${PORT}`);
  }
  console.log('  Garde cette fenêtre ouverte pendant la partie.\n');
});
