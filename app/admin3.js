/* Admin, third part: how the three services are doing (server, database, updates) and the brokers */
'use strict';
ADM.css += `
  .adnt{display:flex;align-items:flex-end;gap:2px;height:96px;margin-top:12px}.adnt i{flex:1 1 0;min-width:0;border-radius:2px 2px 0 0;background:#34d399}.adnt i.w{background:#fbbf24}.adnt i.r{background:#f472b6}.adnt i.z{background:rgba(160,155,200,.25)}
  .adbk{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;margin-top:12px}.adbsg{grid-column:1/-1;display:grid;border-radius:12px;overflow:hidden;border:1px solid rgba(160,140,255,.3)}.adbsg:empty{display:none}.adm .adbsg button{display:flex;justify-content:space-between;gap:12px;border:0;border-radius:0;border-top:1px solid rgba(160,140,255,.14);background:rgba(140,130,255,.08);min-height:44px;font-weight:500;font-size:14px;text-align:start}.adm .adbsg button:first-child{border-top:0}.adbsg small{opacity:.65;font-weight:400}
  .adbr{border-top:1px solid rgba(160,140,255,.16)}.adbr>div:first-child{display:flex;gap:10px;align-items:center}.adm .adbr [data-bo]{flex:1;min-width:0;display:flex;justify-content:space-between;gap:12px;align-items:center;border:0;background:none;padding:12px 0;min-height:52px;font-size:15px;font-weight:600;text-align:start;box-shadow:none}.adbr [data-bo] span{font-weight:400;font-size:13px;opacity:.75;white-space:nowrap}.adm .adbr [data-bi]{flex:none;width:38px;height:38px;padding:0;border-radius:50%;justify-content:center;font:italic 700 16px Georgia,serif}.adm .adbr [aria-expanded=true][data-bi]{background:linear-gradient(90deg,#8b6bff,#6d4bff);color:#fff}.adbx{padding:0 0 14px}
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
  const key = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''), html2 = ADM.html, tap2 = ADM.tap, start2 = ADM.start, load2 = ADM.load, day = t => new Date(t * 1000).toLocaleString('en-GB', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'});
  ADM.TABS.splice(ADM.TABS.findIndex(t => t[0] === 'srv') + 1, 0, ['brk', 'Brokers']);
  Object.assign(ADM, {
    net: null, br: null, BL: LIST,
    /* ---- which broker belongs to a server name: Exness-MT5Real33 is Exness ---- */
    bof(s) { const a = key(String(s).split('-')[0]), all = key(s); let best = null, n = 0; LIST.forEach(b => [...b.k, key(b.n)].forEach(k => { if (k.length > n && (a === k || a.replace(/(mt5)?\d+$/, '') === k || all === k || k.length > 3 && all.startsWith(k))) { best = b; n = k.length; } })); return best ? best.n : String(s).split('-')[0].replace(/(MT5|\d+)$/i, '') || String(s); },
    brokers() {
      const B = this.br; if (!B) return '<div class="ac"><div class="adld"><i></i><b>Loading the brokers…</b></div></div>'; const M = {}, e = this.e, get = n => M[n] = M[n] || {n, s: new Set(), u: []};
      B.servers.forEach(([s]) => get(this.bof(s)).s.add(s)); B.added.forEach(([s]) => get(this.bof(s))); let hid = 0;
      this.d.users.forEach(u => { const p = u.peek, a = p && p.acc; if (!p) { if (u.room) hid++; return; } if (!a || !a.server || a.kind === 'paper') return; const g = get(this.bof(a.server)); g.s.add(a.server); g.u.push(u); });
      const L = Object.values(M).sort((a, b) => b.u.length - a.u.length || a.n.localeCompare(b.n)), s = this.d.servers.find(s => s.ago != null && s.ago < 180), f = s && (s.info || {}).found, at = q => +String(q || '').split('|')[1] || 0, look = s && s.find && !(f && f.q === s.find && !f.busy), fresh = f && !f.busy && Date.now() / 1000 - at(f.q) < 900;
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
    hubBox() { const N = this.net, h = N && N.hub, e = this.e, v = s => s ? `${e(s)}<br><small>${(d => new Date(d).toLocaleString('en-GB', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}))(s.replace(/^(\d{4})(\d\d)(\d\d)\.(\d\d)(\d\d)(\d\d)$/, '$1-$2-$3T$4:$5:$6'))}</small>` : '—', head = (s, t) => `<div class="ac"><h2>Updates and app page: GitHub ${s}</h2><p>New versions of the bot come from here, and the page you open on your phone.</p>${t}</div>`; if (!h) return head('', '<p style="margin-top:10px">One moment…</p>');
      const s = this.d.servers.find(x => (x.info || {}).v) || {info: {}}, nw = s.info.new; return head(!h.app ? this.dot('r', 'App page does not open') : h.ok ? this.dot('g', 'Good') : this.dot('w', 'Updates not reachable'), this.rows([['Newest version', v(nw || s.info.v || h.mine)], ['On your server', nw ? `${e(s.info.v)}<br><small class="adn">an update waits for you</small>` : 'The newest ✓'], ['App page', h.app ? 'Opens ✓' : '<span class="adn">Does not open</span>'], ['Checked', day(h.t)]])); },
    srvHead(t) { return t.replace(/<h2>How loaded is ([^<]*)\? /g, '<h2>Server: Contabo ').replace(/(<h2>Server: Contabo .*?<\/h2>)/g, '$1<p>This computer runs day and night. All bots and their MT5 work here.</p>'); },
    async netLoad() { if (this.netB) return; this.netB = 1; try { const r = await this.call('adm_net', {p_hours: this.open.nh || 1}); this.net = r && !r.error ? r : this.net || {old: 1}; } catch (e) { /* the next time */ } this.netB = 0; this.netT = Date.now(); },
    async load() { const T = this.open.tab; if (T === 'srv' && Date.now() - (this.netT || 0) > 25000) await this.netLoad(); if (T === 'brk') { try { const r = await this.call('adm_brokers', {}); if (r && !r.error) this.br = r; } catch (e) { /* the next time */ } } return load2.call(this); },
    html() { const h = html2.call(this); if (!this.d || !this.x || this.open.user || !this.own()) return h; const T = this.open.tab; if (T !== 'srv' && T !== 'brk') return h; const t = document.createElement('div'); t.innerHTML = h; const a = t.firstElementChild, bar = a.querySelector('.adtb');
      if (T === 'brk') { [...a.children].forEach(c => { if (c !== bar && !(this.x.halt && c.classList.contains('adhalt'))) c.remove(); }); a.insertAdjacentHTML('beforeend', this.brokers()); return t.innerHTML; }
      const man = [...a.children].find(c => /^Server(?!:)/.test((c.querySelector(':scope > h2') || {}).textContent || '')); if (man) { man.querySelector('h2').textContent = 'Places and keys'; man.insertAdjacentHTML('beforebegin', this.dbBox() + this.hubBox()); } return this.srvHead(t.innerHTML); },
    start(root, call, toast) { if (!root._adm3) { root._adm3 = 1; root.addEventListener('input', e => { if (e.target.id === 'adbq') this.bsug(); }); root.addEventListener('keydown', e => { if (e.target.id === 'adbq' && e.key === 'Enter') { e.preventDefault(); this.badd(); } }); } return start2.call(this, root, call, toast); },
    badd() { const i = document.getElementById('adbq'), n = (i.value || '').trim(), s = this.d.servers.find(s => s.ago != null && s.ago < 180); if (!/^[\w .&'()-]{2,40}$/.test(n)) return this.toast('Type the name of the broker', true); if (!s) return this.toast('The server does not answer now', true); i.value = ''; i.blur(); this.bsug(); return this.act('adm_server', {p_do: 'find', p_id: +s.id, p_name: n}, 'The server looks for ' + n + ' now'); },
    tap(e) { const g = k => { const x = e.target.closest('[' + k + ']'); return x ? x.getAttribute(k) : null; }; let v; if ((v = g('data-bo'))) { this.open.bo = this.open.bo === v ? null : v; return this.draw(); } if ((v = g('data-bi'))) { this.open.bi = this.open.bi === v ? null : v; return this.draw(); } if ((v = g('data-bpick'))) { const i = document.getElementById('adbq'); i.value = v; document.getElementById('adbs').innerHTML = ''; return; } if (e.target.closest('[data-badd]')) return this.badd();
      if ((v = g('data-nh'))) { this.open.nh = +v; this.netT = 0; return this.netLoad().then(() => this.draw()); }
      if (e.target.closest('[data-code]')) return this.sure('Your recovery code', 'With this code the nightly copies can be opened. Without it nobody can read them, also you. Write it on paper and keep it away from the server. Do not send it to anybody, also not in a chat.', 'Show it', () => this.call('adm_code', {}).then(c => typeof c === 'string' ? this.sure('Your recovery code', `<b style="display:block;font:600 17px/1.7 ui-monospace,Consolas,monospace;user-select:all;overflow-wrap:anywhere;margin:6px 0">${this.e(c)}</b>Write it down now.`, 'I have it', () => {}) : this.toast((c && c.error) || 'It did not work', true)));
      const r = tap2.call(this, e); if ((v = g('data-tab')) && (v === 'srv' || v === 'brk')) { this.netT = 0; this.load(); } return r; }
  });
}
