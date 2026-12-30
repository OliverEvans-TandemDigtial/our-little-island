// Android's back button, and messages kept while half written. The test browser treats Escape as the phone's back, so the game's own Escape keys are held off here.
const L = require('./lib.js'); let bad = 0;
const must = (ok, m) => { console.log((ok ? '  ok     ' : '  FAULT  ') + m); if (!ok) bad++; };
const UA = 'Mozilla/5.0 (Linux; Android 16; Pixel 9 Pro XL) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
(async () => {
  const site = await L.serve(), b = await L.launch(), g = await L.page(b, site, { w: 998, h: 448, at: '2027-01-13T13:00:00', ua: UA });
  await g.addInitScript(() => {
    addEventListener('keydown', e => { if (e.isTrusted && e.key === 'Escape') e.stopImmediatePropagation(); }, true);
    const C = window.CloseWatcher; window.__held = 0; window.CloseWatcher = class extends C { constructor() { super(); window.__held++; this.addEventListener('close', () => window.__held--); } destroy() { window.__held--; super.destroy(); } };
  });
  try {
    await L.play(g);
    const wait = ms => g.waitForTimeout(ms), back = async () => { await g.keyboard.press('Escape'); await wait(450); }, open = () => g.dev('openPanel'), held = () => g.evaluate(() => window.__held);
    const press = async sel => { const e = g.locator(sel).first(); await e.scrollIntoViewIfNeeded(); const r = await e.boundingBox(); await L.tap(g, r.x + r.width / 2, r.y + r.height / 2); await wait(400); };
    const picked = () => g.evaluate(() => document.activeElement.id), val = id => g.locator('#' + id).inputValue(), type = async (id, t) => { await press('#' + id); await g.keyboard.type(t); await wait(100); };
    const keyboard = async on => { await g.setViewportSize({ width: 998, height: on ? 210 : 448 }); await wait(400); };
    const talk = async v => { await g.dev(`{const v=VBY['${v}'];v.here=true;if(v.x==null){v.x=P.x+10;v.y=P.y}talkTo(v)}`); await wait(900); };
    await wait(500); must(await held() === 0, 'nothing open: back is left alone, so it leaves the game');

    await talk('june'); must(await held() === 1, 'a chat is open: the game is told about back');
    await type('vin', 'How are the flow'); await keyboard(true); if (process.env.SHOT) await g.screenshot({ path: process.env.SHOT + 'chat.png' });
    must(await open() === 'npc' && await picked() === 'vin', 'the keyboard coming up leaves the chat and the box alone');
    await back(); must(await open() === 'npc' && await picked() !== 'vin' && await val('vin') === 'How are the flow', 'back: the box is let go, the chat and the words stay');
    await keyboard(false); await press('#vin'); await keyboard(true); await keyboard(false);
    must(await open() === 'npc' && await picked() !== 'vin', 'the phone hiding the keyboard itself: the chat stays, and the box is let go');
    await back(); must(!await open(), 'back again: the chat shuts'); await wait(300); must(await held() === 0 && g.loads === 1, 'and the next back would leave the game');
    await talk('june'); must(await val('vin') === 'How are the flow', 'the half-written line is there next time');
    await g.dev('closeModal()'); await talk('theo'); must(await val('vin') === '', 'but not for another villager'); await g.dev('closeModal()');
    await talk('june'); await press('#vin'); await g.keyboard.press('End'); await g.keyboard.type('ers?'); await press('#vsend'); await wait(1200);
    must((await g.locator('#vlog').innerText()).includes('How are the flowers?'), 'finished and sent'); await g.dev('closeModal()'); await talk('june'); must(await val('vin') === '', 'a sent line does not come back'); await g.dev('closeModal()');

    // every other box: type, throw the player out by loading the page again, look, then send it
    await g.dev('openMail()'); await wait(300); await type('lt', 'Dear you'); await g.dev('closeModal();openBoard()'); await wait(300); await type('todoIn', 'Buy see'); await g.dev("closeModal();POCKET.shell=2;giftCompose('shell')"); await wait(300); await type('giftNote', 'For my'); await g.dev('closeModal();deskOpen()'); await wait(300); await type('dnote', 'Back by');
    await g.dev("closeModal();snapMoment('snap')"); await g.waitForSelector('#memNote'); await type('memNote', 'Our first');
    await L.play(g); await g.dev('POCKET.shell=2');
    await g.dev('openMail()'); await wait(300); must(await val('lt') === 'Dear you', 'a letter is still there after the game was shut'); await press('#send'); must(await val('lt') === '', 'and gone once sent');
    await g.dev('closeModal();openBoard()'); await wait(300); must(await val('todoIn') === 'Buy see', 'so is a line for the list'); await press('.todoAdd .btn'); must(await val('todoIn') === '', 'and gone once added');
    await g.dev("closeModal();giftCompose('shell')"); await wait(300); must(await val('giftNote') === 'For my', "so is a present's note"); await press('#mBody .btn:has-text("doorstep")'); must(!await open(), 'the present is left');
    await g.dev('deskOpen()'); await wait(300); must(await val('dnote') === 'Back by', 'so is a note for the desk'); await press('#dgo');
    await g.dev("snapMoment('snap')"); await g.waitForSelector('#memNote'); await wait(200); must(await val('memNote') === 'Our first', "so is a photo's line"); await press('#mBody .btn.ghost');
    must(await g.dev("isleGet('isl-draft')") === '{}', 'nothing is kept once sent or thrown away: ' + await g.dev("isleGet('isl-draft')"));
    await g.dev("db.doc(wpath('memories/m1')).set({t:now(),by:'u1',kind:'snap',title:'x',photo:'',notes:{u1:'Old line'}});openBook()"); await g.waitForFunction(() => __dev("MEMS.some(m=>m.id==='m1')"));
    const page = async () => { await g.dev("closeModal();openBook();memShow('m1')"); await wait(300); };
    await page(); must(await val('memCap') === 'Old line', 'a line already in the scrapbook shows as it was saved'); await g.locator('#memCap').press('Control+End'); await g.keyboard.type(', and more');
    await page(); must(await val('memCap') === 'Old line, and more', 'a change to it is kept until saved'); await press('#mBody .btn:has-text("Save my line")'); must(await g.dev("isleGet('isl-draft')") === '{}', 'and let go once saved'); await g.dev('closeModal()');

    // the other things back should shut before it leaves
    for (const [n, on, off] of [['the menu', 'openMenu()', '!openPanel'], ['the tool bag', 'bagOpen()', "!$('#toolBag')"], ['the smiley', "$('#emoBtn').click()", "$('#emoRow').hidden"], ['placing a coop', "startPlace('coop')", '!PLACE'], ['placing a sign', 'POCKET.sign=1;signPlaceStart()', '!SIGN_PLACE'], ['decorating', "enterRoom({o:{id:'cottage'}});decoOpen()", '!DECO']]) {
      await g.dev(on); await wait(600); const was = await g.dev(off), h = await held(); await back(); must(!was && h === 1 && await g.dev(off), 'back shuts ' + n); }
    await wait(300); must(await held() === 0, 'then back is left alone again');
    must(!g.errs.length, 'no errors ' + g.errs.join('; '));
  } catch (e) { must(false, 'stopped: ' + e.message.split('\n').slice(0, 3).join(' ')); }
  // the first visit: the character window opens itself again, so back must not be caught there
  { const n = await L.page(b, site, { w: 998, h: 448, ua: UA, query: '?k=hh&u=u3&w=TEST22' }); await n.open(); await n.waitForSelector('#done', { timeout: 90000 }); await n.waitForTimeout(500); must(await n.dev('!backOpen()'), 'making your first character does not hold on to back'); }
  await b.close(); site.close(); console.log(bad ? bad + ' faults' : 'all fine'); process.exit(bad ? 1 : 0);
})();
