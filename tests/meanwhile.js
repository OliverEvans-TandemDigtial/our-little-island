// The "meanwhile" line under the job on screen, and selling fish to Bram, by tapping. Once as on a phone and once as on a computer.
const L = require('./lib.js'); let bad = 0;
const run = async (site, b, touch) => {
  const who = touch ? 'phone: ' : 'computer: ', must = (ok, m) => { console.log((ok ? '  ok     ' : '  FAULT  ') + who + m); if (!ok) bad++; };
  const g = await L.page(b, site, { touch, ...(touch ? { w: 998, h: 448 } : { w: 1280, h: 720 }), at: '2027-01-13T13:00:00', ls: process.env.LG ? { 'isl-lang': process.env.LG } : {} }); await L.play(g);
  const wait = ms => g.waitForTimeout(ms), shot = async n => { if (process.env.SHOT) await g.screenshot({ path: `${process.env.SHOT}${touch ? 'phone' : 'pc'}-${n}.png` }); };
  const press = async sel => { const e = g.locator(sel).first(); await e.scrollIntoViewIfNeeded(); const r = await e.boundingBox(); await L.tap(g, r.x + r.width / 2, r.y + r.height / 2); await wait(400); };
  const purse = () => g.dev('shopNow().purse'), free = () => g.locator('#jobFree').isVisible(), pocket = k => g.dev(`POCKET['${k}']||0`);
  await g.waitForFunction(() => __dev('!!TUT'), null, { timeout: 9000 }).catch(() => { }); await g.dev('tutEnd(true);closeModal()');
  // everything before the cottage is done, and there are no coins
  await g.dev("(()=>{const d={c:{},done:{},start:1};for(const j of JOBS){if(j.id==='cottage')break;d.done[j.id]={t:1,by:'u1'}}db.doc(wpath('state/jobs')).set(d);shopWrite(d=>{d.purse=0;d.till=0;d.done={};d.plots={}})})()"); await wait(4000);
  must(await g.dev("jobNext().id") === 'cottage' && await free(), 'with no coins for the cottage there is a second line'); await shot('hud');
  must(await g.dev("!!jobFree()[0]&&(jobFree()[0].j||{}).id") === 'oak', 'the oak comes first while you are both here');
  await press('#jobFree'); must(await g.locator('.jobs.free li').count() > 1, 'tapping it opens the list with more to do'); must((await g.locator('.jobs.free').innerText()).length > 200 && await g.dev("jobFree().some(q=>q.text)&&jobFree().some(q=>q.a)"), 'with things that are not about coins as well'); await shot('list');
  await press('.jobs.free li[data-job]'); must(await g.dev('jobNext().id') === 'oak' && !await g.locator('.jobs.free').count(), 'tapping one keeps it on screen'); await g.dev("closeModal();isleSet('isl-job','')"); await wait(3500);
  must(await free(), 'the line comes back'); await g.dev('shopWrite(d=>{d.purse=2500})'); await wait(3500); must(!await free(), 'and goes once the coins are there');
  // Bram, in his Trade tab
  await g.dev("(()=>{shopWrite(d=>{d.purse=0;d.day=null});POCKET={roach:9,pike:1,perch:6,wood:3};ASKS.acc={};const v=VBY.bram;v.here=true;if(v.x==null){v.x=P.x+10;v.y=P.y}talkTo(v)})()"); await wait(600); await press('[data-vtab="trade"]'); await shot('bram');
  await press('[data-bsell="roach"]'); must(await pocket('roach') === 8 && await purse() === 4, 'one roach for 4 coins');
  await press('#bramAll'); must(await purse() === 4 + 21 + 6 * 5 + 4 * 4 && await pocket('pike') === 0 && await pocket('perch') === 0 && await pocket('roach') === 4, 'sell all takes the dearest first and stops at 12 a day: ' + await purse());
  must(await g.locator('[data-bsell="roach"]').isDisabled() && !await g.locator('#bramAll').count(), 'then he has enough'); must(await g.dev("demandSold(shopNow(),'cod',now())") === 12, 'they count towards the fish the village wants'); await shot('bram-full');
  await wait(900); const s = await g.evaluate(() => window.__D['worlds/TEST22/state/shop']); must(s.purse === 71 && s.day.n.bram === 12, 'and it is saved');
  // at his stall, with a quest that needs fish
  await g.dev("(()=>{shopWrite(d=>{d.day=null});POCKET={roach:5};const q=questList;questList=()=>[[VBY.theo,{k:'roach',n:3}]];closeModal();openStall('fish')})()"); await wait(500); await shot('stall');
  must(await g.dev('bramAll()[0][1]') === 2, 'sell all keeps the fish a quest needs'); await press('#bramAll'); must(await pocket('roach') === 3, 'the same at his stall');
  if (process.env.LG) console.log(await g.evaluate(() => ISL_I18N.missing()));
  must(!g.errs.length, 'no errors ' + g.errs.join('; ')); await g.context().close();
};
(async () => { const site = await L.serve(), b = await L.launch(); await Promise.all([true, false].map(t => run(site, b, t).catch(e => { bad++; console.log('  FAULT  ' + (t ? 'phone' : 'computer') + ': stopped: ' + e.message.split('\n').slice(0, 3).join(' ')); }))); await b.close(); site.close(); console.log(bad ? `\n${bad} faults.` : '\nMeanwhile and Bram work.'); process.exit(bad ? 1 : 0); })();
