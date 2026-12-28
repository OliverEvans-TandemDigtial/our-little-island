// Moves a barrel, puts it away, takes it out again and moves the bench, by tapping. Once as on a phone and once as on a computer.
const L = require('./lib.js'); let bad = 0; const must = (ok, m) => { console.log((ok ? '  ok     ' : '  FAULT  ') + m); if (!ok) bad++; };
const run = async (site, b, touch) => {
  const who = touch ? 'phone: ' : 'computer: ', g = await L.page(b, site, { touch, ...(touch ? {} : { w: 1000, h: 640 }), at: '2027-05-18T13:00:00' });
  await L.play(g); await g.dev(`settings.controls='${touch ? 'joy' : 'tap'}'`); await g.waitForTimeout(1700);
  const saved = id => g.dev(`((window.__D['worlds/TEST22/state/loose']||{}).m||{})['${id}']`), shot = async n => { if (process.env.SHOT) await g.screenshot({ path: `${process.env.SHOT}${touch ? 'phone' : 'pc'}-${n}.png` }); };
  const beside = id => g.dev(`(()=>{const o=OBJ_BY['${id}'];for(const [i,j] of [[0,1],[-1,0],[1,0],[0,-1],[-1,1],[1,1]])if(walkable(o.tx+i,o.ty+j)){P.x=(o.tx+i+.5)*T;P.y=(o.ty+j+.6)*T;P.path=null;P.tasks=[];return true}return false})()`);
  const tapAt = async (x, y) => { await g.waitForTimeout(700); const at = await g.dev(`[(${x}-camX)*Z/dpr,(${y}-camY)*Z/dpr]`); await L.tap(g, ...at); await g.waitForTimeout(500); };
  const tapObj = async id => { const [x, y] = await g.dev(`(()=>{const o=OBJ_BY['${id}'];return [o.x,o.y-6]})()`); await tapAt(x, y); };
  const press = async sel => { const r = await g.locator(sel).boundingBox(); await L.tap(g, r.x + r.width / 2, r.y + r.height / 2); await g.waitForTimeout(400); };
  // the nearest free spot to the player that is on the screen and clear of the buttons
  const spot = id => g.dev(`(()=>{const o=OBJ_BY['${id}']||LOOSE_OUT['${id}'],[px,py]=ptile();let b=null,m=99;for(let y=-4;y<=4;y++)for(let x=-6;x<=6;x++){const d=Math.hypot(x,y),X=px+x,Y=py+y,e=document.elementFromPoint(((X+.5)*T-camX)*Z/dpr,((Y+.5)*T-camY)*Z/dpr);if(d>1.5&&d<m&&e&&e.tagName==='CANVAS'&&!(X===o.tx&&Y===o.ty)&&!looseBad(o,X,Y)){m=d;b=[X,Y]}}return b})()`);
  const put = async id => { await g.waitForTimeout(700); const [x, y] = await spot(id), T = await g.dev('T'); await tapAt((x + .5) * T, (y + .5) * T); return x + '_' + y; };
  must(await beside('barrel'), who + 'beside the barrel'); const was = await g.dev(`OBJ_BY.barrel.tx+','+OBJ_BY.barrel.ty`); await tapObj('barrel');
  must(await g.locator('#looseBar [data-l=move]').isVisible(), who + 'tapping the barrel offers to move it'); await shot('ask');
  await press('#looseBar [data-l=move]'); await shot('move'); let to = await put('barrel');
  must(await saved('barrel') === to && await g.dev(`OBJ_BY.barrel.tx+'_'+OBJ_BY.barrel.ty`) === to, who + 'it moves to the spot tapped and is saved'); must(await g.dev(`!SOLID.has('${was}')&&SOLID.has('${to.replace('_', ',')}')`), who + 'the old spot is free, the new one is not'); await shot('moved');
  await beside('barrel'); await tapObj('barrel'); await press('#looseBar [data-l=away]'); must(await saved('barrel') === 0 && !(await g.dev('!!OBJ_BY.barrel')), who + 'it can be put away');
  await g.dev('openBuild()'); await g.waitForTimeout(300); await shot('build'); await g.locator('[data-loose=barrel]').scrollIntoViewIfNeeded(); await press('[data-loose=barrel]'); to = await put('barrel'); must(await saved('barrel') === to && await g.dev('!!OBJ_BY.barrel'), who + 'it comes back out of Build');
  await beside('bench'); await g.dev('openBuild()'); await g.waitForTimeout(300); await g.locator('[data-loose=pick]').scrollIntoViewIfNeeded(); await press('[data-loose=pick]'); await tapObj('bench'); must(!(await g.dev('!!P.seat')), who + 'Move things picks the bench instead of sitting'); await press('#looseBar [data-l=move]'); to = await put('bench'); must(await saved('bench') === to, who + 'the bench moves');
  // the next visit: a fence built where the barrel used to be, and everything where it was left
  const [ox, oy] = was.split(','); await g.dev(`fenceWrite('${ox}_${oy}','f')`); await g.waitForTimeout(500); const D = await g.dev('JSON.stringify(window.__D)');
  await g.addInitScript(d => { const t = setInterval(() => { if (window.__D) { Object.assign(window.__D, JSON.parse(d)); clearInterval(t); } }, 0); }, D); await L.play(g); await g.waitForTimeout(1700);
  must(await g.dev(`OBJ_BY.bench.tx+'_'+OBJ_BY.bench.ty`) === to && await g.dev(`FENCE_AT.has('${was}')`), who + 'after opening the game again it is all still there');
  must(!g.errs.length, who + 'no errors ' + g.errs.join('; ')); await g.context().close();
};
(async () => { const site = await L.serve(), b = await L.launch(); await Promise.all([true, false].map(t => run(site, b, t).catch(e => must(false, (t ? 'phone' : 'computer') + ' stopped: ' + e.message.split('\n')[0]))));
  await b.close(); site.close(); console.log(bad ? `\n${bad} faults.` : '\nThings move, go away and come back.'); process.exit(bad ? 1 : 0); })();
