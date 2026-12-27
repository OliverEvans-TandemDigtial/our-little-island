/* Holiday openings. On a few days a year the game opens on something to tap, full screen, before the home screen:
   New Year's Eve (a clock), New Year's Day (a rocket), Valentine's Day (a love letter), Easter Sunday (an egg) and
   Halloween (a pumpkin). Each shows once a day on each phone, by that phone's own clock, in English or Italian.
   To look at one on any day, add #event=eve, newyear, valentine, easter or halloween to the address.
   Stands alone: nothing else in the game knows about it. Art is ui/events.png, one sheet; FR says where each piece sits. */
(function () {
  // Easter Sunday (the anonymous Gregorian rule) as [month, day]
  function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - (b >> 2) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return [Math.floor(n / 31), n % 31 + 1]; }
  function today() {
    const d = new Date(), md = (d.getMonth() + 1) + '-' + d.getDate(), fixed = { '12-31': 'eve', '1-1': 'newyear', '2-14': 'valentine', '10-31': 'halloween' };
    return fixed[md] || (easter(d.getFullYear()).join('-') === md ? 'easter' : null);
  }
  const asked = (/[#&]event=(\w+)/.exec(location.hash) || [])[1], KEYS = ['eve', 'newyear', 'valentine', 'easter', 'halloween'], preview = KEYS.includes(asked);
  let key = preview ? asked : today();
  if (!key) return;
  const SEEN = 'isl-event', stamp = () => key + '-' + new Date().getFullYear(); // saved when Play is pressed
  if (!preview) try { if (localStorage.getItem(SEEN) === stamp() || sessionStorage.getItem('isl-menu')) return; } catch (e) { }
  let IT = false; try { IT = localStorage.getItem('isl-lang') === 'it'; } catch (e) { }

  const FR = {"home":[0,0,140,141],"home-snow":[141,0,140,141],"home-dark":[282,0,140,141],"lighthouse":[423,0,64,120],"egg":[0,142,90,118],"pump":[91,142,122,108],"face0":[214,142,120,106],"face1":[335,142,120,106],"clock":[0,261,102,102],"rocket":[103,261,32,98],"env":[136,261,126,84],"pine-winter":[263,261,55,80],"t-eve":[319,261,72,72],"t-day":[392,261,72,72],"t-val":[0,364,72,72],"t-egg":[73,364,72,72],"t-hal":[146,364,72,72],"note":[219,364,106,68],"moon":[326,364,64,64],"glasses":[391,364,60,60],"oak-spring":[452,364,52,59],"apple-tree-spring":[0,437,52,59],"egg-s":[53,437,44,57],"heart":[98,437,56,56],"clock-s":[155,437,56,56],"flap":[212,437,126,54],"flap-in":[339,437,126,54],"pump-s":[0,497,60,54],"maple-autumn":[61,497,47,54],"birch-winter":[109,497,44,54],"chick":[154,497,48,51],"rose-arch":[203,497,44,44],"giant-pumpkin":[248,497,46,44],"scarecrow":[295,497,36,44],"paper-lantern":[332,497,25,38],"seal":[358,497,34,34],"rA":[393,497,18,34],"gA":[412,497,18,34],"aA":[431,497,18,34],"rB":[450,497,18,34],"gB":[469,497,18,34],"aB":[488,497,18,34],"rC":[0,552,18,34],"gC":[19,552,18,34],"aC":[38,552,18,34],"rD":[57,552,18,34],"gD":[76,552,18,34],"aD":[95,552,18,34],"rE":[114,552,18,34],"gE":[133,552,18,34],"aE":[152,552,18,34],"rF":[171,552,18,34],"gF":[190,552,18,34],"aF":[209,552,18,34],"rG":[228,552,18,34],"gG":[247,552,18,34],"aG":[266,552,18,34],"rH":[285,552,18,34],"gH":[304,552,18,34],"aH":[323,552,18,34],"rI":[342,552,12,34],"gI":[355,552,12,34],"aI":[368,552,12,34],"rJ":[381,552,18,34],"gJ":[400,552,18,34],"aJ":[419,552,18,34],"rK":[438,552,18,34],"gK":[457,552,18,34],"aK":[476,552,18,34],"rL":[0,587,18,34],"gL":[19,587,18,34],"aL":[38,587,18,34],"rM":[57,587,24,34],"gM":[82,587,24,34],"aM":[107,587,24,34],"rN":[132,587,18,34],"gN":[151,587,18,34],"aN":[170,587,18,34],"rO":[189,587,18,34],"gO":[208,587,18,34],"aO":[227,587,18,34],"rP":[246,587,18,34],"gP":[265,587,18,34],"aP":[284,587,18,34],"rQ":[303,587,18,34],"gQ":[322,587,18,34],"aQ":[341,587,18,34],"rR":[360,587,18,34],"gR":[379,587,18,34],"aR":[398,587,18,34],"rS":[417,587,18,34],"gS":[436,587,18,34],"aS":[455,587,18,34],"rT":[474,587,18,34],"gT":[493,587,18,34],"aT":[0,622,18,34],"rU":[19,622,18,34],"gU":[38,622,18,34],"aU":[57,622,18,34],"rV":[76,622,18,34],"gV":[95,622,18,34],"aV":[114,622,18,34],"rW":[133,622,24,34],"gW":[158,622,24,34],"aW":[183,622,24,34],"rX":[208,622,18,34],"gX":[227,622,18,34],"aX":[246,622,18,34],"rY":[265,622,18,34],"gY":[284,622,18,34],"aY":[303,622,18,34],"rZ":[322,622,18,34],"gZ":[341,622,18,34],"aZ":[360,622,18,34],"ra":[379,622,21,34],"ga":[401,622,21,34],"aa":[423,622,21,34],"rb":[445,622,18,34],"gb":[464,622,18,34],"ab":[483,622,18,34],"rc":[0,657,18,34],"gc":[19,657,18,34],"ac":[38,657,18,34],"rd":[57,657,18,34],"gd":[76,657,18,34],"ad":[95,657,18,34],"re":[114,657,18,34],"ge":[133,657,18,34],"ae":[152,657,18,34],"rf":[171,657,15,34],"gf":[187,657,15,34],"af":[203,657,15,34],"rg":[219,657,18,34],"gg":[238,657,18,34],"ag":[257,657,18,34],"rh":[276,657,18,34],"gh":[295,657,18,34],"ah":[314,657,18,34],"ri":[333,657,6,34],"gi":[340,657,6,34],"ai":[347,657,6,34],"rj":[354,657,15,34],"gj":[370,657,15,34],"aj":[386,657,15,34],"rk":[402,657,18,34],"gk":[421,657,18,34],"ak":[440,657,18,34],"rl":[459,657,6,34],"gl":[466,657,6,34],"al":[473,657,6,34],"rm":[480,657,24,34],"gm":[0,692,24,34],"am":[25,692,24,34],"rn":[50,692,18,34],"gn":[69,692,18,34],"an":[88,692,18,34],"ro":[107,692,18,34],"go":[126,692,18,34],"ao":[145,692,18,34],"rp":[164,692,18,34],"gp":[183,692,18,34],"ap":[202,692,18,34],"rq":[221,692,18,34],"gq":[240,692,18,34],"aq":[259,692,18,34],"rr":[278,692,18,34],"gr":[297,692,18,34],"ar":[316,692,18,34],"rs":[335,692,18,34],"gs":[354,692,18,34],"as":[373,692,18,34],"rt":[392,692,21,34],"gt":[414,692,21,34],"at":[436,692,21,34],"ru":[458,692,18,34],"gu":[477,692,18,34],"au":[0,727,18,34],"rv":[19,727,18,34],"gv":[38,727,18,34],"av":[57,727,18,34],"rw":[76,727,24,34],"gw":[101,727,24,34],"aw":[126,727,24,34],"rx":[151,727,18,34],"gx":[170,727,18,34],"ax":[189,727,18,34],"ry":[208,727,18,34],"gy":[227,727,18,34],"ay":[246,727,18,34],"rz":[265,727,18,34],"gz":[284,727,18,34],"az":[303,727,18,34],"r0":[322,727,18,34],"g0":[341,727,18,34],"a0":[360,727,18,34],"r1":[379,727,12,34],"g1":[392,727,12,34],"a1":[405,727,12,34],"r2":[418,727,18,34],"g2":[437,727,18,34],"a2":[456,727,18,34],"r3":[475,727,18,34],"g3":[494,727,18,34],"a3":[0,762,18,34],"r4":[19,762,18,34],"g4":[38,762,18,34],"a4":[57,762,18,34],"r5":[76,762,18,34],"g5":[95,762,18,34],"a5":[114,762,18,34],"r6":[133,762,18,34],"g6":[152,762,18,34],"a6":[171,762,18,34],"r7":[190,762,18,34],"g7":[209,762,18,34],"a7":[228,762,18,34],"r8":[247,762,18,34],"g8":[266,762,18,34],"a8":[285,762,18,34],"r9":[304,762,18,34],"g9":[323,762,18,34],"a9":[342,762,18,34],"r.":[361,762,6,34],"g.":[368,762,6,34],"a.":[375,762,6,34],"r!":[382,762,6,34],"g!":[389,762,6,34],"a!":[396,762,6,34],"r'":[403,762,9,34],"g'":[413,762,9,34],"a'":[423,762,9,34],"picnic":[433,762,42,31],"ghost":[476,762,26,30],"bench":[0,797,30,28],"snowman":[31,797,20,25],"lantern-post":[52,797,12,25],"mA":[65,797,13,23],"mB":[79,797,13,23],"mC":[93,797,13,23],"mD":[107,797,13,23],"mE":[121,797,13,23],"mF":[135,797,13,23],"mG":[149,797,13,23],"mH":[163,797,13,23],"mI":[177,797,9,23],"mJ":[187,797,13,23],"mK":[201,797,13,23],"mL":[215,797,13,23],"mM":[229,797,17,23],"mN":[247,797,13,23],"mO":[261,797,13,23],"mP":[275,797,13,23],"mQ":[289,797,13,23],"mR":[303,797,13,23],"mS":[317,797,13,23],"mT":[331,797,13,23],"mU":[345,797,13,23],"mV":[359,797,13,23],"mW":[373,797,17,23],"mX":[391,797,13,23],"mY":[405,797,13,23],"mZ":[419,797,13,23],"ma":[433,797,15,23],"mb":[449,797,13,23],"mc":[463,797,13,23],"md":[477,797,13,23],"me":[491,797,13,23],"mf":[0,826,11,23],"mg":[12,826,13,23],"mh":[26,826,13,23],"mi":[40,826,5,23],"mj":[46,826,11,23],"mk":[58,826,13,23],"ml":[72,826,5,23],"mm":[78,826,17,23],"mn":[96,826,13,23],"mo":[110,826,13,23],"mp":[124,826,13,23],"mq":[138,826,13,23],"mr":[152,826,13,23],"ms":[166,826,13,23],"mt":[180,826,15,23],"mu":[196,826,13,23],"mv":[210,826,13,23],"mw":[224,826,17,23],"mx":[242,826,13,23],"my":[256,826,13,23],"mz":[270,826,13,23],"m0":[284,826,13,23],"m1":[298,826,9,23],"m2":[308,826,13,23],"m3":[322,826,13,23],"m4":[336,826,13,23],"m5":[350,826,13,23],"m6":[364,826,13,23],"m7":[378,826,13,23],"m8":[392,826,13,23],"m9":[406,826,13,23],"m.":[420,826,5,23],"m,":[426,826,7,23],"m!":[434,826,5,23],"m?":[440,826,13,23],"m'":[454,826,7,23],"m:":[462,826,5,23],"mà":[468,826,15,23],"mè":[484,826,13,23],"mé":[498,826,13,23],"mì":[0,850,5,23],"mò":[6,850,13,23],"mù":[20,850,13,23],"egg-basket":[34,850,20,21],"flower-tulip":[55,850,12,21],"flower-daffodil":[68,850,12,19],"jack":[81,850,18,19],"cat-black":[100,850,15,19],"rabbit":[116,850,13,18],"pumpkin-pile":[130,850,18,18],"hen":[149,850,15,15],"crocus":[165,850,16,15],"bucket-flowers":[182,850,14,15],"rabbit-eat":[197,850,12,14],"e0":[210,850,10,12],"e1":[221,850,10,12],"e2":[232,850,10,12],"e3":[243,850,10,12],"sA":[254,850,7,12],"sB":[262,850,7,12],"sC":[270,850,7,12],"sD":[278,850,7,12],"sE":[286,850,7,12],"sF":[294,850,7,12],"sG":[302,850,7,12],"sH":[310,850,7,12],"sI":[318,850,5,12],"sJ":[324,850,7,12],"sK":[332,850,7,12],"sL":[340,850,7,12],"sM":[348,850,9,12],"sN":[358,850,7,12],"sO":[366,850,7,12],"sP":[374,850,7,12],"sQ":[382,850,7,12],"sR":[390,850,7,12],"sS":[398,850,7,12],"sT":[406,850,7,12],"sU":[414,850,7,12],"sV":[422,850,7,12],"sW":[430,850,9,12],"sX":[440,850,7,12],"sY":[448,850,7,12],"sZ":[456,850,7,12],"sa":[464,850,8,12],"sb":[473,850,7,12],"sc":[481,850,7,12],"sd":[489,850,7,12],"se":[497,850,7,12],"sf":[505,850,6,12],"sg":[0,874,7,12],"sh":[8,874,7,12],"si":[16,874,3,12],"sj":[20,874,6,12],"sk":[27,874,7,12],"sl":[35,874,3,12],"sm":[39,874,9,12],"sn":[49,874,7,12],"so":[57,874,7,12],"sp":[65,874,7,12],"sq":[73,874,7,12],"sr":[81,874,7,12],"ss":[89,874,7,12],"st":[97,874,8,12],"su":[106,874,7,12],"sv":[114,874,7,12],"sw":[122,874,9,12],"sx":[132,874,7,12],"sy":[140,874,7,12],"sz":[148,874,7,12],"s0":[156,874,7,12],"s1":[164,874,5,12],"s2":[170,874,7,12],"s3":[178,874,7,12],"s4":[186,874,7,12],"s5":[194,874,7,12],"s6":[202,874,7,12],"s7":[210,874,7,12],"s8":[218,874,7,12],"s9":[226,874,7,12],"s.":[234,874,3,12],"s,":[238,874,4,12],"s!":[243,874,3,12],"s?":[247,874,7,12],"s'":[255,874,4,12],"s:":[260,874,3,12],"sà":[264,874,8,12],"sè":[273,874,7,12],"sé":[281,874,7,12],"sì":[289,874,3,12],"sò":[293,874,7,12],"sù":[301,874,7,12],"tA":[309,874,5,10],"tB":[315,874,5,10],"tC":[321,874,5,10],"tD":[327,874,5,10],"tE":[333,874,5,10],"tF":[339,874,5,10],"tG":[345,874,5,10],"tH":[351,874,5,10],"tI":[357,874,3,10],"tJ":[361,874,5,10],"tK":[367,874,5,10],"tL":[373,874,5,10],"tM":[379,874,7,10],"tN":[387,874,5,10],"tO":[393,874,5,10],"tP":[399,874,5,10],"tQ":[405,874,5,10],"tR":[411,874,5,10],"tS":[417,874,5,10],"tT":[423,874,5,10],"tU":[429,874,5,10],"tV":[435,874,5,10],"tW":[441,874,7,10],"tX":[449,874,5,10],"tY":[455,874,5,10],"tZ":[461,874,5,10],"ta":[467,874,6,10],"tb":[474,874,5,10],"tc":[480,874,5,10],"td":[486,874,5,10],"te":[492,874,5,10],"tf":[498,874,4,10],"tg":[503,874,5,10],"th":[0,887,5,10],"ti":[6,887,1,10],"tj":[8,887,4,10],"tk":[13,887,5,10],"tl":[19,887,1,10],"tm":[21,887,7,10],"tn":[29,887,5,10],"to":[35,887,5,10],"tp":[41,887,5,10],"tq":[47,887,5,10],"tr":[53,887,5,10],"ts":[59,887,5,10],"tt":[65,887,6,10],"tu":[72,887,5,10],"tv":[78,887,5,10],"tw":[84,887,7,10],"tx":[92,887,5,10],"ty":[98,887,5,10],"tz":[104,887,5,10],"t0":[110,887,5,10],"t1":[116,887,3,10],"t2":[120,887,5,10],"t3":[126,887,5,10],"t4":[132,887,5,10],"t5":[138,887,5,10],"t6":[144,887,5,10],"t7":[150,887,5,10],"t8":[156,887,5,10],"t9":[162,887,5,10],"t.":[168,887,1,10],"t,":[170,887,2,10],"t!":[173,887,1,10],"t?":[175,887,5,10],"t'":[181,887,2,10],"t:":[184,887,1,10],"tà":[186,887,6,10],"tè":[193,887,5,10],"té":[199,887,5,10],"tì":[205,887,1,10],"tò":[207,887,5,10],"tù":[213,887,5,10],"h0":[219,887,9,8],"h1":[229,887,9,8],"h2":[239,887,9,8],"star":[249,887,7,7],"flake":[257,887,7,7],"bat0":[265,887,19,7],"bat1":[285,887,19,7],"daisy":[305,887,5,5],"leaf":[311,887,5,5],"petal":[317,887,4,3]};
  // top: the first line, big: the coloured one, line: the small print, tap: the tag under the picture, aria: for screen readers
  const nextYear = () => key === 'eve' ? new Date().getFullYear() + 1 : new Date(Date.now() + 30 * 864e5).getFullYear();
  const WORDS = {
    eve: { en: { top: 'Happy', big: "New Year's Eve!", line: 'The last day of the year, in the very best company.', tap: 'Tap the clock', aria: 'A clock on the last day of the year.' }, it: { top: 'Buona', big: "fine dell'anno!", line: "L'ultimo giorno dell'anno, nella migliore compagnia.", tap: "Tocca l'orologio", aria: "Un orologio nell'ultimo giorno dell'anno." } },
    newyear: { en: { top: 'Happy New Year', big: '{y}!', line: 'A whole new year on our little island, side by side.', tap: 'Light the fuse', aria: 'A firework rocket.' }, it: { top: 'Felice anno nuovo', big: '{y}!', line: 'Un anno tutto nuovo sulla nostra piccola isola, fianco a fianco.', tap: 'Accendi la miccia', aria: "Un razzo dei fuochi d'artificio." } },
    valentine: { en: { top: 'Happy', big: "Valentine's Day!", line: 'Every island needs two hearts. This one has ours.', tap: 'Open me', aria: 'A letter sealed with a heart.' }, it: { top: 'Buon', big: 'San Valentino!', line: "A un'isola servono due cuori. Questa ha i nostri.", tap: 'Aprimi', aria: 'Una lettera sigillata con un cuore.' } },
    easter: { en: { top: 'Happy', big: 'Easter!', line: 'The hens have been very busy this morning. Save a chocolate one for me!', tap: 'Tap to crack', aria: 'A big painted egg.' }, it: { top: 'Buona', big: 'Pasqua!', line: 'Stamattina le galline si sono date da fare. Tienimi un uovo di cioccolato!', tap: 'Tocca per romperlo', aria: 'Un grande uovo dipinto.' } },
    halloween: { en: { top: 'Happy', big: 'Halloween!', line: 'The pumpkins are lit and the bats are out. Stay close tonight!', tap: 'Tap if you dare', aria: 'A dark pumpkin.' }, it: { top: 'Felice', big: 'Halloween!', line: 'Le zucche sono accese e i pipistrelli in volo. Stasera restiamo vicini!', tap: 'Tocca se hai coraggio', aria: 'Una zucca al buio.' } },
  };
  const words = () => { const w = WORDS[key][IT ? 'it' : 'en']; return { ...w, big: w.big.replace('{y}', nextYear()) }; };

  const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const box = document.createElement('div');
  box.id = 'event'; box.tabIndex = -1; box.setAttribute('role', 'dialog'); box.setAttribute('data-raw', '');
  box.innerHTML = '<style>#event{position:fixed;inset:0;z-index:200000;cursor:pointer;touch-action:none;outline:0;overflow:hidden}#event canvas{position:absolute;left:0;top:0;image-rendering:pixelated;image-rendering:crisp-edges}'
    + '#event .btn{position:absolute;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);min-width:132px;min-height:46px;font-size:20px;justify-content:center;opacity:0;pointer-events:none}'
    + '#event .btn.on{opacity:1;pointer-events:auto;animation:eventBtn .45s cubic-bezier(.3,1.7,.5,1)}@keyframes eventBtn{from{transform:translateX(-50%) scale(.2)}}#event p{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0}'
    + '@media (prefers-reduced-motion:reduce){#event .btn.on{animation:none}}</style><canvas aria-hidden="true"></canvas><p aria-live="polite"></p><button class="btn" type="button" tabindex="-1">' + (IT ? 'Gioca' : 'Play') + '</button>';
  const cv = box.querySelector('canvas'), G = cv.getContext('2d'), btn = box.querySelector('button'), say = box.querySelector('p');
  let g = G; // what the drawing helpers draw on: the screen, or the layer the opening picture is cut away from

  let ev, VW, VH, Z, dpr, L, scene, wall, cover;   // today's event, screen in game pixels, pixel size, text layout, ready-made layers
  let T = 0, open = -1, shut = -1, last = 0, dead = false; // clock (s), when it was tapped, when Play was pressed
  let bits = [], sky = []; const drift = [], done = new Set();
  const img = new Image();
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const back = p => { p = clamp(p) - 1; return 1 + 2.9 * p * p * p + 1.9 * p * p; }, out3 = p => 1 - (1 - clamp(p)) ** 3;
  const layer = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'); k.imageSmoothingEnabled = false; return [c, k]; };
  const put = (c, k, x, y) => { const f = FR[k]; c.drawImage(img, f[0], f[1], f[2], f[3], Math.round(x), Math.round(y), f[2], f[3]); };
  // a piece turned and scaled about its own pin point (px, py), its middle if left out
  function pin(k, x, y, rot = 0, sx = 1, sy = Math.abs(sx), px, py) { const f = FR[k]; g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(rot); g.scale(sx, sy); g.drawImage(img, f[0], f[1], f[2], f[3], -(px ?? f[2] >> 1), -(py ?? f[3] >> 1), f[2], f[3]); g.restore(); }
  function shadow(x, y, rx, ry) { g.globalAlpha = .25; g.fillStyle = '#1a0818'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
  function glow(x, y, r, col = '#ffce70', al = .12) { g.fillStyle = col; for (const k of [1, .66, .36]) { g.globalAlpha = al; g.beginPath(); g.arc(x, y, r * k, 0, 7); g.fill(); } g.globalAlpha = 1; }
  function dots(x0, y0, x1, y1, w, col) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); g.fillStyle = col; for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n - w / 2), Math.round(y0 + (y1 - y0) * i / n - w / 2), w, w); }
  function hands(x, y, r, h, m) { const a = h / 12 * 6.2832, b = m / 60 * 6.2832; dots(x, y, x + Math.sin(a) * r * .48, y - Math.cos(a) * r * .48, r > 30 ? 4 : 2, '#4a1018'); dots(x, y, x + Math.sin(b) * r * .72, y - Math.cos(b) * r * .72, r > 30 ? 3 : 1, '#4a1018'); g.fillStyle = '#e6a83a'; g.fillRect(x - 1, y - 1, 3, 3); }

  // ---------- sounds, made live like the rest of the game's
  let ac = null, out = null; const quiet = () => { try { return JSON.parse(localStorage.getItem('isl-settings') || '{}').sound === false; } catch (e) { return false; } };
  function audio() { if (ac || quiet()) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); ac.resume(); } catch (e) { ac = null; } }
  function note(f, when, dur, vol, type = 'sine', to = f) { if (!ac) return; const t = ac.currentTime + when, o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + dur); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .008); v.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(v); v.connect(out); o.start(t); o.stop(t + dur + .05); }
  function noise(f0, f1, when, dur, vol, crackle) { if (!ac) return; const n = Math.ceil(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let e = 1; for (let i = 0; i < n; i++) { if (crackle && i % 240 === 0) e = Math.random() ** 2; d[i] = (Math.random() * 2 - 1) * e * (1 - i / n); } const t = ac.currentTime + when, s = ac.createBufferSource(), q = ac.createBiquadFilter(), v = ac.createGain(); q.type = 'bandpass'; q.Q.value = .7; q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(f1, t + dur); v.gain.value = vol; s.buffer = b; s.connect(q); q.connect(v); v.connect(out); s.start(t); }
  const pop = (f = 420, w = 0) => { note(f, w, .11, .22, 'sine', f * 2.1); noise(1800, 900, w, .05, .2); };
  const bell = (f, w, v = .12) => { note(f, w, 1.1, v); note(f * 2, w, .7, v * .4); note(f * 4.02, w, .25, v * .18); };
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  // tunes are all long out of copyright. notes: [pitch, beats], beat in seconds, bass: [pitch, on which beat]
  function play({ notes, beat, bass = [], pluck }) { let t = 0; for (const [n, d] of notes) { if (n) pluck ? note(hz(n), t, .3, .13, 'triangle') : bell(hz(n), t, .13); t += d * beat; } for (const [n, b] of bass) note(hz(n), b * beat, 1, .09, 'triangle'); }
  const TUNES = {
    eve: { beat: .55, notes: [[76, 1], [72, 1], [74, 1], [67, 2], [67, 1], [74, 1], [76, 1], [72, 3]], bass: [[36, 11.5], [36, 14.5]] }, // the Westminster chimes
    newyear: { beat: .4, notes: [[72, 1], [77, 1.5], [77, .5], [77, 1], [81, 1], [79, 1.5], [77, .5], [79, 1], [81, 1], [77, 1.5], [77, .5], [81, 1], [84, 1], [86, 3], [86, 1], [84, 1.5], [81, .5], [81, 1], [77, 1], [79, 1.5], [77, .5], [79, 1], [81, 1], [77, 1.5], [74, .5], [74, 1], [72, 1], [77, 3]], bass: [[53, 1], [48, 5], [53, 9], [58, 13], [53, 17], [48, 21], [50, 25], [53, 29]] }, // Auld Lang Syne
    valentine: { beat: .34, notes: [[78, 2], [81, 2], [76, 2], [81, 2], [74, 2], [78, 2], [73, 2], [78, 2], [71, 2], [74, 2], [69, 2], [74, 2], [71, 2], [74, 2], [73, 2], [76, 2], [74, 4]], bass: [[50, 0], [45, 4], [47, 8], [42, 12], [43, 16], [50, 20], [43, 24], [45, 28], [50, 32]] }, // Pachelbel's Canon
    easter: { beat: .3, notes: [[76, 1], [80, 1], [80, 1], [80, 1], [78, .5], [76, .5], [83, 3], [83, .5], [81, .5], [80, 1], [80, 1], [80, 1], [78, .5], [76, .5], [83, 3], [83, .5], [81, .5], [80, 1], [81, .5], [83, .5], [81, 1], [80, 1], [78, 1], [76, 3]], bass: [[52, 1], [52, 5], [52, 9], [52, 13], [57, 18], [47, 21], [52, 22]] }, // Vivaldi's Spring
    halloween: { beat: .23, pluck: true, notes: [[59, 1], [61, 1], [62, 1], [64, 1], [66, 1], [62, 1], [66, 2], [65, 1], [61, 1], [65, 2], [64, 1], [60, 1], [64, 2], [59, 1], [61, 1], [62, 1], [64, 1], [66, 1], [62, 1], [66, 1], [71, 1], [69, 1], [66, 1], [62, 1], [66, 1], [69, 4]], bass: [[35, 0], [42, 2], [35, 4], [42, 6], [35, 8], [41, 10], [35, 12], [40, 14], [35, 16], [42, 18], [35, 20], [42, 22], [38, 24], [45, 26], [38, 28]] }, // In the Hall of the Mountain King
  };

  // ---------- bits that fly about. sky ones go behind the words
  const PARTY = ['#f8d470', '#e8504a', '#4f9a6a', '#fff4dc', '#5fb4c8', '#f07a9a'];
  function burst(n, x, y, sp, kinds, up = 0, cols = PARTY) { if (CALM) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = sp * rnd(.35, 1); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, k: pick(kinds), t: T, life: rnd(1.4, 3), c: pick(cols), p: rnd(0, 6) }); } if (bits.length > 420) bits.splice(0, bits.length - 420); }
  function firework(x, y, r = 1) { const c = pick([['#ffe68a', '#f8a83a'], ['#ffc0d0', '#f0608a'], ['#c0f0ff', '#4ab0d8'], ['#d8ffb0', '#6ac85a'], ['#f0d0ff', '#a878e8']]), n = CALM ? 14 : 34; for (let i = 0; i < n; i++) { const a = i / n * 6.283, v = (i % 2 ? 62 : 38) * r * rnd(.9, 1.1); sky.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, k: 'spark', t: T, life: rnd(1, 1.6), c: c[i % 2], p: 0 }); } if (sky.length > 300) sky.splice(0, sky.length - 300); noise(500, 120, 0, .35, .5); noise(5200, 3000, .25, .5, .12, true); }
  function fly(list, dt) {
    return list.filter(b => {
      const a = T - b.t; if (a > b.life || b.y > VH + 20) return false; const heavy = b.k === 'shell' ? 260 : b.k === 'spark' ? 26 : 95;
      b.vx *= 1 - 1.6 * dt; b.vy += heavy * dt; b.vy *= 1 - 1.1 * dt; b.x += (b.vx + (b.k === 'spark' ? 0 : Math.sin(a * 5 + b.p) * 8)) * dt; b.y += b.vy * dt;
      if (b.life - a < .4 && Math.floor(a * 20) % 2) return true; const x = Math.round(b.x), y = Math.round(b.y);
      if (b.k === 'dot') { const w = Math.abs(Math.sin(a * 7 + b.p)); g.fillStyle = b.c; g.fillRect(x, y, 1 + Math.round(w * 2), 3 - Math.round(w)); }
      else if (b.k === 'spark') { g.fillStyle = b.c; const s = a < .5 ? 2 : 1; g.fillRect(x, y, s, s); g.globalAlpha = .4; g.fillRect(Math.round(b.x - b.vx * .06), Math.round(b.y - b.vy * .06), 1, 1); g.globalAlpha = 1; }
      else if (b.k === 'shell') { g.fillStyle = b.c; g.fillRect(x, y, 4, 3); g.fillRect(x + 1, y - 1, 2, 5); }
      else if (b.k === 'bat') put(g, Math.sin(a * 16 + b.p) > 0 ? 'bat0' : 'bat1', x - 9, y - 4);
      else put(g, b.k, x - (FR[b.k][2] >> 1), y - (FR[b.k][3] >> 1));
      return true;
    });
  }
  function drawDrift(dt) { // snow, petals, hearts or leaves coming down
    for (const s of drift) { s.y += s.v * dt; if (s.y > VH + 6) { s.y = -6; s.x = rnd(0, VW); } const x = Math.round(s.x + Math.sin(T * .9 + s.p) * 6), y = Math.round(s.y); if (s.k) put(g, s.k, x, y); else { g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(x, y, s.s, s.s); } }
  }
  function glint(x, y, p) { if (p < 0 || p > 1) return; const r = Math.round(4 * Math.sin(p * Math.PI)); g.fillStyle = '#fff6d0'; g.fillRect(x - r, y, r * 2 + 1, 1); g.fillRect(x, y - r, 1, r * 2 + 1); if (r > 2) g.fillRect(x - 1, y - 1, 3, 3); }
  const once = (k, t, f) => { if (t >= 0 && !done.has(k)) { done.add(k); f(); } };
  const shake = (t, a = 2) => CALM ? 0 : Math.round(Math.sin(t * 60) * a);

  // ---------- the five events. before(t, x, y) draws the thing to tap, with t < 0 until it is tapped; at `ready` seconds
  // the picture opens in a circle onto the scene. stand: [piece, x, y, glow] beside the cottage; edge: what lines up when there is no room for it
  const LAMP = [7, 22];
  const EVENTS = {
    eve: {
      wall: 't-eve', set: 'g', emblem: 'clock-s', ready: 1.7, home: 'home-snow', lit: true, fall: { n: 900 }, throws: ['star', 'dot'], rays: '#ffd98a',
      sky: ['#1c2348', '#2c2f5c', '#4a3c6c', '#74486e', '#a85c6c', '#d87e62', '#f2ac68'], stars: .5, far: ['#b8aac8', '#7c7aa4'], near: ['#f8f0fa', '#c8c4e0'], firs: ['#e8e4f4', '#3c4468'],
      stand: [['lighthouse', -52, -3], ['pine-winter', 122, 2], ['lantern-post', 104, 8, LAMP], ['bench', -4, 12]], edge: ['pine-winter', 'lantern-post', 'bench'], other: ['lighthouse'],
      before(t, x, y) {
        const d = new Date(), spin = t < 0 ? 0 : t ** 3 * 2.6, m = d.getMinutes() + d.getSeconds() / 60, s = t < 0 ? 1 + (CALM ? 0 : Math.sin(T * 6.283) ** 8 * .012) : 1 + .1 * Math.sin(clamp(t / 1.5) * 3) + (t > 1.5 ? (t - 1.5) * 2 : 0);
        shadow(x + 3, y + 50, 40, 8); g.save(); g.translate(x + (t > .9 ? shake(t) : 0), y); g.scale(s, s); pin('clock', 0, 0); const go = CALM ? Math.min(1, spin / 12) : 0; hands(0, 0, 50, CALM && t > 0 ? 0 : (d.getHours() % 12 + m / 60) * (1 - go) + spin, CALM && t > 0 ? 0 : m + spin * 60); g.restore();
        const p = T * .5 % 3; glint(x - 30, y - 32, p * 2); glint(x + 38, y + 14, p * 2 - 2);
      },
      sounds() { for (let i = 0; i < 9; i++) { const w = 1.5 * (i / 9) ** .55; note(i % 2 ? 1500 : 1900, w, .04, .2, 'square'); } },
      foot: () => { const s = Math.max(0, Math.ceil((new Date(new Date().getFullYear() + 1, 0, 1) - Date.now()) / 1000)), p = n => String(n).padStart(2, '0'), left = Math.floor(s / 3600) + ':' + p(Math.floor(s / 60) % 60) + ':' + p(s % 60); return IT ? left + ' al ' + nextYear() : left + ' until ' + nextYear(); },
      pop() { burst(60, L.hero[0], L.hero[1], 260, ['star', 'dot', 'flake'], 40, ['#f8d470', '#fff6d0', '#e6a83a']); },
    },
    newyear: {
      wall: 't-day', set: 'g', emblem: 'glasses', ready: 1.75, home: 'home-snow', lit: true, fall: { n: 1800 }, throws: ['star', 'dot'], rays: '#ffd98a',
      sky: ['#0e1430', '#141c40', '#1c2650', '#283260', '#38406e', '#50507c', '#6c6488'], stars: 1, far: ['#8090b8', '#586894'], near: ['#eef2ff', '#b4c0e0'], firs: ['#d0dcf0', '#2c3c60'],
      stand: [['pine-winter', -34, 3], ['snowman', 128, 8], ['lantern-post', 104, 8, LAMP], ['bench', -2, 12]], edge: ['pine-winter', 'lantern-post', 'bench'], other: ['snowman'],
      before(t, x, y) {
        const up = t > .7 ? ((t - .7) / .95) ** 2 * (y + 110) : 0, ry = y - up + (t < 0 && !CALM ? Math.sin(T * 2.4) * 2 : 0), sx = x + (t > 0 && t < .8 ? shake(t, 1.5) : 0);
        if (!up) shadow(x + 3, y + 52, 16, 5); pin('rocket', sx, ry);
        const burn = t < 0 ? 0 : clamp(t / .7), fx = sx + 9 + 13 * (1 - burn), fy = ry + 22 + 16 * (1 - burn); if (t < .7) { dots(sx + 9, ry + 22, fx, fy, 1, '#fff0d8'); if (t >= 0) { glow(fx, fy, 9, '#ffce70', .3); glint(Math.round(fx), Math.round(fy), .2 + .6 * Math.random()); } }
        if (up) { glow(x, ry + 34, 22, '#ffb050', .3); if (!CALM || Math.random() < .3) for (let i = 0; i < 3; i++) bits.push({ x: x + rnd(-3, 3), y: ry + 40, vx: rnd(-22, 22), vy: rnd(40, 110), k: 'dot', t: T, life: rnd(.4, .9), c: pick(['#ffe68a', '#f8a83a', '#fff6d0']), p: rnd(0, 6) }); }
      },
      sounds() { noise(4200, 5200, 0, .7, .3, true); note(320, .7, .95, .1, 'sine', 1900); noise(900, 3600, .7, .9, .5); },
      pop() { for (let i = 0; i < 5; i++) firework(VW * (.14 + .18 * i), VH * rnd(.12, .4), 1.3); burst(40, L.hero[0], L.hero[1], 260, ['star', 'dot'], 40); },
      live(t, dt) { if (Math.random() < dt * (CALM ? .5 : 1.7)) firework(rnd(VW * .06, VW * .94), rnd(VH * .06, VH * .48), rnd(.7, 1.2)); },
    },
    valentine: {
      wall: 't-val', set: 'r', emblem: 'heart', ready: 1.75, home: 'home', lit: true, fall: { n: 4200, k: ['petal', 'petal', 'h1'] }, throws: ['h0', 'h1', 'h2'], beat: true, rays: '#ffe0c0',
      sky: ['#5a3a6e', '#7c4678', '#a2547c', '#c8687c', '#e4867c', '#f4a886', '#fccc9c'], stars: .25, far: ['#a8809c', '#86648c'], near: ['#a4b868', '#7c9a58'], firs: ['#8a6890', '#6a4c78'],
      stand: [['oak-spring', -36, 2], ['rose-arch', 116, 6], ['picnic', -8, 14], ['paper-lantern', 104, 12, [15, 26]]], edge: ['rose-arch', 'picnic', 'paper-lantern'], other: ['oak-spring'],
      before(t, x, y) {
        const q = clamp((t - .35) / .5), rise = out3((t - .8) / .8) * 46, by = y + (t < 0 && !CALM ? Math.round(Math.sin(T * 2.2) * 2) : 0) + 6, top = by - 42, f = Math.cos(q * Math.PI);
        shadow(x + 4, by + 46, 60, 8); const lid = () => f > 0 ? pin('flap', x, top, 0, 1, Math.max(.04, f), 62, 0) : pin('flap-in', x, top + 1, 0, 1, Math.max(.04, -f), 62, 53);
        if (f <= 0) lid(); pin('env', x, by, 0, 1);
        if (rise > 0) { g.save(); g.beginPath(); g.rect(x - 70, top - 60, 140, 62); g.clip(); put(g, 'note', x - 53, top + 4 - rise); pin('heart', x, top + 34 - rise, 0, .55); g.restore(); }
        if (f > 0) lid();
        if (t < .35) { const s = t < 0 ? 1 + (CALM ? 0 : Math.max(0, Math.sin(T * 4)) ** 6 * .08) : 1 + t; pin('seal', x + (t > 0 ? shake(t, 1) : 0), top + 48, 0, s); glint(x - 7, top + 40, T * .5 % 3); }
      },
      sounds() { pop(260); noise(1900, 900, .35, .2, .5, true); noise(900, 2400, .8, .5, .25); [0, 4, 7, 12].forEach((n, i) => bell(hz(74 + n), .95 + i * .11, .08)); },
      steps: [[.35, (x, y) => burst(12, x, y + 12, 120, ['shell'], 40, ['#b02a2e', '#d8443e', '#7a1a22'])], [.95, (x, y) => burst(18, x, y - 34, 130, ['h0', 'h1', 'h2'], 70)]],
      pop() { burst(70, L.hero[0], L.hero[1], 280, ['h0', 'h1', 'h2', 'dot'], 50, ['#f07a9a', '#ffd0d8', '#e8504a']); },
      live(t, dt) { if (!CALM && Math.random() < dt * 2) bits.push({ x: rnd(8, VW - 8), y: VH + 6, vx: 0, vy: -rnd(120, 190), k: pick(['h0', 'h1', 'h2']), t: T, life: 3, p: rnd(0, 6) }); },
    },
    easter: {
      wall: 't-egg', set: 'r', emblem: 'egg-s', ready: 1.95, home: 'home', fall: { n: 3600, k: ['petal'] }, throws: ['e0', 'e1', 'e2', 'e3', 'daisy'], rays: '#fff6c8', eggs: true,
      sky: ['#4a9cc0', '#5cacc8', '#74bccc', '#8ecad0', '#a8d8d4', '#c4e4d8', '#e0f0dc'], stars: 0, clouds: true, far: ['#9cc890', '#7cb080'], near: ['#a8cc60', '#80b050'], firs: ['#78a878', '#5a9070'],
      stand: [['apple-tree-spring', -36, 2], ['oak-spring', 124, 0], ['rabbit', 106, 9], ['hen', 12, 12], ['egg-basket', 34, 14], ['flower-daffodil', -10, 12], ['flower-tulip', 122, 12], ['rabbit-eat', 92, 15]], edge: ['apple-tree-spring', 'rabbit', 'egg-basket', 'hen', 'flower-daffodil'], other: ['oak-spring'],
      before(t, x, y) {
        const f = FR.egg, w = f[2], h = f[3], cut = 60, a = Math.max(0, t - 1.05), rock = t < 0 ? (!CALM && T % 2.8 > 2.1 ? Math.sin(T * 26) * .05 : 0) : t < 1.05 && !CALM ? Math.sin(t * 34) * .07 * (.4 + t) : 0;
        shadow(x + 3, y + 57, 38, 7); const zig = i => i % 2 ? -6 : 4, half = topHalf => { g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(-w / 2 - 2 + i * (w + 4) / 10, -h / 2 + cut + zig(i)); if (topHalf) { g.lineTo(w, -h); g.lineTo(-w, -h); } else { g.lineTo(w, h); g.lineTo(-w, h); } g.closePath(); g.clip(); };
        g.save(); g.translate(x, y + h / 2); g.rotate(rock); g.translate(0, -h / 2);
        if (t < 1.05) { pin('egg', 0, 0); const n = t < 0 ? 0 : Math.ceil(clamp(t / .85) * 10); for (let i = 0; i < n; i++) { const X = i => -w / 2 + i * w / 10, k = i => -h / 2 + cut + zig(i); dots(X(i), k(i), X(i + 1), k(i + 1), 2, '#2a2440'); } }
        else {
          g.fillStyle = '#2a2440'; g.fillRect(-w / 2 + 6, -h / 2 + cut - 2, w - 12, 12); g.save(); g.beginPath(); g.rect(-w, -h * 1.5, w * 2, h * 1.5 + 10); g.clip(); pin('chick', 0, 26 - 42 * back(a / .4)); g.restore();
          g.save(); half(false); pin('egg', 0, 0); g.restore(); g.save(); g.translate(a * 34, -a * 190 + 150 * a * a); g.rotate(a * 1.7); half(true); pin('egg', 0, 0); g.restore();
        }
        g.restore(); if (t < 0) { const p = T * .5 % 3; glint(x - 18, y - 30, p * 2); glint(x + 26, y + 20, p * 2 - 2); }
      },
      sounds() { for (const w of [0, .2, .38, .55, .7, .82]) noise(2600, 1500, w, .08, .9, true); noise(1700, 700, 1.05, .25, 1, true); for (const w of [1.3, 1.45, 1.7]) note(2100, w, .09, .12, 'sine', 3000); },
      steps: [[1.05, (x, y) => burst(22, x, y, 190, ['shell', 'daisy'], 60, ['#8fd0d0', '#f8b0bc', '#a0cc6c', '#fff4dc'])]],
      pop() { burst(60, L.hero[0], L.hero[1], 270, ['e0', 'e1', 'e2', 'e3', 'daisy', 'dot'], 60, ['#f8b0bc', '#8fd0d0', '#f8d470', '#fff4dc']); },
    },
    halloween: {
      wall: 't-hal', set: 'a', emblem: 'pump-s', ready: 1.9, home: 'home-dark', lit: true, moon: true, fall: { n: 5200, k: ['leaf'] }, throws: ['bat', 'star', 'leaf'], rays: '#ff9a3a',
      sky: ['#1a1034', '#281644', '#3c1e54', '#582a5c', '#7c3a5a', '#a85050', '#d87a48'], stars: .6, far: ['#4a2c58', '#3a2250'], near: ['#4c5a44', '#364438'], firs: ['#40285a', '#2c1a44'],
      stand: [['maple-autumn', -36, 2], ['birch-winter', 124, 0], ['giant-pumpkin', -14, 14], ['scarecrow', 112, 12], ['jack', 40, 11, [9, 20]], ['cat-black', 98, 12], ['jack', 80, 14, [9, 20]]], edge: ['maple-autumn', 'giant-pumpkin', 'jack', 'cat-black'], other: ['birch-winter'],
      before(t, x, y) {
        const lit = t < .5 ? 0 : t < .75 && !CALM ? (Math.floor(t * 18) % 2 ? .35 : .75) : 1, grow = t > 1 ? 1 + .1 * back((t - 1) / .4) : 1, sh = t > 1 ? shake(t, 1.6) : t > 0 && t < .5 ? shake(t, 1) : 0;
        if (lit) glow(x, y + 8, 100 * lit, '#ff9a3a', .16); shadow(x + 4, y + 52, 56, 8); g.save(); g.translate(x + sh, y); g.scale(grow, grow); pin('pump', 0, 0);
        put(g, 'face0', -61, -54); if (lit < 1) { g.globalAlpha = .5 * (1 - lit); g.fillStyle = '#140828'; g.fillRect(-VW, -VH, VW * 2, VH * 2); g.globalAlpha = 1; } if (lit) { g.globalAlpha = lit; put(g, 'face1', -61, -54); g.globalAlpha = 1; glow(0, 14, 34, '#ffe080', .1 * lit); }
        else if (t < 0 && T % 4 > 3.1 && T % 4 < 3.8) { g.fillStyle = '#f8d470'; const b = T % 4 > 3.4 && T % 4 < 3.5 ? 1 : 3; for (const s of [-22, 20]) g.fillRect(s, -7 + (3 - b >> 1), 3, b); } g.restore(); // someone is in there
      },
      sounds() { noise(700, 2600, .45, .35, .4); [0, 3, 6, 9].forEach((n, i) => note(hz(50 + n), .5 + i * .1, .5, .12, 'triangle')); note(hz(74), 1.05, .7, .1, 'sine', hz(62)); for (let i = 0; i < 8; i++) noise(3200, 4200, 1.1 + i * .08, .04, .25); },
      steps: [[1.05, (x, y) => { for (let i = 0; i < (CALM ? 4 : 12); i++) bits.push({ x: x + rnd(-20, 20), y: y + rnd(-10, 14), vx: rnd(-190, 190), vy: -rnd(60, 230), k: 'bat', t: T, life: rnd(1.6, 2.8), p: rnd(0, 6) }); }]],
      pop() { burst(46, L.hero[0], L.hero[1], 260, ['bat', 'star', 'leaf', 'dot'], 50, ['#ee8a2c', '#f8d470', '#a878e8']); },
      live(t) {
        for (let i = 0; i < 4; i++) { const s = 17 + i * 5, x = (T * s + i * 97) % (VW + 40) - 20, y = VH * (.08 + .1 * i) + Math.sin(T * 1.7 + i * 2) * 9; put(g, Math.sin(T * 14 + i) > 0 ? 'bat0' : 'bat1', x, y); }
        g.globalAlpha = .8; put(g, 'ghost', L.x0 > 60 ? L.x0 * .55 : VW - 30 + Math.sin(T * .7) * 5, L.gy - 62 + Math.sin(T * 1.6) * 5); g.globalAlpha = 1;
      },
    },
  };

  // ---------- layout: picks the pixel size, then fits the words to whatever shape the screen is
  const wide = (s, set, sp, gap) => { let w = 0; for (const c of s) w += c === ' ' ? sp : FR[set + c][2] + gap; return w - gap; };
  function wrap(s, set, sp, gap, max) { const o = []; let cur = ''; for (const w of s.split(' ')) { const t = cur ? cur + ' ' + w : w; if (cur && wide(t, set, sp, gap) > max) { o.push(cur); cur = w; } else cur = t; } o.push(cur); return o; }
  function layout() {
    ev = EVENTS[key]; const W = words(); box.setAttribute('aria-label', open < 0 ? W.aria + ' ' + W.tap + '.' : W.top + ' ' + W.big);
    dpr = window.devicePixelRatio || 1; const dw = Math.max(1, innerWidth * dpr), dh = Math.max(1, innerHeight * dpr), need = Math.max(...W.big.split(' ').map(w => wide(w, ev.set, 0, 0))) + 10;
    let main, big, sub, foot, H, room; Z = Math.max(1, Math.floor(Math.min(dw / Math.max(184, need), dh / 190))) + 1;
    do { // the biggest pixels at which it all still fits
      Z--; VW = Math.ceil(dw / Z); VH = Math.ceil(dh / Z); const max = Math.min(VW - 22, VW > VH ? 236 : 190);
      main = wrap(W.top, 'm', 8, 0, VW - 16); big = wrap(W.big, ev.set, 10, 0, VW - 10); sub = wrap(W.line, 's', 4, -1, max);
      for (let m = max - 4; m > 60; m -= 4) { const t = wrap(W.line, 's', 4, -1, m); if (t.length > sub.length) break; sub = t; } // even the lines out so one word is never left on its own
      foot = Math.ceil(66 * dpr / Z); room = VH - foot; H = 60 + main.length * 24 + big.length * 36 + 5 + sub.length * 12 + (ev.foot ? 16 : 0);
    } while (H > room && Z > 1);
    cv.width = VW; cv.height = VH; cv.style.width = VW * Z / dpr + 'px'; cv.style.height = VH * Z / dpr + 'px'; G.imageSmoothingEnabled = false;
    let y = Math.round(clamp((room - H) * (VH > VW ? .3 : .5), 2, 90)), n = 0;
    L = { hero: [VW >> 1, y + 29], ch: [], x0: VW, x1: 0 }; y += 60;
    const row = (s, set, sp, gap, bigs) => { let x = Math.round((VW - wide(s, set, sp, gap)) / 2); L.x0 = Math.min(L.x0, x); L.x1 = Math.max(L.x1, VW - x); for (const c of s) { if (c === ' ') { x += sp; continue; } L.ch.push({ k: set + c, x, y, t: bigs ? .1 + .055 * n++ : 0, n: bigs }); x += FR[set + c][2] + gap; } };
    for (const s of main) { row(s, 'm', 8, 0, 1); y += 24; } n += 3; for (const s of big) { row(s, ev.set, 10, 0, 2); y += 36; } y += 5;
    L.sub = [Math.round((VW - Math.max(...sub.map(s => wide(s, 's', 4, -1)))) / 2) - 6, y - 1, 0, sub.length * 12 + (ev.foot ? 16 : 0) + 3]; L.sub[2] = VW - L.sub[0] * 2;
    L.subT = .1 + .055 * n + .45; for (const s of sub) { row(s, 's', 4, -1); y += 12; } L.foot = y + 4; L.bottom = y + (ev.foot ? 16 : 0); L.end = L.subT + 1.1;
    buildScene(foot); buildWall(); [cover] = layer(VW, VH);
    drift.length = 0; const F = ev.fall; for (let i = 0; i < VW * VH / F.n; i++) drift.push({ x: rnd(0, VW), y: rnd(0, VH), v: rnd(9, 26), s: Math.random() < .3 ? 2 : 1, p: rnd(0, 6), k: F.k && pick(F.k) });
  }
  function buildScene(foot) {
    const [c, k] = layer(VW, VH); scene = c; const hz = VH - Math.max(34, foot);
    ev.sky.forEach((s, i) => { const y0 = Math.round(hz * i / 7), y1 = Math.round(hz * (i + 1) / 7) + 1; k.fillStyle = s; k.fillRect(0, y0, VW, VH - y0); if (i) for (let x = 0; x < VW; x++) { if (x % 2) k.fillRect(x, y0 - 1, 1, 1); if (x % 4 === 0) k.fillRect(x, y0 - 3, 1, 1); } });
    for (let i = 0; i < VW * hz / 700 * ev.stars; i++) { k.fillStyle = i % 5 ? 'rgba(230,226,244,.6)' : '#fff4dc'; k.fillRect(Math.floor(rnd(0, VW)), Math.floor(rnd(0, hz * .7)), 1, 1); }
    if (ev.moon) { const x = Math.round(VW * .8), y = Math.round(hz * .2) + 12; g = k; glow(x, y, 58, '#fbeac0', .07); g = G; put(k, 'moon', x - 32, y - 32); }
    if (ev.clouds) for (let i = 0; i < VW / 60; i++) { const x = i * 66 + 6, y = hz * (.1 + .16 * (i * 7 % 5)); k.fillStyle = 'rgba(255,255,255,.75)'; for (const [a, b, w, h] of [[0, 6, 40, 5], [6, 2, 24, 5], [12, 0, 12, 3], [-5, 9, 50, 3]]) k.fillRect(Math.round(x + a), Math.round(y + b), w, h); }
    const hill = (base, amp, len, off, top, body) => { for (let x = 0; x < VW; x++) { const y = Math.round(base - amp * Math.sin(x / len + off) - amp * .4 * Math.sin(x / len * 2.3 + off)); k.fillStyle = body; k.fillRect(x, y, 1, VH - y); k.fillStyle = top; k.fillRect(x, y, 1, 2); } };
    hill(hz - 16, 7, 38, 1, ...ev.far); // far hills with a line of little firs
    for (let x = 6; x < VW; x += 13) { const h = 9 + (x * 7) % 6, y = hz - 13 - Math.round(6 * Math.sin(x / 38 + 1)); for (let j = 0; j < h; j++) { const w = 1 + Math.floor(j * .55 - (j % 4) * .3); k.fillStyle = ev.firs[j < 2 ? 0 : 1]; k.fillRect(x - (w >> 1), y - h + j, Math.max(1, w), 1); } }
    hill(hz + 1, 4, 52, 3.4, ...ev.near);
    const gy = L.gy = hz + 9; L.glow = [];
    const stand = (n, x, dy = 0, lit) => { const f = FR[n], y = gy + dy; x = Math.round(x); k.fillStyle = 'rgba(30,30,70,.22)'; k.fillRect(x + 2, y - 2, f[2] + 1, 3); k.fillRect(x + 5, y + 1, Math.max(1, f[2] - 3), 1); put(k, n, x, y - f[3] + 1); if (lit) L.glow.push([x + lit[0], y - f[3] + (f[3] > 30 ? 16 : 10), lit[1]]); };
    const below = gy - 141 > L.bottom - 4, side = VW - L.x1 - 6; // the cottage only stands where it can't sit behind the words
    let cx = -1; if (below) cx = Math.round(VW / 2 - 66); else if (side > 78) cx = Math.max(L.x1 + 6, VW - 150);
    L.smoke = null; const lamps = Object.fromEntries(ev.stand.map(s => [s[0], s[3]]));
    const home = () => { stand(ev.home, cx); L.smoke = [cx + 102, gy - 142]; if (ev.lit) L.glow.push([cx + 93, gy - 44, 16], [cx + 31, gy - 40, 18]); };
    if (below) { const by = ev.stand.slice().sort((a, b) => a[2] - b[2]); for (const s of by.filter(s => s[2] < 5)) stand(s[0], clamp(cx + s[1], -20, VW + 20 - FR[s[0]][2]), s[2], s[3]); home(); for (const s of by.filter(s => s[2] >= 5)) stand(s[0], clamp(cx + s[1], 2, VW - 2 - FR[s[0]][2]), s[2], s[3]); }
    else {
      const max = L.x0 - 4; let x = clamp(max * .14 - 8, -6, 40); ev.edge.forEach((n, i) => { const w = FR[n][2]; if (i && x + w > max) return; stand(n, x, 4 + i % 3 * 3, lamps[n]); x += w + (i ? 6 : -4); }); // small screens keep just the first
      if (cx >= 0) home(); else for (const n of ev.other) if (side > FR[n][2] * .7) stand(n, VW - FR[n][2] + 4, 4);
    }
    if (ev.eggs) for (let i = 0; i < VW / 26; i++) put(k, 'e' + i % 4, i * 26 + (i * 11) % 9, gy + 6 + (i * 5) % 9);
  }
  function buildWall() {
    const [c, k] = layer(VW, VH); wall = c; const ox = (VW >> 1) % 72 - 72, oy = (VH >> 1) % 72 - 72; for (let y = oy; y < VH; y += 72) for (let x = ox; x < VW; x += 72) put(k, ev.wall, x, y);
    const v = k.createRadialGradient(VW / 2, VH * .45, Math.min(VW, VH) * .3, VW / 2, VH * .45, Math.hypot(VW, VH) * .6); v.addColorStop(0, 'rgba(255,240,210,.12)'); v.addColorStop(1, 'rgba(20,6,30,.35)'); k.fillStyle = v; k.fillRect(0, 0, VW, VH);
  }

  // ---------- the show. All times are seconds after the tap
  const middle = () => [VW >> 1, Math.round(VH * (VH > VW ? .44 : .41))], SHOW = () => ev.ready + .15;
  function drawBefore(t) {
    const [x, y] = middle(); g.drawImage(wall, 0, 0); ev.before(t, x, y); if (t >= 0) return;
    const s = words().tap, bob = CALM ? 0 : Math.round(Math.sin(T * 3) * 1.2), w = wide(s, 't', 5, 1), lx = x - (w >> 1), ly = Math.min(y + 66, VH - 26) + bob; // the paper tag
    g.fillStyle = 'rgba(40,6,20,.35)'; g.fillRect(lx - 8, ly - 4, w + 20, 24); g.fillStyle = '#6b3a22'; g.fillRect(lx - 10, ly - 7, w + 20, 24); g.fillRect(lx - 11, ly - 5, w + 22, 20);
    g.fillStyle = '#fff4dc'; g.fillRect(lx - 9, ly - 6, w + 18, 22); g.fillStyle = '#e8c58a'; g.fillRect(lx - 9, ly + 14, w + 18, 2);
    let px = lx; for (const c of s) { if (c === ' ') { px += 5; continue; } put(g, 't' + c, px, ly); px += FR['t' + c][2] + 1; }
  }
  function drawShow(t, dt) { // t counts from SHOW
    g.drawImage(scene, 0, 0); const [hx, hy] = L.hero;
    g.save(); g.translate(hx, hy); g.rotate(CALM ? 0 : T * .16); g.fillStyle = ev.rays; g.globalAlpha = .13; const R = Math.hypot(VW, VH) * out3((t + .5) / 1.1); // slow rays behind the picture
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); g.lineTo(Math.cos(a + .26) * R, Math.sin(a + .26) * R); g.fill(); } g.restore();
    for (const [x, y, r] of L.glow) glow(x, y, r * (1 + .05 * Math.sin(T * 7 + x)));
    if (L.smoke) for (let i = 0; i < 5; i++) { const a = (T * .35 + i / 5) % 1, r = 2 + Math.round(a * 4); g.globalAlpha = .5 * (1 - a); g.fillStyle = '#dfe8f0'; g.fillRect(Math.round(L.smoke[0] + Math.sin(a * 5 + i) * 4 + a * 8 - r / 2), Math.round(L.smoke[1] - a * 34), r, r); } g.globalAlpha = 1;
    sky = fly(sky, dt); if (ev.live && t > .6) ev.live(t, dt); drawDrift(dt);
    if (t > 0) { // the picture on top pops in, then keeps moving a little
      const beat = CALM ? 0 : ev.beat ? Math.max(0, Math.sin(t * 5.2)) ** 6 * .09 + Math.max(0, Math.sin(t * 5.2 - .9)) ** 6 * .05 : 0, s = back(t / .45) * (1 + (t > .6 ? beat : 0)), rot = CALM ? 0 : (1 - clamp(t / .45)) * -.8 + (ev.beat ? 0 : Math.sin(t * 2.2) * .05);
      if (t < .6) { g.strokeStyle = '#fff4dc'; g.globalAlpha = 1 - t / .6; g.lineWidth = 3; g.beginPath(); g.arc(hx, hy, 20 + out3(t / .6) * 70, 0, 7); g.stroke(); g.globalAlpha = 1; }
      pin(ev.emblem, hx, hy, rot, s); if (key === 'eve' && t > .45) { const d = new Date(), m = d.getMinutes(); g.save(); g.translate(hx, hy); g.rotate(rot); hands(0, 0, 27, d.getHours() % 12 + m / 60, m); g.restore(); }
    }
    if (t > L.subT) { const [x, y, w, h] = L.sub; g.globalAlpha = .5 * clamp((t - L.subT) / .4); g.fillStyle = '#24122e'; g.fillRect(x, y, w, h); g.fillRect(x - 1, y + 1, 1, h - 2); g.fillRect(x + w, y + 1, 1, h - 2); g.globalAlpha = 1; } // a soft dark strip keeps the small print readable
    for (const c of L.ch) {
      if (!c.n) { const a = t - L.subT; if (a > 0) { g.globalAlpha = Math.ceil(clamp(a / .5) * 5) / 5; put(g, c.k, c.x, c.y + Math.round(4 * (1 - out3(a / .5)))); g.globalAlpha = 1; } continue; }
      const a = t - .3 - c.t; if (a <= 0) continue; const f = FR[c.k];
      if (a < .3) pin(c.k, c.x + f[2] / 2, c.y + f[3] / 2 - 9 * Math.sin(clamp(a / .3) * Math.PI), 0, Math.max(.05, back(a / .3)));
      else { const wave = CALM ? 0 : Math.max(0, Math.sin(t * 2.1 - c.x * .035)) ** 12 * 3; put(g, c.k, c.x, c.y - wave); }
      once('c' + c.t, a, () => { pop(380 + c.t * 420); if (c.n === 2) burst(2, c.x + 8, c.y + 12, 60, ev.throws); });
    }
    if (ev.foot && t > L.subT + .4) { const s = ev.foot(); let x = Math.round((VW - wide(s, 's', 4, -1)) / 2); for (const c of s) { if (c === ' ') { x += 4; continue; } put(g, 's' + c, x, L.foot); x += FR['s' + c][2] - 1; } }
  }
  function heartPath(x, y, s) { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.2832; g.lineTo(x + s * Math.sin(a) ** 3, y - s * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16); } g.closePath(); }
  function announce() { const W = words(); say.textContent = W.top + ' ' + W.big + ' ' + W.line; }

  function midnight() { // the day is over while this is still on screen
    const next = today(); if (preview || next === key || shut >= 0) return true;
    if (key === 'eve' && next === 'newyear') { key = next; layout(); if (open >= 0) { open = T - SHOW(); done.clear(); if (btn.classList.contains('on')) done.add('btn'); done.add('go'); } return true; } // see the new year in together
    if (open < 0) end(); return open >= 0;
  }
  function frame(now) {
    if (dead) return; requestAnimationFrame(frame);
    try {
      const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; T += dt; // a slow frame while the game loads behind never skips the show
      if (!midnight()) return;
      const t = open < 0 ? -1 : T - open, iris = (t - ev.ready) / .6; g.globalAlpha = 1; g.clearRect(0, 0, VW, VH);
      if (iris > 0) drawShow(t - SHOW(), dt);
      if (iris <= 0) drawBefore(t);
      else if (iris < 1) { // the first picture opens in a circle onto the scene
        const k = cover.getContext('2d'); k.imageSmoothingEnabled = false; k.clearRect(0, 0, VW, VH); g = k; drawBefore(t); const [x, y] = middle(), r = iris ** 1.6 * Math.hypot(VW, VH);
        k.globalAlpha = 1; k.globalCompositeOperation = 'destination-out'; k.fillStyle = '#000'; k.beginPath(); k.arc(x, y, r, 0, 7); k.fill(); k.globalCompositeOperation = 'source-over'; g = G; g.drawImage(cover, 0, 0); g.strokeStyle = '#fff6d0'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
      }
      if (t >= 0) {
        const [x, y] = middle(); (ev.steps || []).forEach(([at, f], i) => { if (iris < 0) once('s' + i, t - at, () => f(x, y)); });
        once('go', t, () => ev.sounds());
        once('show', t - SHOW(), () => { ev.pop(); pop(240); play(TUNES[key]); announce(); box.setAttribute('aria-label', words().top + ' ' + words().big); });
        once('btn', t - SHOW() - L.end, () => { btn.classList.add('on'); btn.tabIndex = 0; box.style.cursor = 'default'; });
      }
      bits = fly(bits, dt);
      if (shut >= 0) { // a heart opens in the middle and lets the game through
        const p = (T - shut) / .8; g.globalAlpha = 1; g.fillStyle = '#000'; g.globalCompositeOperation = 'destination-out'; heartPath(VW / 2, VH / 2, Math.hypot(VW, VH) * 1.5 * clamp(p) ** 2.2); g.fill(); g.globalCompositeOperation = 'source-over'; if (p >= 1) end();
      }
    } catch (e) { console.warn('event', e); end(); }
  }
  function tap(x, y) { // anywhere: the first tap opens it, later ones throw something
    if (shut >= 0 || !L) return; audio();
    if (open < 0) { open = T; return; }
    if (T - open > SHOW()) { if (key === 'newyear') firework(x, y); else burst(9, x, y, 120, ev.throws, 40); pop(rnd(420, 700)); }
  }
  function fits() { return { inside: L.x0 >= 0 && L.x1 <= VW && L.bottom <= VH - Math.ceil(66 * dpr / Z) + 1, Z }; }
  function leave() { if (shut >= 0 || open < 0 || !btn.classList.contains('on')) return; shut = T; btn.classList.remove('on'); [0, 4, 7, 12].forEach((n, i) => bell(784 * 2 ** (n / 12), i * .07, .1)); if (!preview) try { localStorage.setItem(SEEN, stamp()); } catch (e) { } }
  function end() { if (dead) return; dead = true; box.remove(); removeEventListener('resize', refit); removeEventListener('keydown', keys, true); if (ac) { const a = ac; try { out.gain.setTargetAtTime(0, a.currentTime + .4, .25); } catch (e) { } setTimeout(() => a.close().catch(() => { }), 1800); } }
  function refit() { if (img.naturalWidth) try { layout(); } catch (e) { console.warn('event', e); end(); } }
  function keys(e) { if (e.ctrlKey || e.metaKey || e.altKey || /^F\d/.test(e.key)) return; e.stopImmediatePropagation(); if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); if (e.repeat) return; if (btn.classList.contains('on')) leave(); else if (open < 0) tap(0, 0); } else if (e.key === 'Tab') e.preventDefault(); }
  if (preview) box.fits = fits; // for the size test
  box.style.background = '#241c3c'; document.body.appendChild(box);
  addEventListener('keydown', keys, true); addEventListener('resize', refit);
  for (const n of ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click', 'wheel', 'contextmenu']) box.addEventListener(n, e => e.stopPropagation());
  box.addEventListener('click', e => { if (btn.contains(e.target)) return leave(); tap(e.clientX * dpr / Z, e.clientY * dpr / Z); });
  const late = setTimeout(end, 12000); // never keep anyone out of the game because a picture didn't load
  img.onload = () => { clearTimeout(late); if (dead) return; refit(); box.style.background = 'none'; requestAnimationFrame(n => { last = n; frame(n); }); };
  img.onerror = end; img.src = 'ui/events.png';
})();
