// Puts crab pots in the sea by tapping, empties one and lifts one out. Once as on a phone and once as on a computer.
const L = require('./lib.js'); let bad = 0;
const run = async (site, b, touch) => {
  const who = touch ? 'phone: ' : 'computer: ', must = (ok, m) => { console.log((ok ? '  ok     ' : '  FAULT  ') + who + m); if (!ok) bad++; };
  const g = await L.page(b, site, { touch, ...(touch ? { w: 998, h: 448 } : { w: 1280, h: 720 }), at: '2027-05-18T13:00:00', alone: true, ls: process.env.LG ? { 'isl-lang': process.env.LG } : {} }); await L.play(g);
  const wait = ms => g.waitForTimeout(ms), shot = async n => { if (process.env.SHOT) await g.screenshot({ path: `${process.env.SHOT}${touch ? 'phone' : 'pc'}-${n}.png` }); };
  const press = async sel => { const e = g.locator(sel).first(); await e.scrollIntoViewIfNeeded(); const r = await e.boundingBox(); await L.tap(g, r.x + r.width / 2, r.y + r.height / 2); await wait(400); };
  const tapTile = async (x, y) => { await L.tap(g, ...await g.dev(`[((${x}+.5)*T-camX)*Z/dpr,((${y}+.5)*T-camY)*Z/dpr]`)); await wait(500); };
  const pots = () => g.dev('Object.keys(FISHD.pots).length'), left = () => g.dev('POCKET.crabpot||0'), on = () => g.locator('#potBar').isVisible();
  await g.waitForFunction(() => __dev('!!TUT'), null, { timeout: 9000 }).catch(() => { });
  // on the sand with the sea in front and nothing else to use close by
  const at = await g.dev(`(()=>{tutEnd(true);closeModal();settings.controls='${touch ? 'joy' : 'tap'}';settings.time='real';give('crabpot',3,true);for(let y=MH-3;y>2;y--)for(let x=OX+34;x<OX+60;x++)if(walkable(x,y)&&tileCls(x,y)===2&&potOk(x,y+1)&&isWater(x,y+3)&&!OBJ.some(o=>(o.act||o.kind==='shell'||o.drop)&&Math.hypot(o.x-(x+.5)*T,o.y-(y+.5)*T)<60)){P.x=(x+.5)*T;P.y=(y+.5)*T;P.dir=0;P.path=null;P.tasks=[];return [x,y]}return null})()`);
  must(!!at, 'there is a clear bit of shore'); const [x, y] = at; await wait(1500); if (!touch) await g.mouse.move(5, 400);
  // straight from the shore: a tap on the sea, then on a green spot
  await tapTile(x, y + 2); must(await on() && await pots() === 0, 'tapping the sea with a pot in the pocket shows where it can go'); await shot('spots');
  await tapTile(x, y + (touch ? 2.4 : 3)); must(await pots() === 1 && await left() === 2, 'a tap further out than the spots still puts it in, and it leaves the pocket'); must(await on(), 'it stays on for the next one'); await wait(600); await shot('one');
  await press('#potBar [data-pot]'); must(!await on(), 'Done stops');
  // from the Pocket
  await g.dev("openPocket()"); await wait(300); await press('#mBody .bslot[data-k="crabpot"]'); await press('#mBody [data-fx="pot"]'); must(await on() && !await g.dev('openPanel'), 'the Pocket button starts it');
  if (!touch) { await g.keyboard.press('Escape'); must(!await on(), 'Escape stops it'); await g.dev('potPlaceStart()'); await wait(200); await tapTile(x, y - 2); await wait(900); must(await on() && (await g.dev('ptile()'))[1] < y, 'a click on the ground still walks'); await g.dev(`P.path=null;P.tasks=[];P.x=(${x}+.5)*T;P.y=(${y}+.5)*T;P.dir=0`); await wait(900); }
  const s2 = await g.dev(`potSpot((${x}+1.5)*T,(${y}+1.5)*T)`); await tapTile(...s2); must(await pots() === 2 && await left() === 1, 'and a second pot goes in'); await press('#potBar [data-pot]');
  // from Make things
  await g.dev('openCraft()'); await wait(300); await press('#mBody [data-fx="pot"]'); must(await on(), 'so does Make things'); await shot('last'); const s3 = await g.dev('potFront()'); await tapTile(...s3); must(await pots() === 3 && await left() === 0 && !await on(), 'the last pot closes it by itself');
  must(Object.keys((await g.evaluate(() => window.__D['worlds/TEST22/state/fish'])).pots).length === 3, 'the pots are saved'); await wait(2800); await shot('done');
  // emptying and lifting out
  await g.dev(`(()=>{const p=Object.values(FISHD.pots)[0];p.t=now()-2*DAY})()`); const p1 = await g.dev('(()=>{const p=Object.values(FISHD.pots)[0];return [p.x,p.y]})()'); await wait(400); await shot('full');
  const had = await g.dev("['crab','plaice','herring','seaweed'].reduce((a,k)=>a+(POCKET[k]||0),0)"); await tapTile(...p1); must(await g.dev("['crab','plaice','herring','seaweed'].reduce((a,k)=>a+(POCKET[k]||0),0)") === had + 1, 'a full pot gives its catch');
  await tapTile(...p1); await tapTile(...p1); must(await left() === 1 && await pots() === 2, 'two taps on an empty one lift it out');
  if (process.env.LG) console.log(await g.evaluate(() => ISL_I18N.missing()));
  must(!g.errs.length, 'no errors ' + g.errs.join('; ')); await g.context().close();
};
(async () => { const site = await L.serve(), b = await L.launch(); await Promise.all([true, false].map(t => run(site, b, t).catch(e => { bad++; console.log('  FAULT  ' + (t ? 'phone' : 'computer') + ': stopped: ' + e.message.split('\n').slice(0, 3).join(' ')); }))); await b.close(); site.close(); console.log(bad ? `\n${bad} faults.` : '\nThe pots go in.'); process.exit(bad ? 1 : 0); })();
