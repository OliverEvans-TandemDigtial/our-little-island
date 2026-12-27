// Plants a seed, then takes it out again with the hoe, by tapping the ground. Once as on a phone (thumb stick) and once as on a computer.
const L = require('./lib.js'); let bad = 0; const must = (ok, m) => { console.log((ok ? '  ok     ' : '  FAULT  ') + m); if (!ok) bad++; };
(async () => {
  const site = await L.serve(), b = await L.launch();
  for (const touch of [true, false]) {
    const who = touch ? 'phone: ' : 'computer: ', g = await L.page(b, site, { touch, ...(touch ? {} : { w: 1000, h: 640 }), at: '2027-05-18T13:00:00' });
    await L.play(g); await g.dev(`settings.controls='${touch ? 'joy' : 'tap'}'`);
    // stand beside a bed with open grass all round, so a tap that misses the plant would dig the grass instead
    const [x, y] = await g.dev(`(()=>{const [px,py]=ptile();let b=null,m=1e9;for(let y=py-14;y<py+14;y++)for(let x=px-20;x<px+20;x++){let ok=true;for(let j=-1;j<=1;j++)for(let i=-2;i<=1;i++)if(!canTill(x+i,y+j)||!walkable(x+i,y+j)||tilledHere(x+i,y+j)||OBJ.some(o=>Math.abs(o.x/T-x-i-.5)<1.6&&o.y/T-y-j>-.5&&o.y/T-y-j<4))ok=false;const d=Math.hypot(x-px,y-py);if(ok&&d<m){m=d;b=[x,y]}}P.x=(b[0]-.5)*T;P.y=(b[1]+.6)*T;P.dir=0;PLOTS[b[0]+'_'+b[1]]={t:1,wu:0};return b})()`);
    await g.waitForTimeout(900);
    const plot = () => g.dev(`PLOTS['${x}_${y}']`), dug = () => g.dev(`Object.values(PLOTS).filter(p=>p&&p.t).length`), says = () => g.dev('toastBox.textContent');
    const tap = async () => { await g.dev(`toastBox.innerHTML='';toastLast=''`); const at = await g.dev(`[((${x}+.5)*T-camX)*Z/dpr,((${y}+.5)*T-camY)*Z/dpr]`); await L.tap(g, ...at); await g.waitForTimeout(1300); };
    const tool = id => g.dev(`selectTool('${id}',true)`);
    await tool('carrot'); await tap(); must((await plot()).crop === 'carrot', who + 'a free seed goes in');
    await tap(); must(/hoe/.test(await says()), who + 'tapping it again with seeds says the hoe takes it out');
    const n = await dug(); await tool('hoe'); await tap();
    must((await plot()).crop === 'carrot' && /Dig again/.test(await says()), who + 'the first dig only asks'); must(await dug() === n, who + 'the grass beside it is left alone');
    await tap(); let p = await plot(); must(p.t === 1 && !p.crop, who + 'the second dig takes it out and leaves the bed'); must(!(await g.dev(`POCKET['seed-carrot']||0`)), who + 'a free seed gives no packet');
    must(!(await g.dev(`window.__D['worlds/TEST22/plots/${x}_${y}']||{crop:1}`)).crop, who + 'the empty bed is saved');
    await g.dev(`POCKET['seed-moonflower']=1`); await tool('moonflower'); await tap(); must((await plot()).crop === 'moonflower' && !(await g.dev(`POCKET['seed-moonflower']`)), who + 'a seed from a packet goes in');
    await tool('hoe'); await tap(); await tap(); p = await plot(); must(p.t === 1 && !p.crop && await g.dev(`POCKET['seed-moonflower']`) === 1, who + 'digging it up gives the packet back');
    await g.dev(`PLOTS['${x}_${y}']={t:1,crop:'carrot',pa:now(),g:9*DAY,ga:now(),wu:now()+DAY}`); await tap(); await tap(); must((await plot()).crop === 'carrot', who + 'a ripe plant is not dug up');
    must(!g.errs.length, who + 'no errors ' + g.errs.join('; ')); if (process.env.SHOT) await g.screenshot({ path: process.env.SHOT + (touch ? '-phone' : '-pc') + '.png' });
    await g.context().close();
  }
  await b.close(); site.close(); console.log(bad ? `\n${bad} faults.` : '\nSeeds go in and come out again.'); process.exit(bad ? 1 : 0);
})();
