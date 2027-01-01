// The cottage being mended: Rowan hammers on the scaffold and can be tapped for a chat, and the finishing splash waits for each player, once.
const L = require('./lib.js'); let bad = 0; const DAY = 864e5;
const must = (ok, m) => { console.log((ok ? '  ok     ' : '  FAULT  ') + m); if (!ok) bad++; };
const open = async (site, b, ago, u = 'u1', more = '') => { const g = await L.page(b, site, { at: '2027-05-18T13:00:00', w: 915, h: 412, alone: true, query: `?k=hh&u=${u}&w=TEST22` });
  await g.addInitScript(`{let D;Object.defineProperty(window,'__D',{get:()=>D,set:v=>{D=v;const q=D['worlds/TEST22/state/shop'];q.done={cottage:{t:Date.now()-${ago},by:'u1'}};${more}}})}`);
  await L.play(g); return g; };
const shot = async (g, n) => { if (process.env.SHOT) await g.screenshot({ path: process.env.SHOT + n + '.png' }); };
const seen = g => g.evaluate(() => JSON.stringify((__D['worlds/TEST22/state/mended'] || {}).s || {}));
(async () => {
  const site = await L.serve(), b = await L.launch();
  { const g = await open(site, b, DAY / 4); await g.dev("tutEnd(true);settings.controls='tap';P.x=(DOOR_X+.5)*T;P.y=(DOOR_Y+2)*T;P.path=null;P.tasks=[]"); await g.waitForTimeout(2500);
    must(await g.dev("!!VBY.rowan.here&&VBY.rowan.up>0&&objState(OBJ_BY.cottage).k==='building/cottage-work'"), 'Rowan is up on the scaffold while the work is on');
    const blow = () => g.dev('mendBlow'), b0 = await blow(); await g.waitForFunction(b0 => __dev('mendBlow') !== b0, b0, { timeout: 9000 }).catch(() => { }); const b1 = await blow(); await g.waitForFunction(b1 => __dev('mendBlow') !== b1, b1, { timeout: 9000 }).catch(() => { });
    must(b1 !== b0 && await blow() !== b1, 'the hammer comes down again and again');
    for (let i = 0; i < 4; i++) { await shot(g, 'work' + i); await g.waitForTimeout(150); }
    const p = await g.dev('[(VBY.rowan.x-camX)*Z/dpr,(VBY.rowan.y-10-camY)*Z/dpr]'); await L.tap(g, ...p); await g.waitForFunction(() => __dev('!!VTALK'), null, { timeout: 8000 }).catch(() => { }); must(await g.dev("!!VTALK&&VTALK.v.id==='rowan'"), 'tapping him starts a chat'); await shot(g, 'talk');
    await g.dev('closeModal()'); must(await seen(g) === '{}', 'no finishing splash yet'); must(!g.errs.length, 'no errors ' + g.errs.join('; ')); await g.context().close(); }
  for (const u of ['u1', 'u2']) { const g = await open(site, b, 3 * DAY, u, u === 'u2' ? "D['worlds/TEST22/state/mended']={s:{cottage:{u1:5}}};" : '');
    await g.waitForFunction(() => (document.querySelector('#cheer') || {}).textContent, null, { timeout: 9000 }).catch(() => { }); must(/cottage is mended/.test(await g.evaluate(() => (document.querySelector('#cheer') || {}).textContent || '')), u + ' sees the splash the next time they play'); await g.waitForTimeout(700); await shot(g, 'done-' + u);
    must(JSON.parse(await seen(g)).cottage[u] > 0, 'and it is remembered for ' + u); await g.waitForTimeout(4500); must(!await g.evaluate(() => document.querySelector('#cheer').textContent), 'it does not come twice'); must(!await g.dev('!!VBY.rowan.up'), 'Rowan has gone home'); must(!g.errs.length, 'no errors ' + g.errs.join('; ')); await g.context().close(); }
  { const g = await open(site, b, 3 * DAY, 'u1', "D['worlds/TEST22/state/mended']={s:{cottage:{u1:5}}};"); await g.waitForTimeout(3500); must(!await g.evaluate(() => (document.querySelector('#cheer') || {}).textContent), 'a player who has seen it is left alone');
    await g.dev('openJobs();openBook()'); await g.dev("db.doc(wpath('state/jobs')).update({c:{test:1}})"); await g.waitForTimeout(1500); must(await g.evaluate(() => !document.querySelector('#mBody [data-chap]')), 'the jobs list stays out of other windows'); await g.context().close(); }
  await b.close(); site.close(); console.log(bad ? `\n${bad} faults.` : '\nThe cottage gets mended properly.'); process.exit(bad ? 1 : 0);
})();
