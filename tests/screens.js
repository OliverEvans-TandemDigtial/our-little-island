// Every screen the button check opens. ADD A LINE HERE when you add a window that a button on another listed screen does not open.
// The value runs inside game.js. Buttons that open further windows are followed by themselves.
exports.SCREENS = {
  playing: '', pocket: 'openPocket()', menu: 'openMenu()', menuPeople: "menuTab='people';openMenu()", menuSettings: "menuTab='settings';openMenu()", quests: 'openQuests()', jobs: 'openJobs()',
  board: 'openBoard()', scrapbook: 'openBook()', build: 'openBuild()', howTo: 'howToPlay()', character: 'openCreator(false)', stall: 'openShop()', crate: 'openShop({crate:true})',
  marketBread: "openStall('bread')", marketFlowers: "openStall('flowers')", marketFish: "openStall('fish')", furniture: 'openFurnShop()', coop: "openFarmB('coop')", barn: "openFarmB('barn')",
  chest: 'openChest()', mail: 'openMail()', craft: 'openCraft()', fishJournal: 'openJournal()', moths: 'openMoths()', forge: 'openForge()', telescope: 'HOUR_TEST=23;openStars()', ourShop: 'openOurShop()', shopName: 'osNameBox()',
  map: 'openMap()', desk: 'deskOpen()', bottle: 'bottleOpen(0)', present: "giftCompose('shell')", photo: "snapMoment('snap')", away: 'firstAway=1;showAway()', welcome: 'firstAway=0;showAway()',
  boat: 'boatPrompt()', ferry: 'ferryPrompt()', landslide: 'wrSlidePanel()', coconuts: 'festShy()', cat: "delete PETS.cat;petAdopt('cat')", dog: "delete PETS.dog;petAdopt('dog')", logOut: 'askLogOut()', volume: 'islVolume()', gone: 'GONE=false;worldGone()',
  smiley: "$('#emoBtn').click()", seeds: "openBarPick(BAR.findIndex(b=>b.g==='seeds'))", tools: "openBarPick(BAR.findIndex(b=>b.g==='build'))", placeCoop: "startPlace('coop')", tour: 'tutStart(0)',
  decorate: "enterRoom({o:{id:'cottage'}});decoOpen()",
};
for (const v of ['mabel', 'bram', 'theo', 'june', 'hal', 'winnie', 'ned', 'ada', 'rowan', 'agnes', 'silas']) exports.SCREENS['talk-' + v] = `{const v=VBY['${v}'];v.here=true;if(v.x==null){v.x=P.x+10;v.y=P.y}talkTo(v)}`;

// screens before the island opens: how the page is loaded, and what shows it has arrived
const at = '2027-05-18T13:00:00';
exports.STARTS = {
  home: { page: { at }, wait: '#homePlay' },
  homeMouse: { page: { at, touch: false, w: 1280, h: 720 }, wait: '#homePlay' },
  newPlayer: { page: { at, query: '?k=hh&u=u3&w=TEST22' }, wait: '#done' },
  noIsland: { page: { at, query: '?k=hh&u=u4' }, wait: '#newIsl' },
  code: { page: { at, query: '' }, wait: '.pad button' },
  install: { page: { at, ls: { 'isl-install': 'ask' } }, wait: '#homePlay' },
};
// [screen, button]: a tap that rightly changes nothing you can see, or a button that is meant to be covered
exports.QUIET = [
  [/^hud/, /^#emoBtn$/], // while its own panel is open, the smiley sits under it on short screens. A tap anywhere else closes the panel
];
for (const r of ['cottage', 'boat', 'woodcot', 'ourshop', 'mine']) exports.SCREENS['repair-' + r] = `openRepair('${r}')`;
