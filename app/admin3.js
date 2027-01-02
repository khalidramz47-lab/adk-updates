/* Admin, third part: how the three services are doing (server, database, updates) and the brokers */
'use strict';
ADM.css += `
  .adnt{display:flex;align-items:flex-end;gap:2px;height:96px;margin-top:12px}.adnt i{flex:1 1 0;min-width:0;border-radius:2px 2px 0 0;background:#34d399}.adnt i.w{background:#fbbf24}.adnt i.r{background:#f472b6}.adnt i.z{background:rgba(160,155,200,.25)}
  .adbk{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;margin-top:12px}.adbsg{grid-column:1/-1;display:grid;border-radius:12px;overflow:hidden;border:1px solid rgba(160,140,255,.3)}.adbsg:empty{display:none}.adm .adbsg button{display:flex;justify-content:space-between;gap:12px;border:0;border-radius:0;border-top:1px solid rgba(160,140,255,.14);background:rgba(140,130,255,.08);min-height:44px;font-weight:500;font-size:14px;text-align:start}.adm .adbsg button:first-child{border-top:0}.adbsg small{opacity:.65;font-weight:400}
  .adbr{border-top:1px solid rgba(160,140,255,.16)}.adbr>div:first-child{display:flex;gap:10px;align-items:center}.adm .adbr [data-bo]{flex:1;min-width:0;display:flex;justify-content:space-between;gap:12px;align-items:center;border:0;background:none;padding:12px 0;min-height:52px;font-size:15px;font-weight:600;text-align:start;box-shadow:none}.adbr [data-bo] span{font-weight:400;font-size:13px;opacity:.75;white-space:nowrap}.adm .adbr [data-bi]{flex:none;width:38px;height:38px;padding:0;border-radius:50%;justify-content:center;font:italic 700 16px Georgia,serif}.adm .adbr [aria-expanded=true][data-bi]{background:linear-gradient(90deg,#8b6bff,#6d4bff);color:#fff}.adbx{padding:0 0 14px}
  .adsc{display:grid;grid-template-columns:1fr 1fr;gap:14px}.adm .adsc .ac{display:block;text-align:start;padding:16px 18px;border-radius:18px;font-weight:400;background:rgba(255,255,255,.06)}.adsc b{display:block;font-size:26px;line-height:1.25}.adsc span{font-size:13px;opacity:.85}.adsc small{display:block;font-size:12px;opacity:.65;margin-top:4px}.adm .adsw{color:#fbbf24}body.light .adm .adsw{color:#b45309}
  .adspd .dial{display:block;width:min(300px,100%);margin:6px auto 0}.adspd .cs{font-size:12.5px;opacity:.75}.adcl{margin-top:12px}.adcl>small{font-size:12px;opacity:.65}.adcs{padding:12px 14px;border-radius:13px;background:rgba(140,130,255,.13);margin-top:7px}.adcs b{display:block;font-size:14.5px}.adcs span{display:block;font-size:13px;opacity:.85;margin-top:3px}.adcs.m{padding:9px 14px}.adcs.m b{font-size:13.5px}
  .adld{display:flex;gap:14px;align-items:center}.adld>i{flex:none;width:30px;height:30px;border-radius:50%;border:3px solid rgba(160,140,255,.25);border-top-color:#a78bfa;animation:aduspin .9s linear infinite}`;
{
  /* name | words its server names begin with | country of the head office | who watches over it | website. "x": looked up on 2 January 2027, the others are from general knowledge */
  const LIST = `CFI|cfi|Cyprus and United Arab Emirates|FCA, CySEC, DFSA, SCA, FSCA and more|cfi.trade|x
Exness|exness|Cyprus|FCA, CySEC, FSCA, CMA Kenya, FSA Seychelles and more|exness.com|x
Octa|octafx,octa|Comoros|CySEC, MISA, FSCA (one review doubts the FSCA license)|octafx.com|x
MetaQuotes|metaquotes|Cyprus|No broker: this is the maker of MT5. Only practice accounts|metaquotes.net|x
IC Markets|icmarkets,icmarketssc,icmarketseu|Australia|ASIC, CySEC, SCB, FSA Seychelles|icmarkets.com|x
Vantage|vantage|Australia|ASIC, FSCA, CIMA, VFSC|vantagemarkets.com|x
Tickmill|tickmill|United Kingdom|FCA, CySEC and more|tickmill.com|x
Pepperstone|pepperstone|Australia|ASIC, FCA, CySEC, DFSA, BaFin|pepperstone.com
XM|xm,xmglobal,xmtrading|Cyprus|CySEC, ASIC, DFSA, FSC Belize|xm.com
FP Markets|fpmarkets,firstprudential|Australia|ASIC, CySEC|fpmarkets.com
HFM|hfm,hfmarkets,hotforex|Cyprus|CySEC, FCA, DFSA, FSCA|hfm.com
FxPro|fxpro|United Kingdom|FCA, CySEC, FSCA, SCB|fxpro.com
FXTM|fxtm,forextime|Mauritius|FSC Mauritius|forextime.com
AvaTrade|avatrade,ava|Ireland|CBI, ASIC, FSCA, JFSA|avatrade.com
Admirals|admirals,admiralmarkets|Estonia|FCA, CySEC, EFSA|admiralmarkets.com
RoboForex|roboforex|Belize|FSC Belize|roboforex.com
Axi|axi,axicorp|Australia|ASIC, FCA|axi.com
Eightcap|eightcap|Australia|ASIC, FCA, CySEC, SCB|eightcap.com
ThinkMarkets|thinkmarkets|Australia|ASIC, FCA, CySEC, FSCA|thinkmarkets.com
BlackBull Markets|blackbull,blackbullmarkets|New Zealand|FMA New Zealand|blackbull.com
ActivTrades|activtrades|United Kingdom|FCA|activtrades.com
CMC Markets|cmc,cmcmarkets|United Kingdom|FCA, ASIC|cmcmarkets.com
Capital.com|capital,capitalcom|Cyprus|CySEC, FCA, ASIC, SCA|capital.com
Swissquote|swissquote|Switzerland|FINMA|swissquote.com
Dukascopy|dukascopy|Switzerland|FINMA|dukascopy.com
OANDA|oanda|United States|CFTC and NFA, FCA, ASIC|oanda.com
FOREX.com|forexcom,forex.com,gaincapital|United States|CFTC and NFA, FCA|forex.com
Fusion Markets|fusionmarkets,fusion|Australia|ASIC, VFSC|fusionmarkets.com
Global Prime|globalprime|Australia|ASIC|globalprime.com
GO Markets|gomarkets|Australia|ASIC, CySEC|gomarkets.com
ACY Securities|acy|Australia|ASIC|acy.com
Alpari|alpari|||alpari.com
Amarkets|amarkets|||amarkets.com
ATFX|atfx|United Kingdom||atfx.com
Bybit|bybit,infra|||bybit.com
BDSwiss|bdswiss|||bdswiss.com
Blueberry Markets|blueberry,blueberrymarkets|Australia||blueberrymarkets.com
Capital Index|capitalindex|||capitalindex.com
CPT Markets|cptmarkets|||cptmarkets.com
CXM|cxm|||cxm.com
D Prime|dooprime,dprime|||dprime.com
Deriv|deriv|||deriv.com
Doto|doto|||doto.com
Dominion Markets|dominion,dominionmarkets|||dominionmarkets.com
Darwinex|darwinex,tradeslide|Spain and United Kingdom||darwinex.com
EBC|ebc,ebcfinancial|||ebc.com
easyMarkets|easymarkets|||easymarkets.com
Earn|earn|||
Elev8|elev8|||
Equiti|equiti|United Arab Emirates||equiti.com
Errante|errante|||errante.com
ETO Markets|etomarkets|||etomarkets.com
EC Markets|ecmarkets|||ecmarkets.com
EverestCM|everest|||
Fintokei|fintokei|||fintokei.com
FBS|fbs|||fbs.com
FTMO|ftmo|Czech Republic|Prop firm, no broker|ftmo.com
FundedNext|fundednext|United Arab Emirates|Prop firm, no broker|fundednext.com
FundingPips|fundingpips|United Arab Emirates|Prop firm, no broker|fundingpips.com
The5ers|fivepercentonline,the5ers|Israel|Prop firm, no broker|the5ers.com
FXCM|fxcm|United Kingdom||fxcm.com
FXCC|fxcc|||fxcc.com
FXGT|fxgt|||fxgt.com
FxGrow|fxgrow|||fxgrow.com
Fxview|fxview|||fxview.com
FXGlobe|fxglobe|||fxglobe.com
GBE brokers|gbe,gbebrokers|Germany||gbebrokers.com
GTCFX|gtc,gtcfx,gtcglobal|||gtcfx.com
Headway|headway|||hw.site
Hantec Markets|hantec,hantecmarkets|United Kingdom||hmarkets.com
HYCM|hycm|||hycm.com
IFC Markets|ifcmarkets|||ifcmarkets.com
IG|ig|United Kingdom||ig.com
InstaForex|instaforex,insta|||instaforex.com
IronFX|ironfx|||ironfx.com
IUX|iux|||iux.com
JMarkets|jmarkets|||
JustMarkets|justmarkets,justforex|||justmarkets.com
KCM Trade|kcm,kcmtrade|||kcmtrade.com
Key to Markets|keytomarkets|||keytomarkets.com
Kot4x|kot4x|||
Libertex|libertex|Cyprus||libertex.com
LiteFinance|litefinance,liteforex|||litefinance.org
LMAX|lmax|United Kingdom||lmax.com
M4Markets|m4markets|||m4markets.com
Markets.com|marketscom|||markets.com
MEX Atlantic|mex,mexatlantic|||
Mitrade|mitrade|Australia||mitrade.com
Moneta Markets|monetamarkets,moneta|||monetamarkets.com
MultiBank|multibank,mbg|United Arab Emirates||multibankfx.com
Naga|naga|||naga.com
NordFX|nordfx|||nordfx.com
Ox Securities|ox,oxsecurities|Australia||oxsecurities.com
Orbex|orbex|||orbex.com
One Royal|oneroyal,royal|||oneroyal.com
Phillip Securities|phillip|Singapore||
PU Prime|puprime,pacificunion|||puprime.com
Purple Trading|purple,purpletrading|||purple-trading.com
Scope Markets|scope,scopemarkets|||scopemarkets.com
Skilling|skilling|||skilling.com
SquaredFinancial|squared,squaredfinancial|||squaredfinancial.com
Startrader|startrader|||startrader.com
Taurex|taurex,zenfinex|||tradetaurex.com
Titan FX|titanfx|||titanfx.com
TMGM|tmgm,trademax|Australia||tmgm.com
TNFX|tnfx|||tnfx.co
Trade Nation|tradenation|United Kingdom||tradenation.com
Trading.com|tradingcom|||trading.com
Tradeview Markets|tradeview|||tradeviewforex.com
Traders Trust|traderstrust,ttcm|||traders-trust.com
Ultima Markets|ultima,ultimamarkets|||ultimamarkets.com
UnitedPips|unitedpips|||unitedpips.com
Valetax|valetax|||valetax.com
ValuTrades|valutrades|United Kingdom||valutrades.com
VT Markets|vtmarkets|||vtmarkets.com
Weltrade|weltrade|||weltrade.com
Windsor Brokers|windsor,windsorbrokers|Cyprus||windsorbrokers.com
WM Markets|wmmarkets|||
XS|xs,xscom|||xs.com
Xtrade|xtrade|||xtrade.com
ZFX|zfx,zeal|||zfx.com
Zero Markets|zeromarkets|||zeromarkets.com`.split('\n').map(l => { const [n, k, c, r, w, x] = l.split('|'); return {n, k: k.split(','), c, r, w, x: !!x}; });
  /* what we know about trading by a program there, from reviews and from our own people */
  const BOTS = {CFI: 'Reviews say yes. But CFI refused the orders of the bot on three real accounts here (code 10026), on one it was fine. The person has to ask CFI to switch on "algo trading" for the account.', Exness: 'Yes. Bots here trade on it. Cent accounts are only for MT4, so they do not work here.', Octa: 'Not clear: one review says yes, another says no. Ask Octa first.', MetaQuotes: 'Yes, with practice money.', 'IC Markets': 'Yes, reviews recommend it for bots.', FTMO: 'Each prop firm has its own rules for bots. Read them first.', FundedNext: 'Each prop firm has its own rules for bots. Read them first.', FundingPips: 'Each prop firm has its own rules for bots. Read them first.', The5ers: 'Each prop firm has its own rules for bots. Read them first.'};
  const key = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''), html2 = ADM.html, tap2 = ADM.tap, start2 = ADM.start, load2 = ADM.load, draw2 = ADM.draw, day = t => new Date(t * 1000).toLocaleString('en-GB', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'});
  ADM.TABS.push(['brk', 'Brokers'], ['sub', 'Subscriptions'], ['inv', 'Invite code'], ['msg', 'Messages']); { const O = ['over', 'people', 'alarm', 'hist', 'stats', 'help', 'msg', 'sub', 'inv', 'strat', 'brk', 'ai', 'srv', 'diary']; ADM.TABS.sort((a, b) => O.indexOf(a[0]) - O.indexOf(b[0])); }
  const days = n => n === 1 ? '1 day' : n + ' days', date = t => new Date(t * 1000).toLocaleDateString('en-GB', {day: 'numeric', month: 'short'});
  Object.assign(ADM, {
    net: null, br: null, BL: LIST,
    /* ---- which broker belongs to a server name: Exness-MT5Real33 is Exness ---- */
    bof(s) { const a = key(String(s).split('-')[0]), all = key(s); let best = null, n = 0; LIST.forEach(b => [...b.k, key(b.n)].forEach(k => { if (k.length > n && (a === k || a.replace(/(mt5)?\d+$/, '') === k || all === k || k.length > 3 && all.startsWith(k))) { best = b; n = k.length; } })); return best ? best.n : String(s).split('-')[0].replace(/(MT5|\d+)$/i, '') || String(s); },
    bgroup() { const B = this.br, M = {}, get = n => M[n] = M[n] || {n, s: new Set(), u: []};
      B.servers.forEach(([s]) => get(this.bof(s)).s.add(s)); B.added.forEach(([s]) => get(this.bof(s))); let hid = 0;
      this.d.users.forEach(u => { const p = u.peek, a = p && p.acc; if (!p) { if (u.room) hid++; return; } if (!a || !a.server || a.kind === 'paper') return; const g = get(this.bof(a.server)); g.s.add(a.server); g.u.push(u); }); return {hid, L: Object.values(M).sort((a, b) => b.u.length - a.u.length || a.n.localeCompare(b.n))}; },
    brokers() {
      const B = this.br; if (!B) return '<div class="ac"><div class="adld"><i></i><b>Loading the brokers…</b></div></div>'; const e = this.e, {L, hid} = this.bgroup(), s = this.d.servers.find(s => s.ago != null && s.ago < 180), f = s && (s.info || {}).found, at = q => +String(q || '').split('|')[1] || 0, look = s && s.find && !(f && f.q === s.find && !f.busy), fresh = f && !f.busy && Date.now() / 1000 - at(f.q) < 900;
      const state = look ? `<div class="ac" role="status"><div class="adld"><i></i><div><b>Looking for ${e(s.find.split('|')[0])}…</b><p>This takes about one minute. You can leave this page, it goes on.</p></div></div></div>` : fresh ? `<div class="ac" role="status"><b class="${f.res === 'none' ? 'adn' : 'adp'}">${f.res === 'none' ? e(f.name) + ' was not found' : e(f.name) + (f.res === 'new' ? ' is added ✓' : ' was there already ✓')}</b>${f.res === 'none' ? `<p>${f.err ? e(f.err) : 'Check the name. Write it as in MT5.'}</p>` : ''}</div>` : '';
      return `<div class="ac"><h2>Brokers</h2><p>Type a broker and press Add. After that everybody can log in with it.</p><div class="adbk"><input id="adbq" maxlength="40" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Name of the broker" aria-label="Name of the broker"><button class="y" data-badd ${s && !look ? '' : 'disabled'}>Add broker</button><div class="adbsg" id="adbs"></div></div>${s ? '' : '<p style="margin-top:10px">The server does not answer now. A broker can be added when it is back.</p>'}</div>${state}
        <div class="ac"><h2>Added brokers <span class="t ado">${L.length}</span></h2>${L.map(b => this.brow(b)).join('') || '<p class="admt">None yet.</p>'}${hid ? `<p style="margin-top:12px;font-size:12px">${hid} ${hid === 1 ? 'person has' : 'people have'} not allowed you to see the account.</p>` : ''}</div>`; },
    brow(b) { const e = this.e, o = this.open.bo === b.n, i = this.open.bi === b.n, n = b.u.length, w = LIST.find(x => x.n === b.n) || {};
      return `<div class="adbr"><div><button data-bo="${e(b.n)}" aria-expanded="${o}"><b>${e(b.n)}</b><span>${n} ${n === 1 ? 'account' : 'accounts'} ${o ? '▴' : '▾'}</span></button><button data-bi="${e(b.n)}" aria-expanded="${i}" aria-label="About ${e(b.n)}">i</button></div>
        ${i ? `<div class="adbx">${this.rows([['Head office', e(w.c || 'Not known')], ['Watched by', e(w.r || 'Not known')], ['Website', w.w ? `<a href="https://${e(w.w)}" target="_blank" rel="noopener" style="color:inherit">${e(w.w)}</a>` : 'Not known'], ['Trading by bots', `<span style="font-weight:400">${e(BOTS[b.n] || 'Not known. Ask the broker first.')}</span>`], ['Server names that worked', [...b.s].map(e).join('<br>') || 'None yet']])}<p style="margin-top:8px;font-size:12px">${w.x ? 'Looked up on the internet on 2 January 2027. Not advice.' : w.n ? 'From general knowledge, not checked. Look at the website of the broker.' : 'This broker is not in the list of ADK, so there are no details.'}</p></div>` : ''}
        ${o ? `<div class="adbx">${n ? b.u.map(u => { const a = u.peek.acc; return `<button class="adneed" data-user="${u.id}"><i style="background:${this.live(u.peek) && u.peek.mt5 ? '#34d399' : '#f472b6'}"></i><span style="flex:1"><b>${e(u.name)}</b> #${e(a.login)}<br><small style="opacity:.7">${e(a.server)} · ${{demo: 'Demo', live: 'Real', prop: 'Prop firm'}[a.kind] || ''} · ${this.live(u.peek) && u.peek.mt5 ? 'connected' : 'not connected'}</small></span></button>`; }).join('') : '<p>Nobody uses it now.</p>'}</div>` : ''}</div>`; },
    bsug() { const i = document.getElementById('adbq'), b = document.getElementById('adbs'); if (!i || !b) return; const q = key(i.value), have = new Set([...this.br.added, ...this.br.servers].map(x => this.bof(x[0]))); b.innerHTML = q ? LIST.map(x => ({x, p: key(x.n).startsWith(q) ? 0 : x.k.some(k => k.startsWith(q)) ? 1 : q.length > 2 && key(x.n).includes(q) ? 2 : 9})).filter(r => r.p < 9).sort((a, c) => a.p - c.p).slice(0, 7).map(({x}) => `<button data-bpick="${this.e(x.n)}"><span>${this.e(x.n)}</span><small>${have.has(x.n) ? 'Added ✓' : this.e(x.c || '')}</small></button>`).join('') || '<button disabled><small>Not in the list. You can add it with its full name.</small></button>' : ''; },
    /* ---- the three services ---- */
    dot: (c, t) => `<span class="t ad${c}">${t}</span>`,
    dbBox() { const N = this.net, e = this.e, H = this.open.nh || 1, pick = `<div class="adfs">${[[1, '60 minutes'], [24, '24 hours'], [168, '7 days']].map(([k, l]) => `<button data-nh="${k}" aria-pressed="${H === k}">${l}</button>`).join('')}</div>`, head = (s, t) => `<div class="ac"><h2>Database: Supabase ${s}</h2><p>It keeps the accounts, and carries the questions of your phone to your bot and back.</p>${t}</div>`;
      if (!N) return head('', '<p style="margin-top:10px">One moment…</p>'); if (N.old) return head(this.dot('o', 'Waits for the update'), ''); const l = N.last, bars = N.bars, sum = k => bars.reduce((a, b) => a + (b[k] || 0), 0), q = sum(1), asks = sum(2), bad = sum(3), max = Math.max(1, ...bars.map(b => b[1] || b[2] || 0)), old = !l || N.seen > 300, S = old ? this.dot('w', 'No numbers from the server') : l[2] && l[2] >= l[1] / 2 ? this.dot('r', 'Not answering') : l[2] || l[3] > 1500 ? this.dot('w', 'Slow') : this.dot('g', 'Good');
      const T = {}; bars.forEach(b => { T[b[0]] = b; }); const n = {1: 60, 24: 48, 168: 56}[N.hours], end = Math.floor(Date.now() / 1000 / N.step) * N.step, B = Array.from({length: n}, (_, i) => { const t = end - (n - 1 - i) * N.step, b = T[t]; return b ? `<i class="${b[3] > b[2] * .2 ? 'r' : b[3] || b[4] > 1500 ? 'w' : ''}" style="height:${Math.max(4, (b[1] || b[2]) / max * 100)}%" title="${this.when(t)} · ${b[1] || b[2]} questions${b[3] ? ', ' + b[3] + ' failed' : ''}"></i>` : '<i class="z" style="height:3%"></i>'; }).join('');
      const sv = N.saved || {}, age = N.saved_at ? Date.now() / 1000 - N.saved_at : null;
      return head(S, `${pick}<div class="adnt" role="img" aria-label="Questions over time">${B}</div><div class="adxl"><span>${{1: '60 minutes ago', 24: '24 hours ago', 168: '7 days ago'}[N.hours]}</span><span>now</span></div>${this.rows([['Questions', (q || asks).toLocaleString('en-US')], ['Success', asks ? (100 - bad / asks * 100).toFixed(bad ? 1 : 0) + '%' + (bad ? `<br><small>${bad} failed</small>` : '') : '—'], ['Answer time now', l && !old ? l[3] + ' ms' : '—'], ['Size', `${Math.round(N.size / 1048576)} MB <small>of 500 MB in the free plan</small>`], ['Last change', N.change ? `${e(N.change[0])}<br><small>${day(N.change[1])}</small>` : '—'], ['Last copy', age == null ? 'None yet<br><small>The first one comes by itself</small>' : `<span class="${age > 30 * 3600 || sv.ok === false ? 'adn' : 'adp'}">${day(N.saved_at)}</span><br><small>${sv.ok === false ? 'The newest try did not work: ' + e(sv.err || '') : sv.mb + ' MB, locked, on Contabo. 7 nights are kept'}</small>`]])}<div class="ab" style="margin-top:10px"><button data-code>Show recovery code</button></div>`); },
    /* ---- how fast an answer comes for everybody together, what makes it slow, and what to do ---- */
    spd() { const N = this.net, s = this.d.servers.find(x => x.ago != null), P = N && N.hub && N.hub.sp, n = id => (this.d.users.find(u => u.id === id) || {}).name || 'A bot', sec = v => (v < .1 ? '<0.1' : v.toFixed(1)) + ' s'; if (!N) return null; if (!s || s.ago > 180) return {v: 99, none: 1, L: [['The server does not answer' + (s ? ', last sign ' + this.ago(s.ago) : ''), 'Look in the Contabo panel. Restart it there only when it stays silent for 10 minutes']]}; if (!P) return {wait: 1};
      const l = N.last || [], db = (l[3] || 0) / 1000, v = P.all != null ? P.all : db * 2 + P.bot, L = [], add = (w, c, d) => L.push([c, d, w]), fail = l[1] ? l[2] / l[1] : 0;
      if (fail > .03) add(20 + fail * 50, `Supabase did not answer ${l[2]} of ${l[1]} questions`, 'Wait 10 minutes. If it happens often, upgrade Supabase to Pro'); else if (db > .7) add(db * 5, `Supabase answers slowly (${sec(db)})`, 'Wait 10 minutes. If it happens often, upgrade Supabase to Pro');
      if (P.cpu > 85) add(P.cpu / 10, `The server works too hard (processor ${P.cpu}%)`, 'Stop long backtests. If it stays like this, rent a bigger server'); if (P.ram > 90) add(P.ram / 11, `The memory of the server is nearly full (${P.ram}%)`, 'Restart the bot that uses the most, see Details below. If it stays like this, rent more memory');
      const G = (P.gone || []).filter(id => { const u = this.d.users.find(x => x.id === id), r = u && u.room; return r && r.want === 'run' && r.state === 'run'; }); if (G.length) add(7, G.length === 1 ? `The bot of ${n(G[0])} does not answer` : `${G.length} bots do not answer: ${G.slice(0, 4).map(n).join(', ')}`, 'It repairs itself in a few minutes. If not, restart it on the page People'); else if (P.slow && P.slow[1] > 1.5) add(P.slow[1] * 2, `The bot of ${n(P.slow[0])} is slow (${sec(P.slow[1])})`, 'Restart this bot on the page People');
      if (!L.length && P.bot > 1.5) add(1, `The bots need long for an answer (${sec(P.bot)})`, 'Many people use the app, or big pages are open. It gets better by itself'); if (!L.length && v > 2.5) add(1, `Questions wait ${sec(P.wait)} until the server takes them`, 'This is normal for the first look after a quiet time. Look again in a minute'); L.sort((a, b) => b[2] - a[2]); return {v, L, P, db, old: Date.now() / 1000 - P.t > 300}; },
    spdBox(all) { const x = this.spd(), e = this.e, head = (s, h) => `<div class="ac adspd"><h2>Speed of all bots ${s}</h2>${h}</div>`; if (!x) return head('', '<p style="margin-top:10px">One moment…</p>'); if (x.wait) return head(this.dot('o', 'Waits for numbers'), '<p style="margin-top:10px">The first numbers come about a minute after the update.</p>');
      const v = x.v, i = x.none ? 3 : v < 1 ? 0 : v < 2.5 ? 1 : v < 5 ? 2 : 3, W = ['Fast', 'Normal', 'Slow', 'Very slow'], A = [0, 1, 2.5, 5, 10], pos = x.none ? 98 : Math.max(2, Math.min(98, i * 25 + (Math.min(v, 10) - A[i]) / (A[i + 1] - A[i]) * 25)), t = x.none ? 'No answer' : v < .1 ? '<0.1 s' : v.toFixed(1) + ' s', sub = x.none ? 'Nobody can reach a bot now' : x.P.n ? `How long ${x.P.n === 1 ? 'the last answer' : `the last ${x.P.n} answers`} took` : 'Nobody asks now, worked out from the parts', col = ['#34d399', '#22d3ee', '#fbbf24', '#fb7185'];
      const row = ([c, d], k) => `<div class="adcs ${k ? 'm' : ''}"><b>${e(c)}</b><span>→ ${e(d)}</span></div>`;
      return head(x.old ? this.dot('w', 'Old numbers') : this.dot('ggwr'[i], x.none ? 'No answer' : W[i]), `${typeof RSK !== 'undefined' ? RSK.dial(pos, t, sub, W.map((w, k) => [w, col[k]])) : `<p style="font-size:30px;font-weight:700;opacity:1;color:${col[i]};margin-top:8px">${t}</p><p>${sub}</p>`}<div class="adcl"><small>${x.L.length ? i < 2 && !x.none ? 'Look at this' : 'What makes it slow' : ''}</small>${x.L.map(row).join('') || row(['All is well', 'Nothing to do ✓'], 0)}</div>${all && x.P ? this.rows([['Supabase, one answer', Math.round(x.db * 1000) + ' ms'], ['Until the server takes a question', x.P.n ? x.P.wait.toFixed(1) + ' s' : '—'], ['The bots', x.P.bot < .1 ? '<0.1 s' : x.P.bot.toFixed(1) + ' s'], ['Processor and memory', `${x.P.cpu}% · ${x.P.ram}%`]]) : ''}<p style="font-size:12px;margin-top:10px">From Supabase to the bots and back, new every minute. The internet of a person is not in it.</p>`); },
    hubBox() { const N = this.net, h = N && N.hub, e = this.e, v = s => s ? `${e(s)}<br><small>${(d => new Date(d).toLocaleString('en-GB', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}))(s.replace(/^(\d{4})(\d\d)(\d\d)\.(\d\d)(\d\d)(\d\d)$/, '$1-$2-$3T$4:$5:$6'))}</small>` : '—', head = (s, t) => `<div class="ac"><h2>Updates and app page: GitHub ${s}</h2><p>New versions of the bot come from here, and the page you open on your phone.</p>${t}</div>`; if (!h) return head('', '<p style="margin-top:10px">One moment…</p>');
      const s = this.d.servers.find(x => (x.info || {}).v) || {info: {}}, nw = s.info.new; return head(!h.app ? this.dot('r', 'App page does not open') : h.ok ? this.dot('g', 'Good') : this.dot('w', 'Updates not reachable'), this.rows([['Newest version', v(nw || s.info.v || h.mine)], ['On your server', nw ? `${e(s.info.v)}<br><small class="adn">an update waits for you</small>` : 'The newest ✓'], ['App page', h.app ? 'Opens ✓' : '<span class="adn">Does not open</span>'], ['Checked', day(h.t)]])); },
    srvHead(t) { return t.replace(/<h2>How loaded is ([^<]*)\? /g, '<h2>Server: Contabo ').replace(/(<h2>Server: Contabo .*?<\/h2>)/g, '$1<p>This computer runs day and night. All bots and their MT5 work here.</p>'); },
    async netLoad() { if (this.netB) return; this.netB = 1; try { const r = await this.call('adm_net', {p_hours: this.open.nh || 1}); this.net = r && r.bars ? r : this.net || {old: 1}; } catch (e) { /* the next time */ } this.netB = 0; this.netT = Date.now(); },
    async load() { const T = this.open.tab; if ((T === 'srv' || (!T || T === 'over') && this.own()) && Date.now() - (this.netT || 0) > 25000) await this.netLoad(); if (T === 'brk') { try { const r = await this.call('adm_brokers', {}); if (r && !r.error) this.br = r; } catch (e) { /* the next time */ } } return load2.call(this); },
    /* ---- subscriptions: nobody pays yet, the days only count ---- */
    subs() { const s = this.sb; return s ? this.d.users.filter(u => s.people[u.id] && (u.state === 'ok' || u.state === 'pause')).map(u => { const p = s.people[u.id]; return {u, p, d: Math.ceil((p.until - s.now) / 86400)}; }).sort((a, b) => a.p.until - b.p.until) : null; },
    sdot: d => d <= 0 ? 'r' : d <= 7 ? 'w' : 'g',
    sline(x, due) { const {u, p, d} = x; return `<button class="adpn" data-sus="${u.id}"><span class="adpa">${this.e((u.name || '?')[0].toUpperCase())}<i class="${this.sdot(d)}"></i></span><span class="adpm"><b>${this.e(u.name)}</b><small>${due ? (d <= 0 ? 'Ended on ' : 'Until ') + date(p.until) : p.renewed ? `Renewed ${date(p.renewed)}` : 'First period'}</small></span><span class="adpv">${due ? d <= 0 ? '<span class="adn">Over</span>' : days(d) : date(p.until)}<small>${due ? '' : d <= 0 ? '<span class="adn">over</span>' : days(d) + ' left'}</small></span></button>`; },
    subCards() { const L = this.subs(); if (!L) return ''; const over = L.filter(x => x.d <= 0).length, next = L.find(x => x.d > 0), same = next ? L.filter(x => date(x.p.until) === date(next.p.until)).length : 0, ren = L.filter(x => x.p.renewed).length;
      return `<div class="adsc"><button class="ac" data-sul="all"><b>${L.length}</b><span>${L.length === 1 ? 'Subscriber' : 'Subscribers'} ›</span><small>${ren} renewed · ${L.length - ren} in the first period</small></button><button class="ac" data-sul="due"><b class="${over ? 'adn' : next && next.d <= 7 ? 'adsw' : ''}">${over || (next ? days(next.d) : '—')}</b><span>${over ? 'Over' : 'Next one is due in'} ›</span><small>${over && next ? `next: ${days(next.d)}, ${same} ${same === 1 ? 'person' : 'people'}` : next ? `${same} ${same === 1 ? 'person' : 'people'} on ${date(next.p.until)}` : 'Nobody'}</small></button></div>`; },
    subPage() { const s = this.sb, L = this.subs(); if (!L) return '<div class="ac"><div class="adld"><i></i><b>Loading…</b></div></div>'; const F = {all: () => true, due: x => x.d > 0 && x.d <= 7, over: x => x.d <= 0, first: x => !x.p.renewed, ren: x => !!x.p.renewed}, k = this.open.sf || 'all', c = f => L.filter(F[f]).length, M = L.filter(F[k]);
      return `<div class="adp3">${[['all', 'Subscribers'], ['due', 'Due in 7 days'], ['over', 'Over']].map(([f, l]) => `<button data-sf="${f}" aria-pressed="${k === f}"><b class="${f !== 'all' && c(f) ? f === 'over' ? 'adn' : 'adsw' : ''}">${c(f)}</b><span>${l}</span></button>`).join('')}</div>
        <div class="ac"><h2>Subscriptions</h2><p>After the end a bot opens no new trades. Your own never ends.</p><div class="adfs">${[['first', 'First period'], ['ren', 'Renewed']].map(([f, l]) => `<button data-sf="${k === f ? 'all' : f}" aria-pressed="${k === f}">${l} ${c(f)}</button>`).join('')}</div><div style="margin-top:8px">${M.map(x => this.sline(x, true)).join('') || '<p class="admt">Nobody.</p>'}</div></div>
        <div class="ac"><h2>Price and length</h2><p>Nobody pays yet. Everybody renews for free with the invite code, and sees this price crossed out.</p><div class="adus"><label>A period is<select id="adsm">${[1, 2, 3, 6, 12, 24].concat([1, 2, 3, 6, 12, 24].includes(s.months) ? [] : [s.months]).map(m => `<option value="${m}" ${m === s.months ? 'selected' : ''}>${m === 12 ? '1 year' : m === 24 ? '2 years' : m === 1 ? '1 month' : m + ' months'}</option>`).join('')}</select></label><label>Crossed price<input id="adsp" data-usf maxlength="20" value="${this.e(s.price)}"></label></div><div class="ab" style="margin-top:12px"><button data-subsave>Save</button></div></div>`; },
    subSheet() { const L = this.subs(); if (!L) return ''; const one = this.open.sus && L.find(x => x.u.id === this.open.sus), k = this.open.sul, box = (t, h) => `<div id="adsh" data-shx><div class="adm" role="dialog" aria-modal="true" aria-label="${t}">${h}</div></div>`, x = '<button data-sux aria-label="Close">✕</button>';
      if (one) { const {u, p, d} = one; return box(this.e(u.name), `<div class="adsx"><span class="adpa">${this.e((u.name || '?')[0].toUpperCase())}<i class="${this.sdot(d)}"></i></span><div><h2>${this.e(u.name)}</h2><p>${d <= 0 ? 'Ended' : days(d) + ' left'}</p></div>${x}</div>${this.rows([[d <= 0 ? 'Ended on' : 'Until', date(p.until) + ' ' + new Date(p.until * 1000).getFullYear()], ['Renewed', p.renewed ? date(p.renewed) + (p.n ? ' · ' + p.n + (p.n === 1 ? ' time' : ' times') : '') : 'Not yet'], ['Member since', date(u.joined)], ['Pays', 'Nothing, free']])}<div class="ab adsb"><button class="y" data-subdo="on|${u.id}">${d <= 0 ? 'Activate' : 'Add a period'}</button><button data-subday="${u.id}">Edit date</button><button data-user="${u.id}">Details</button>${d > 0 ? `<button class="n" data-subdo="off|${u.id}">Cancel</button>` : ''}</div>`); }
      if (!k) return ''; const M = k === 'all' ? L.slice().sort((a, b) => (a.u.name || '').localeCompare(b.u.name || '')) : L; return box('Subscribers', `<div class="adsx"><div><h2>${k === 'all' ? 'Subscribers' : 'Who is due next'}</h2><p>${L.length} ${L.length === 1 ? 'person' : 'people'}</p></div>${x}</div><div>${M.map(q => this.sline(q, k === 'due')).join('') || '<p class="admt">Nobody.</p>'}</div><div class="ab" style="margin-top:14px"><button class="y" data-tab="sub">Open Subscriptions</button></div>`); },
    /* ---- messages to everybody ---- */
    msgPage() { const e = this.e, N = this.d.notices || [], ch = this.open.mch, U = this.d.users.filter(u => !u.admin && (u.state === 'ok' || u.state === 'pause')), to = this.mto;
      return `<div class="ac"><h2>Write a message</h2><p>It comes in the bell of the bot, and on phones with messages switched on.</p><div style="display:grid;gap:9px;margin-top:12px"><input id="amt" maxlength="120" placeholder="Title" aria-label="Title"><textarea id="amd" rows="4" maxlength="600" placeholder="Your message" aria-label="Your message"></textarea></div><div class="adfs"><button data-mall aria-pressed="${!ch}">Everybody</button><button data-mch aria-pressed="${!!ch}">Choose people${ch && to.size ? ' · ' + to.size : ''}</button></div>${ch ? `<div class="adfs">${U.map(u => `<button data-mto="${u.id}" aria-pressed="${to.has(u.id)}">${e(u.name)}</button>`).join('')}</div>` : ''}<div class="ab" style="margin-top:14px"><button class="y" data-mgo>Look and send</button></div></div>
        <div class="ac"><h2>Last sent messages</h2><p>The last 10 messages to everybody.</p>${N.map((n, i) => `<div class="adbr"><div><button data-mo="${i}" aria-expanded="${this.open.mo === i}"><b style="min-width:0;overflow:hidden;text-overflow:ellipsis;${this.open.mo === i ? '' : 'white-space:nowrap'}">${e(n.title)}</b><span>${day(n.at)}</span></button></div>${this.open.mo === i ? `<div class="adbx"><p style="white-space:pre-wrap;opacity:.9;font-size:13.5px">${e(n.detail || 'No text, only the title.')}</p><div class="ab" style="margin-top:12px"><button data-mag="${i}">Send again</button></div></div>` : ''}</div>`).join('') || '<p class="admt">None yet.</p>'}</div>`; },
    mgo() { const V = i => document.getElementById(i).value.trim(), t = V('amt'), m = V('amd'), ids = this.open.mch ? [...this.mto] : null; if (!t) return this.toast('Type a title', true); if (ids && !ids.length) return this.toast('Choose at least one person', true); const who = ids ? ids.length === 1 ? (this.d.users.find(u => u.id === ids[0]) || {}).name : ids.length + ' people' : 'everybody';
      return this.sure('Send to ' + who + '?', `It will look like this:<span style="display:block;margin-top:12px;padding:13px 15px;border-radius:14px;background:rgba(140,130,255,.16);white-space:pre-wrap"><b>${this.e(t)}</b>${m ? '<br>' + this.e(m) : ''}</span>You can not take it back after sending.`, 'Send', () => this.act(ids ? 'adm_write' : 'adm_say', ids ? {p_users: ids, p_title: t, p_detail: m} : {p_user: null, p_title: t, p_detail: m}, 'Sent ✓').then(r => { if (!r) return; ['amt', 'amd'].forEach(i => { const x = document.getElementById(i); if (x) x.value = ''; }); this.mto.clear(); this.open.mch = false; this.root._h = null; this.draw(); })); },
    mto: new Set(),
    /* the row of pages stays where it is, and a page that was just opened is moved into view */
    draw() { const old = this.root.querySelector('.adtb'), x = old ? old.scrollLeft : this.tbx || 0; draw2.call(this); const r = this.root.querySelector('.adtb'), b = r && r.querySelector('[aria-pressed=true]'); if (!b) return; r.scrollLeft = x; if (this.tbl !== b.dataset.tab) { this.tbl = b.dataset.tab; r.scrollLeft += b.getBoundingClientRect().left + b.offsetWidth / 2 - r.getBoundingClientRect().left - r.clientWidth / 2; } this.tbx = r.scrollLeft; },
    html() { const h = html2.call(this); if (!this.d || !this.x || this.open.user || !this.own()) return h; const T = this.TABS.some(q => q[0] === this.open.tab) ? this.open.tab : 'over', t = document.createElement('div'); t.innerHTML = h; const a = t.firstElementChild, bar = a.querySelector('.adtb');
      const find = n => [...a.querySelectorAll('.ac')].find(c => (c.querySelector(':scope > h2') || {textContent: ''}).textContent.trim().startsWith(n));
      const NEW = {brk: () => this.brokers(), sub: () => this.subPage() + this.subSheet(), inv: () => this.parts().Invite || '', msg: () => this.msgPage()};
      if (NEW[T]) { [...a.children].forEach(c => { if (c !== bar && !(this.x.halt && c.classList.contains('adhalt'))) c.remove(); }); a.insertAdjacentHTML('beforeend', NEW[T]()); return t.innerHTML; }
      if (T === 'over') { ['Invite code', 'Message to everybody'].forEach(n => { const c = find(n); if (c) { const p = c.parentNode; c.remove(); if (!p.children.length) p.remove(); } }); const g = a.querySelector('.ad1g'); if (g) g.insertAdjacentHTML('afterend', this.subCards() + this.spdBox()); a.insertAdjacentHTML('beforeend', this.subSheet()); return t.innerHTML; } if (T !== 'srv') return t.innerHTML;
      const man = [...a.children].find(c => /^Server(?!:)/.test((c.querySelector(':scope > h2') || {}).textContent || '')); if (man) { man.querySelector('h2').textContent = 'Places and keys'; man.insertAdjacentHTML('beforebegin', this.dbBox() + this.hubBox()); } bar.insertAdjacentHTML('afterend', this.spdBox(true)); return this.srvHead(t.innerHTML); },
    start(root, call, toast) { if (!root._adm3) { root._adm3 = 1; root.addEventListener('input', e => { if (e.target.id === 'adbq') this.bsug(); }); root.addEventListener('keydown', e => { if (e.target.id === 'adbq' && e.key === 'Enter') { e.preventDefault(); this.badd(); } }); } return start2.call(this, root, call, toast); },
    badd() { const i = document.getElementById('adbq'), n = (i.value || '').trim(), s = this.d.servers.find(s => s.ago != null && s.ago < 180); if (!/^[\w .&'()-]{2,40}$/.test(n)) return this.toast('Type the name of the broker', true); if (!s) return this.toast('The server does not answer now', true); i.value = ''; i.blur(); this.bsug(); return this.act('adm_server', {p_do: 'find', p_id: +s.id, p_name: n}, 'The server looks for ' + n + ' now'); },
    tap(e) { const g = k => { const x = e.target.closest('[' + k + ']'); return x ? x.getAttribute(k) : null; }; let v; if ((v = g('data-bo'))) { this.open.bo = this.open.bo === v ? null : v; return this.draw(); } if ((v = g('data-bi'))) { this.open.bi = this.open.bi === v ? null : v; return this.draw(); } if ((v = g('data-bpick'))) { const i = document.getElementById('adbq'); i.value = v; document.getElementById('adbs').innerHTML = ''; return; } if (e.target.closest('[data-badd]')) return this.badd();
      if (e.target.closest('[data-tab],[data-user]')) { this.open.sul = this.open.sus = null; }
      if (e.target.closest('[data-sux]') || e.target.matches('#adsh') && (this.open.sul || this.open.sus)) { if (this.open.sus) this.open.sus = null; else this.open.sul = null; return this.draw(); } if ((v = g('data-sul'))) { this.open.sul = v; return this.draw(); } if ((v = g('data-sus'))) { this.open.sus = v; return this.draw(); } if ((v = g('data-sf'))) { this.open.sf = v; return this.draw(); }
      if (e.target.closest('[data-mall]')) { this.open.mch = false; return this.draw(); } if (e.target.closest('[data-mch]')) { this.open.mch = true; return this.draw(); } if ((v = g('data-mto'))) { if (this.mto.has(v)) this.mto.delete(v); else this.mto.add(v); return this.draw(); } if (e.target.closest('[data-mgo]')) return this.mgo();
      if ((v = g('data-mo'))) { this.open.mo = this.open.mo === +v ? null : +v; return this.draw(); } if ((v = g('data-mag'))) { const n = this.d.notices[+v]; document.getElementById('amt').value = n.title; document.getElementById('amd').value = n.detail || ''; scrollTo({top: 0, behavior: 'smooth'}); return this.toast('The text is back above. Change it if you like'); }
      if ((v = g('data-nh'))) { this.open.nh = +v; this.netT = 0; return this.netLoad().then(() => this.draw()); }
      if (e.target.closest('[data-code]')) return this.sure('Your recovery code', 'With this code the nightly copies can be opened. Without it nobody can read them, also you. Write it on paper and keep it away from the server. Do not send it to anybody, also not in a chat.', 'Show it', () => this.call('adm_code', {}).then(c => typeof c === 'string' ? this.sure('Your recovery code', `<b style="display:block;font:600 17px/1.7 ui-monospace,Consolas,monospace;user-select:all;overflow-wrap:anywhere;margin:6px 0">${this.e(c)}</b>Write it down now.`, 'I have it', () => {}) : this.toast((c && c.error) || 'It did not work', true)));
      const r = tap2.call(this, e); if ((v = g('data-tab')) && ['srv', 'brk', 'sub'].includes(v)) { this.netT = 0; this.load(); } return r; }
  });
  /* ---- the owner's assistant may read these pages too. Never the invite code, the recovery code, the end of the Google key, emails or phone numbers ---- */
  const page0 = BOSS.page, G = BOSS.TOOLS.find(q => q[0] === 'get_admin'), P = G[2];
  BOSS.READ.push('adm_net', 'adm_brokers', 'adm_ai', 'adm_hist');
  P.what.enum.push('overview', 'speed', 'online', 'subscriptions', 'brokers', 'messages', 'assistant', 'database', 'updates', 'history');
  Object.assign(P, {from: {type: 'STRING', description: 'for history: first day, like 2026-12-28'}, to: {type: 'STRING', description: 'for history: last day, the same form. Empty = only the first day'}, name: {type: 'STRING', description: 'for history and brokers: only this person or this broker'}});
  G[1] += ' overview = the short view of all; speed = how fast all bots answer now, what makes them slow and what to do; online = who has the app open now; subscriptions = who ends when, who renewed, who is over; brokers = the added brokers, who uses which, details of each; messages = the last messages to everybody; assistant = how much people talk with the AI assistant, what they ask, complaints; database = Supabase: questions, errors, answer time, size, last backup; updates = GitHub and the newest version; history = closed trades of any day, with from, to and name.';
  const like = async A => Object.assign(Object.create(ADM), {d: A.d, x: A.x, sb: Object.keys(A.s.people).length ? A.s : null, net: await BOSS.ask('adm_net', {p_hours: 1}, 20000).catch(() => null)}), nos = 'The numbers come after the next update of the server';
  const fast = V => { const x = V.net && V.spd(); return !x || x.wait ? {speed: nos} : x.none ? {speed: 'no answer', causes: x.L.map(([c, d]) => ({cause: c, suggestion: d}))} : {seconds_for_an_answer: BOSS.r2s(x.v), level: x.v < 1 ? 'fast' : x.v < 2.5 ? 'normal' : x.v < 5 ? 'slow' : 'very slow', causes: x.L.length ? x.L.map(([c, d]) => ({cause: c, suggestion: d})) : 'none, all is well', supabase_ms: Math.round(x.db * 1000), bots_seconds: BOSS.r2s(x.P.bot), processor_percent: x.P.cpu, memory_percent: x.P.ram, note: 'For all bots together. The internet of one person is not in it'}; };
  const here = d => { const L = d.users.filter(u => u.state === 'ok' || u.state === 'pause').map(u => ({u, s: ADM.seen(u)})); return {online_now: L.filter(x => x.s != null && x.s < 60).map(x => x.u.name), offline: L.filter(x => x.s == null || x.s >= 60).map(x => ({name: x.u.name, last_here: x.s == null ? 'never' : ADM.ago(x.s)})), note: 'The owner himself is not in this list'}; };
  const subsOf = V => { const L = V.subs(); return L ? {subscribers: L.length, renewed: L.filter(x => x.p.renewed).length, over: L.filter(x => x.d <= 0).length, nobody_pays_yet: true, next_first: L.map(x => ({name: x.u.name, ends: BOSS.day(x.p.until), days_left: x.d, renewed: x.p.renewed ? BOSS.day(x.p.renewed) : 'not yet'}))} : {subscribers: 0}; };
  BOSS.r2s = v => Math.round((v || 0) * 100) / 100;
  BOSS.page = async function (a) {
    const w = a.what || 'people'; if (!['overview', 'speed', 'online', 'subscriptions', 'brokers', 'messages', 'assistant', 'database', 'updates', 'history'].includes(w)) return page0.call(this, a); const A = await this.all(), {d} = A, c = t => this.clean(t);
    if (w === 'online') return here(d); if (w === 'messages') return {last_to_everybody: (d.notices || []).map(n => ({title: c(n.title), text: c(n.detail), sent: this.at(n.at)}))}; const V = await like(A), N = V.net;
    if (w === 'speed') return fast(V); if (w === 'subscriptions') return subsOf(V);
    if (w === 'overview') { const S = subsOf(V), n = await page0.call(this, {what: 'needs'}); return {...fast(V), online_now: here(d).online_now, people: d.users.filter(u => !u.admin && u.state === 'ok').length, trading_now: d.users.filter(u => u.hosts.some(h => h.ago < 60 && h.run)).map(u => u.name), subscribers: S.subscribers, next_ends: (S.next_first || [])[0] || null, ...n}; }
    if (w === 'database') { if (!N || !N.bars) return {database: nos}; const q = N.bars.reduce((s, b) => s + (b[1] || b[2] || 0), 0), k = N.bars.reduce((s, b) => s + (b[2] || 0), 0), bad = N.bars.reduce((s, b) => s + (b[3] || 0), 0); return {name: 'Supabase', last_60_minutes: {questions: q, failed: bad, success_percent: k ? this.r2s(100 - bad / k * 100) : null}, answer_time_ms: N.last ? N.last[3] : null, size_mb: Math.round(N.size / 1048576), free_plan_limit_mb: 500, last_change: N.change ? {name: N.change[0], at: this.at(N.change[1])} : null, last_backup: N.saved_at ? {at: this.at(N.saved_at), mb: (N.saved || {}).mb, worked: (N.saved || {}).ok !== false} : 'none yet'}; }
    if (w === 'updates') { const h = (N || {}).hub || {}, s = d.servers.find(x => (x.info || {}).v) || {info: {}}; return {name: 'GitHub', reachable: h.ok === undefined ? nos : h.ok, app_page_opens: h.app, version_on_the_server: s.info.v, newest_version: s.info.new || s.info.v, update_waits_for_the_owner: !!s.info.new, checked: this.at(h.t)}; }
    if (w === 'brokers') { V.br = await this.ask('adm_brokers', {}, 20000); const t = key(a.name), M = V.bgroup().L.filter(b => !t || key(b.n).includes(t) || t.includes(key(b.n))); return {brokers: M.map(b => { const i = LIST.find(x => x.n === b.n) || {}; return {name: b.n, accounts: b.u.length, used_by: b.u.map(u => ({name: u.name, account: {demo: 'demo', live: 'real', prop: 'prop firm'}[u.peek.acc.kind] || '', server: u.peek.acc.server, connected: !!(this.live ? this.live(u.peek) : ADM.live(u.peek)) && !!u.peek.mt5})), head_office: i.c || 'not known', watched_by: i.r || 'not known', website: i.w || 'not known', trading_by_bots: BOTS[b.n] || 'not known', details: i.x ? 'looked up on 2 January 2027' : 'from general knowledge, not checked'}; }), ...(t && !M.length ? {note: 'This broker is not added'} : {})}; }
    if (w === 'assistant') { const i = await this.ask('adm_ai', {}, 20000).catch(() => ({})), day0 = new Date(), iso = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'), from = iso(new Date(day0 - 7 * 864e5)), Q = {}, B = {}, R = {}, W = [], no = [];
      await Promise.all(d.users.filter(u => u.admin || u.state === 'ok').map(u => this.ask('adm_user', {p_user: u.id}, 60000).then(q => { const D0 = q.now && q.now.ai; if (!D0) return no.push(u.name); let t = 0, s = 0; Object.entries(D0).filter(([k]) => k > from).forEach(([, x]) => { t += x.talks || 0; s += x.secs || 0; [[Q, x.q], [B, x.bad], [R, x.good]].forEach(([T, o]) => Object.entries(o || {}).forEach(([k, v]) => { T[k] = (T[k] || 0) + v; })); }); if (t) W.push({name: u.admin ? 'the owner' : u.name, talks: t, minutes: Math.round(s / 60)}); }, () => no.push(u.name)))); const top = T => Object.entries(T).sort((x, y) => y[1] - x[1]).slice(0, 10).map(([k, v]) => ({topic: k, times: v}));
      return {live_ai: i.on ? i.err ? 'problem: ' + c(i.err) : 'on' : 'off', talks_today: i.today, people_today: i.people, talks_30_days: i.month, google_plan: i.paid ? 'paid' : 'free', last_7_days: {most_asked: top(Q), complaints: top(B), compliments: top(R), by_person: W.sort((x, y) => y.talks - x.talks)}, no_numbers_from: no, note: 'Only topics and numbers. Nobody can see what somebody said'}; }
    const ok = x => /^\d{4}-\d\d-\d\d$/.test(x || ''), un = x => new Date(+x.slice(0, 4), x.slice(5, 7) - 1, +x.slice(8, 10)), a0 = ok(a.from) ? un(a.from) : ADM.d0(new Date()), z0 = ADM.plus(ok(a.to) ? un(a.to) : a0, 1); if (z0 <= a0 || z0 - a0 > 93 * 864e5) return {error: 'Choose at most 3 months, the first day before the last'}; const who = a.name ? this.find(d.users, a.name) : null; if (who && !who.length) return {error: 'There is nobody with this name'};
    const H = await this.ask('adm_hist', {p_from: a0 / 1000, p_to: z0 / 1000}, 30000), N0 = Object.fromEntries(d.users.map(u => [u.id, u.name])), T = H.filter(p => N0[p.id] && (!who || who.some(u => u.id === p.id))).flatMap(p => p.t.map(t => ({n: N0[p.id], t}))).sort((x, y) => y.t[1] - x.t[1]), sum = L => ({trades: L.length, won: L.filter(x => +x.t[9] > 0).length, lost: L.filter(x => +x.t[9] < 0).length, profit: this.r2s(L.reduce((s, x) => s + (+x.t[9] || 0), 0))}), by = {}; T.forEach(x => (by[x.n] = by[x.n] || []).push(x));
    return {from: this.day(a0 / 1000), to: this.day(z0 / 1000 - 1), together: sum(T), by_person: Object.entries(by).map(([n, L]) => ({name: n, ...sum(L)})), newest_first: T.slice(0, 40).map(({n, t}) => ({person: n, symbol: t[2], side: t[3] ? 'sell' : 'buy', lot: t[4], opened: this.at(t[0]), closed: this.at(t[1]), profit: +t[9], by: t[12] ? 'by hand' : 'the bot'})), ...(T.length > 40 ? {more: T.length - 40} : {}), only_people_who_said_yes: true}; };
}
