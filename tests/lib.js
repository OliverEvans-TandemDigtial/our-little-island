// Serves the site from this folder's parent, with a pretend online save, so the real pages can be tapped without touching anyone's island.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = process.env.SITE ? path.resolve(process.env.SITE) : path.join(__dirname, '..');
const CHROME = process.env.CHROME || (fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : ''); // the second is where Claude's cloud machines keep it
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.webmanifest': 'application/json' };
const GATE = "if (location.hash.includes('demo')) window.__dev";

exports.ROOT = ROOT;
exports.serve = () => new Promise(done => {
  const s = http.createServer((q, r) => {
    let p = path.normalize(path.join(ROOT, decodeURIComponent(q.url.split('?')[0]))); if (!p.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
    if (p.endsWith(path.sep)) p += 'index.html';
    fs.readFile(p, (e, d) => {
      if (e) { r.writeHead(404); return r.end(); }
      if (path.basename(p) === 'game.js') { // the test hook is only on in the #demo island: here it is on everywhere
        const t = d.toString(); if (!t.includes(GATE)) throw new Error('The __dev test hook in game.js has moved: update GATE in tests/lib.js'); d = t.replace(GATE, 'window.__dev');
      }
      r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(d);
    });
  }).listen(0, () => done({ url: `http://localhost:${s.address().port}/`, close: () => s.close() }));
});

// the pretend household: two players, one island well under way, one older island
const look = { v: 2, sex: 'M' };
const docs = now => ({
  'worlds/TEST22': { created: now - 9e8, speed: 1, members: { u1: { name: 'Robin', look, seen: now - 6e4 }, u2: { name: 'Alex', look: { v: 2, sex: 'F' }, seen: now } } },
  'worlds/OLDER2': { created: now - 3e9, speed: 1, members: { u1: { name: 'Robin', look, seen: now - 5e8 } } },
  'data/users/u1/me': { name: 'Robin', code: 'TEST22', look }, 'data/users/u2/me': { name: 'Alex', code: 'TEST22', look: { v: 2, sex: 'F' } },
  'worlds/TEST22/state/shop': { purse: 90000, till: 40, slots: [{ k: 'carrot', n: 5 }] },
  'worlds/TEST22/state/chest': { items: { wood: 5, shell: 3 }, at: now },
  'worlds/TEST22/state/todo': { items: [{ id: 'a1', text: 'Water the leeks', by: 'u2', at: now - 1e6 }] },
  'worlds/TEST22/letters/l1': { from: 'u2', text: 'Hello you', at: now - 1e6, read: {} },
});
const FAKE = now => `(()=>{const D=${JSON.stringify(docs(now))};window.__D=D;window.__calls=0;
const mg=(a,b)=>{for(const k in b)if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==='object')mg(a[k],b[k]);else a[k]=b[k];return a},par=p=>p.slice(0,p.lastIndexOf('/'));
const rpc=(f,a)=>f==='doc_get'?D[a.p]||null:f==='doc_list'?Object.keys(D).filter(p=>par(p)===a.parent).map(path=>({path,data:D[path]})):f==='doc_set'?(D[a.p]=a.d,null):f==='doc_merge'?(D[a.p]=mg(D[a.p]||{},a.d),null):f==='doc_delete'?(delete D[a.p],null)
:f==='house_join'?{k:'hh',players:[{uid:'u1',name:'Robin',w:'TEST22'},{uid:'u2',name:'Alex',w:'TEST22'}]}:f==='island_trash'?(Object.keys(D).filter(p=>(p+'/').startsWith('worlds/'+a.code+'/')).forEach(p=>delete D[p]),null):null;
window.supabase={createClient(){return{rpc:async(f,a)=>{if(!/get|list/.test(f))window.__calls++;const d=rpc(f,a);return{data:d==null?null:JSON.parse(JSON.stringify(d)),error:null}},functions:{invoke:async()=>({data:{text:'Lovely day for it.'}})},
channel(id){const h=[];let st={};const fire=(t,e,x)=>h.forEach(([a,b,c])=>a===t&&b===e&&c(x));const c={on(t,f,cb){h.push([t,f.event,cb]);return c},subscribe(cb){setTimeout(()=>{cb&&cb('SUBSCRIBED');if(id.startsWith('r-')&&!window.__alone)st={pp:[{pr:null}]};fire('presence','sync',{})},50);return c},presenceState:()=>st,track:async()=>{},unsubscribe(){},
send:async m=>{if(id.startsWith('r-')&&!window.__alone&&m.payload.pr){const p={...m.payload.pr,uid:'u2',name:'Alex',look:{v:2,sex:'F'},x:m.payload.pr.x+14,hug:0,ks:0,hold:null,em:null,sb:null,fd:null};setTimeout(()=>fire('broadcast','pr',{payload:{peer:'pp',pr:p}}),10)}}};return c}}}}})();`;

exports.launch = () => chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'], ...(CHROME ? { executablePath: CHROME } : {}) });

// at: the date and time the page believes it is. Without it the real clock is used.
exports.page = async (browser, site, { touch = true, w = 844, h = 390, at = null, query = '?k=hh&u=u1&w=TEST22', alone = false, ls = {}, ua } = {}) => {
  const cx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1, ...(ua ? { userAgent: ua } : {}), permissions: ['microphone', 'clipboard-write', 'clipboard-read'], timezoneId: 'Europe/London', locale: 'en-GB' });
  const g = await cx.newPage(); g.setDefaultTimeout(15000); g.errs = []; g.touch = touch; g.loads = 0;
  g.on('pageerror', e => g.errs.push('page error: ' + e.message));
  // the game guards some of its drawing and evening code and only warns when that breaks. Those are faults too.
  g.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text()) || m.type() === 'warning' && /(Type|Reference|Syntax|Range)Error/.test(m.text())) g.errs.push(m.type() + ': ' + m.text().split('\n')[0]); });
  g.on('response', r => { if (r.status() === 404 && r.url().startsWith(site.url)) g.errs.push('missing file: ' + r.url().slice(site.url.length)); });
  g.on('dialog', d => { g.errs.push('browser pop-up: ' + d.message()); d.dismiss().catch(() => { }); });
  g.on('framenavigated', f => { if (f === g.mainFrame()) g.loads++; });
  const now = at ? +new Date(at) : Date.now();
  await g.route('**/vendor/supabase*', r => r.fulfill({ contentType: 'text/javascript', body: FAKE(now) }));
  await g.route(u => !u.href.startsWith(site.url), r => r.abort());
  await g.addInitScript(({ off, alone, ls }) => {
    if (off) { const D = Date; window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } }; }
    window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 45); window.cancelAnimationFrame = clearTimeout; // about 20 pictures a second: leaves the computer free for tapping
    window.__alone = alone; window.__asks = 0; const ask = (o, k) => { try { const f = o[k]; o[k] = function (...a) { window.__asks++; return f.apply(this, a); }; } catch (e) { } };
    ask(Element.prototype, 'requestFullscreen'); ask(window, 'open'); if (navigator.clipboard) ask(navigator.clipboard, 'writeText'); ask(Notification, 'requestPermission');
    for (const k in ls) if (localStorage.getItem(k) === null) localStorage.setItem(k, ls[k]);
  }, { off: at ? now - Date.now() : 0, alone, ls: { 'isl-install': 'skip', ...ls } });
  g.open = async () => { await g.goto(site.url + query, { waitUntil: 'commit', timeout: 60000 }); };
  g.dev = s => g.evaluate(s => __dev(s), s);
  return g;
};
// from the home screen into the game, with the usual first windows closed
exports.play = async g => {
  await g.open(); await g.waitForSelector('#homePlay', { timeout: 90000 }); await g.waitForFunction(() => !document.getElementById('splash'), null, { timeout: 90000 });
  await g.evaluate(() => homePlay.click()); await g.waitForFunction(() => __dev('STARTED && !!ROOM'), null, { timeout: 20000 }); await g.waitForTimeout(1900);
  await g.dev('try{tutEnd(true)}catch(e){};closeModal()'); await g.waitForTimeout(200);
};
exports.tap = async (g, x, y) => g.touch ? g.touchscreen.tap(x, y) : g.mouse.click(x, y);
