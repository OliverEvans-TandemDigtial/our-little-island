/* Our Little Island: own-home runtime (Dec 16).
   Stands in for the claude.ai artifact runtime, so game.js runs unchanged: window.claude.use('db' | 'user' | 'room' | 'sample').
   - db: Firestore-style docs kept in Supabase (table docs, reached only through key-checked RPCs), with a local cache
     and an outbox so the game opens and saves offline and catches up when the phone is back online.
   - live changes: the database broadcasts every write on channel h-<house key>; clients refresh from it.
   - room: Supabase Realtime presence (who is here) + broadcast (position updates, throttled).
   - push: Web Push subscription + nudges to the partner (edge function notify).
   Config comes from window.ISL_CFG { url, anon, vapid }. */
(function () {
  'use strict';
  const CFG = window.ISL_CFG || {};
  const LS = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { } }
  };
  // ---------------------------------------------------------------- invite link: ?k=<house key>&u=<player id>&w=<island code>
  const q = new URLSearchParams(location.search);
  // After "Log out" the keypad decides who plays here, not the link: a Home Screen icon keeps its old address for good, and would
  // otherwise log the same player straight back in. isl-login = 'out' (logged out) or the player id picked on the keypad since.
  const LOGIN = LS.get('isl-login');
  if (!LOGIN) {
    if (q.get('k')) LS.set('isl-house', q.get('k'));
    if (q.get('u')) LS.set('isl-uid', q.get('u')); // a personal link always says who is playing
  }
  // the link's island is only a first suggestion: used once, so it can't bring back an island you have since left or deleted
  if (LOGIN !== 'out' && q.get('w') && LS.get('isl-w') !== q.get('w')) { if (!LS.get('isl-code')) LS.set('isl-code', q.get('w')); LS.set('isl-w', q.get('w')); }
  const HOUSE = LS.get('isl-house');
  if (!LS.get('isl-uid')) LS.set('isl-uid', 'p-' + Math.random().toString(36).slice(2, 12));
  const UID = LS.get('isl-uid');
  const STANDALONE = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
  const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const ANDROID = /Android/.test(navigator.userAgent);
  const myName = () => { try { return (JSON.parse(LS.get('isl-me') || '{}').name) || 'Your partner'; } catch (e) { return 'Your partner'; } };

  // ---------------------------------------------------------------- service worker
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(e => console.warn('sw', e)));

  if (!window.supabase || !CFG.url) return; // no backend: the game falls back to its own on-device save
  if (!HOUSE) { addEventListener('DOMContentLoaded', joinScreen); return; } // plain link: ask for the island words once
  const sb = window.supabase.createClient(CFG.url, CFG.anon, { auth: { persistSession: false, autoRefreshToken: false }, realtime: { params: { eventsPerSecond: 20 } } });
  window.__sb = sb;

  // ---------------------------------------------------------------- local cache + outbox
  const clone = o => o === undefined ? undefined : JSON.parse(JSON.stringify(o));
  const merge = (a, b) => { for (const k in b) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) merge(a[k], b[k]); else a[k] = b[k]; } return a; };
  const parentOf = p => p.slice(0, p.lastIndexOf('/'));
  const CK = 'isl-sb-cache', OK = 'isl-sb-outbox';
  const cache = new Map(); // path -> data object, or null when known missing
  try { for (const [p, d] of Object.entries(JSON.parse(LS.get(CK) || '{}'))) cache.set(p, d); } catch (e) { }
  let outbox = []; try { outbox = JSON.parse(LS.get(OK) || '[]'); } catch (e) { }
  let saveT = 0;
  function persist() { clearTimeout(saveT); saveT = setTimeout(persistNow, 400); }
  function persistNow() { clearTimeout(saveT); const o = {}; for (const [p, d] of cache) if (d) o[p] = d; LS.set(CK, JSON.stringify(o)); LS.set(OK, JSON.stringify(outbox)); }
  addEventListener('pagehide', persistNow); document.addEventListener('visibilitychange', () => { if (document.hidden) { persistNow(); flush(); } });
  const pending = p => outbox.some(o => o.p === p);
  const loadedColls = new Set();

  async function rpc(fn, args) {
    const { data, error } = await sb.rpc(fn, Object.assign({ k: HOUSE }, args));
    if (error) { const e = new Error(error.message); e.code = /bad key/.test(error.message) ? 'not_granted' : 'unavailable'; throw e; }
    return data;
  }
  // ---------------------------------------------------------------- two phones changing the same thing (Dec 27)
  // Every change remembers what this phone saw before it (base). The server only takes it if that is still what's there; if the
  // partner changed it meanwhile (you were offline, or you both tapped at once) we get theirs back and add our own change on top.
  // merge3 is the general rule; game.js supplies its own for the stall and our shop (window.ISL_MERGE), where stock sells by itself.
  const COUNTS = { 'state/garden': /^g\.[^.]+\.kg$/, 'state/chest': /^items\./, 'state/jobs': /^c\./, 'state/fish': /^(n\.|made$)/, 'state/farm': /^hay\./, 'state/home': /^store\./, 'state/bottle': /^n$/, 'state/night': /^n$/, 'state/moths': /^n\./, villagers: /^pts\./ }; // amounts: both changes count
  const same = (a, b) => a === b || JSON.stringify(sorted(a)) === JSON.stringify(sorted(b)); // key order doesn't matter
  const sorted = v => Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sorted(v[k])])) : v;
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  function merge3(b, m, t, at = '', cnt = null, bits = false) {
    if (cnt && cnt.test(at) && [b, m, t].every(v => v == null || typeof v === 'number')) return Math.max(0, (t || 0) + (m || 0) - (b || 0));
    if (same(m, b)) return t; if (same(t, b)) return m;
    if (!cnt && same(m, t)) return t; // with amounts, both ending on the same number still means two changes
    if (m == null || t == null) return m == null ? t : m; // one of you removed it, the other changed it: keep the change
    if (typeof m === 'number' && typeof t === 'number') return bits ? m | t : Math.max(m, t); // times, levels, records
    if (Array.isArray(m) && Array.isArray(t)) return mergeList(Array.isArray(b) ? b : [], m, t, at, cnt);
    if (isObj(m) && isObj(t)) {
      if (at && m.t && t.t && m.t !== t.t) { // a dated thing stays whole
        if (!(b && b.t)) return t; // both did the same one-off thing: whoever's reached the server first stands
        if (m.t !== b.t && t.t !== b.t) return m.t > t.t ? m : t; }
      const o = {}, B = isObj(b) ? b : {};
      for (const k of new Set([...Object.keys(t), ...Object.keys(m)])) { const v = merge3(B[k], m[k], t[k], at ? at + '.' + k : k, cnt, bits); if (v !== undefined) o[k] = v; }
      return o;
    }
    return m;
  }
  function mergeList(b, m, t, at, cnt) {
    const all = [...m, ...t];
    if (all.length && all.every(x => isObj(x) && x.id != null)) { // things with an id: match them up
      const by = l => new Map(l.map(x => [x.id, x])), B = by(b), M = by(m), out = [];
      for (const x of t) { const v = merge3(B.get(x.id), M.get(x.id), x, at, cnt); if (v != null) out.push(v); }
      const T = by(t); for (const x of m) if (!T.has(x.id) && !(B.has(x.id) && same(B.get(x.id), x))) out.push(x);
      return out;
    }
    const key = x => JSON.stringify(sorted(x)), count = l => { const c = new Map(); for (const x of l) c.set(key(x), (c.get(key(x)) || 0) + 1); return c; };
    const B = count(b), gone = new Map(B), out = []; for (const x of m) gone.set(key(x), (gone.get(key(x)) || 0) - 1); // gone > 0: we took it out, < 0: we put it in
    for (const x of t) { const n = gone.get(key(x)) || 0; if (n > 0) gone.set(key(x), n - 1); else out.push(x); }
    for (const x of m) { const n = gone.get(key(x)) || 0; if (n < 0) { gone.set(key(x), n + 1); out.push(x); } }
    return out.every(x => isObj(x) && x.t) ? out.sort((x, y) => x.t - y.t) : out;
  }
  function mergePlot(b, m, t) { // one farm tile: a harvest or a new planting beats a watering
    const crop = p => p && p.crop ? p.crop + p.pa : '', wet = p => { const w = Math.max(m && m.wu || 0, t && t.wu || 0); return w ? { ...p, wu: w } : p; };
    if (!t || !m) return m || t; const cm = crop(m) !== crop(b), ct = crop(t) !== crop(b);
    if (cm && ct) return crop(m) && !crop(t) ? m : wet(t);
    if (cm) return wet(m); if (ct) return wet(t); return (m.wu || 0) > (t.wu || 0) ? m : t;
  }
  function mergeDoc(p, b, m, t) {
    const [, code, kind, name] = p.split('/'), k = kind + '/' + name; if (!code || !kind) return merge3(b, m, t);
    if (kind === 'plots') return mergePlot(b, m, t);
    const own = window.ISL_MERGE && window.ISL_MERGE[k]; if (own) try { return own(b, m, t); } catch (e) { console.warn('merge', p, e); }
    return merge3(b, m, t, '', COUNTS[k] || COUNTS[kind], k === 'state/seen');
  }
  const OWNRULE = /^worlds\/\w+\/state\/o?shop$/, bootAt = Date.now();
  // send one whole-document change; true when it went in as it was, otherwise the merged document that went in instead
  async function swap(o) {
    let d = o.d, base = o.b === undefined ? null : o.b;
    for (let i = 0; i < 8; i++) {
      const r = await rpc('doc_swap', { p: o.p, d, base, op: o.id, by: UID });
      if (!r) { await rpc('doc_set', { p: o.p, d, by: UID }); return true; } // a server without doc_swap
      if (r.ok) return r.data ? r.data : i ? d : true; // data: an earlier try had got through after all
      if (OWNRULE.test(o.p)) while (!window.ISL_MERGE && Date.now() - bootAt < 60000) await new Promise(r => setTimeout(r, 250)); // the game is still loading: wait for its rule
      base = r.data; d = r.data == null ? o.d : mergeDoc(o.p, o.b, o.d, r.data);
    }
    throw new Error('busy'); // changed under us every time: try again shortly
  }
  let flushing = false, flushWait = 0; const stale = new Set(); // stale: changed on the server while our own change was on its way
  async function flush() {
    if (flushing || !outbox.length) return; flushing = true;
    try {
      while (outbox.length) {
        const o = outbox[0]; let got = true;
        if (o.id && !o.tr) { o.tr = 1; persistNow(); } // from here on it may have reached the server, so later changes no longer fold into it
        if (o.id) got = await swap(o);
        else if (o.op === 'set') await rpc('doc_set', { p: o.p, d: o.d, by: UID });
        else if (o.op === 'update') await rpc('doc_merge', { p: o.p, d: o.d, by: UID });
        else if (o.op === 'delete') await rpc('doc_delete', { p: o.p });
        if (outbox[0] === o) outbox.shift(); persist(); flushWait = 0;
        if (pending(o.p)) { if (got !== true) stale.add(o.p); } else if (stale.delete(o.p)) fetchDoc(o.p).catch(() => { }); else if (got !== true) put(o.p, got);
      }
      setOnline(true);
    } catch (e) {
      console.warn('sync', e); setOnline(false);
      if (e.code === 'not_granted') { badKey(); return; }
      flushWait = Math.min(30000, (flushWait || 1000) * 2); setTimeout(flush, flushWait);
    } finally { flushing = false; }
  }
  addEventListener('online', () => { flush(); refetchAll(); });

  // ---------------------------------------------------------------- subscribers
  const docSubs = new Map(), collSubs = new Map(); // path -> Set(fn)
  function changed(p) {
    for (const f of docSubs.get(p) || []) f();
    for (const f of collSubs.get(parentOf(p)) || []) f();
  }
  function put(p, d) { cache.set(p, d === undefined ? null : d); persist(); changed(p); }

  // ---------------------------------------------------------------- db
  const rid = () => Math.random().toString(36).slice(2, 12) + Date.now().toString(36).slice(-4);
  const snap = (p, fromCache) => { const d = cache.get(p); return { id: p.split('/').pop(), exists: !!d, data: () => d ? clone(d) : undefined, metadata: { fromCache: !!fromCache, hasPendingWrites: pending(p) } }; };
  async function fetchDoc(p) {
    const d = await Promise.race([rpc('doc_get', { p }), new Promise((_, r) => setTimeout(() => r(Object.assign(new Error('timeout'), { code: 'unavailable' })), 7000))]);
    if (!pending(p)) put(p, d || null); return d;
  }
  async function fetchColl(cp) {
    const rows = await rpc('doc_list', { parent: cp });
    if (outbox.some(o => parentOf(o.p) === cp)) { for (const r of rows || []) if (!pending(r.path)) cache.set(r.path, r.data); }
    else { for (const p of [...cache.keys()]) if (parentOf(p) === cp) cache.delete(p); for (const r of rows || []) cache.set(r.path, r.data); }
    loadedColls.add(cp); persist(); for (const f of collSubs.get(cp) || []) f();
  }
  const SHARED = /^worlds\/\w+\/(state|villagers|plots)\//; // both of you change these. Pockets, letters and so on have one writer
  function write(op, p, d) {
    const b = clone(cache.get(p)) || null, two = SHARED.test(p) && op !== 'delete' && !(op === 'update' && !b);
    if (op === 'set') put(p, clone(d));
    else if (op === 'update') { const cur = cache.get(p); put(p, merge(cur ? clone(cur) : {}, clone(d))); }
    else put(p, null);
    if (two) {
      let last = null; for (const o of outbox) if (o.p === p) last = o;
      if (last && last.id && !last.tr) last.d = clone(cache.get(p)); // still waiting to go: fold this change into it
      else outbox.push({ op: 'set', p, d: clone(cache.get(p)), b, id: rid() + rid() });
    } else outbox.push({ op, p, d: clone(d) });
    persist(); flush(); nudges(op, p, d, !b);
    return Promise.resolve();
  }
  function doc(p) {
    return {
      path: p, id: p.split('/').pop(),
      get: async () => { if (!pending(p)) { try { await fetchDoc(p); return snap(p); } catch (e) { if (e.code === 'not_granted') { badKey(); throw e; } } } return snap(p, true); },
      set: d => write('set', p, d),
      update: d => { if (cache.get(p) === null) return Promise.reject(Object.assign(new Error('missing'), { code: 'invalid_argument' })); return write('update', p, d); },
      delete: () => write('delete', p),
      onSnapshot(next, err) {
        const f = () => { try { next(snap(p, !online)); } catch (e) { console.warn(e); } };
        if (!docSubs.has(p)) docSubs.set(p, new Set()); docSubs.get(p).add(f);
        if (cache.has(p)) setTimeout(f, 0);
        fetchDoc(p).then(() => { if (!cache.has(p)) f(); }).catch(e => { if (!cache.has(p)) { cache.set(p, null); f(); } if (err && e.code === 'not_granted') err(e); });
        return () => docSubs.get(p).delete(f);
      },
      collection: c => coll(p + '/' + c)
    };
  }
  function coll(cp, ord = null, lim = 0) {
    const qs = () => {
      let docs = [...cache.keys()].filter(p => cache.get(p) && parentOf(p) === cp).map(p => snap(p));
      if (ord) docs.sort((a, b) => { const x = a.data()[ord[0]], y = b.data()[ord[0]]; return (x < y ? -1 : x > y ? 1 : 0) * (ord[1] === 'desc' ? -1 : 1); });
      if (lim) docs = docs.slice(0, lim);
      return { docs, size: docs.length, empty: !docs.length, docChanges: () => [], metadata: { fromCache: !online } };
    };
    return {
      path: cp, doc: id => doc(cp + '/' + (id || rid())),
      add: async d => { const r = doc(cp + '/' + rid()); await r.set(d); return r; },
      orderBy: (f, dir) => coll(cp, [f, dir], lim), limit: n => coll(cp, ord, n), where: () => coll(cp, ord, lim),
      get: async () => { try { await fetchColl(cp); } catch (e) { } return qs(); },
      onSnapshot(next) {
        const f = () => { try { next(qs()); } catch (e) { console.warn(e); } };
        if (!collSubs.has(cp)) collSubs.set(cp, new Set()); collSubs.get(cp).add(f);
        setTimeout(f, 0); fetchColl(cp).catch(() => { });
        return () => collSubs.get(cp).delete(f);
      }
    };
  }
  // wait for the outbox: true when everything reached the server, or (unless online is asked for) is at least stored on this device
  async function settle(ms, needOnline) {
    const end = Date.now() + ms; flush(); while (outbox.length && Date.now() < end) await new Promise(r => setTimeout(r, 100));
    persistNow(); return !outbox.length || !needOnline && LS.get(OK) === JSON.stringify(outbox);
  }
  const db = { doc, collection: coll, local: false, home: true, settle, mergeDoc };

  // ---------------------------------------------------------------- live changes from the database
  let online = navigator.onLine, liveUp = false;
  function setOnline(v) { online = v; }
  function refetchAll() { for (const p of docSubs.keys()) if (docSubs.get(p).size) fetchDoc(p).catch(() => { }); for (const cp of collSubs.keys()) if (collSubs.get(cp).size) fetchColl(cp).catch(() => { }); }
  const live = sb.channel('h-' + HOUSE, { config: { broadcast: { self: false } } });
  live.on('broadcast', { event: 'doc' }, ({ payload: m }) => {
    if (!m || !m.p) return; if (pending(m.p)) { if (m.by !== UID) stale.add(m.p); return; }
    if (m.x) put(m.p, null); else if (m.d) put(m.p, m.d); else fetchDoc(m.p).catch(() => { });
  }).subscribe(st => { if (st === 'SUBSCRIBED') { if (liveUp) refetchAll(); liveUp = true; setOnline(true); } else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') setOnline(false); });

  // ---------------------------------------------------------------- room (live presence + positions)
  const PEER = 'pr-' + Math.random().toString(36).slice(2, 10);
  let partnerHere = false;
  const roomNS = {
    async join(name) {
      const ch = sb.channel('r-' + HOUSE + '-' + name, { config: { presence: { key: PEER }, broadcast: { self: false } } });
      const peers = new Map(); let mine = null, myAt = Date.now(), cbs = [], sendT = 0, lastSend = 0;
      const emit = () => {
        const list = [{ peer: PEER, isMe: true, sameTab: true, kind: 'viewer', presence: mine, updatedAt: myAt }];
        for (const [peer, v] of peers) list.push({ peer, isMe: false, sameTab: false, kind: 'viewer', presence: v.pr, updatedAt: v.at });
        partnerHere = list.some(x => !x.isMe && x.presence && x.presence.uid && x.presence.uid !== UID);
        for (const f of cbs) try { f({ peers: list }); } catch (e) { console.warn(e); }
      };
      const send = () => { sendT = 0; lastSend = Date.now(); if (mine) ch.send({ type: 'broadcast', event: 'pr', payload: { peer: PEER, pr: mine } }).catch(() => { }); };
      ch.on('presence', { event: 'sync' }, () => {
        const st = ch.presenceState(), keys = new Set(Object.keys(st));
        for (const k of [...peers.keys()]) if (!keys.has(k)) peers.delete(k);
        for (const k of keys) if (k !== PEER && !peers.has(k)) { const m = (st[k] || [])[0] || {}; peers.set(k, { pr: m.pr || null, at: Date.now() }); }
        emit();
      }).on('presence', { event: 'join' }, ({ key }) => { if (key !== PEER) setTimeout(send, 300); })
        .on('broadcast', { event: 'pr' }, ({ payload: m }) => { if (!m || m.peer === PEER) return; peers.set(m.peer, { pr: m.pr, at: Date.now() }); emit(); });
      await new Promise(res => { let done = false; ch.subscribe(async st => { if (st === 'SUBSCRIBED') { await ch.track({ pr: mine }); if (!done) { done = true; res(); } } }); setTimeout(() => { if (!done) { done = true; res(); } }, 6000); });
      setTimeout(() => { if (!partnerHere) notify('here', myName() + ' is on the island. Come and say hello!'); }, 12000);
      return {
        onPeers(cb) { cbs.push(cb); setTimeout(emit, 0); return () => { cbs = cbs.filter(f => f !== cb); }; },
        presence(pr) { const first = !mine; mine = pr; myAt = Date.now(); if (first) ch.track({ pr }).catch(() => { }); if (!sendT) sendT = setTimeout(send, Math.max(0, 140 - (Date.now() - lastSend))); return Promise.resolve(); },
        leave() { ch.unsubscribe(); }
      };
    }
  };

  // ---------------------------------------------------------------- nudges to the partner's phone
  const notifyAt = {};
  function notify(kind, body) {
    if (!CFG.url) return; const t = Date.now(); if (notifyAt[kind] && t - notifyAt[kind] < 20000) return; notifyAt[kind] = t;
    sb.functions.invoke('notify', { body: { k: HOUSE, from: UID, kind, body } }).catch(() => { });
  }
  function nudges(op, p, d, fresh) {
    try {
      if (!/^worlds\//.test(p) || op === 'delete') return;
      const rest = p.split('/').slice(2).join('/'), n = myName();
      if (partnerHere && rest !== 'state/todo') return; // they are playing right now and see it in the game
      if (/^gifts\//.test(rest) && op === 'set' && d && d.from === UID && !d.opened) notify('gift', n + ' left you a present on the doorstep 🎁');
      else if (/^letters\//.test(rest) && op === 'set' && d && d.from === UID) notify('letter', n + ' sent you a letter ✉️');
      else if (/^memories\//.test(rest) && op === 'set' && fresh && d && d.by === UID && d.kind === 'wish' && d.notes && d.notes[UID]) notify('letter', n + ' wrote you a note on a bench ✉️');
      else if (rest === 'state/todo' && op === 'set' && d && !partnerHere) {
        const before = lastTodo[p] || [], ids = new Set(before.map(i => i.id)), was = new Map(before.map(i => [i.id, i]));
        for (const i of d.items || []) {
          if (!ids.has(i.id) && i.by === UID) { notify('list', n + ' added to your list: ' + String(i.text).slice(0, 80)); break; }
          if (i.done && i.done.by === UID && was.get(i.id) && !was.get(i.id).done) { notify('tick', n + ' ticked off: ' + String(i.text).slice(0, 80)); break; }
        }
      }
      if (rest === 'state/todo' && d) lastTodo[p] = clone(d.items || []);
    } catch (e) { console.warn('nudge', e); }
  }
  const lastTodo = {};

  // ---------------------------------------------------------------- the runtime the game asks for
  const user = { id: async () => UID };
  // ---------------------------------------------------------------- villager chat: the edge function 'villager' asks Google Gemini (its key is kept there, never here)
  // Any trouble is thrown, and the game carries on with the villager's ready-written lines. When the free allowance is used up it isn't asked again for a while.
  let aiRest = 0;
  const sample = async messages => {
    if (Date.now() < aiRest || !navigator.onLine) throw new Error('villagers are resting');
    const { data, error } = await Promise.race([sb.functions.invoke('villager', { body: { k: HOUSE, messages } }), new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 15000))]);
    if (error || !data || !data.text) { aiRest = Date.now() + (data && data.wait || 0) * 1000; throw new Error(data && data.error || 'unavailable'); }
    return { text: data.text };
  };
  sample.note = "Villagers' replies are written by Google's AI. What you type is sent to Google, so leave private things out.";
  window.claude = { use: async name => { if (name === 'sample') return sample; if (name === 'db') return db; if (name === 'user') return user; if (name === 'room') return roomNS; throw Object.assign(new Error('not here'), { code: 'not_granted' }); } };
  // keep a copy of the list so nudges can tell what changed
  setInterval(() => { for (const [p, d] of cache) if (/\/state\/todo$/.test(p) && d && !pending(p)) lastTodo[p] = clone(d.items || []); }, 2000);
  flush();

  // ---------------------------------------------------------------- Saved islands: list, switch, start new, delete (Dec 23, Oliver asked)
  // The home screen's "Saved islands" button (game.js) opens a list of every island in this household (yours and your partner's).
  const ago = t => { if (!t) return ''; const m = Math.round((Date.now() - t) / 60000); return m < 2 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago'; };
  window.islIslands = () => islandsPanel();
  window.islCount = async () => (await rpc('doc_list', { parent: 'worlds' }) || []).filter(r => ISL.test(r.path) && r.data && r.data.created).length;
  const ISL = /^worlds\/[A-Z0-9]{6}$/;
  addEventListener('keydown', e => { const p = e.key === 'Escape' && document.getElementById('islPanel'); if (p) p.remove(); });
  // drop what this device remembers about one island ('' = every island): the game keeps those as isl-<thing>:<CODE>
  function forget(code) { try { for (const k of Object.keys(localStorage)) if (code ? k.endsWith(':' + code) : /^isl-[a-z-]+:[A-Z0-9]{6}$/.test(k)) LS.del(k); } catch (e) { } }
  // Log out (Menu > Settings): forget who plays here and go back to the keypad. The game calls this once every change is saved online.
  window.islLogOut = async () => {
    try { await Promise.race([nudgeOff(), new Promise(r => setTimeout(r, 2000))]); } catch (e) { }
    for (const k of ['isl-house', 'isl-uid', 'isl-code', 'isl-w', 'isl-me', 'isl-tut', 'isl-todo-seen', 'isl-push']) LS.del(k); forget('');
    LS.set('isl-login', 'out'); cache.clear(); outbox = []; persistNow(); location.replace(location.origin + location.pathname);
  };
  async function islandsPanel(note) {
    style(); let el = document.getElementById('islPanel'); if (!el) { el = document.createElement('div'); el.id = 'islPanel'; document.body.appendChild(el); }
    el.innerHTML = `<div class="ibox"><h2>Saved islands</h2><p class="ismall">Loading...</p></div>`;
    let rows = []; try { rows = await rpc('doc_list', { parent: 'worlds' }); } catch (e) { note = "Can't reach your saved islands right now. Check your internet and try again."; rows = [...cache.keys()].filter(p => ISL.test(p) && cache.get(p)).map(p => ({ path: p, data: cache.get(p) })); }
    if (!el.isConnected) return; // closed while loading
    const cur = LS.get('isl-code'); const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    rows = (rows || []).map(r => ({ code: r.path.split('/')[1], d: r.data || {} })).filter(r => /^[A-Z0-9]{6}$/.test(r.code) && r.d.created).sort((a, b) => (b.code === cur) - (a.code === cur) || (b.d.created || 0) - (a.d.created || 0));
    const list = rows.map(r => {
      const ms = Object.entries(r.d.members || {}), names = ms.map(([, m]) => esc(m.name || 'Someone')).join(' & '), seen = Math.max(0, ...ms.map(([, m]) => m.seen || 0)), mine = !!(r.d.members || {})[UID];
      return `<li class="isl${r.code === cur ? ' cur' : ''}"><div><b>${names ? names + "'s island" : 'New island'}</b>${r.code === cur ? ' <span class="tag">last played here</span>' : ''}<br><span class="ismall">${[r.d.created && 'started ' + new Date(r.d.created).toLocaleDateString(), seen && 'last played ' + ago(seen)].filter(Boolean).join(' · ')}</span></div>
        <div class="ib2"><button class="ibtn" data-play="${r.code}">${r.code === cur ? 'Continue' : mine ? 'Play' : 'Join'}</button><button class="ibtn del" data-del="${r.code}">Delete</button></div></li>`;
    }).join('');
    el.innerHTML = `<div class="ibox wide"><h2>Saved islands</h2>${note ? `<p class="inote">${esc(note)}</p>` : ''}<ul class="isls">${list || `<li class="ismall">${note ? '' : 'No saved islands yet.'}</li>`}</ul>
      <p><button class="ibtn ghost2" id="islNew">Start a new island</button> <button class="ibtn ghost2" id="islClose">Close</button></p>
      <p class="ismall">Every island saves by itself, so you can switch without losing anything. Deleting one removes it for both of you.</p></div>`;
    el.querySelector('#islClose').onclick = () => el.remove();
    el.querySelector('#islNew').onclick = newIsland; (el.querySelector('[data-play]') || el.querySelector('#islNew')).focus({ preventScroll: true });
    el.querySelectorAll('[data-play]').forEach(b => b.onclick = () => { const go = document.getElementById('homePlay'); if (b.dataset.play === cur && go) { el.remove(); go.click(); } else { b.disabled = true; b.textContent = 'Opening...'; switchTo(b.dataset.play); } });
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Tap again to delete'; setTimeout(() => { if (b.isConnected) { b.dataset.sure = ''; b.textContent = 'Delete'; } }, 4000); return; }
      const code = b.dataset.del; b.disabled = true; b.textContent = 'Deleting...';
      try { await flush(); await rpc('island_trash', { code }); } catch (e) { return islandsPanel("Couldn't delete that island. Check your internet and try again."); }
      for (const p of [...cache.keys()]) if (p === 'worlds/' + code || p.startsWith('worlds/' + code + '/')) cache.delete(p); outbox = outbox.filter(o => !(o.p + '/').startsWith('worlds/' + code + '/')); persistNow(); forget(code);
      if (code === LS.get('isl-code')) { await setMyCode(null); location.reload(); } else islandsPanel('That island is deleted.');
    });
  }
  async function setMyCode(code) {
    if (code) LS.set('isl-code', code); else LS.del('isl-code');
    let me = {}; try { me = JSON.parse(LS.get('isl-me') || '{}'); } catch (e) { }
    try { await rpc('doc_merge', { p: 'data/users/' + UID + '/me', d: { code, name: me.name, look: me.look }, by: UID }); } catch (e) { }
    cache.delete('data/users/' + UID + '/me'); persistNow();
  }
  async function switchTo(code) { await flush(); await setMyCode(code); location.reload(); }
  async function newIsland() {
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let code = ''; for (let i = 0; i < 6; i++) code += A[Math.floor(Math.random() * A.length)];
    try { await flush(); await rpc('doc_set', { p: 'worlds/' + code, d: { created: Date.now(), speed: 1, members: {} }, by: UID }); } catch (e) { return islandsPanel("Couldn't start a new island. Check your internet and try again."); }
    await setMyCode(code); location.reload(); // nobody has joined it yet, so the game starts from the beginning: your character (filled in), the arrival, the tour
  }
  // ---------------------------------------------------------------- push notifications (opt-in card)
  const b64u = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map(c => c.charCodeAt(0))); };
  async function enablePush() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !CFG.vapid) return 'unsupported';
    const perm = await Notification.requestPermission(); if (perm !== 'granted') { LS.set('isl-push', 'no'); return perm; }
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(CFG.vapid) });
    await rpc('push_save', { uid: UID, sub: sub.toJSON() }); LS.set('isl-push', 'on'); return 'granted';
  }
  window.islPush = enablePush;
  async function nudgeOff() { // stop them on this device only: the server drops the address the next time it tries it
    if (!('serviceWorker' in navigator)) return; const reg = await navigator.serviceWorker.getRegistration(), sub = reg && reg.pushManager && await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe();
  }
  async function nudgeTest() { // TEMPORARY (Dec 27, Oliver asked): Settings > Notifications > "Send a test" pushes to this phone only
    if (Notification.permission !== 'granted') return 'denied';
    const reg = await navigator.serviceWorker.ready; let sub = await reg.pushManager.getSubscription();
    if (!sub) { if (await enablePush() !== 'granted') return 'error'; sub = await reg.pushManager.getSubscription(); }
    if (!sub) return 'error';
    await rpc('push_save', { uid: UID, sub: sub.toJSON() }); // so the server knows this exact phone
    const { data, error } = await sb.functions.invoke('notify', { body: { k: HOUSE, from: UID, kind: 'test', body: 'Test nudge: notifications work on this phone 🌴', endpoint: sub.endpoint } });
    if (error || !data) return 'error'; return data.sent ? 'sent' : (data.why || 'error');
  }
  window.islNudge = { can: () => canPush(), on: () => LS.get('isl-push') === 'on' && Notification.permission === 'granted', set: async on => { if (on) return enablePush(); LS.set('isl-push', 'no'); await nudgeOff(); return 'off'; }, test: nudgeTest };
  async function refreshPush() { // keep the server's copy of this phone's subscription fresh
    try { if (LS.get('isl-push') !== 'on' || Notification.permission !== 'granted') return; const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); if (sub) await rpc('push_save', { uid: UID, sub: sub.toJSON() }); else await enablePush(); } catch (e) { console.warn('push', e); }
  }
  setTimeout(refreshPush, 8000);
  const canPush = () => 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window && (!IOS || STANDALONE);
  setTimeout(() => { if (canPush() && Notification.permission === 'default' && !LS.get('isl-push')) card('pushCard', `<b>Get a nudge from your partner?</b><p>Your phone can tell you when they leave you a present, add to your list, or arrive on the island.</p>`, [['Yes please', async () => { const r = await enablePush(); if (r !== 'granted') LS.set('isl-push', 'no'); }], ['Not now', () => LS.set('isl-push', 'later')]]); }, 90000);

  // ---------------------------------------------------------------- install guide (phone browser, first visit)
  addEventListener('DOMContentLoaded', () => {
    style();
    if (STANDALONE || !(IOS || ANDROID) || LS.get('isl-install') === 'skip') return;
    let deferred = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; const b = document.getElementById('instGo'); if (b) b.hidden = false; });
    const ios = `<ol><li>Tap the <b>Share</b> button <span class="ib">⬆︎</span> (bottom of Safari, or ⋯ then Share)</li><li>Scroll down and tap <b>Add to Home Screen</b></li><li>Tap <b>Add</b>, then open <b>Our Island</b> from your Home Screen</li></ol>`;
    const android = `<p><button id="instGo" class="ibtn" hidden>Install Our Island</button></p><ol><li>Tap <b>Install</b> above, or the <b>⋮</b> menu then <b>Install app</b> / <b>Add to Home screen</b></li><li>Open <b>Our Island</b> from your Home Screen</li></ol>`;
    const el = document.createElement('div'); el.id = 'instPanel';
    el.innerHTML = `<div class="ibox"><img src="icons/icon-192.png" alt=""><h2>Put the island on your Home Screen</h2><p>It then opens full screen like an app, keeps your save, and can nudge you when your partner plays.</p>${IOS ? ios : android}<p class="ismall"><a href="#" id="instSkip">Play in the browser for now</a></p></div>`;
    document.body.appendChild(el);
    el.querySelector('#instSkip').onclick = e => { e.preventDefault(); LS.set('isl-install', 'skip'); el.remove(); };
    const go = el.querySelector('#instGo'); if (go) go.onclick = async () => { if (!deferred) return; deferred.prompt(); const r = await deferred.userChoice; if (r.outcome === 'accepted') el.querySelector('.ibox').innerHTML = '<h2>Installed!</h2><p>Open <b>Our Island</b> from your Home Screen.</p>'; };
  });
  function style() {
    if (document.getElementById('islStyle')) return; const s = document.createElement('style'); s.id = 'islStyle';
    s.textContent = `#instPanel,.islCard{position:fixed;z-index:99999;font:16px/1.4 'Pixelify Sans',system-ui,sans-serif;color:#3a2a1e}
#instPanel{inset:0;background:rgba(20,30,40,.72);display:flex;align-items:center;justify-content:center;padding:16px}
.ibox{background:#f4e6c8;border:4px solid #7a4a2a;border-radius:6px;max-width:420px;padding:18px 20px;box-shadow:0 6px 0 #4a2a1a;text-align:left}
.ibox img{width:64px;height:64px;image-rendering:pixelated;display:block;margin:0 auto 6px}.ibox h2{margin:4px 0 8px;font-size:20px;text-align:center}
.ibox ol{padding-left:22px}.ibox li{margin:6px 0}.ib{display:inline-block;border:1px solid #7a4a2a;border-radius:4px;padding:0 5px}
.ibtn,.islCard button{font:inherit;font-weight:600;background:#6aa84a;color:#fff;border:0;border-bottom:3px solid #3f7a2a;border-radius:5px;padding:10px 16px;margin:4px 6px 0 0}
.ismall{text-align:center;font-size:14px}
#instPanel.joinPanel{background:#2a4f5c}.joinPanel .ibtn{margin:0}.pin{text-align:center;max-width:340px}.pin p{margin:4px 0}.dots{display:flex;justify-content:center;gap:12px;margin:14px 0 4px}.dots i{width:16px;height:16px;border:3px solid #7a4a2a;border-radius:50%;background:#fffaf0}.dots i.on{background:#7a4a2a}.pad{display:grid;grid-template-columns:repeat(3,64px);gap:10px;justify-content:center;margin-top:6px}.pad button{font:600 24px 'Pixelify Sans',system-ui,sans-serif;height:56px;border:0;border-bottom:4px solid #b8a07a;border-radius:8px;background:#fffaf0;color:#3a2a1e;touch-action:manipulation}.pad button:active{transform:translateY(2px);border-bottom-width:2px}.shake{animation:shk .35s}@keyframes shk{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}@media (max-height:520px){.pin img{display:none}.pin h2{font-size:17px;margin:0 0 4px}.pad{gap:6px}.pad button{height:42px;font-size:20px}.dots{margin:8px 0 2px}}#instPanel{overflow:auto}#islPanel{position:fixed;inset:0;z-index:99998;background:rgba(20,30,40,.72);display:flex;align-items:flex-start;justify-content:center;padding:16px;overflow:auto;font:16px/1.4 'Pixelify Sans',system-ui,sans-serif;color:#3a2a1e}#islPanel .ibox.wide{max-width:520px;width:100%;margin:auto}@media (max-height:460px){#islPanel{padding:8px 16px}#islPanel .ibox{padding:8px 16px}}.isls{list-style:none;padding:0;margin:8px 0;max-height:52vh;overflow:auto}.isl{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 6px;border-bottom:2px dashed #d8c4a0}.isl.cur{background:#fff6e0}.ib2{display:flex;gap:6px;flex-shrink:0}.ib2 .ibtn{margin:0;padding:8px 12px}.ibtn.del{background:#b85a4a;border-bottom-color:#7a3428}.ibtn.ghost2{background:#b8a07a;border-bottom-color:#7a6040}.tag{white-space:nowrap;display:inline-block;font-size:12px;background:#6aa84a;color:#fff;border-radius:4px;padding:1px 6px}.inote{background:#fff6e0;border-radius:5px;padding:6px 8px}#islPanel .ismall{text-align:left}.ierr{color:#a33;min-height:1.2em;font-size:14px}.jWho{display:flex;flex-direction:column;gap:10px}.jWho .ibtn{width:100%;font-size:18px}.ismall a{color:#7a4a2a}
.islCard{left:50%;bottom:16px;transform:translateX(-50%);background:#f4e6c8;border:3px solid #7a4a2a;border-radius:6px;padding:12px 14px;max-width:360px;width:calc(100% - 32px);box-shadow:0 4px 0 #4a2a1a}
.islCard p{margin:4px 0 6px;font-size:14px}.islCard button+button{background:#b8a07a;border-bottom-color:#7a6040}`;
    document.head.appendChild(s);
  }
  function card(id, html, btns) {
    if (document.getElementById(id)) return; const el = document.createElement('div'); el.className = 'islCard'; el.id = id; el.innerHTML = html;
    for (const [label, fn] of btns) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { el.remove(); fn(); }; el.appendChild(b); }
    document.body.appendChild(el);
  }
  function badKey() { if (document.getElementById('keyCard')) return; style(); card('keyCard', '<b>This island link has expired.</b><p>Ask your partner for the latest island link and open it on this phone.</p>', [['OK', () => { }]]); }
  function joinScreen() {
    style(); const sb0 = window.supabase.createClient(CFG.url, CFG.anon, { auth: { persistSession: false } });
    const el = document.createElement('div'); el.id = 'instPanel'; el.className = 'joinPanel'; document.body.appendChild(el);
    const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const ask = (msg) => { // passcode screen: 6 dots + a keypad (phone keyboard and PC number keys work too)
      let code = '', busy = false;
      el.innerHTML = `<div class="ibox pin"><img src="icons/icon-192.png" alt=""><h2>Welcome to Our Little Island</h2><p>Enter your 6-digit code. You only need to do this once on each phone.</p>
        <div class="dots">${'<i></i>'.repeat(6)}</div><p class="ierr">${esc(msg || '')}</p>
        <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button type="button" data-k="${k}">${k}</button>`).join('')}</div></div>`;
      const dots = [...el.querySelectorAll('.dots i')];
      const show = () => dots.forEach((d, i) => d.classList.toggle('on', i < code.length));
      const press = async k => {
        if (busy) return;
        if (k === '⌫') code = code.slice(0, -1); else if (code.length < 6) code += k;
        show(); if (code.length < 6) return;
        busy = true; el.querySelector('.ierr').textContent = 'Checking...';
        const { data, error } = await sb0.rpc('house_join', { code });
        if (error) { removeEventListener('keydown', onKey); return ask(/too many/.test(error.message) ? 'Too many wrong tries. Please wait a few hours and try again.' : "That code didn't match. Try again."); }
        removeEventListener('keydown', onKey); pick(data);
      };
      const onKey = e => { if (/^[0-9]$/.test(e.key)) press(+e.key); else if (e.key === 'Backspace') press('⌫'); };
      addEventListener('keydown', onKey);
      el.querySelectorAll('.pad button').forEach(b => b.onclick = () => press(b.dataset.k === '⌫' ? '⌫' : +b.dataset.k));
      if (msg) { const d = el.querySelector('.dots'); d.classList.add('shake'); }
    };
    const pick = async (data) => {
      const players = data.players || [];
      for (const p of players) { try { const { data: me } = await sb0.rpc('doc_get', { k: data.k, p: 'data/users/' + p.uid + '/me' }); if (me && me.name && me.name !== 'You') p.shown = me.name; } catch (e) { } }
      el.innerHTML = `<div class="ibox"><img src="icons/icon-192.png" alt=""><h2>Who's playing on this phone?</h2><div class="jWho"></div></div>`;
      const box = el.querySelector('.jWho');
      for (const p of players) { const b = document.createElement('button'); b.className = 'ibtn'; b.textContent = p.shown || p.name; b.onclick = () => go(data.k, p); box.appendChild(b); }
    };
    const go = (k, p) => {
      LS.set('isl-house', k); LS.set('isl-uid', p.uid); if (LS.get('isl-login')) LS.set('isl-login', p.uid); if (p.w && !LS.get('isl-code')) LS.set('isl-code', p.w);
      const u = new URL(location.href); u.search = ''; u.searchParams.set('k', k); u.searchParams.set('u', p.uid); if (p.w) u.searchParams.set('w', p.w);
      location.replace(u.toString()); // the address now carries the key, so Add to Home Screen keeps it (on iPhone the Home Screen app has its own storage)
    };
    ask();
  }
})();
