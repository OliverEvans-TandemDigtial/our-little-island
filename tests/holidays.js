// Opens the game on each special day, taps the picture and Play, and checks the home screen can be used afterwards.
const L = require('./lib.js'); const DAYS = { Christmas: '2026-12-25', "New Year's Eve": '2026-12-31', "New Year's Day": '2027-01-01', Valentine: '2027-02-14', Easter: '2027-03-28', Halloween: '2027-10-31', 'an ordinary day': '2027-06-09' };
(async () => {
  const site = await L.serve(), b = await L.launch(), todo = Object.entries(DAYS), bad = [];
  await Promise.all([1, 2, 3].map(async () => { for (let d; (d = todo.shift());) {
    const [name, day] = d, g = await L.page(b, site, { at: day + 'T11:00:00' }), COVER = '#event,#gift';
    try {
      await g.open();
      if (name === 'an ordinary day') { await g.waitForSelector('#homePlay', { timeout: 90000 }); if (await g.$(COVER)) throw new Error('something covers the home screen'); }
      else {
        await g.waitForSelector(COVER, { timeout: 30000 }); await g.waitForSelector('#homePlay', { timeout: 90000 }); await g.waitForTimeout(800); await L.tap(g, 422, 180);
        const play = await g.waitForSelector(':is(#event,#gift) .btn.on', { timeout: 30000 }); await g.waitForTimeout(600); const r = await play.boundingBox(); await L.tap(g, r.x + r.width / 2, r.y + r.height / 2);
        await g.waitForFunction(c => !document.querySelector(c), COVER, { timeout: 15000 });
      }
      await g.waitForFunction(() => { const r = homePlay.getBoundingClientRect(), h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return h && homePlay.contains(h); }, null, { timeout: 40000 });
    } catch (e) { bad.push(name + ': ' + e.message.split('\n')[0]); }
    for (const e of g.errs) bad.push(name + ': ' + e); await g.context().close();
  } }));
  await b.close(); site.close(); console.log(bad.length ? bad.map(x => '  FAULT  ' + x).join('\n') : 'Every special day opens and lets you play.'); process.exit(bad.length ? 1 : 0);
})();
