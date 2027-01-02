/* ADK web app: carries every question of the page to the owner's own computer through the online account, and brings the answer back.
   Nothing secret is written here. The key below is the public one: it only opens the log in, and everybody can reach only their own computer. */
'use strict';
const CLOUD = 'https://ngafjbggpstonqchbsol.supabase.co', KEY = 'sb_publishable_v8KFATpz7vD3DgqR6NDv_Q_d5u0Y26z', V = '3d0a012b7397';
const BASE = new URL(self.registration.scope).pathname, SHELL = 'shell-' + V, FILES = ['', 'admin.html', 'admin.js', 'admin2.js', 'admin3.js', 'phone.html', 'phone.js', 'phone.css', 'gate.js', 'gate.css', 'lang.js', 'icon.png', 'manifest.json'];
// one dictionary for each language: only the one that is used is brought, and it is kept for the time without internet
const LANG = /^\/?(lang-(?:ar|ur|fa)\.js)$/, words = async f => { const c = await caches.open(SHELL), h = await c.match(BASE + f); if (h) return h; const r = await fetch(BASE + f, {cache: 'no-cache'}); if (r.ok) await c.put(BASE + f, r.clone()); return r; };
const wordsAgain = async () => { for (const k of await caches.keys()) if (k.startsWith('shell-') && k !== SHELL) for (const q of await (await caches.open(k)).keys()) { const f = new URL(q.url).pathname.split('/').pop(); if (LANG.test(f)) await words(f).catch(() => {}); } };
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(SHELL).then(c => Promise.all(FILES.map(f => c.add(new Request(BASE + f, {cache: 'reload'}))))).then(wordsAgain)); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('shell-') && n !== SHELL).map(n => caches.delete(n)))).then(() => self.clients.claim())));

/* ---- a small memory that stays when the browser stops this helper ---- */
let DB; const db = () => DB = DB || new Promise((ok, no) => { const r = indexedDB.open('adk', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (m, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('kv', m), r = f(t.objectStore('kv')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); }); };
const get = k => tx('readonly', s => s.get(k)), put = (k, v) => tx('readwrite', s => v == null ? s.delete(k) : s.put(v, k));

/* ---- the online account ---- */
class Off extends Error {} class Out extends Error {}
const WORDS = {user_already_exists: 'This email already has an account · use Log in', email_exists: 'This email already has an account · use Log in', weak_password: 'Choose a stronger password (longer, with numbers)', email_address_invalid: 'Check your email address', invalid_credentials: 'That email or password is not right', email_not_confirmed: 'Open the email you got and press the link in it, then log in', over_request_rate_limit: 'Too many tries · wait a minute and try again'};
const CODE = {expired: 'This invitation code is expired. Ask for a new one.', wrong: 'This invitation code is not right. Check it, or ask for a new one.'};
let bad = 0, rest1 = 0;   // the online account is overloaded: a short rest between two tries, longer each time
async function http(path, body, access, method) {
  const db = path.startsWith('/rest/'); if (db && Date.now() < rest1) throw new Off('The online account is busy'); const tired = () => { if (db && ++bad > 2) rest1 = Date.now() + Math.min(8000, 1000 * 2 ** (bad - 3)); };
  let r; const c = new AbortController(), t = setTimeout(() => c.abort(), 20000);
  try { r = await fetch(CLOUD + path, {method: method || (body ? 'POST' : 'GET'), headers: {apikey: KEY, 'Content-Type': 'application/json', ...(access ? {Authorization: 'Bearer ' + access} : {})}, body: body ? JSON.stringify(body) : undefined, cache: 'no-store', signal: c.signal}); } catch (e) { tired(); throw new Off('No internet'); } finally { clearTimeout(t); }
  const s = await r.text(); let d = null; try { d = s ? JSON.parse(s) : null; } catch (e) {}
  if (r.status < 500) bad = 0; if (r.ok) return d; if (r.status === 500 && path === '/auth/v1/signup') throw new Error(CODE.expired); if (r.status >= 500) { tired(); throw new Off('The online account is busy'); } const e = new Error(WORDS[d && (d.error_code || d.code)] || (d && (d.msg || d.message)) || 'Error ' + r.status); e.code = d && (d.error_code || d.code) || r.status; e.status = r.status; throw e;
}
let AU, REF; const keepAuth = (t, email) => { AU = {a: t.access_token, r: t.refresh_token, x: Date.now() + (t.expires_in || 3600) * 1000 - 120000, email, id: t.user.id}; return put('auth', AU); };
async function access(fresh) { AU = AU || await get('auth'); if (!AU) throw new Out('Log in'); if (!fresh && Date.now() < AU.x) return AU.a;
  REF = REF || http('/auth/v1/token?grant_type=refresh_token', {refresh_token: AU.r}).then(t => keepAuth(t, AU.email)).catch(async e => { if (e instanceof Off) throw e; await leave(true); throw new Out('Log in'); }).finally(() => { REF = null; }); await REF; return AU.a; }
async function rest(path, body) { try { return await http('/rest/v1/' + path, body, await access()); } catch (e) { if (e.status !== 401) throw e; return http('/rest/v1/' + path, body, await access(true)); } }
async function leave(quiet) { NEXT = null; gen++; CUR = null; await forget(); const a = AU || await get('auth'); FC = null; await put('face', null); await pushOff(a).catch(() => {}); AU = null; TOK = {}; LAST = null; HOSTS = []; seenAt = 0; const d = await db(); await new Promise(ok => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').clear(); t.oncomplete = t.onabort = ok; }); await forget(); if (a && !quiet) http('/auth/v1/logout?scope=local', {}, a.a).catch(() => {}); }

/* ---- messages on the lock screen: the online account sends them, encrypted for this device only ---- */
const pushSub = () => self.registration.pushManager ? self.registration.pushManager.getSubscription() : Promise.resolve(null);
async function pushOff(a) { const s = await pushSub(); if (!s) return; if (a && Date.now() < a.x) await http('/rest/v1/rpc/push_off', {p_endpoint: s.endpoint}, a.a).catch(() => {}); await s.unsubscribe(); }
self.addEventListener('push', e => { let m = {}; try { m = e.data.json(); } catch (x) {} e.waitUntil(self.registration.showNotification(m.title || 'ADK bot', {body: m.detail || '', tag: m.tag || undefined, renotify: !!m.tag, silent: m.tag === 'adk-new' && (new Date().getHours() >= 23 || new Date().getHours() < 7) || undefined, icon: BASE + 'icon.png', badge: BASE + 'icon.png', data: {page: m.page || 'dash'}})); });
self.addEventListener('notificationclick', e => { e.notification.close(); const pg = (e.notification.data || {}).page || 'dash'; e.waitUntil((async () => { const L = await self.clients.matchAll({type: 'window', includeUncontrolled: true}), c = L.find(x => new URL(x.url).pathname.startsWith(BASE)); if (c) { c.postMessage({go: pg}); return c.focus(); } return self.clients.openWindow(BASE + '?go=' + pg); })()); });

/* ---- Face ID or Touch ID: after a minute away nothing is handed out until the owner's face or finger was checked. The check is done here, not on the page ---- */
let FC, TILL = 0, kept2 = 0, CH = ''; const AWAY = 60000, face = async () => FC === undefined ? (FC = await get('face') || null) : FC;
async function locked() { if (!await face()) return false; if (!TILL) TILL = await get('till') || 1; if (Date.now() > TILL) return true; used(); return false; }
function used() { TILL = Date.now() + AWAY; if (TILL - kept2 > 10000) { kept2 = TILL; put('till', TILL).catch(() => {}); } }
const u8 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), sha = async b => new Uint8Array(await crypto.subtle.digest('SHA-256', b)), eq = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
async function asked(b, type, ad) { const c = JSON.parse(new TextDecoder().decode(u8(b.client))), ch = CH || await get('ch'); CH = ''; await put('ch', null); return !!ch && c.type === type && c.challenge.replace(/=+$/, '') === ch && c.origin === location.origin && eq(ad.slice(0, 32), await sha(new TextEncoder().encode(location.hostname))) && (ad[32] & 5) === 5; }   // our own question, the right place, somebody was there and was recognised
async function proven(b, pub) { const cd = u8(b.client), ad = u8(b.auth); if (!await asked(b, 'webauthn.get', ad)) return false;
  const d = u8(b.sig), sig = new Uint8Array(64); let p = 2; for (const o of [0, 32]) { const n = d[p + 1]; let v = d.slice(p + 2, p + 2 + n); p += 2 + n; while (v.length > 32 && !v[0]) v = v.slice(1); sig.set(v, o + 32 - v.length); }
  const k = await crypto.subtle.importKey('spki', u8(pub), {name: 'ECDSA', namedCurve: 'P-256'}, false, ['verify']), h = await sha(cd), m = new Uint8Array(ad.length + 32); m.set(ad); m.set(h, ad.length); return crypto.subtle.verify({name: 'ECDSA', hash: 'SHA-256'}, k, sig, m); }

const mine = async () => { AU = AU || await get('auth'); return !!AU && await get('boss') === AU.id; };   // is this the device of the owner? Kept here, so it is known also when the online account is away

/* ---- which computer answers ---- */
let HOSTS = [], seenAt = 0, TOK = {}, WANT; const ago = h => h.ago + (Date.now() - seenAt) / 1000, on = h => h.ago < 24 && Date.now() - seenAt < 40000;   // the online account rests for up to 20 seconds now and then, the bot goes on meanwhile
async function host() { if (WANT === undefined) WANT = await get('dev') || null; const L = HOSTS.filter(on); return L.find(h => h.dev === WANT) || L.sort((a, b) => (b.info || {}).run - (a.info || {}).run || (a.info || {}).mac - (b.info || {}).mac)[0] || null; }
const heard = d => { if (d && d.hosts) { HOSTS = d.hosts; seenAt = Date.now(); news().catch(() => {}); } return d; };
async function look() { heard(await rest('rpc/relay_ask', {p_dev: '', p_new: [], p_want: []})); return host(); }

/* ---- questions and answers: everything that is asked at the same moment travels together ---- */
let OUT = [], WAIT = new Map(), busy = false, NOW = null;   // NOW ends a short rest, when something new is asked
const ask = (dev, q, ms) => new Promise((ok, no) => { OUT.push({dev, q: JSON.stringify(q), ok, no, till: Date.now() + (ms || 25000)}); if (!busy) { busy = true; setTimeout(pump, 12); } else if (NOW) NOW(); });
async function pump() { let fails = 0, idle = 0;
  while (OUT.length || WAIT.size) { const dev = (OUT[0] || [...WAIT.values()][0]).dev, now = [], rest0 = []; let size = 0; OUT.forEach(x => (x.dev === dev && now.length < 40 && (size += x.q.length) < 1500000 || x.dev === dev && !now.length ? now : rest0).push(x)); OUT = rest0; const want = [...WAIT].filter(([, x]) => x.dev === dev).map(([k]) => k);
    try { const d = heard(await rest('rpc/relay_ask', {p_dev: dev, p_new: now.map(x => x.q), p_want: want})); fails = 0; d.ids.forEach((id, i) => WAIT.set(id, now[i])); d.got.forEach(g => { const x = WAIT.get(g.id); if (x) { WAIT.delete(g.id); x.ok(JSON.parse(g.a)); } }); idle = now.length || d.got.length ? 0 : idle + 1; const h = HOSTS.find(x => x.dev === dev); if (!h || !on(h)) { [...WAIT].forEach(([k, x]) => { if (x.dev === dev) { WAIT.delete(k); x.no(new Off('The computer is not answering')); } }); } }
    catch (e) { fails++; if (e instanceof Off && fails < 3 && !now.length) { await new Promise(r => setTimeout(r, 700)); continue; } now.forEach(x => x.no(e)); if (fails >= 3 || !(e instanceof Off)) { WAIT.forEach(x => x.no(e)); WAIT.clear(); } }
    const t = Date.now(); WAIT.forEach((x, k) => { if (t > x.till) { WAIT.delete(k); x.no(new Off('The computer is not answering')); } }); if (!OUT.length && WAIT.size) await new Promise(r => { NOW = () => { NOW = null; r(); }; setTimeout(r, idle > 25 ? 600 : idle > 6 ? 150 : 70); }); }
  busy = false; }
async function open(a) { const b = Uint8Array.from(atob(a.b), c => c.charCodeAt(0)); return a.z ? new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : b; }
const say = (d, s) => new Response(JSON.stringify(d), {status: s || 200, headers: {'Content-Type': 'application/json', 'Cache-Control': 'no-store'}});
async function token(dev) { return TOK[dev] = TOK[dev] || await get('k:' + dev) || null; }
async function hello(h, code, kind) { const a = await ask(h.dev, {hello: 1, code: code || '', kind: kind || await get('kind') || 'Browser'}), d = JSON.parse(new TextDecoder().decode(await open(a))); if (d.k) { TOK[h.dev] = d.k; await put('k:' + h.dev, d.k); } return d; }

/* ---- the bot's own pages ask here instead of on the computer ---- */
let LAST = null; const FLY = new Map();
const PC = /^\/api\/(auth\/(?!logout$)|account\/(connect|login)|mail\/|strategy\/upload|quit|update|open$|cloud\/connect|place)/;   // never leaves this device; the computer refuses it too
const ROOMED = /^\/api\/(account\/(connect|login|use|save|two)|strategy\/upload|backup\/key)/;   // a bot on the ADK server has nobody sitting there, so these are allowed; a password is locked here first
async function lockFor(pub, text) { const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), k = await crypto.subtle.importKey('spki', u8(pub), {name: 'RSA-OAEP', hash: 'SHA-256'}, false, ['encrypt']), raw = crypto.getRandomValues(new Uint8Array(32)), i = crypto.getRandomValues(new Uint8Array(12)), a = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
  return btoa(JSON.stringify({k: b64(await crypto.subtle.encrypt({name: 'RSA-OAEP'}, k, raw)), i: b64(i), d: b64(await crypto.subtle.encrypt({name: 'AES-GCM', iv: i}, a, new TextEncoder().encode(text)))})); }
async function api(path, body) {
  const H = body !== undefined && ROOMED.test(path) ? await host() : null, inRoom = H && (H.info || {}).room; if (inRoom && typeof body.password === 'string') { if (body.password) body = {...body, password: {box: await lockFor(H.info.pub, body.password)}}; else delete body.password; }
  if (body !== undefined && !inRoom && (PC.test(path) || path.startsWith('/api/account') && body.password)) return {s: 200, t: 'application/json', d: new TextEncoder().encode('{"error":"This can only be done on the computer itself"}')};
  try { const h = await host() || (Date.now() - seenAt > 4000 ? await look() : null); if (!h && path === '/api/agent/live') return {s: 200, t: 'application/json', d: new TextEncoder().encode(JSON.stringify(await http('/functions/v1/live', {do: 'ticket', for: String((body || {}).for || 'talk')}, await access())))}; if (!h) throw new Off('The computer is not answering'); const k = await token(h.dev); if (!k) return {s: 401, t: 'application/json', d: new TextEncoder().encode('{"error":"Please log in","need_login":true}')};
    const a = await ask(h.dev, {p: path, k, ...(body === undefined ? {} : {b: body})}, body === undefined ? 25000 : 35000), d = await open(a); if (a.s === 401) await leave();   // logged out on the computer: also here
    if (body === undefined) keepOld(path, {s: a.s, t: a.t, d}).catch(() => {}); else { gen++; NEXT = null; if (SWITCH.test(path)) await forget(); } if (path === '/api/state' && a.s === 200) { LAST = {t: Date.now(), d}; if (!(LAST.t - (api.kept || 0) < 15000)) { api.kept = LAST.t; put('last', LAST); } } return {s: a.s, t: a.t, n: a.n, d};
  } catch (e) { if (e instanceof Out) return {s: 401, t: 'application/json', d: new TextEncoder().encode('{"error":"Please log in","need_login":true}')}; if (body !== undefined) return {s: 200, t: 'application/json', d: new TextEncoder().encode(JSON.stringify({error: e instanceof Off ? 'No answer from your bot. Check what happened before you press it again' : e.message}))}; throw e; }
}
const back = x => new Response(x.d, {status: x.s, headers: {'Content-Type': x.t, 'Cache-Control': 'no-store', ...(x.n ? {'Content-Disposition': x.n} : {})}});
function once(path) { let p = FLY.get(path); if (!p) { p = api(path).finally(() => FLY.delete(path)); FLY.set(path, p); } return p; }   // the same question twice at once is asked once
/* The look of the bot is the version that runs there. It comes in one locked parcel from the fast network of this app; the key for it comes from the bot. When there is
   no parcel, each file comes from the bot itself. What is on the screen stays one whole version, and the next one is brought in the background */
let CUR, GET1 = null, tried = '';
const TY = {js: 'application/javascript', css: 'text/css', html: 'text/html; charset=utf-8', ico: 'image/x-icon'}, at = name => BASE + 'bot/' + name, DONE = BASE + 'bot/done';
const dress = t => t.replace('</head>', '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><link rel="apple-touch-icon" href="' + BASE + 'icon.png"><link rel="manifest" href="' + BASE + 'manifest.json"></head>').replace('<script src="/app.js">', '<script>window.ADK_WEB=' + JSON.stringify(BASE) + '</script><script src="/remote.js"></script><script src="/app.js">');
const whole = async v => !!v && !!await (await caches.open('bot-' + v)).match(DONE);
async function parcel(v, key) { if (await whole(v)) return true; if (!/^[0-9a-f]{16}$/.test(v) || !/^[0-9a-f]{64}$/.test(key || '')) return false;
  const c = new AbortController(), t = setTimeout(() => c.abort(), 9000); let r; try { r = await fetch(BASE + 'w/' + v + '.bin', {signal: c.signal}); if (!r.ok) return false; r = await r.arrayBuffer(); } catch (e) { return false; } finally { clearTimeout(t); }
  const k = await crypto.subtle.importKey('raw', Uint8Array.from(key.match(/../g), x => parseInt(x, 16)), 'AES-GCM', false, ['decrypt']), z = await crypto.subtle.decrypt({name: 'AES-GCM', iv: r.slice(0, 12)}, k, r.slice(12)), d = JSON.parse(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).text()), b = await caches.open('bot-' + v);
  await Promise.all(Object.entries(d).map(([n, x]) => b.put(at(n), new Response(n === 'index.html' ? dress(x) : x, {headers: {'Content-Type': TY[n.split('.').pop()]}})))); await b.put(DONE, new Response('1')); return true; }
async function piece(h, name) { const a = await ask(h.dev, {p: '/' + name}); if (a.s !== 200) return null; const d = await open(a); return new Response(name === 'index.html' ? dress(new TextDecoder().decode(d)) : d, {headers: {'Content-Type': a.t}}); }
async function single(h) {   // no parcel there: every file from the bot itself
  const v = h.info.v, b = await caches.open('bot-' + v), i = await piece(h, 'index.html'); if (!i) return false; const t = await i.clone().text(), n = [...new Set([...t.matchAll(/(?:src|href)="\/([\w-]+\.(?:js|css|ico))"/g)].map(m => m[1]))], r = await Promise.all(n.map(async x => [x, await b.match(at(x)) || await piece(h, x)]));
  const now = await host(); if (now && now.info.v !== v || r.some(x => !x[1])) return false; await Promise.all(r.map(x => b.put(at(x[0]), x[1]))); await b.put(at('index.html'), i); await b.put(DONE, new Response('1')); return true; }
async function news() {   // the bot has another version than the screen: bring it, then tell the page
  const h = await host(), v = h && (h.info || {}).v; if (!v || GET1 || tried === v) return; CUR = CUR || await get('pages'); if (!CUR || CUR === v) return; tried = v;
  GET1 = parcel(v, h.info.wk).catch(() => false).then(ok => ok || single(h)).then(async ok => { if (ok) (await self.clients.matchAll({type: 'window'})).forEach(c => c.postMessage({fresh: v})); else throw 0; }).catch(() => { setTimeout(() => { tried = ''; }, 15000); }).finally(() => { GET1 = null; }); await GET1; }
async function page(name) {
  CUR = CUR || await get('pages');
  if (name === 'index.html') { let h = await host(), v = h && (h.info || {}).v;
    if (CUR && await whole(CUR) && await get('auth')) { if (v && v !== CUR && await whole(v)) await turn(v); else if (!h) look().catch(() => {}); }   // straight away; what is new comes behind it
    else { h = h || await look(); v = h && (h.info || {}).v; if (!v) { if (!CUR) throw new Off('The computer is not answering'); } else { await parcel(v, h.info.wk).catch(() => {}); if (v !== CUR) await turn(v); } } }
  if (!CUR) { const h = await host() || await look(); if (!h || !(h.info || {}).v) throw new Off('The computer is not answering'); await turn(h.info.v); }
  const c = await caches.open('bot-' + CUR), hit = await c.match(at(name)); if (hit) return hit; const h = await host() || await look().catch(() => null); if (!h) throw new Off('The computer is not answering');
  const r = await piece(h, name); if (!r) return say({error: 'not found'}, 404); if (h.info.v === CUR) await c.put(at(name), r.clone()); return r;
}
async function turn(v) { CUR = v; await put('pages', v); caches.keys().then(k => k.filter(n => n.startsWith('bot-') && n !== 'bot-' + v).forEach(n => caches.delete(n))); }

/* ---- what was on the screen last time, shown at once while the new numbers are on their way. Gone after a log out, and closed while Face ID is asked ---- */
const OLD = 'old-numbers', KEEP = /^\/api\/(?:two\/)?(state|heatmap|watchlist|calendar_mini|dxy|trades|real|journal|fund|strategies|accounts|holidays|me|health|settings|candles|volatility|correl|hours|backtests)(\?|$)/, SWITCH = /^\/api\/(account\/(use|connect|login|remove|two|two_off)|settings|cloud|auth)/;
let kept3 = new Map();
async function keepOld(path, x) { if (!KEEP.test(path) || x.s !== 200 || x.d.length > 700000 || x.d.length < 90 || Date.now() - (kept3.get(path) || 0) < 15000) return; kept3.set(path, Date.now()); if (kept3.size > 300) kept3 = new Map(); const c = await caches.open(OLD); await c.put(BASE + 'old' + path, new Response(x.d, {headers: {'Content-Type': x.t, 'X-At': '' + Date.now()}})); const k = await c.keys(); if (k.length > 60) k.slice(0, k.length - 60).forEach(q => c.delete(q)); if (!await get('auth')) await forget(); }   // logged out meanwhile: nothing stays
async function old(path) { if (!await get('auth') || !KEEP.test(path)) return null; const r = await (await caches.open(OLD)).match(BASE + 'old' + path); return r && Date.now() - r.headers.get('X-At') < 7 * 864e5 ? r : null; }
const forget = () => { kept3 = new Map(); return caches.delete(OLD); };

/* ---- while somebody looks, the next numbers are ordered before they are asked for ---- */
let NEXT = null, gen = 0;
async function state(path) { const n = NEXT; NEXT = null; const p = n && n.path === path && n.g === gen && Date.now() - n.t < 6000 ? n.p : once(path); let x; try { x = await p; } catch (e) { if (!n) throw e; x = await once(path); }
  const g = gen; setTimeout(() => { if (!NEXT && g === gen) { const q = api(path); q.catch(() => {}); NEXT = {path, t: Date.now(), g, p: q}; } }, 900); return x; }

/* ---- two-step code when the computer is off (the same check as in the bot) ---- */
async function totp(secret, code) { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits = ''; for (const c of secret.toUpperCase().replace(/=+$/, '')) bits += A.indexOf(c).toString(2).padStart(5, '0'); const key = await crypto.subtle.importKey('raw', Uint8Array.from(bits.match(/.{8}/g).map(b => parseInt(b, 2))), {name: 'HMAC', hash: 'SHA-1'}, false, ['sign']), n = Math.floor(Date.now() / 30000);
  for (const k of [-1, 0, 1]) { const m = new DataView(new ArrayBuffer(8)); m.setUint32(4, n + k); const h = new Uint8Array(await crypto.subtle.sign('HMAC', key, m.buffer)), o = h[19] & 15, v = ((h[o] & 127) << 24 | h[o + 1] << 16 | h[o + 2] << 8 | h[o + 3]) % 1000000; if (String(v).padStart(6, '0') === String(code).replace(/\D/g, '')) return true; } return false; }
const doc = async n => { const r = await rest('bot_data?select=rev,data&name=eq.' + encodeURIComponent(n)); return r && r[0] || null; };

/* ---- what the app's own pages use ---- */
const FREE = ['diag', 'us', 'status', 'login', 'logout', 'challenge', 'unlock'];   // the only things that work while it is locked
const own = {
  /* what is down? This device tests every part itself, so it also works when the online account is away */
  async diag() { const go = async (u, o) => { const t = Date.now(); try { const r = await fetch(u, {cache: 'no-store', signal: AbortSignal.timeout(9000), ...o}); return {ok: r.status < 500, ms: Date.now() - t}; } catch (e) { return {ok: false, ms: Date.now() - t}; } }, H = {apikey: KEY, 'Content-Type': 'application/json'}, out = {t: Date.now()};
    [out.gh, out.sb, out.db] = await Promise.all([go(BASE + 'manifest.json?t=' + Date.now()), go(CLOUD + '/auth/v1/health', {headers: H}), go(CLOUD + '/rest/v1/rpc/us_info', {method: 'POST', headers: H, body: '{}'})]);
    if (!out.db.ok && out.gh.ok) out.say = await fetch('https://status.supabase.com/api/v2/status.json', {cache: 'no-store', signal: AbortSignal.timeout(5000)}).then(r => r.json()).then(d => d.status.description).catch(() => '');
    AU = AU || await get('auth'); out.in = !!AU; if (out.db.ok && AU) { rest1 = bad = 0; try { await look(); const h = HOSTS.find(x => (x.info || {}).room) || HOSTS[0]; if (h) out.bot = {on: on(h), ago: Math.round(ago(h)), room: !!(h.info || {}).room}; const r = await rest('rpc/room_me', {p_seen: 9e15}); const q = r.room || {}; out.server = q.server_on; out.state = q.state; out.say2 = q.say; await own.boss({on: !!r.admin}); } catch (e) { out.half = true; } } out.boss = await mine(); return out.boss ? out : {boss: false, t: out.t, net: out.gh.ok || out.db.ok}; },   // the parts by name are only for the owner of ADK
  async boss(b) { AU = AU || await get('auth'); if (AU && (await mine()) !== !!b.on) await put('boss', b.on ? AU.id : null); return {ok: true}; },
  async us() { const d = await http('/rest/v1/rpc/us_info', {}).catch(() => null); return d && typeof d === 'object' ? d : {}; },
  async login(b) { if (typeof DecompressionStream === 'undefined') return {error: 'This device is too old for the web app. It needs iOS or iPadOS 16.4 or newer'};
    const email = String(b.email || '').trim(), t = await http('/auth/v1/token?grant_type=password', {email, password: b.pw}); await leave(true); await keepAuth(t, email); await put('kind', b.kind); WANT = null;
    try { const h = await look(); if (h) { const d = await hello(h, b.code, b.kind); if (d.ok) return {ok: true}; await leave(true); return d; }
      const p = ((await doc('profile')) || {}).data || {}; if (p.totp_on && !(b.code && await totp(p.totp, b.code))) { await leave(true); return {need_code: true, ...(b.code ? {error: 'That code is not right · use the newest code'} : {})}; } return {ok: true, off: true}; } catch (e) { await leave(true); throw e; } },
  async signup(b) { if (typeof DecompressionStream === 'undefined') return {error: 'This device is too old for the web app. It needs iOS or iPadOS 16.4 or newer'}; const email = String(b.email || '').trim(), name = String(b.name || '').trim().slice(0, 40); if (!b.risk) return {error: 'Read the risks and tick the second box to go on'};
    const c = await http('/rest/v1/rpc/invite_check', {p_code: String(b.invite || '')}).catch(e => { if (e instanceof Off) throw e; }); if (CODE[c]) return {error: CODE[c]};
    const t = await http('/auth/v1/signup', {email, password: b.pw, data: {name, web: true, invite: String(b.invite || '')}}); if (!t || !t.access_token) return {error: t && ((t.user || t).identities || []).length ? 'Almost done. Open the email you got and press the link in it, then log in' : WORDS.user_already_exists};
    await leave(true); await keepAuth(t, email); await put('kind', b.kind); await rest('rpc/put_doc', {p_name: 'profile', p_data: {name, devs: {}, terms: {v: 1, t: Math.round(Date.now() / 1000)}}, p_rev: 0, p_device: 'web'}); await own.roomready(b).catch(() => {}); if (b.share) await rest('rpc/share_accept', {p_v: 1}).catch(() => {}); if (b.photo) await rest('rpc/put_doc', {p_name: 'file:photo.jpg', p_data: {text: b.photo}, p_rev: 0, p_device: 'web'}).catch(() => {}); return {ok: true}; },
  async about(b) { let p = String(b.phone || '').replace(/\s+/g, ' ').trim(); if (p.startsWith('00')) p = '+' + p.slice(2).trim(); const n = p.replace(/\D/g, '').length, y = (Date.now() - new Date(b.dob + 'T12:00')) / 31557600000; if (!/^\+[\d ()./-]+$/.test(p) || n < 8 || n > 15) return {error: 'Type the phone number with its country code, for example +971 50 123 4567'}; if (!(y > 0 && y < 120)) return {error: 'Check the year of the date of birth'}; if (!['male', 'female', 'none'].includes(b.gender) || !/^[A-Z]{2}$/.test(b.nationality)) return {error: 'All four are needed'};
    for (let i = 0; i < 4; i++) { const d = await doc('profile'); if (await rest('rpc/put_doc', {p_name: 'profile', p_data: {devs: {}, ...(d ? d.data : {}), phone: p, gender: b.gender, dob: b.dob, nationality: b.nationality}, p_rev: d ? d.rev : 0, p_device: 'web'})) return {ok: true}; } return {error: 'It could not be saved. Try again'}; },
  async challenge() { const r = crypto.getRandomValues(new Uint8Array(32)); CH = btoa(String.fromCharCode(...r)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); await put('ch', CH); const f = await face(); return {c: CH, id: f && f.id}; },
  async unlock(b) { const f = await face(); if (!f) return {ok: true}; if (!await proven(b, f.pub).catch(() => false)) return {error: 'That was not recognised. Try again'}; TILL = 0; used(); return {ok: true}; },
  async faceon(b) { if (!await asked(b, 'webauthn.create', u8(b.auth)).catch(() => false) || !b.id || !b.pub) return {error: 'This device could not switch it on. Try again'}; FC = {id: String(b.id), pub: String(b.pub)}; await put('face', FC); used(); return {ok: true}; },
  async faceoff(b) { const f = await face(); if (f && !await proven(b, f.pub).catch(() => false)) return {error: 'That was not recognised, so it stays on'}; FC = null; await put('face', null); return {ok: true}; },
  async extras() { const s = await pushSub(); return {push: !!s, end: s && s.endpoint, face: !!await face()}; },
  async pushkey() { return await http('/functions/v1/push', {do: 'key'}, await access()); },
  async pushon(b) { const j = b.sub || {}, k = j.keys || {}; if (!await rest('rpc/push_on', {p_endpoint: j.endpoint, p_p256dh: k.p256dh, p_auth: k.auth, p_kind: b.kind || ''})) return {error: 'This device could not be added'}; return {ok: true}; },
  async pushoff() { AU = AU || await get('auth'); await access(); await pushOff(AU); return {ok: true}; },
  async pushtest() { const s = await pushSub(); if (!s) return {error: 'Switch it on first'}; const r = await http('/functions/v1/push', {title: 'ADK bot · test', detail: 'Messages from your bot arrive here ✓', page: 'dash', only: s.endpoint}, await access()); return r && r.sent ? {ok: true} : {error: 'The message could not be sent. Switch it off and on again'}; },
  async status() { AU = AU || await get('auth'); if (!AU) return {in: false}; if (await locked()) return {in: true, locked: true, email: AU.email}; let h = await host(), err; if (!h || Date.now() - seenAt > 5000) try { h = await look(); } catch (e) { if (e instanceof Out) return {in: false}; err = e.message; } if (!AU) return {in: false};
    let k = h && await token(h.dev), need; if (h && !k) try { const d = await hello(h); k = d.k; need = d.need_code; } catch (e) { h = null; } LAST = LAST || await get('last');
    let step, name; if (!h && !err && !HOSTS.length) try { const L = await own.docs(); if (!L.includes('settings')) { const p = ((await doc('profile')) || {}).data || {}; name = p.name; step = ['phone', 'gender', 'dob', 'nationality'].every(k => p[k]) ? 'ready' : 'about'; } } catch (e) {}   // made here, and no computer yet
    return {in: true, step, name, email: AU.email, net: !err, busy: !!err && navigator.onLine !== false, boss: await mine(), need, host: h && {dev: h.dev, name: h.name, ...h.info}, hosts: HOSTS.map(x => ({dev: x.dev, name: x.name, on: on(x), ago: Math.round(ago(x)), run: !!(x.info || {}).run, room: !!(x.info || {}).room})), last: LAST && LAST.t}; },
  /* the ADK server: a bot without a computer of your own */
  async room() { const r = await rest('rpc/room_me', {p_seen: 9e15}); return {...r, notices: undefined, email: (AU || {}).email}; },
  async roomjoin() { await rest('rpc/room_join', {}); return own.room(); },
  /* a login of its own for the bot, made while the password is still there. It waits on this device until the place is ready, so nobody types it twice */
  async roomready(b) { const email = AU.email, t = await http('/auth/v1/token?grant_type=password', {email, password: b.pw}); await put('forbot', {user: t.user.id, email, refresh: t.refresh_token}); return {ok: true}; },
  async roomstart(b) { const s = await rest('rpc/room_seat', {}); if (!s) return {error: 'Please log in'}; if (!s.pub) return {wait: s.wait}; let f = b.pw ? null : await get('forbot'); if (!b.pw && !(f && f.refresh)) return {pw: true};
    if (b.pw) try { await own.roomready(b); f = await get('forbot'); } catch (e) { if (e instanceof Off) throw e; return {error: e.message}; }
    const ok = await rest('rpc/room_box', {p_box: await lockFor(s.pub, JSON.stringify(f))}); await put('forbot', null); return ok ? {ok: true} : {error: 'The server did not take it. Try again'}; },
  async roomdo(b) { return {ok: await rest('rpc/room_want', {p_do: b.do})}; },
  async admin(b) { if (!/^(adm_[a-z]+|shelf_add)$/.test(b.f)) return {error: 'Unknown action'}; return {r: await rest('rpc/' + b.f, b.a || {})}; },
  async last() { LAST = LAST || await get('last'); return LAST ? {t: LAST.t, d: JSON.parse(new TextDecoder().decode(LAST.d))} : {}; },
  async device(b) { WANT = b.dev; NEXT = null; gen++; await forget(); await put('dev', b.dev); return {ok: true}; },
  async logout() { try { const h = await host(); if (h && await token(h.dev)) await Promise.race([api('/api/auth/logout', {}), new Promise(r => setTimeout(r, 4000))]); } catch (e) {} await leave(); return {ok: true}; },
  async doc(b, q) { return (await doc(q.get('n'))) || {}; },
  async docs() { return (await rest('bot_data?select=name')).map(x => x.name); },
  async watch(b) { for (let i = 0; i < 4; i++) { const d = await doc('watch'); if (!d) throw new Error('Your watchlist is not online yet'); const L = d.data[b.list]; if (!L || !L[b.symbol]) throw new Error('That symbol is no longer on the list'); if (b.remove) delete L[b.symbol]; else L[b.symbol].trading = !!b.on; if (await rest('rpc/put_doc', {p_name: 'watch', p_data: d.data, p_rev: d.rev, p_device: 'web'})) return {ok: true}; } throw new Error('It changed on another device at the same moment. Try again'); }
};
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (u.origin !== location.origin) return; const p = u.pathname, m = e.request.method;
  if (p.startsWith('/api/')) return e.respondWith((async () => { try { if (await locked()) return say({error: 'Locked'}, 423); if (m === 'GET') { if (e.request.headers.get('X-Old')) return await old(p + u.search) || new Response(null, {status: 204}); return back(p === '/api/state' || p === '/api/two/state' ? await state(p) : await once(p + u.search)); } const t = await e.request.text(); return back(await api(p, t ? JSON.parse(t) : {})); } catch (x) { return Response.error(); } })());
  if (p.startsWith(BASE + '_/')) return e.respondWith((async () => { try { const nm = p.slice(BASE.length + 2), f = own[nm]; if (!FREE.includes(nm) && await locked()) return say({locked: true}, 423); return say(await f(m === 'POST' ? await e.request.json() : {}, u.searchParams)); } catch (x) { return say({error: x instanceof Off ? 'There is no internet right now' : x instanceof Out ? 'Please log in' : x.message, off: x instanceof Off, out: x instanceof Out}); } })());
  if (p === BASE + 'ui') return e.respondWith((async () => { if (await locked()) return Response.redirect(BASE + '?locked'); return page('index.html').catch(() => Response.redirect(BASE + '?off')); })());
  if (LANG.test(p)) return e.respondWith(words(p.slice(1)).catch(() => Response.error()));
  if (/^\/[\w-]+\.(js|css|ico)$/.test(p)) return e.respondWith(page(p.slice(1)).catch(() => Response.error()));
  if (p.startsWith(BASE) && m === 'GET') { const f = p.slice(BASE.length); if (LANG.test(f)) return e.respondWith(words(f).catch(() => Response.error())); if (FILES.includes(f)) e.respondWith(caches.open(SHELL).then(c => c.match(BASE + f)).then(r => r || fetch(e.request))); }
});
