// Every screen the button check opens. ADD A LINE HERE when you add a window that a button on another listed screen does not open.
// The value runs inside game.js. Buttons that open further windows are followed by themselves.
const GLASS = "SHOP.done.greenhouse={t:1,by:ME.uid,x:FARMB.greenhouse.home[0],y:FARMB.greenhouse.home[1]};syncFarmB()";
exports.SCREENS = {
  playing: '', pocket: 'openPocket()', menu: 'openMenu()', menuPeople: "menuTab='people';openMenu()", menuSettings: "menuTab='settings';openMenu()", quests: 'openQuests()', jobs: 'openJobs()',
  board: 'openBoard()', scrapbook: 'openBook()', build: 'openBuild()', howTo: 'howToPlay()', character: 'openCreator(false)', stall: 'openShop()', crate: 'openShop({crate:true})',
  marketBread: "openStall('bread')", marketFlowers: "openStall('flowers')", marketFish: "openStall('fish')", furniture: 'openFurnShop()', coop: "openFarmB('coop')", barn: "openFarmB('barn')",
  chest: 'openChest()', mail: 'openMail()', craft: 'openCraft()', fishJournal: 'openJournal()', moths: 'openMoths()', forge: 'openForge()', telescope: 'HOUR_TEST=23;openStars()', ourShop: 'openOurShop()', shopName: 'osNameBox()',
  map: 'openMap()', desk: 'deskOpen()', bottle: 'bottleOpen(0)', present: "giftCompose('shell')", photo: "snapMoment('snap')", away: 'firstAway=1;showAway()', welcome: 'firstAway=0;showAway()',
  boat: 'boatPrompt()', ferry: 'ferryPrompt()', landslide: 'wrSlidePanel()', coconuts: 'festShy()', cat: "delete PETS.cat;petAdopt('cat')", dog: "delete PETS.dog;petAdopt('dog')", logOut: 'askLogOut()', volume: 'islVolume()', gone: 'GONE=false;worldGone()',
  smiley: "$('#emoBtn').click()", seeds: "openBarPick(BAR.findIndex(b=>b.g==='seeds'))", toolBag: 'bagOpen()', toolSwap: "selectTool('hoe');openSwap(1)", placeCoop: "startPlace('coop')", tour: 'tutStart(0)',
  moveBarrel: "LOOSED.write(d=>{d.m={}});looseAsk(OBJ_BY.barrel)", moveThings: "LOOSED.write(d=>{d.m={hay:0}});openBuild()",
  stories: "STOD.write(d=>{d.s={tj1:{t:now()-9*DAY,by:{u1:1}},tj2:{t:now()-6*DAY,by:{u1:1}},winnie2:{t:now()-6*DAY,by:{u1:1}}}});openStories()",
  decorate: "enterRoom({o:{id:'cottage'}});decoOpen()",
  cheesePress: "POCKET.milk=6;GARD.write(d=>{d.g=d.g||{};d.g.tp={k:'press',x:30,y:20,t:1}});workUse({gar:'tp',x:0,y:0},GARD.d.g.tp)", loom: "POCKET.wool=6;GARD.write(d=>{d.g=d.g||{};d.g.tl={k:'loom',x:30,y:20,t:1}});workUse({gar:'tl',x:0,y:0},GARD.d.g.tl)",
  prizePumpkin: "POCKET.milk=2;GARD.write(d=>{d.g=d.g||{};d.g.tb={k:'bigpump',x:30,y:20,t:1,kg:60}});pumpUse({gar:'tb'})", weighIn: "GARD.write(d=>{d.g=d.g||{};d.g.tb={k:'bigpump',x:30,y:20,t:1,kg:60}});FEST_ACT.giant9()",
  shed: "enterRoom({o:{id:'shed'}});openShed()", greenhouse: `${GLASS};openFarmB('greenhouse')`, greenhouse2: `${GLASS};SHOP.done.greenhouse2={t:1,by:ME.uid,x:FARMB.greenhouse.home[0]-8,y:FARMB.greenhouse.home[1]};enterRoom({o:{id:'greenhouse2'}});ghWrite('greenhouse2','n','Tulips');openGh('greenhouse2')`, seedBag: "PLANTD.write(d=>{d.got={tulipblue:{t:1,by:'u1'}}});openBarPick(BAR.findIndex(b=>b.g==='seeds'))", nameFlower: "f2Name('tulipblue',true)", renameFlower: "f2Name('tulipblue',false)",
  animal: "FARMD.a.tc={k:'cow',name:'Daisy',born:1,last:1,pet:0,by:'u1',fond:9};POCKET.carrot=3;animalCard('tc')",
  ageing: "GARD.write(d=>{d.g=d.g||{};d.g.ta={k:'ager',x:30,y:20,t:1,j:{n:2,q:2,k:'fcheese',o:'aged-fcheese',at:now()-4*DAY,by:'u1',due:now()}}});workUse({gar:'ta',x:0,y:0},GARD.d.g.ta)",
  fell: "fellWait=0;P.tool='axe';{const o=OBJ_BY.apple1;delete REMOVED['a:apple1'];FELL=null;fellAsk({type:'obj',o})}",
  dogWalk: "delete PETS.dog;petAdopt('dog');PETS.dog=PETS.dog||{name:'Conker',t:1,hearts:2,day:{}};petWalk('dog');petCard('dog')", shopOpen: "OSD=osNorm({slots:[{k:'apple',n:8}],t0:now()});soStart();openOurShop()",
  balloon: "HOUR_TEST=13;rareShow('balloon');rareApply();balTalk()", pedlar: "HOUR_TEST=13;rareShow('pedlar');for(const d of pedDeals(RARED.d.cur))POCKET[d.ask==='anyfish'?'herring':d.ask]=9;pedTalk()", fiddler: "HOUR_TEST=17;rareShow('fiddler');fennTalk()", // rare visitors
};
for (const v of ['mabel', 'bram', 'theo', 'june', 'hal', 'winnie', 'ned', 'ada', 'rowan', 'agnes', 'silas']) exports.SCREENS['talk-' + v] = `{const v=VBY['${v}'];v.here=true;if(v.x==null){v.x=P.x+10;v.y=P.y}talkTo(v)}`;
// the farm machines: what goes in each one
for (const k of ['pan', 'keg', 'ager', 'seeder', 'rack', 'oil', 'mayo', 'compost']) exports.SCREENS['machine-' + k] = `for(const i of ['strawberry','apple','sunflower','eggs','fcheese','flower','fibre','carrot'])POCKET[i]=8;GARD.write(d=>{d.g=d.g||{};d.g.tm={k:'${k}',x:30,y:20,t:1}});workUse({gar:'tm',x:0,y:0},GARD.d.g.tm)`;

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
  [/^gh "Your greenhouse"/, /^#ghSave$/], // saving the same name twice in a row: the second "Saved" note is left out on purpose
];
for (const r of ['cottage', 'boat', 'woodcot', 'ourshop', 'mine']) exports.SCREENS['repair-' + r] = `openRepair('${r}')`;
