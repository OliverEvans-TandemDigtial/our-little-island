// Goes to every place and room, stands next to each different thing you can use, and taps it on the screen. Fails if it breaks or nothing happens.
const L = require('./lib.js'); const only = process.argv[2], faults = new Set(); let taps = 0, busy = 0;
const [PART, OF] = (process.env.SHARD || '1/1').split('/').map(Number);
const PLACES = ['island', 'village', 'woods', 'meadow', 'hills', 'cove'];
const SHED = `GARD.write(d=>{d.g={};['pan','keg','ager','seeder','rack','oil','mayo','compost','press','loom'].forEach((k,i)=>{d.g['w'+i]={k,x:1+i%5*2,y:4+(i>4?2:0),t:1,st:1,rm:'shed'}})});`; // one of each machine
const fault = (w, m) => { const k = w + ': ' + m; if (!faults.has(k)) { faults.add(k); console.log('  FAULT  ' + k); } };
// runs inside game.js: the different things in this place that a tap should do something with
const THINGS = `(()=>{const T0=now(),seen=new Set(),out=[];for(const o of OBJ){if(o.fence||o.deco||o.kind==='deco'||o.kind==='grass'||!objState(o,T0).present)continue;const k=o.kind+'|'+(o.act||'')+'|'+(o.kind==='house'?o.id:o.act&&!/^(sit)$/.test(o.act)?o.k:o.kind==='info'?o.k:'');if(seen.has(k))continue;seen.add(k);out.push(o.id)}return out})()`;
const CLEAN = `(()=>{const f=[()=>looseStop(),()=>{for(let i=0;i<4&&openPanel;i++){onClose=null;closeModal()}},()=>{if(P.seat)homeStand()},()=>{toastBox.innerHTML='';toastLast='';CHEER=null;($('#cheer')||{}).innerHTML=''},()=>{P.tasks=[];P.path=null;P.busy=0;DSEQ=null;travelling=false;P.tool='hand';P.emote=null;SHOP.purse=90000;for(const k in ITEMS)POCKET[k]=20},()=>{FERRY.ride=null}];for(const x of f)try{x()}catch(e){}})()`;
const SNAP = `JSON.stringify([AREA,openPanel,toastBox.textContent,$('#hint').textContent,($('#cheer')||{}).textContent,!!DSEQ,travelling,!!P.seat,LSEL&&LSEL.o.id,P.emote&&P.emote.t,POCKET,SHOP.purse,Object.keys(REMOVED).length,!!FERRY.ride,!!RIDE,CAN,Object.keys(shake).length,$('#modal').className])`;
(async () => {
  const site = await L.serve(), t0 = Date.now(), jobs = PLACES.filter((p, i) => only ? p === only : i % OF === PART - 1).map(p => [p]);
  await Promise.all(Array.from({ length: +process.env.WORKERS || 3 }, async () => {
    const b = await L.launch();
    while (jobs.length || busy) {
      const job = jobs.shift(); if (!job) { await new Promise(r => setTimeout(r, 200)); continue; } busy++;
      const [place, room] = job, name = room ? place + ' > ' + room : place, g = await L.page(b, site, { touch: false, w: 1000, h: 640, at: '2027-05-18T13:00:00' });
      try {
        await L.play(g); await g.dev(`settings.controls='tap';$('#hud').style.visibility='hidden'`);
        const go = `(()=>{${CLEAN};if(${room ? 'true' : `AREA!=='${place}'`}){pjArea('${place}');useArea('${place}');${room ? `${room === 'shed' ? SHED : ''}enterRoom({o:OBJ_BY['${room}']||{id:'${room}'}})` : ''}}})()`;
        await g.dev(go); await g.waitForTimeout(300); const ids = await g.dev(THINGS);
        if (!room) for (const r of await g.dev(`OBJ.filter(o=>o.kind==='house'&&ROOM_OF[o.id]||o.id==='cottage').map(o=>o.id)`)) jobs.push([place, r]);
        if (place === 'island' && !room) jobs.push([place, 'shed'], [place, 'greenhouse']); // bought later on, so they have no door on a new island
        for (const id of ids) {
          await g.dev(go); const q = JSON.stringify(id);
          // stand on the nearest free tile, look at it, and find a spot on the screen where a tap lands on this very thing
          const st = await g.dev(`(()=>{const o=OBJ.find(o=>o.id===${q});if(!o)return 0;const ox=Math.floor(o.x/T),oy=Math.floor((o.y-2)/T);let best=null;for(let y=-4;y<=5;y++)for(let x=-4;x<=4;x++)if(walkable(ox+x,oy+y)&&!(isRoom()&&oy+y>=AREAS[AREA].room.h-1)){const d=Math.hypot(x,y)+(y<0?.3:0);if(!best||d<best[0])best=[d,ox+x,oy+y]}if(!best)return 0;P.x=(best[1]+.5)*T;P.y=(best[2]+.5)*T;P.moving=false;return 1})()`);
          if (!st) continue; await g.waitForTimeout(220);
          const at = await g.dev(`(()=>{const o=OBJ.find(o=>o.id===${q});if(!o)return null;const im=IMG[objState(o).k]||{width:16,height:16};for(const fy of [.5,.3,.7,.15,.9])for(const fx of [0,.25,-.25,.4,-.4]){const x=o.x+im.width*fx,y=o.y-im.height*fy,sx=(x-camX)*Z/dpr,sy=(y-camY)*Z/dpr;if(sx<4||sy<4||sx>innerWidth-4||sy>innerHeight-4||document.elementFromPoint(sx,sy)!==cvMain||villagerAt(x,y)||animalAt(x,y))continue;if((pickAt(x,y)||houseAt(x,y))===o)return [sx,sy]}return null})()`);
          const what = await g.dev(`(()=>{const o=OBJ.find(o=>o.id===${q});if(!o)return 'gone '+${q};return o.kind+' '+id0(o)})()`.replace('id0(o)', `(o.vname||o.act||'')+' '+o.id+' ('+o.k+')'`));
          if (!at) { if (process.env.V) console.log('  hidden', name, what); continue; }
          g.errs.length = 0; const s0 = await g.dev(SNAP); await L.tap(g, ...at); taps++;
          let did = false; for (let i = 0; i < 20 && !did; i++) { await g.waitForTimeout(i < 5 ? 60 : 130); did = await g.dev(SNAP) !== s0; } await g.waitForTimeout(/^house/.test(what) ? 1500 : 150); for (let i = 0; i < 30 && await g.dev('travelling'); i++) await g.waitForTimeout(100);
          if (g.errs.length) for (const e of new Set(g.errs)) fault(name, what + ' broke: ' + e); else if (!did) fault(name, what + ' did nothing');
        }
      } catch (e) { fault(name, 'the check itself stopped: ' + e.message.split('\n')[0]); }
      await g.context().close(); busy--;
    }
    await b.close();
  }));
  site.close(); console.log(`\n${taps} things tapped in ${Math.round((Date.now() - t0) / 1000)} s. ${faults.size ? faults.size + ' faults.' : 'All of them work.'}`); process.exit(faults.size ? 1 : 0);
})();
