// Opens every screen in the game, taps every button on it the way a finger would, and fails if a button breaks, does nothing or is covered up.
// New windows that a tap opens are searched too. Run: node buttons.js [only these screens, with commas between] (see README.md)
const L = require('./lib.js'), { SCREENS, STARTS, QUIET } = require('./screens.js');
const only = process.argv[2], ALL = !!process.env.ALL, WORKERS = +process.env.WORKERS || Math.max(2, Math.min(4, require('os').cpus().length));
const [PART, OF] = (process.env.SHARD || '1/1').split('/').map(Number); // SHARD=2/4 does the second quarter, to share the work between machines
const PER_LIST = ALL ? 1e9 : 3; // rows of the same kind (items, colours, villagers' wares): try the first few of each list
const faults = new Map(), tested = new Set(), listed = {}, screens = new Set(); let taps = 0;
const fault = (where, what) => { const k = where + ' | ' + what.replace(/\d{5,}/g, '#'); if (!faults.has(k)) { faults.set(k, 1); console.log('  FAULT  ' + where + ': ' + what); } };

// ---- run inside the page
const IN_PAGE = () => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  const key = e => { if (e.id) return '#' + e.id; const d = Object.entries(e.dataset).filter(([k]) => k !== 'sure').map(([k, v]) => k + '=' + v).join(','), c = e.getAttribute('onclick'); return c ? 'onclick ' + c : d ? '[' + d + ']' : '"' + (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 40) + '"'; };
  const kind = e => e.id ? '#' + e.id : e.getAttribute('onclick') ? 'onclick ' + e.getAttribute('onclick').replace(/'[^']*'/g, "''") : e.className.toString().replace(/\b(on|sel|ok|held|cur)\b/g, '').trim() + '[' + Object.keys(e.dataset).join() + ']' + (Object.keys(e.dataset).length ? '' : key(e));
  const top = () => document.querySelector('#gift') || document.querySelector('#arr') || document.querySelector('#instPanel') || document.querySelector('#islPanel') || document.querySelector('#modal.on') || (document.querySelector('#title:not([hidden])') ? document.body : document.querySelector('#hud'));
  const all = () => [...top().querySelectorAll('button,a[href],[onclick],[role=button],input[type=range],input[type=checkbox],select')].filter(vis);
  window.__T = {
    where: () => { const m = document.querySelector('#modal.on'), t = top(), n = t.id === 'modal' ? (__dev('openPanel') + ' "' + document.querySelector('#mTitle').textContent.trim() + '"') : t === document.body ? 'home screen' : t.id; const tab = t.querySelector && t.querySelector('.tab.on'); return n + (m && tab ? ' > ' + (tab.firstChild ? tab.firstChild.textContent : tab.textContent).trim() : ''); },
    list: () => { const n = {}; return all().map(e => { const k = key(e); n[k] = (n[k] || 0) + 1; return { key: k, n: n[k], kind: kind(e), off: e.disabled || e.getAttribute('aria-disabled') === 'true', picked: /\b(on|sel)\b/.test(e.className) || e.getAttribute('aria-selected') === 'true', text: (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40) }; }); },
    fill: () => { for (const i of top().querySelectorAll('textarea,input:not([type=range]):not([type=checkbox])')) if (vis(i) && !i.value) { i.value = 'Hello'; i.dispatchEvent(new Event('input', { bubbles: true })); } },
    aim: (k, n) => { // a slider is tapped on its far side, so the tap always moves it, even when another screen has already set it
      const e = all().filter(e => key(e) === k)[n - 1]; if (!e) return null; e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
      const r = e.getBoundingClientRect(), x = r.left + r.width * (e.type === 'range' ? ((e.value - e.min) / (e.max - e.min) < .5 ? .75 : .25) : .5), y = r.top + r.height / 2, h = document.elementFromPoint(x, y);
      if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return { x, y, bad: 'is off the edge of the screen' };
      if (!h || !(e.contains(h) || h.contains(e) && h.closest('label'))) return { x, y, bad: 'is covered by ' + (h ? (h.id ? '#' + h.id : h.tagName.toLowerCase() + '.' + h.className) : 'nothing tappable') };
      return { x, y };
    },
    // everything a working button could change. Clocks and moving pictures are left out, or every button would look alive
    snap: () => {
      const q = s => { const e = document.querySelector(s); return e ? e.className + '|' + e.hidden + '|' + e.style.cssText + '|' + e.innerHTML : ''; };
      const ui = ['#modal', '#title', '#toast', '#hint', '#bar', '#barPick', '#toolBag', '#br', '#brPop', '#placeBar', '#garBar', '#looseBar', '#potBar', '#putBar', '#deco', '#tut', '#zoom', '#vcBox', '#islPanel', '#instPanel', '#tr', '#gift', '#arr', '#reel'].map(q).join('~').replace(/\d+ (s|min|sec|seconds?) ago/g, '');
      const val = [...document.querySelectorAll('input,textarea')].map(i => i.value).join('|');
      let g = ''; try { g = __dev(`JSON.stringify([settings,P.tool,P.emote&&P.emote.t,P.hugT,P.pushT,P.kissT,P.hold,P.netT,Math.round(Z*20),AREA,!!DSEQ,travelling,POCKET,openPanel,!!DECO&&DECO.sel,!!PLACE,PLOTS.length,!!SIGN_PLACE,particles.length>0&&particles[0].t])`); } catch (e) { }
      return ui + val + g + window.__asks + location.href + JSON.stringify(ISL_I18N && document.documentElement.lang);
    },
  };
};
// put the island back as it was, without the wait of loading it again
const RESET = `(()=>{const f=[()=>{HOUR_TEST=null;if(ARRIVE)arrEnd(true)},()=>{if(STO)storyEnd()},()=>tutEnd(true),()=>decoClose(),()=>placeEnd(),()=>{SIGN_PLACE=false},()=>plantStop(),()=>{GPLACE=null;GDIR=0;garBar()},()=>looseStop(),()=>potStop(),()=>closeBarPick(),()=>bagClose(),()=>brClose(),()=>{if(P.seat)homeStand()},()=>{for(let i=0;i<4&&openPanel;i++){onClose=null;closeModal()}},
()=>{const g=$('#islPanel');if(g)g.remove()},()=>{toastBox.innerHTML='';toastLast='';CHEER=null;($('#cheer')||{}).innerHTML=''},()=>{P.tasks=[];P.path=null;P.hold=null;P.emote=null;P.hugT=0;P.busy=0;P.pushT=0;P.kissT=0;DSEQ=null},
()=>{for(const k in ITEMS)POCKET[k]=20},()=>{SHOP.purse=90000},()=>{if(STORY.bar)storySave({bar:''});barFit();renderBar()},()=>{if(clockMode()!=='real')setClock('real')},()=>{bagTab='all';menuTab='island';boardTab='list'},()=>{settings.controls='tap';settings.sound=true},()=>{if(AREA!=='island'){useArea('island');P.x=(DOOR_X+.5)*T;P.y=(DOOR_Y+1.6)*T}},()=>{ISL_I18N.lang==='it'&&ISL_I18N.set&&ISL_I18N.set('en')}];
const bad=[];for(const x of f)try{x()}catch(e){bad.push(e.message)}return bad.join('; ')})()`;

async function step({ g, loads }, s) { const a = await g.evaluate(([k, n]) => __T.aim(k, n), s); if (!a || a.bad) return false; await L.tap(g, a.x, a.y); await g.waitForTimeout(350); return g.loads === loads; }
async function fresh(ctx, job) { // a page showing the job's screen
  const st = job.start ? STARTS[job.screen] : null, same = () => ctx.g.evaluate(() => { try { const i = document.getElementById('islPanel'); if (i) i.remove(); if (__dev('openPanel') && document.querySelector('#mTitle').textContent !== window.__T0.title) __dev('onClose=null;closeModal()'); __dev("toastBox.innerHTML='';toastLast=''"); } catch (e) { } return __T.where() + __T.list().map(x => x.key).join() === __T0.sig; });
  if (ctx.g && st && !ctx.dirty && ctx.kind === job.screen && ctx.g.loads === ctx.loads && await same()) { for (const s of job.path) if (!await step(ctx, s)) return false; return true; }
  if (ctx.g && !st && !ctx.dirty && ctx.kind === 'play' && ctx.g.loads === ctx.loads && (await ctx.g.dev(RESET), await ctx.g.evaluate(() => __T.where()) === 'hud')) { }
  else {
    if (ctx.g) await ctx.g.context().close(); ctx.kind = st ? job.screen : 'play'; ctx.dirty = false;
    const g = ctx.g = await L.page(ctx.b, ctx.site, st ? st.page : { at: '2027-05-18T13:00:00' });
    if (st) { await g.open(); await g.waitForSelector(st.wait, { timeout: 90000 }); await g.waitForFunction(() => { const s = document.getElementById('splash'); return !s || s.classList.contains('done'); }, null, { timeout: 90000 }); await g.waitForTimeout(1000); } else { await L.play(g); await g.dev(RESET); }
    await g.evaluate(IN_PAGE); ctx.loads = g.loads; if (st) await g.evaluate(() => { window.__T0 = { title: document.querySelector('#mTitle').textContent, sig: __T.where() + __T.list().map(x => x.key).join() }; });
  }
  const g = ctx.g;
  if (!st) { await g.waitForTimeout(80); const s0 = await g.evaluate(() => __T.snap()), r = await g.dev(`(()=>{try{${SCREENS[job.screen]};return ''}catch(e){return e.message}})()`); if (r) fault(job.screen, 'could not be opened: ' + r); await g.waitForTimeout(260); if (SCREENS[job.screen] && !r && await g.evaluate(() => __T.snap()) === s0) fault(job.screen, 'opened nothing'); }
  for (const s of job.path) if (!await step(ctx, s)) return false;
  g.errs.length = job.start ? g.errs.length : 0; return true;
}

const quiet = (where, key) => QUIET.some(([p, k]) => p.test(where) && k.test(key));
const isNew = sees => sees.some(([id, k]) => !tested.has(id) && !((listed[k] || 0) >= PER_LIST)); // is there a button here nobody has tried?
async function run(ctx, job, queue) {
  if (!await fresh(ctx, job)) return; let g = ctx.g; const where = await g.evaluate(() => __T.where()); const name = job.path.length ? where + ' (from ' + job.screen + ')' : where; screens.add(where);
  for (const e of g.errs.splice(0)) fault(name, e);
  const list = await g.evaluate(() => __T.list()); let clean = true;
  for (const b of list) {
    const id = where + '|' + b.key + '|' + b.n, lk = where + '|' + b.kind; if (tested.has(id) || b.off) continue;
    listed[lk] = (listed[lk] || 0) + 1; if (listed[lk] > PER_LIST) continue; tested.add(id);
    if (!clean) { if (!await fresh(ctx, job)) return; g = ctx.g; } clean = false;
    await g.evaluate(() => __T.fill()); const label = `button ${b.text ? '"' + b.text + '"' : ''} ${b.key}`;
    let a = await g.evaluate(([k, n]) => __T.aim(k, n), [b.key, b.n]); if (a && a.bad) { await g.waitForTimeout(600); a = await g.evaluate(([k, n]) => __T.aim(k, n), [b.key, b.n]); } if (!a) continue; // the list changed under us: it is there again next time
    if (a.bad) { if (!quiet(where, b.key)) fault(name, label + ' ' + a.bad); continue; }
    g.errs.length = 0; const s0 = await g.evaluate(() => __T.snap()); await L.tap(g, a.x, a.y); taps++;
    let did = false; for (let i = 0; i < 14 && !did; i++) { await g.waitForTimeout(i < 4 ? 60 : 150); if (g.loads !== ctx.loads) { did = true; break; } try { did = await g.evaluate(() => __T.snap()) !== s0; } catch (e) { did = true; ctx.dirty = true; } }
    await g.waitForTimeout(120);
    if (g.errs.length) { for (const e of new Set(g.errs)) fault(name, label + ' broke: ' + e); continue; }
    if (!did) { if (!b.picked && !quiet(where, b.key)) fault(name, label + ' did nothing'); continue; }
    if (g.loads !== ctx.loads) { ctx.dirty = true; await g.waitForTimeout(1500); for (const e of g.errs.splice(0)) fault(name, label + ' reloaded the page, then: ' + e); continue; }
    if (job.path.length < 5) { const w2 = await g.evaluate(() => __T.where()).catch(() => null); const sees = w2 ? (await g.evaluate(() => __T.list())).filter(x => !x.off).map(x => [w2 + '|' + x.key + '|' + x.n, w2 + '|' + x.kind]) : []; if (isNew(sees)) queue.push({ ...job, path: [...job.path, [b.key, b.n]], sees }); }
  }
}

(async () => {
  const t0 = Date.now(), site = await L.serve();
  const queue = [...Object.keys(STARTS).map(s => ({ screen: s, start: true, path: [] })), ...Object.keys(SCREENS).map(s => ({ screen: s, path: [] }))].filter((j, i) => only ? only.split(',').includes(j.screen) : i % OF === PART - 1); let busy = 0;
  await Promise.all(Array.from({ length: Math.min(WORKERS, only ? 2 : 99) }, async () => {
    const ctx = { b: await L.launch(), site };
    while (queue.length || busy) { for (let i = queue.length; i--;) if (queue[i].sees && !isNew(queue[i].sees)) queue.splice(i, 1);
      const near = queue.findIndex(j => ctx.g && !ctx.dirty && ctx.kind === (j.start ? j.screen : 'play')), job = queue.splice(Math.max(0, near), 1)[0]; if (!job) { await new Promise(r => setTimeout(r, 200)); continue; } busy++; const t1 = Date.now(), n1 = taps; try { await run(ctx, job, queue); } catch (e) { fault(job.screen, 'the check itself stopped: ' + e.message.split('\n')[0]); ctx.dirty = true; } busy--; if (process.env.V) console.log(`${Math.round((Date.now() - t0) / 1000)}s ${job.screen} ${job.path.map(p => p[0]).join(' > ')}: ${Math.round((Date.now() - t1) / 1000)} s, ${tested.size} buttons, ${queue.length} to go`); }
    await ctx.b.close();
  }));
  site.close(); console.log(`\n${taps} buttons tapped on ${screens.size} screens in ${Math.round((Date.now() - t0) / 1000)} s. ${faults.size ? faults.size + ' faults.' : 'All of them work.'}`); process.exit(faults.size ? 1 : 0);
})();
