/* Our Little Island: languages (Dec 25 2026).
   The game always thinks, saves and syncs in English. This file turns what is on screen into the language this phone has
   picked, so one player can use Italian and the other English on the same island, and older saves read right in both.
   - Words live in i18n-it.js: "English": "Italiano", with {0} {1} for the parts that change. New text in the game needs a line
     there; anything without one simply stays in English. window.ISL_I18N.missing() lists what was shown untranslated.
   - {0=} in the Italian: put that part in as it is (names, things people typed). {0!} : only use this line if that part is known.
   - Things people typed are never translated: see RAW. Add data-raw to an element to protect it too.
   Also loaded by sw.js, so a nudge from the other phone arrives in this phone's language. */
(function (G) {
  'use strict';
  const LANGS = { en: 'English', it: 'Italiano' }, KEY = 'isl-lang';
  const RAW = '[data-raw],.letter:not(.vlet),.todo b,textarea,script,style';
  let lang = 'en'; try { const v = G.localStorage && localStorage.getItem(KEY); if (LANGS[v]) lang = v; } catch (e) { }
  const IT = G.ISL_IT || { text: {}, nouns: [] };
  const low = s => s.charAt(0).toLowerCase() + s.slice(1), cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const norm = s => s.replace(/\s+/g, ' ').trim();

  // ---------------------------------------------------------------- tables
  const exact = new Map(), byWord = new Map(), loose = [], nouns = new Map();
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const en in IT.text) {
    const it = IT.text[en];
    if (!/\{\d\}/.test(en)) { exact.set(en, it); continue; }
    const words = en.replace(/\{\d\}/g, '\u0000'), order = [];
    const re = new RegExp('^' + en.split(/(\{\d\})/).map(p => { const m = /^\{(\d)\}$/.exec(p); if (m) { order.push(+m[1]); return '([^]+?)'; } return reEsc(p); }).join('') + '$');
    const p = { re, it, order, known: [...it.matchAll(/\{(\d)!\}/g)].map(m => +m[1]), raw: [...it.matchAll(/\{(\d)=\}/g)].map(m => +m[1]), n: words.replace(/\u0000/g, '').length };
    // filed under one whole word of the sentence, so a lookup only tries the few lines that could fit
    const w = (words.match(/(?<![\w\u0000])[A-Za-z']{2,}(?![\w\u0000])/g) || []).sort((a, b) => b.length - a.length)[0];
    if (w) { if (!byWord.has(w)) byWord.set(w, []); byWord.get(w).push(p); } else loose.push(p);
  }
  const byLen = (a, b) => b.n - a.n; loose.sort(byLen);
  for (const [one, sing, plur, many] of IT.nouns) {
    nouns.set(one, [sing, plur, 0]);
    for (const f of [many, one + 's', one + 'es', one.replace(/y$/, 'ies')]) if (f && !nouns.has(f)) nouns.set(f, [sing, plur, 1]);
  }

  // ---------------------------------------------------------------- Italian joins: di + il = del, and so on
  const JOIN = { di: 'de', a: 'a', da: 'da', in: 'ne', su: 'su' };
  function joins(s) {
    return s
      .replace(/(^|[\s("])(in|In) (?=Larkhaven)/g, (_, b, p) => b + (p === 'in' ? 'a ' : 'A '))
      .replace(/(^|[\s("])(?:in|a) (?=Cala del Faro)/g, '$1alla ').replace(/(^|[\s("])(?:in|a) (?=Colli Alti)/g, '$1sui ')
      .replace(/(^|[\s("])in (?=Bosco dei Rovi)/g, '$1nel ').replace(/verso (?=Bosco dei Rovi)/g, 'verso il ').replace(/verso (?=Cala del Faro)/g, 'verso la ').replace(/verso (?=Colli Alti)/g, 'verso i ')
      .replace(/\bin l'isola\b/g, "sull'isola").replace(/\bin la vostra isola\b/g, 'sulla vostra isola')
      .replace(/(^|[\s("])(di|a|da|in|su) (il|lo|la|i|gli|le) /gi, (m, b, p, a) => { const c = p[0] !== p[0].toLowerCase(), r = JOIN[p.toLowerCase()] + { il: 'l', lo: 'llo', la: 'lla', i: 'i', gli: 'gli', le: 'lle' }[a.toLowerCase()]; return b + (c ? cap(r) : r) + ' '; })
      .replace(/(^|[\s("])(di|a|da|in|su) l'/gi, (m, b, p) => { const r = JOIN[p.toLowerCase()] + "ll'"; return b + (p[0] !== p[0].toLowerCase() ? cap(r) : r); });
  }

  // ---------------------------------------------------------------- looking a line up
  const memo = new Map();
  const one = w => { // una conchiglia, un'aringa, uno sgombro, un cavolo
    const f = /^\S*(a|ione)\b/.test(w) && !/^(pianeta|poema)/.test(w) || /^(torta|lana|luce|alghe|chiave|neve)\b/.test(w);
    return f ? (/^[aeiou]/i.test(w) ? "un'" : 'una ') : /^(s[^aeiou]|z|gn|ps|x|y)/i.test(w) ? 'uno ' : 'un ';
  };
  const isName = s => /^[^\s]{1,20}[.!]?$/.test(s) || /^[A-Z][^\s.!?,;:]*( [A-Z&][^\s.!?,;:]*){1,3}$/.test(s); // a player, an animal, two players
  let tried = new Map(); // while one line is being worked out, no part of it is looked at twice
  function find(s, deep) { // the translation, or null
    if (!deep) tried = new Map();
    const k = deep + s; if (!tried.has(k)) tried.set(k, look(s, deep)); return tried.get(k);
  }
  function look(s, deep) {
    if (!s) return null;
    if (!/[A-Za-z]/.test(s)) return s; // numbers, times and signs read the same
    if (exact.has(s)) return exact.get(s);
    let m = nouns.get(s); if (m) return m[m[2]];
    const l = low(s); if (l !== s) { m = nouns.get(l); if (m) return cap(m[m[2]]); if (exact.has(l)) return cap(exact.get(l)); }
    const c = cap(s); if (c !== s && exact.has(c)) return low(exact.get(c));
    m = /^(\d+) (.+)$/.exec(s); if (m) { const n = nouns.get(m[2]) || nouns.get(low(m[2])); if (n) return m[1] + ' ' + n[+m[1] === 1 ? 0 : 1]; }
    m = /^(?:a|an) (.+)$/i.exec(s); if (m) { const n = nouns.get(m[1]) || nouns.get(low(m[1])); if (n) { const o = one(n[0]); return (/^A/.test(s) ? cap(o) : o) + n[0]; } }
    m = /^(\d+\/)(\d+) (.+)$/.exec(s); if (m) { const n = find(m[2] + ' ' + m[3], 5); if (n) return m[1] + n; } // 3/12 fibre
    m = /^(\d+) of (\d+) (.+)$/.exec(s); if (m) { const n = find(m[2] + ' ' + m[3], 5); if (n) return m[1] + ' su ' + n; } // 0 of 6 potato
    m = /^(.+?)( \(?\d+\)?)$/.exec(s); if (m && deep < 5) { const n = find(m[1], 5); if (n) return n + m[2]; } // Carrot 12, Axe (5)
    if (deep > 4) return null;
    m = /^([^A-Za-z0-9]*)([^]*?)([^A-Za-z0-9]*)$/.exec(s); // the same line with a dot, brackets or a plus sign round it
    if (m && (m[1] || m[3]) && exact.has(m[2])) return m[1] + exact.get(m[2]) + m[3];
    // "3 carrots, 2 eggs and a shell": every part has to be known
    if (/, | and /.test(s) && s.length < 200) { const parts = s.split(/(, | and )/), out = parts.map((x, i) => i % 2 ? (x === ' and ' ? ' e ' : x) : find(x, deep + 1)); if (out.every(x => x !== null)) return out.join(''); }
    const cands = [...new Set((s.match(/[A-Za-z']{2,}/g) || []).flatMap(w => byWord.get(w) || []))].sort(byLen);
    const fit = cautious => {
      for (const p of cands.concat(loose)) {
        if (!cautious && p.n < 14) continue;
        const g = p.re.exec(s); if (!g) continue;
        const v = {}; let left = null;
        p.order.forEach((o, i) => { const raw = g[i + 1], r = find(raw, deep + 1); v[o] = [raw, r]; if (r === null && !p.raw.includes(o) && !isName(raw)) left = raw; });
        if (p.known.some(o => v[o] && v[o][1] === null) || (cautious && left)) continue;
        if (left && missed.size < 2000) missed.add('part: ' + left);
        return joins(p.it.replace(/\{(\d)([!=]?)\}/g, (_, o, f) => { const x = v[o]; return !x ? '' : f === '=' || x[1] === null ? x[0] : x[1]; }));
      }
      return null;
    };
    let r = fit(true); if (r !== null) return r;
    // "Sabrina watered 6 crops": a player's name, then something they did ("ha annaffiato 6 piante")
    if (!deep) for (let i = s.indexOf(' '), n = 0; i > 0 && i <= 20 && n < 4; i = s.indexOf(' ', i + 1), n++) {
      const who = s.slice(0, i), did = s.slice(i + 1); if (/^(you|we|they|it)$/i.test(who) || !/^[a-z]/.test(did)) continue;
      const d = find(did, 1); if (d && /^((ti|vi) ha|ha|si è|è) /.test(d)) return who + ' ' + d;
    }
    for (const x of [...s.matchAll(/[.!?] /g)].reverse()) { const a = find(s.slice(0, x.index + 1), deep + 1), b = a && find(s.slice(x.index + 2), deep + 1); if (b) return a + ' ' + b; } // two lines the game put together
    m = /^([^A-Za-z0-9]*)([^]*?)([^A-Za-z0-9]*)$/.exec(s);
    if (m && (m[1] || m[3]) && m[2]) { r = find(m[2], deep + 1); if (r !== null) return m[1] + r + m[3]; }
    return deep ? null : fit(false); // better a line with one English word in it than a whole English line
  }
  const missed = new Set();
  function t(s) {
    if (lang === 'en' || typeof s !== 'string' || !/[A-Za-z]/.test(s)) return s;
    if (memo.has(s)) return memo.get(s);
    const k = norm(s); let r = exact.has(k) || !/\S\s*\n\s*\S/.test(s) ? find(k, 0) : null, out = s;
    if (r === null && /\S\s*\n\s*\S/.test(s)) { const ls = s.trim().split(/\s*\n\s*/), o = ls.map(x => find(x, 0) || (isName(x) ? x : null)); r = o.includes(null) ? find(k, 0) : o.join('\n'); } // a letter: line by line
    if (r === null) { if (missed.size < 2000) missed.add(k); } else out = /^\s*/.exec(s)[0] + r + /\s*$/.exec(s)[0];
    if (memo.size > 4000) memo.clear(); memo.set(s, out); return out;
  }

  // ---------------------------------------------------------------- dates and times follow the game's language, not the phone's
  const loc = () => lang === 'it' ? 'it-IT' : /^en/i.test((G.navigator && navigator.language) || 'en') ? undefined : 'en-GB';
  for (const f of ['toLocaleTimeString', 'toLocaleDateString', 'toLocaleString']) {
    const old = Date.prototype[f]; Date.prototype[f] = function (l, o) { return old.call(this, l && l.length ? l : loc(), o); };
  }

  const API = G.ISL_I18N = {
    t, langs: LANGS, get lang() { return lang; }, missing: () => [...missed],
    use(l) { if (LANGS[l]) { lang = l; memo.clear(); } },
    has: s => find(norm(s), 0) !== null
  };
  if (!G.document) return; // the service worker only needs t()

  // ---------------------------------------------------------------- the page: every piece of text is kept in English and shown translated
  const ATTRS = ['aria-label', 'title', 'placeholder', 'alt'], seen = new WeakMap();
  function text(n) {
    const cur = n.data; let r = seen.get(n);
    if (!r || cur !== r.out) { r = { en: cur, out: cur }; seen.set(n, r); }
    const p = n.parentElement; if (p && (p.closest(RAW) || p.matches('.say.p'))) return;
    const out = t(r.en); r.out = out; if (out !== cur) n.data = out;
  }
  function attrs(el) {
    if (el.nodeName === 'META') return;
    for (const a of ATTRS) {
      const cur = el.getAttribute(a); if (!cur) continue;
      let m = seen.get(el); if (!m) seen.set(el, m = {});
      if (!m[a] || cur !== m[a].out) m[a] = { en: cur, out: cur };
      const out = t(m[a].en); m[a].out = out; if (out !== cur) el.setAttribute(a, out);
    }
  }
  function walk(n) {
    if (n.nodeType === 3) return text(n); if (n.nodeType !== 1 || n.nodeName === 'SCRIPT' || n.nodeName === 'STYLE') return;
    attrs(n); for (let c = n.firstChild; c; c = c.nextSibling) walk(c);
  }
  const eye = new MutationObserver(list => {
    if (lang === 'en') return;
    for (const m of list) { if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'attributes') attrs(m.target); else text(m.target); }
  });
  eye.observe(document, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  // what the game wrote there, in English: use this instead of reading textContent back
  API.read = el => [...el.childNodes].map(n => { const r = n.nodeType === 3 && seen.get(n); return r && r.out === n.data ? r.en : n.textContent; }).join('');

  const remember = () => { document.documentElement.lang = lang; if (G.caches) caches.open('isl-prefs').then(c => c.put('/isl-lang', new Response(lang))).catch(() => { }); }; // the service worker reads it here
  API.set = l => {
    if (!LANGS[l]) return; const was = lang; lang = l; memo.clear();
    try { localStorage.setItem(KEY, l); } catch (e) { }
    remember(); if (was !== l) { walk(document.documentElement); dispatchEvent(new CustomEvent('isl-lang', { detail: l })); }
  };
  // the switch itself, the same on the first screens, the home screen and in Menu > Settings. Works anywhere it is put
  API.switchHtml = () => `<div class="chips langs" role="group" aria-label="Language">${Object.entries(LANGS).map(([k, n]) => `<button type="button" class="chip${lang === k ? ' sel' : ''}" data-lang="${k}" lang="${k}" aria-pressed="${lang === k}">${n}</button>`).join('')}</div>`;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-lang]'); if (!b) return; e.preventDefault(); API.set(b.dataset.lang); }, true);
  addEventListener('isl-lang', () => document.querySelectorAll('[data-lang]').forEach(b => { const on = b.dataset.lang === lang; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); }));
  // on the login, start and home screens it sits in the top corner (index.html shows and hides #langPick)
  document.addEventListener('DOMContentLoaded', () => { const d = document.createElement('div'); d.id = 'langPick'; d.innerHTML = API.switchHtml(); document.body.appendChild(d); });
  remember();
})(typeof self !== 'undefined' ? self : this);
