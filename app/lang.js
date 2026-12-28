/* ADK AI bot trading - languages. In English this file does nothing. In another language it loads one dictionary (lang-xx.js) and puts every text
   into that language at the moment it appears on the page. A text that is not in the dictionary stays English. The program itself never sees a translated text. */
'use strict';
const LNG = (() => {
  const NAMES = {en: 'English', ar: 'العربية', ur: 'اردو', fa: 'فارسی'}, LOC = {ar: 'ar-AE-u-nu-latn-ca-gregory', ur: 'ur-PK-u-nu-latn-ca-gregory', fa: 'fa-IR-u-nu-latn-ca-gregory'};
  const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, keep = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  let cur = read('adk_lang') || 'en'; if (!NAMES[cur]) cur = 'en';
  const A = {cur, NAMES, rtl: cur !== 'en', t: s => s, load() {}, txt: e => e.innerText || e.text || '', attr: (e, k) => e.getAttribute(k) || '', loc: cur === 'en' ? undefined : LOC[cur],
    // the person chooses. Before the login only this browser knows it; it goes to the account at the next login
    async set(l) { if (!NAMES[l]) return; keep('adk_lang', l); keep('adk_lang_new', '1'); const st = typeof S === 'object' && S.state && S.state.settings;
      if (l !== cur) A.busy(l);
      if (st) { const r = await Promise.race([new Promise(q => setTimeout(q, 8000, {error: 1})), fetch('/api/settings', {method: 'POST', headers: {'Content-Type': 'application/json', 'X-ADK': '1'}, body: JSON.stringify({lang: l})}).then(r => r.json()).catch(() => ({error: 1}))]); if (!r.error) keep('adk_lang_new', null); }
      if (l !== cur) location.reload(); },
    // the choice of the account, for a second device
    sync(st) { const l = st && st.lang; if (this.did || !st) return; this.did = 1; if (read('adk_lang_new')) { if (l !== cur) this.set(cur); else keep('adk_lang_new', null); return; }
      if (l && NAMES[l] && l !== cur) { let n = 0; try { n = +sessionStorage.getItem('adk_lang_n') || 0; sessionStorage.setItem('adk_lang_n', n + 1); } catch (e) { n = 9; } if (n < 3) { keep('adk_lang', l); A.busy(l); location.reload(); } } },
    pick: () => `<div class="lngp" role="group" aria-label="Language">${Object.keys(NAMES).map(k => `<button type="button" data-lng="${k}" lang="${k}" class="${k === cur ? 'on' : ''}" aria-pressed="${k === cur}">${NAMES[k]}</button>`).join('')}</div>`};
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-lng]'); if (b) { e.preventDefault(); if (b.dataset.lng !== cur) A.ask(b.dataset.lng); } });
  // the question before the change, and the turning sign until the bot is there in the new language. Both also work on the log in page
  const SAY = {en: ['Are you sure?', 'Change the language to', 'The page loads again.', 'Yes, change it', 'Cancel', 'Changing the language…'], ar: ['هل أنت متأكد؟', 'تغيير اللغة إلى', 'سيتم تحميل الصفحة من جديد.', 'نعم، غيّرها', 'إلغاء', 'جارٍ تغيير اللغة…'],
    ur: ['کیا آپ کو یقین ہے؟', 'زبان تبدیل کریں:', 'صفحہ دوبارہ لوڈ ہوگا۔', 'ہاں، تبدیل کریں', 'منسوخ کریں', 'زبان تبدیل ہو رہی ہے…'], fa: ['آیا مطمئن هستید؟', 'تغییر زبان به', 'صفحه دوباره بارگذاری می‌شود.', 'بله، تغییر بده', 'لغو', 'در حال تغییر زبان…']};
  const lay = (id, l, html) => { const o = document.getElementById(id); if (o) o.remove(); const d = document.createElement('div'); d.id = id; d.lang = l; d.dir = l === 'en' ? 'ltr' : 'rtl'; d.setAttribute('data-nolang', '');
    d.innerHTML = `<style>#${id}{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;background:${id === 'lngld' ? 'rgba(8,9,16,.93)' : 'rgba(5,6,12,.66)'};color:#fff;font-family:inherit;text-align:center}#${id} .lngw{max-width:340px;width:100%;padding:24px 20px 20px;border-radius:20px;background:#171a28;border:1px solid rgba(255,255,255,.14);box-shadow:0 20px 60px rgba(0,0,0,.5)}#${id} button{flex:1;min-height:46px;border-radius:13px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#fff;font-size:14.5px;font-weight:600;font-family:inherit;cursor:pointer}#${id} button.y{border:0;background:linear-gradient(135deg,var(--a1,#7c5cff),var(--a1d,#5b3fe0))}#${id} button:focus-visible{outline:2px solid #fff;outline-offset:2px}#${id} i{display:block;width:46px;height:46px;margin:0 auto 18px;border-radius:50%;border:4px solid rgba(255,255,255,.18);border-top-color:var(--a1,#7c5cff);animation:lngsp .8s linear infinite}@keyframes lngsp{to{transform:rotate(360deg)}}</style>${html}`; (document.body || document.documentElement).appendChild(d); return d; };
  A.ask = l => { if (!NAMES[l]) return; const w = SAY[cur], from = document.activeElement, d = lay('lngask', cur, `<div class="lngw" role="alertdialog" aria-modal="true" aria-labelledby="lngaq" aria-describedby="lngat"><div id="lngaq" style="font-size:18px;font-weight:700">${w[0]}</div><div id="lngat" style="margin:10px 0 20px;font-size:14px;line-height:1.7;opacity:.9">${w[1]} <bdi lang="${l}" style="font-weight:700">${NAMES[l]}</bdi><br>${w[2]}</div><div style="display:flex;gap:10px"><button type="button" class="n">${w[4]}</button><button type="button" class="y">${w[3]}</button></div></div>`);
    const no = d.querySelector('.n'), yes = d.querySelector('.y'), shut = () => { d.remove(); if (from && from.focus) from.focus(); };
    no.onclick = shut; d.onclick = e => { if (e.target === d) shut(); }; yes.onclick = () => { d.remove(); A.set(l); }; d.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') shut(); if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === yes ? no : yes).focus(); } }; yes.focus(); };
  const mark = v => { try { v ? sessionStorage.setItem('adk_lang_ld', v) : sessionStorage.removeItem('adk_lang_ld'); } catch (e) {} };
  A.busy = (l, stay) => { if (!stay) mark(Date.now()); lay('lngld', l, `<div role="status"><i aria-hidden="true"></i><div style="font-size:16px;font-weight:600">${SAY[l][5]}</div></div>`); };
  let ld = 0; try { ld = +sessionStorage.getItem('adk_lang_ld') || 0; } catch (e) {} mark(0);
  if (ld && Date.now() - ld < 30000) { A.busy(cur, 1); const t0 = Date.now(), wait = setInterval(() => { const m = document.querySelector('#main .card,#main .kpi,#siu,#em'); if (m && document.readyState !== 'loading' && Date.now() - t0 > 500 || Date.now() - t0 > 12000) { clearInterval(wait); const o = document.getElementById('lngld'); if (o) o.remove(); } }, 120); }
  if (cur === 'en') return A;

  const H = document.documentElement; H.lang = cur; H.dir = 'rtl'; H.classList.add('rtl', 'l-' + cur);
  const LRI = '\u2066', PDI = '\u2069', EN = /[A-Za-z]{2}|\d ?[smhd]\b/, OWN = /[\u0600-\u06ff]/, ESC = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const PRE = /^[^A-Za-z0-9{$+−%]+/, POST = /[^A-Za-z0-9}%$+]+$/, flip = s => s[0] === s[0].toLowerCase() ? s[0].toUpperCase() + s.slice(1) : s[0].toLowerCase() + s.slice(1);
  let D = new Map(), H1 = new Map(), T1 = new Map(), GEN = []; const done = new Map();
  const word = s => (/^[^\s{]+/.exec(s) || [''])[0], last = s => (/[^\s}]+$/.exec(s) || [''])[0], push = (m, k, x) => m.has(k) ? m.get(k).push(x) : m.set(k, [x]);
  // what people wrote themselves (names of people and strategies) is never put into another language
  let KEEP = new Set(); A.keep = L => { const n = new Set(L.filter(x => x && EN.test(x)).map(x => String(x).trim())); if (n.size !== KEEP.size || [...n].some(x => !KEEP.has(x))) { KEEP = n; done.clear(); } };
  const DATE = /^(?:(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec|(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day|January|February|March|April|June|July|August|September|October|November|December)\b|[AP]M\b|[\d\s,.:–-])+$/;
  const PART = / · |[.!?] [A-Z]/, low = v => /(^|\s)([a-z]{2,}|[aA])(?=\s|$)|(^|\s)[a-z]{2,}/.test(v);
  A.load = d => { for (const k in d) { if (!d[k]) continue; D.set(k, d[k]); if (!k.includes('{0}')) continue;
      const lit = k.replace(/\{\d\}/g, ''); if (lit.replace(/[^A-Za-z]/g, '').length < 2 && !/^\{0\} [shd]$/.test(k)) continue;
      let ids = [], re = '^', p = 0; k.replace(/\{(\d)\}/g, (m, n, i) => { re += ESC(k.slice(p, i)) + (/[A-Za-z]$/.test(k.slice(0, i)) && !/^\w/.test(k.slice(i + 3)) ? k[i + 3] === '{' ? '(s|es|)' : '(.*?)' : '(.+?)'); ids.push(+n); p = i + 3; }); re += ESC(k.slice(p)) + '$';
      const x = {re, r: null, ids, to: d[k], n: lit.length}, h = word(k.split('{')[0] + (k[k.split('{')[0].length - 1] === ' ' ? '' : '{')), t = k.endsWith('}') ? '' : last(k.split('}').pop());
      h && k.split('{')[0].includes(' ') ? push(H1, h.toLowerCase(), x) : t && k.split('}').pop().includes(' ') ? push(T1, t.toLowerCase(), x) : GEN.push(x); }
    for (const m of [H1, T1]) for (const L of m.values()) L.sort((a, b) => b.n - a.n); GEN.sort((a, b) => b.n - a.n); done.clear(); };
  const end = p => p.replace(/[←→]/g, x => x === '→' ? '←' : '→').replace(/\?/g, '؟').replace(/,/g, '،').replace(/;/g, '؛').replace(/\./g, m => cur === 'ur' ? '۔' : m);
  const iso = s => !s || s.includes(LRI) || /^[\w.,:]+$/.test(s) || !/[\dA-Za-z$%+−–-]/.test(s) || OWN.test(s) || s.trim().length < 2 ? s : s.replace(/^(\s*)([\s\S]*?)(\s*)$/, (m, a, b, c) => a + LRI + b + PDI + c);
  // numbers with a sign stay together, wherever they stand
  const NUM = /[+−-]?[$€£]?\d[\d.,:]*(?:[%R×]| ?[AP]M\b)?(?![\w}])/g, tidy = r => r.split(/(\u2066[^\u2069]*\u2069)/).map((p, i) => i % 2 ? p : p.replace(NUM, x => /[$€£%×+−-]|\d[.,:]\d|M$/.test(x) ? LRI + x + PDI : x)).join('');
  const ONE = {'صفقات': ['صفقة واحدة', 'صفقتان', 'صفقة'], 'أيام': ['يوم واحد', 'يومان', 'يومًا'], 'ساعات': ['ساعة واحدة', 'ساعتان', 'ساعة'], 'دقائق': ['دقيقة واحدة', 'دقيقتان', 'دقيقة'], 'ثوانٍ': ['ثانية واحدة', 'ثانيتان', 'ثانية'], 'رموز': ['رمز واحد', 'رمزان', 'رمزًا'], 'أدوات': ['أداة واحدة', 'أداتان', 'أداة'], 'حسابات': ['حساب واحد', 'حسابان', 'حسابًا'], 'أشهر': ['شهر واحد', 'شهران', 'شهرًا'], 'أسابيع': ['أسبوع واحد', 'أسبوعان', 'أسبوعًا'], 'بوتات': ['بوت واحد', 'بوتان', 'بوتًا'], 'فرص': ['فرصة واحدة', 'فرصتان', 'فرصة']};
  const many = r => cur !== 'ar' ? r : r.replace(/(^|[^\d.,])(\d+) (صفقات|أيام|ساعات|دقائق|ثوانٍ|رموز|أدوات|حسابات|أشهر|أسابيع|بوتات|فرص)(?![\u0600-\u06ff])/g, (m, a, n, w) => a + (n === '1' ? ONE[w][0] : n === '2' ? ONE[w][1] : +n > 10 && +n % 100 > 10 || +n % 100 < 3 && +n > 10 ? n + ' ' + ONE[w][2] : n + ' ' + w));
  const one = s => D.get(s) || D.get(flip(s));
  function pat(s, deep) {   // the longest text first
    const L = [H1.get(word(s).toLowerCase()) || [], T1.get(last(s).toLowerCase()) || [], GEN], at = [0, 0, 0];
    for (;;) { let b = -1; for (let i = 0; i < 3; i++) if (at[i] < L[i].length && (b < 0 || L[i][at[i]].n > L[b][at[b]].n)) b = i; if (b < 0) break; const x = L[b][at[b]++]; const m = (x.r || (x.r = new RegExp(x.re, 'is'))).exec(s); if (!m || m.some((v, i) => i && PART.test(v))) continue; let left = 0; const V = m.slice(1).map(v => { if (!EN.test(v)) { if (v === 'a' || v === 'A') left += 99; return iso(v); } const y = !KEEP.has(v.trim()) && deep < 3 && go(v, deep + 1); if (!y && low(v) && !KEEP.has(v.trim())) left += v.length; return y || iso(v); });
      if (left > x.n * 1.5 || left && x.n < 10) continue;   // most of it would stay English: then all of it stays English
      return x.to.replace(/\{(\d)\}/g, (q, n) => { const i = x.ids.indexOf(+n); return i < 0 ? q : V[i]; }); }
    return null; }
  // -> the text in the language, or null when nothing of it is known
  function go(s, deep) { const a = (PRE.exec(s) || [''])[0], z = a.length < s.length ? (POST.exec(s.slice(a.length)) || [''])[0] : '', c = s.slice(a.length, s.length - z.length); if (!c || !EN.test(c) || KEEP.has(s.trim())) return null;
    let r = one(s.trim()); if (r) return s.replace(s.trim(), () => r);
    r = one(c) || (DATE.test(c) ? c.replace(/[A-Za-z]{3,}/g, w => D.get(w) || w).replace(/,/g, '،') : pat(c, deep)); if (r) return a + r + end(z);
    for (const [q, j] of [[/ · /, ' · '], [/ \| /, ' | '], [/(?<=[.!?…]) (?=[A-Z0-9“"])/, ' '], [/ — /, ' — '], [/: /, ': '], [/, /, '، '], [/ \(/, ' (']]) { const p = c.split(q); if (p.length < 2) continue; let hit = 0; const o = p.map(x => { const y = go(x, deep + 1); if (y) hit++; return y || (EN.test(x) ? LRI + x + PDI : iso(x)); }); if (j === '، ' ? hit === p.length : hit) return a + o.join(j) + end(z); }
    return null; }
  const t = A.t = s => { if (typeof s !== 'string' || !s) return s; let r = done.get(s); if (r !== undefined) return r; if (s.includes(LRI)) r = s; else { r = EN.test(s) && go(s.replace(/\s+/g, ' '), 0); r = r ? many(tidy(r)) : OWN.test(s) ? tidy(s) : iso(s); } if (done.size > 6000) done.clear(); done.set(s, r); return r; };

  // ---- the page
  const src = new WeakMap(), out = new WeakMap(), atr = new WeakMap(), ATT = ['title', 'placeholder', 'aria-label', 'alt'];
  const NO = 'script,style,textarea,pre,code,[contenteditable],[data-nolang],.nolang,.khu,[lang]:not(html)';
  function text(n, sure) { const s = n.data; if (!s || out.get(n) === s || !/\S/.test(s)) return; const p = n.parentElement; if (!p || !sure && p.closest(NO)) return; const r = t(s); src.set(n, s); out.set(n, r); if (r !== s) { if (p.localName === 'option' && !p.hasAttribute('value')) p.setAttribute('value', s.trim()); n.data = r; } }
  function attrs(e) { for (const k of ATT) { const v = e.getAttribute(k); if (!v) continue; let m = atr.get(e); if (m && m[k] && m[k][1] === v) continue; if (k !== 'placeholder' && e.closest('[data-nolang]')) continue; const r = t(v); if (!m) atr.set(e, m = {}); m[k] = [v, r]; if (r !== v) e.setAttribute(k, r); } }
  function tree(e) { if (e.nodeType === 3) return text(e); if (e.nodeType !== 1 || e.closest(NO)) return; attrs(e); const w = document.createTreeWalker(e, 5, {acceptNode: n => n.nodeType === 1 && n.matches(NO) ? 2 : 1}); let n; while ((n = w.nextNode())) n.nodeType === 3 ? text(n, true) : attrs(n); }
  const mo = new MutationObserver(L => { for (const m of L) { if (m.type === 'characterData') text(m.target); else if (m.type === 'attributes') attrs(m.target); else m.addedNodes.forEach(tree); } mo.takeRecords(); });
  mo.observe(H, {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATT});
  // the English behind a translated thing, for the parts of the program that read the page
  A.txt = e => { if (!e.nodeType) return e.innerText || e.text || ''; if (e.nodeType === 3) return src.get(e) || e.data; let r = ''; const w = document.createTreeWalker(e, 4); let n; while ((n = w.nextNode())) { const v = src.get(n) || n.data; if (/\S/.test(v)) r += (r ? ' ' : '') + v.trim(); } return r; };
  A.attr = (e, k) => { const m = atr.get(e), v = e.getAttribute(k) || ''; return m && m[k] && m[k][1] === v ? m[k][0] : v; };
  // drawings
  const C = CanvasRenderingContext2D.prototype; for (const k of ['fillText', 'strokeText', 'measureText']) { const f = C[k]; C[k] = function (s, ...a) { if (this.direction !== 'ltr') this.direction = 'ltr'; return f.call(this, t(String(s)), ...a); }; }
  // names of days and months in the language, always with the usual digits
  for (const k of ['toLocaleDateString', 'toLocaleString', 'toLocaleTimeString']) { const f = Date.prototype[k]; Date.prototype[k] = function (l, o) { return f.call(this, l === undefined || Array.isArray(l) && !l.length ? A.loc : l, o); }; }
  const fn = Number.prototype.toLocaleString; Number.prototype.toLocaleString = function (l, o) { return fn.call(this, l === undefined || Array.isArray(l) && !l.length ? 'en-US' : l, o); };
  if (Intl.DisplayNames) { const N = Intl.DisplayNames; Intl.DisplayNames = function (l, o) { return new N([cur], o); }; }
  if (window.Notification) { const N = window.Notification; const W = function (a, o) { return new N(t(a), o && Object.assign({}, o, {body: t(o.body || '')})); }; W.prototype = N.prototype; Object.defineProperty(W, 'permission', {get: () => N.permission}); W.requestPermission = (...a) => N.requestPermission(...a); try { window.Notification = W; } catch (e) {} }
  for (const k of ['confirm', 'alert']) { const f = window[k]; window[k] = x => f.call(window, t(String(x))); }
  document.write('<script src="' + new URL('lang-' + cur + '.js', document.currentScript.src).pathname + '"><\/script>');
  return A;
})();
