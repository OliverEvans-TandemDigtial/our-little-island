// Taps fruit trees with the axe in hand: nothing is felled until you say so, on a phone and on a computer. Ordinary trees are chopped as before.
const L = require('./lib.js'); let bad = 0;
const run = async (site, b, name, size) => {
  const must = (ok, m) => { console.log((ok ? '  ok     ' : '  FAULT  ') + name + ': ' + m); if (!ok) bad++; };
  const g = await L.page(b, site, { ...size, at: '2027-07-18T13:00:00', alone: true, ls: process.env.LG ? { 'isl-lang': process.env.LG } : {} }); await L.play(g);
  const wait = ms => g.waitForTimeout(ms), shot = async n => { if (process.env.SHOT) await g.screenshot({ path: `${process.env.SHOT}${name}-${n}.png` }); };
  await g.waitForFunction(() => __dev('!!TUT'), null, { timeout: 9000 }).catch(() => { });
  await g.dev("tutEnd(true);settings.time='real';settings.controls='joy';closeModal()"); await wait(300);
  const press = async sel => { await wait(600); const r = await g.locator(sel).boundingBox(); await L.tap(g, r.x + r.width / 2, r.y + r.height / 2); await wait(300); };
  const stand = id => g.dev(`(()=>{const o=OBJ_BY['${id}'],x=Math.floor(o.x/T),y=Math.floor((o.y-2)/T),s=[[0,1,3],[-1,0,2],[1,0,1],[0,-1,0]].find(([i,j])=>walkable(x+i,y+j));P.x=(x+s[0]+.5)*T;P.y=(y+s[1]+.5)*T;P.dir=s[2];P.path=null;P.tasks=[]})()`);
  const tap = async id => { await L.tap(g, ...await g.dev(`(()=>{const o=OBJ_BY['${id}'];return [(o.x-camX)*Z/dpr,(o.y-8-camY)*Z/dpr]})()`)); await wait(800); };
  const mode = id => g.dev(`objState(OBJ_BY['${id}']).mode`), asks = () => g.locator('#fellNo').isVisible(), has = k => g.dev(`POCKET.${k}||0`);
  // a grown cherry and a young plum, on open grass
  await g.dev(`(()=>{const free=[];for(let y=4;y<MH-4;y++)for(let x=4;x<MW-4;x++){let ok=true;for(let j=-2;j<3&&ok;j++)for(let i=-2;i<3&&ok;i++)ok=walkable(x+i,y+j)&&tileCls(x+i,y+j)===2&&!OBJ.some(o=>o.kind!=='grass'&&Math.floor(o.x/T)===x+i&&Math.floor((o.y-2)/T)===y+j);if(ok&&!free.some(q=>Math.hypot(q[0]-x,q[1]-y)<8))free.push([x,y])}
    const [a,b]=free;groveWrite({tcherry:{k:'cherry',x:a[0],y:a[1],t:now()-9*DAY,by:'u1'},tplum:{k:'plum',x:b[0],y:b[1],t:now()-2*DAY,by:'u1'}});landSync()})()`); await wait(1800);
  const cherry = 'gv-tcherry', plum = 'gv-tplum'; must(await mode(cherry) === 'tree' && await mode(plum) === 'sapling', 'a cherry tree and a young plum are planted');
  await stand(cherry); await g.dev("selectTool('hoe')"); await wait(1500); must(await g.dev('barOffer') === 'hand', 'beside a fruit tree the glow is on your hands, not the axe'); await g.dev("selectTool('axe')"); await wait(800);
  for (let i = 0; i < 4 && !await asks(); i++) await tap(cherry); must(await asks(), 'the axe asks first'); await shot('ask');
  await press('#fellPick'); must(await has('cherry') === 4 && await mode(cherry) === 'tree', 'Just pick the fruit gives cherries and keeps the tree');
  await tap(cherry); must(await asks() && await g.locator('#fellPick').count() === 0, 'it asks again, with nothing left to pick'); await shot('picked'); await press('#fellNo'); await wait(900); must(!await asks() && await mode(cherry) === 'tree', 'Leave it standing leaves it');
  if (!g.touch) { await g.keyboard.press(' '); await wait(800); must(await asks(), 'the space bar asks too'); await g.keyboard.press('Escape'); }
  await tap(cherry); await press('#fellGo'); for (let i = 0; i < 8 && await mode(cherry) === 'tree'; i++) { await wait(700); must(!await asks(), 'no second question'); await tap(cherry); } must(await mode(cherry) !== 'tree', 'Cut it down fells it');
  await stand(plum); await wait(900); await tap(plum); must(await asks() && await mode(plum) === 'sapling', 'a young fruit tree is asked about'); await shot('young'); await press('#fellGo'); await wait(900); must(await g.dev("POCKET['sap-plum']") === 1, 'Dig it up gives the sapling back');
  await stand('apple1'); await wait(900); await tap('apple1'); must(await asks() && await mode('apple1') === 'tree', 'the apple trees by the cottage are safe'); await press('#fellPick'); must(await has('apple') >= 2, 'and give their apples');
  const oak = await g.dev("OBJ.find(o=>o.kind==='tree'&&!o.apple&&objState(o).mode==='tree'&&walkable(Math.floor(o.x/T),Math.floor((o.y-2)/T)+1)).id"); await stand(oak); await wait(900); for (let i = 0; i < 8 && await mode(oak) === 'tree'; i++) await tap(oak); must(!await asks() && await mode(oak) === 'stump', 'an ordinary tree is chopped without asking');
  if (process.env.LG) console.log(await g.evaluate(() => ISL_I18N.missing()));
  must(!g.errs.length, 'no errors ' + g.errs.join('; ')); await g.context().close();
};
(async () => { const site = await L.serve(), b = await L.launch(); for (const [n, s] of [['phone', { w: 915, h: 412 }], ['pc', { w: 1440, h: 900, touch: false }]]) if (!process.argv[2] || process.argv[2] === n) await run(site, b, n, s).catch(e => { bad++; console.log('  FAULT  ' + n + ' stopped: ' + e.message.split('\n')[0]); }); await b.close(); site.close(); console.log(bad ? `\n${bad} faults.` : '\nThe orchard is safe.'); process.exit(bad ? 1 : 0); })();
