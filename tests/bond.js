// Strokes a cow, gives it a treat, goes for a walk with it, takes its present and collects golden milk, by tapping as on a phone.
const L = require('./lib.js'); let bad = 0; const must = (ok, m) => { console.log((ok ? '  ok     ' : '  FAULT  ') + m); if (!ok) bad++; };
const run = async (site, b) => {
  const g = await L.page(b, site, { at: '2027-05-18T13:00:00', alone: true, ls: process.env.LG ? { 'isl-lang': process.env.LG } : {} }); await L.play(g);
  const shot = async n => { if (process.env.SHOT) await g.screenshot({ path: process.env.SHOT + n + '.png' }); }, wait = ms => g.waitForTimeout(ms), cow = k => g.dev(`FARMD.a.tc.${k}`);
  const press = async sel => { await g.locator(sel).scrollIntoViewIfNeeded(); const r = await g.locator(sel).boundingBox(); await L.tap(g, r.x + r.width / 2, r.y + r.height / 2); await wait(500); };
  const beside = () => g.dev(`(()=>{const p=ANIM_AT.tc;for(const [i,j] of [[0,16],[-24,0],[24,0],[0,-16]]){const x=p.x+i,y=p.y+j;if(walkablePx(x,y)&&aLine(x,y,p.x,p.y)){P.x=x;P.y=y;P.path=null;P.tasks=[];return true}}return false})()`);
  const tapCow = async () => { await beside(); await wait(900); await beside(); await wait(500); const at = await g.dev('[(ANIM_AT.tc.x-camX)*Z/dpr,(ANIM_AT.tc.y-8-camY)*Z/dpr]'); await L.tap(g, ...at); await wait(500); };
  await g.dev('tutEnd(true)'); await g.dev(`shopWrite(d=>{d.done.barn={t:1,by:'u1',x:FARMB.barn.home[0],y:FARMB.barn.home[1]}});syncFarmB();POCKET.carrot=2;savePocket();farmWrite(d=>{d.a.tc={k:'cow',name:'Daisy',born:1,last:1,pet:0,by:'u1',fond:1,fed:dayN(),made:3}})`); await wait(1500);
  await tapCow(); must(await cow('fond') === 2 && await cow(`fd.u1`) === await g.dev('dayN()'), 'a tap strokes the cow'); await shot('stroke');
  await tapCow(); must(await g.locator('#anTreat').isVisible(), 'the next tap opens its page'); await shot('card');
  await press('#anTreat'); must(await cow('fond') === 3 && await g.dev('aFond(FARMD.a.tc)===1&&POCKET.carrot===1'), 'a treat makes the first heart'); await shot('heart'); await wait(4500);
  await g.dev(`farmWrite(d=>{d.a.tc={...d.a.tc,fond:40,gd:0}});bondFind=(o=>(id,a)=>a.gd===dayN()?null:'flower')(bondFind)`); await wait(300); await shot('present');
  await tapCow(); must(await g.dev('POCKET.flower>0') && await cow('gd') === await g.dev('dayN()'), 'a tap takes its present');
  await g.dev('for(const k in FOL)folEnd(k);FOL_REST.tc=now()+9e6'); await wait(500); await tapCow(); await press('#anWalk'); must(await g.dev('!!FOL.tc'), 'Walk with me: it comes along');
  const from = await g.dev('[P.x,P.y]'); await g.dev(`(()=>{const [x,y]=ptile();const s=[[7,0],[-7,0],[0,7],[0,-7],[5,5],[-5,5],[5,-5]].map(([i,j])=>[x+i,y+j]).find(q=>walkable(...q)&&bfs(x,y,[q])&&bfs(x,y,[q]).length<14);P.path=null;queueTask({type:'walk',tx:s[0],ty:s[1]})})()`); await wait(3200); await shot('walk'); await wait(1500);
  const [px, py, ax, ay] = await g.dev('[P.x,P.y,ANIM_AT.tc.x,ANIM_AT.tc.y]'); must(Math.hypot(px - from[0], py - from[1]) > 60 && Math.hypot(px - ax, py - ay) < 60, 'it walks where you walk');
  await tapCow(); await press('#anWalk'); must(await g.dev('!FOL.tc'), 'Stay here: it stops');
  await wait(1000); const j = await g.dev('[...Array(1)].map(()=>{const p=ANIM_AT.tc;return Math.hypot(p.x-P.x,p.y-P.y)})[0]'); must(j < 200, 'and ambles back instead of jumping');
  await g.dev("openFarmB('barn')"); await wait(400); await shot('barn'); await press('#fbCollect'); must(await g.dev('POCKET.goldmilk>0'), 'collecting gives golden milk'); await press('[data-animal=tc]'); must(await g.locator('#anRen').isVisible(), 'Visit opens its page'); await g.fill('#anName', 'Petal'); await press('#anRen'); must(await cow('name') === 'Petal', 'it can be renamed');
  const D = await g.dev("JSON.stringify(window.__D['worlds/TEST22/state/farm'].a.tc)"); must(/"fond":40/.test(D), 'it is all saved');
  if (process.env.LG) console.log(await g.evaluate(() => ISL_I18N.missing()));
  must(!g.errs.length, 'no errors ' + g.errs.join('; ')); await g.context().close();
};
(async () => { const site = await L.serve(), b = await L.launch(); await run(site, b).catch(e => must(false, 'stopped: ' + e.message.split('\n')[0])); await b.close(); site.close(); console.log(bad ? `\n${bad} faults.` : '\nThe cow likes you.'); process.exit(bad ? 1 : 0); })();
