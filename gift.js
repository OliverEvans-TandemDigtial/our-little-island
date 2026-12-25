/* Christmas morning 2026: the whole screen is a wrapped present. Tap it and the bow bursts, the paper tears open
   and "Merry Christmas Sabrina!" pops up over a snowy cottage. Shows on 25 December 2026 only, by the player's own clock.
   Stands alone: nothing else in the game knows about it. Art is ui/gift.png, one sheet; FR says where each piece sits. */
(function () {
  const isDay = () => { const d = new Date(); return d.getFullYear() === 2026 && d.getMonth() === 11 && d.getDate() === 25; };
  if (!isDay()) return;
  try { if (sessionStorage.getItem('isl-menu')) return; } catch (e) { } // coming back to the menu from the game: already unwrapped
  // Typing the island code reloads the page with a longer address. That is still the same visit, so don't wrap it again.
  const SEEN = 'isl-gift-2026';
  try { const s = sessionStorage.getItem(SEEN); if (s !== null && s !== location.search) { sessionStorage.setItem(SEEN, location.search); return; } } catch (e) { }

  const FR = {"cottage":[0,0,140,141],"paper":[141,0,72,72],"heart":[214,0,56,56],"tree":[271,0,40,55],"tail":[0,142,36,54],"loop":[37,142,64,52],"n!":[102,142,6,34],"nS":[109,142,18,34],"na":[128,142,21,34],"nb":[150,142,18,34],"ni":[169,142,6,34],"nn":[176,142,18,34],"nr":[195,142,18,34],"snowman":[214,142,20,25],"lamp":[235,142,12,25],"sled":[248,142,32,25],"ribbon":[281,142,26,24],"knot":[0,197,24,23],"mC":[25,197,13,23],"mM":[39,197,17,23],"ma":[57,197,15,23],"me":[73,197,13,23],"mh":[87,197,13,23],"mi":[101,197,5,23],"mm":[107,197,17,23],"mr":[125,197,13,23],"ms":[139,197,13,23],"mt":[153,197,15,23],"my":[169,197,13,23],"presents":[183,197,24,22],"garland":[208,197,48,20],"s,":[257,197,4,12],"s.":[262,197,3,12],"sA":[266,197,7,12],"sa":[274,197,8,12],"sd":[283,197,7,12],"se":[291,197,7,12],"sf":[299,197,6,12],"sg":[306,197,7,12],"sh":[0,221,7,12],"si":[8,221,3,12],"sj":[12,221,6,12],"sl":[19,221,3,12],"sm":[23,221,9,12],"sn":[33,221,7,12],"so":[41,221,7,12],"sp":[49,221,7,12],"sr":[57,221,7,12],"ss":[65,221,7,12],"st":[73,221,8,12],"su":[82,221,7,12],"sv":[90,221,7,12],"sw":[98,221,9,12],"sy":[108,221,7,12],"tT":[116,221,5,10],"ta":[122,221,6,10],"tn":[129,221,5,10],"to":[135,221,5,10],"tp":[141,221,5,10],"tr":[147,221,5,10],"tt":[153,221,6,10],"tu":[160,221,5,10],"tw":[166,221,7,10],"h0":[174,221,9,8],"h1":[184,221,9,8],"h2":[194,221,9,8],"star":[204,221,7,7],"flake":[212,221,7,7]};
  const LINE = 'A little game made just for us, to play together wherever we are in the world.';
  const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const box = document.createElement('div');
  box.id = 'gift'; box.tabIndex = -1; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'A Christmas present. Tap to unwrap.');
  box.innerHTML = '<style>#gift{position:fixed;inset:0;z-index:200000;background:#ab2a2b;cursor:pointer;touch-action:none;outline:0;overflow:hidden}#gift canvas{position:absolute;left:0;top:0;image-rendering:pixelated;image-rendering:crisp-edges}'
    + '#gift .btn{position:absolute;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);min-width:132px;min-height:46px;font-size:20px;justify-content:center;opacity:0;pointer-events:none}'
    + '#gift .btn.on{opacity:1;pointer-events:auto;animation:giftBtn .45s cubic-bezier(.3,1.7,.5,1)}@keyframes giftBtn{from{transform:translateX(-50%) scale(.2)}}#gift p{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0}'
    + '@media (prefers-reduced-motion:reduce){#gift .btn.on{animation:none}}</style><canvas aria-hidden="true"></canvas><p aria-live="polite"></p><button class="btn" type="button" tabindex="-1">Play</button>';
  document.body.appendChild(box);
  const cv = box.querySelector('canvas'), g = cv.getContext('2d'), btn = box.querySelector('button'), say = box.querySelector('p');

  let VW, VH, Z, dpr, L, scene, paper, jag;   // screen in game pixels, pixel size, text layout, ready-made layers
  let T = 0, open = -1, shut = -1, last = 0, dead = false; // clock (s), when it was tapped, when Play was pressed
  const bits = [], snow = [], done = new Set();
  const img = new Image();
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const back = p => { p = clamp(p) - 1; return 1 + 2.9 * p * p * p + 1.9 * p * p; }, out3 = p => 1 - (1 - clamp(p)) ** 3;
  const layer = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  function put(c, k, x, y, flip) { const f = FR[k]; x = Math.round(x); y = Math.round(y); if (!flip) return c.drawImage(img, f[0], f[1], f[2], f[3], x, y, f[2], f[3]); c.save(); c.translate(x + f[2], y); c.scale(-1, 1); c.drawImage(img, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); c.restore(); }
  // a piece turned and scaled about its own pin point (px, py)
  function pin(k, x, y, px, py, rot, sx, sy = Math.abs(sx)) { const f = FR[k]; g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(rot); g.scale(sx, sy); g.drawImage(img, f[0], f[1], f[2], f[3], -px, -py, f[2], f[3]); g.restore(); }

  // ---------- layout: picks the pixel size, then fits the words to whatever shape the screen is
  const wide = (s, set, sp, gap) => { let w = 0; for (const c of s) w += c === ' ' ? sp : FR[set + c][2] + gap; return w - gap; };
  function wrap(s, set, sp, gap, max) { const o = []; let cur = ''; for (const w of s.split(' ')) { const t = cur ? cur + ' ' + w : w; if (cur && wide(t, set, sp, gap) > max) { o.push(cur); cur = w; } else cur = t; } o.push(cur); return o; }
  function layout() {
    dpr = window.devicePixelRatio || 1; const dw = Math.max(1, innerWidth * dpr), dh = Math.max(1, innerHeight * dpr);
    Z = Math.max(1, Math.floor(Math.min(dw / 184, dh / 212))); VW = Math.ceil(dw / Z); VH = Math.ceil(dh / Z);
    cv.width = VW; cv.height = VH; cv.style.width = VW * Z / dpr + 'px'; cv.style.height = VH * Z / dpr + 'px'; g.imageSmoothingEnabled = false;
    const main = wrap('Merry Christmas', 'm', 8, 0, VW - 16), max = Math.min(VW - 22, VW > VH ? 236 : 190);
    let sub = wrap(LINE, 's', 4, -1, max); // even the lines out so one word is never left on its own
    for (let m = max - 4; m > 60; m -= 4) { const t = wrap(LINE, 's', 4, -1, m); if (t.length > sub.length) break; sub = t; }
    const foot = Math.ceil(66 * dpr / Z), room = VH - foot, H = 56 + 4 + main.length * 24 + 35 + 6 + sub.length * 12;
    let y = Math.round(clamp((room - H) * (VH > VW ? .3 : .5), 2, 90));
    L = { heart: [VW >> 1, y + 28], ch: [], x0: VW, x1: 0 }; y += 60; let n = 0;
    const row = (s, set, sp, gap, big) => { let x = Math.round((VW - wide(s, set, sp, gap)) / 2); L.x0 = Math.min(L.x0, x); L.x1 = Math.max(L.x1, VW - x); for (const c of s) { if (c === ' ') { x += sp; continue; } L.ch.push({ k: set + c, x, y, t: big ? .1 + .055 * n++ : 0, big }); x += FR[set + c][2] + gap; } };
    for (const s of main) { row(s, 'm', 8, 0, true); y += 24; } n += 3; row('Sabrina!', 'n', 0, 0, true); y += 41;
    L.subT = .1 + .055 * n + .45; for (const s of sub) { row(s, 's', 4, -1); y += 12; } L.bottom = y; L.end = L.subT + 1.1;
    buildScene(foot); buildPaper();
    snow.length = 0; for (let i = 0; i < VW * VH / 900; i++) snow.push({ x: rnd(0, VW), y: rnd(0, VH), v: rnd(9, 26), s: Math.random() < .3 ? 2 : 1, p: rnd(0, 6) });
  }
  function buildScene(foot) {
    const [c, k] = layer(VW, VH); scene = c; k.imageSmoothingEnabled = false; const sky = ['#152238', '#1b2c46', '#233a55', '#2f4a64', '#46607a', '#6f7c92', '#a08f9c'], hz = VH - Math.max(34, foot);
    sky.forEach((s, i) => { const y0 = Math.round(hz * i / 7), y1 = Math.round(hz * (i + 1) / 7) + 1; k.fillStyle = s; k.fillRect(0, y0, VW, VH - y0); if (i) for (let x = 0; x < VW; x++) { if (x % 2) k.fillRect(x, y0 - 1, 1, 1); if (x % 4 === 0) k.fillRect(x, y0 - 3, 1, 1); } });
    for (let i = 0; i < VW * hz / 700; i++) { k.fillStyle = i % 5 ? 'rgba(220,232,244,.55)' : '#fff4dc'; k.fillRect(Math.floor(rnd(0, VW)), Math.floor(rnd(0, hz * .75)), 1, 1); }
    const hill = (base, amp, len, off, top, body) => { for (let x = 0; x < VW; x++) { const y = Math.round(base - amp * Math.sin(x / len + off) - amp * .4 * Math.sin(x / len * 2.3 + off)); k.fillStyle = body; k.fillRect(x, y, 1, VH - y); k.fillStyle = top; k.fillRect(x, y, 1, 2); } };
    hill(hz - 16, 7, 38, 1, '#8ea6bc', '#7890aa'); // far hills with a line of little firs
    for (let x = 6; x < VW; x += 13) { const h = 9 + (x * 7) % 6, y = hz - 13 - Math.round(6 * Math.sin(x / 38 + 1)); for (let j = 0; j < h; j++) { const w = 1 + Math.floor(j * .55 - (j % 4) * .3); k.fillStyle = j < 2 ? '#dbe8f2' : '#3c566c'; k.fillRect(x - (w >> 1), y - h + j, Math.max(1, w), 1); } }
    hill(hz + 1, 4, 52, 3.4, '#ffffff', '#d4e2ee');
    const gy = hz + 9; L.glow = [];
    const stand = (n, x, dy = 0, lit) => { const f = FR[n], y = gy + dy; x = Math.round(x); k.fillStyle = 'rgba(70,96,130,.35)'; k.fillRect(x + 2, y - 2, f[2] + 1, 3); k.fillRect(x + 5, y + 1, f[2] - 3, 1); put(k, n, x, y - f[3] + 1); if (lit) L.glow.push([x + f[2] / 2, y - f[3] + lit[0], lit[1]]); };
    const below = gy - 141 > L.bottom - 4, side = VW - L.x1 - 6; // the cottage only stands where it can't sit behind the words
    let cx = -1; if (below) cx = Math.round(VW / 2 - 70 + Math.min(20, VW * .06)); else if (side > 78) cx = Math.max(L.x1 + 6, VW - 150);
    if (cx >= 0) { stand('cottage', cx); L.smoke = [cx + 102, gy - 142]; L.glow.push([cx + 93, gy - 44, 16], [cx + 31, gy - 40, 18]); } else L.smoke = null;
    if (below) { stand('tree', Math.max(-4, cx - 30), 6, [24, 34]); stand('snowman', Math.min(VW - 22, cx + 128), 8); stand('presents', Math.max(14, cx + 2), 11); stand('lamp', Math.min(VW - 36, cx + 106), 8, [7, 22]); }
    else {
      const m = L.x0 - 4; const tx = clamp(m * .42 - 20, 2, 90); stand('tree', tx, 5, [24, 34]); stand('presents', tx + 28, 10); if (VW > VH) stand('lamp', Math.max(tx + 66, m - 14), 6, [7, 22]); if (tx > 44) stand('sled', tx - 40, 9);
      if (cx >= 0) stand('snowman', cx - 12, 9); else { stand('snowman', VW - 28, 8); stand('lamp', VW - 48, 5, [7, 22]); }
    }
    for (let x = -10; x < VW; x += 47) put(k, 'garland', x, -4);
  }
  function buildPaper() {
    const [c, k] = layer(VW, VH); paper = c; const f = FR.paper, ox = (VW >> 1) % 72 - 72, oy = (VH >> 1) % 72 - 72;
    for (let y = oy; y < VH; y += 72) for (let x = ox; x < VW; x += 72) put(k, 'paper', x, y);
    // the box: light from the top left, a fold round the edge
    k.fillStyle = 'rgba(255,220,180,.16)'; k.fillRect(0, 0, VW, 3); k.fillRect(0, 0, 3, VH); k.fillStyle = 'rgba(60,8,20,.16)'; for (const b of [22, 12, 5]) { k.fillRect(0, VH - b, VW, b); k.fillRect(VW - b, 0, b, VH); }
    k.fillStyle = 'rgba(255,220,180,.10)'; for (let i = 0; i < VH * .34; i++) k.fillRect(Math.round(VW * .16 - i * .45), i, 3, 1);
    jag = []; let j = 0, d = 1; for (let y = 0; y < VH; y++) { if (Math.random() < .22) d = -d; j = clamp(j + d * (Math.random() < .7 ? 1 : 0), -7, 7); jag.push(j); }
  }

  // ---------- bits that fly about
  function burst(n, x, y, sp, kinds, up = 0) { if (CALM) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = sp * rnd(.35, 1); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, k: kinds[Math.floor(Math.random() * kinds.length)], t: T, life: rnd(1.4, 3), c: ['#f8d470', '#e8504a', '#4f9a6a', '#fff4dc', '#5fb4c8', '#f07a9a'][Math.floor(Math.random() * 6)], p: rnd(0, 6) }); } if (bits.length > 420) bits.splice(0, bits.length - 420); }
  function drawBits(dt) {
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i], a = T - b.t; if (a > b.life || b.y > VH + 20) { bits.splice(i, 1); continue; }
      b.vx *= 1 - 1.6 * dt; b.vy += (b.k === 'rip' ? 190 : 95) * dt; b.vy *= 1 - 1.1 * dt; b.x += (b.vx + Math.sin(a * 5 + b.p) * 8) * dt; b.y += b.vy * dt;
      if (b.life - a < .4 && Math.floor(a * 20) % 2) continue; const x = Math.round(b.x), y = Math.round(b.y);
      if (b.k === 'dot') { const w = Math.abs(Math.sin(a * 7 + b.p)); g.fillStyle = b.c; g.fillRect(x, y, 1 + Math.round(w * 2), 3 - Math.round(w)); }
      else if (b.k === 'rip') { const w = 3 + Math.round(4 * Math.abs(Math.sin(a * 6 + b.p))); g.fillStyle = Math.sin(a * 6 + b.p) > 0 ? '#b8322f' : '#f6dcc0'; g.fillRect(x, y, w, 4); g.fillRect(x + 1, y - 2, Math.max(1, w - 3), 2); }
      else put(g, b.k, x - 4, y - 4);
    }
  }
  function drawSnow(dt, col) { g.fillStyle = col; for (const s of snow) { s.y += s.v * dt; if (s.y > VH) { s.y = -2; s.x = rnd(0, VW); } g.fillRect(Math.round(s.x + Math.sin(T * .9 + s.p) * 5), Math.round(s.y), s.s, s.s); } }
  function glint(x, y, p) { if (p < 0 || p > 1) return; const r = Math.round(4 * Math.sin(p * Math.PI)); g.fillStyle = '#fff6d0'; g.fillRect(x - r, y, r * 2 + 1, 1); g.fillRect(x, y - r, 1, r * 2 + 1); if (r > 2) g.fillRect(x - 1, y - 1, 3, 3); }

  // ---------- sounds, made live like the rest of the game's
  let ac = null, out = null; const quiet = () => { try { return JSON.parse(localStorage.getItem('isl-settings') || '{}').sound === false; } catch (e) { return false; } };
  function audio() { if (ac || quiet()) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); ac.resume(); } catch (e) { ac = null; } }
  function note(f, when, dur, vol, type = 'sine', to = f) { if (!ac) return; const t = ac.currentTime + when, o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + dur); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .008); v.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(v); v.connect(out); o.start(t); o.stop(t + dur + .05); }
  function noise(f0, f1, when, dur, vol, crackle) { if (!ac) return; const n = Math.ceil(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let e = 1; for (let i = 0; i < n; i++) { if (crackle && i % 240 === 0) e = Math.random() ** 2; d[i] = (Math.random() * 2 - 1) * e * (1 - i / n); } const t = ac.currentTime + when, s = ac.createBufferSource(), q = ac.createBiquadFilter(), v = ac.createGain(); q.type = 'bandpass'; q.Q.value = .7; q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(f1, t + dur); v.gain.value = vol; s.buffer = b; s.connect(q); q.connect(v); v.connect(out); s.start(t); }
  const pop = (f = 420, w = 0) => { note(f, w, .11, .22, 'sine', f * 2.1); noise(1800, 900, w, .05, .2); };
  const bell = (f, w, v = .12) => { note(f, w, 1.1, v); note(f * 2, w, .7, v * .4); note(f * 4.02, w, .25, v * .18); };
  function tune() { // "We Wish You a Merry Christmas" on a music box, with sleigh bells
    const M = [[74, 1], [79, 1], [79, .5], [81, .5], [79, .5], [78, .5], [76, 1], [76, 1], [76, 1], [81, 1], [81, .5], [83, .5], [81, .5], [79, .5], [78, 1], [74, 1], [74, 1], [83, 1], [83, .5], [84, .5], [83, .5], [81, .5], [79, 1], [76, 1], [74, .5], [74, .5], [76, 1], [81, 1], [78, 1], [79, 3]], B = .36; let t = 0;
    for (const [n, d] of M) { bell(440 * 2 ** ((n - 69) / 12), t, .13); t += d * B; }
    [55, 60, 57, 62, 59, 64, 60, 55].forEach((n, i) => note(440 * 2 ** ((n - 69) / 12), (1 + i * 3) * B, 1, .09, 'triangle')); for (let i = 0; i < 25; i++) noise(7200, 6500, i * B, .07, i % 3 === 1 ? .1 : .05);
  }
  const once = (k, t, f) => { if (t >= 0 && !done.has(k)) { done.add(k); f(); } };

  // ---------- the show. All times are seconds after the tap
  const BOW = .6, RIP = 1.05, PEEL = 1.6, SHOW = 2.15;
  function drawWrapped(t) { // t < 0 before the tap
    const cx = VW >> 1, cy = Math.round(VH * (VH > VW ? .46 : .44));
    if (t < RIP) {
      const tug = t > 0 && t < BOW && !CALM ? Math.sin(t * 62) * 2.5 * (t / BOW) : t < 0 && !CALM && T % 3.4 > 2.9 ? Math.sin(T * 55) * 1.2 : 0;
      g.save(); g.translate(Math.round(tug), 0); g.drawImage(paper, 0, 0);
      const off = Math.round(((clamp((t - BOW) / .42)) ** 2) * (Math.max(VW, VH) * .6 + 60)), rb = FR.ribbon; // the ribbons whip away from the middle
      const strip = (x, y) => g.drawImage(img, rb[0], rb[1], 26, 24, x, y, 26, 24);
      g.fillStyle = 'rgba(50,6,16,.3)'; if (!off) { g.fillRect(cx + 13, 0, 4, VH); g.fillRect(0, cy + 13, VW, 4); }
      g.save(); g.rotate(-Math.PI / 2); for (let x = 0; x < cx; x += 24) { strip(-cy - 13, cx - 24 - x - off); strip(-cy - 13, cx + x + off); } g.restore();
      for (let y = 0; y < VH + 24; y += 24) { strip(cx - 13, cy - 24 - y - off); strip(cx - 13, cy + y + off); }
      if (t < BOW) {
        const q = t < 0 ? 0 : t / BOW, br = CALM ? 0 : Math.sin(T * 2.6) * .025, s = 1 + br + (t < 0 ? 0 : -.22 * Math.sin(q * 2.2) + .42 * q ** 4), sy = s * (1 + (t < 0 ? 0 : .2 * Math.sin(q * 9) * q));
        g.globalAlpha = .28; g.fillStyle = '#32060f'; g.beginPath(); g.ellipse(cx + 3, cy + 9, 56 * s, 17 * s, 0, 0, 7); g.fill(); g.globalAlpha = 1;
        pin('tail', cx - 3, cy + 3, 28, 2, br * 2, s, sy); pin('tail', cx + 3, cy + 3, 28, 2, -br * 2, -s, sy);
        pin('loop', cx - 5, cy + 1, 62, 35, br, s, sy); pin('loop', cx + 5, cy + 1, 62, 35, -br, -s, sy); pin('knot', cx, cy, 12, 11, 0, s, sy);
        const gp = T * .55 % 3; glint(cx - 40, cy - 22, gp * 2); glint(cx + 33, cy - 25, gp * 2 - 1.6); glint(cx + 3, cy - 5, gp * 2 - 3.2);
        if (t < 0) { // the gift tag
          const bob = CALM ? 0 : Math.round(Math.sin(T * 3) * 1.2), w = wide('Tap to unwrap', 't', 5, 1), x = cx - (w >> 1), y = cy + 62 + bob;
          g.fillStyle = '#f8d470'; g.fillRect(cx, cy + 12, 1, 44 + bob); g.fillStyle = 'rgba(50,6,16,.35)'; g.fillRect(x - 8, y - 4, w + 20, 24); g.fillStyle = '#6b3a22'; g.fillRect(x - 10, y - 7, w + 20, 24); g.fillRect(x - 11, y - 5, w + 22, 20);
          g.fillStyle = '#fff4dc'; g.fillRect(x - 9, y - 6, w + 18, 22); g.fillStyle = '#e8c58a'; g.fillRect(x - 9, y + 14, w + 18, 2); g.fillStyle = '#6b3a22'; g.fillRect(cx - 1, y - 5, 3, 3);
          let px = x; for (const c of 'Tap to unwrap') { if (c === ' ') { px += 5; continue; } put(g, 't' + c, px, y); px += FR['t' + c][2] + 1; }
        }
      }
      g.restore();
      if (t >= BOW) { // the bow comes apart in the air
        const a = t - BOW, fall = 330 * a * a; pin('loop', cx - 5 - 190 * a, cy - 150 * a + fall, 36, 26, -7 * a, 1.2); pin('loop', cx + 5 + 190 * a, cy - 170 * a + fall, 36, 26, 7 * a, -1.2, 1.2);
        pin('tail', cx - 90 * a, cy + 30 * a + fall, 18, 20, -5 * a, 1.1); pin('tail', cx + 90 * a, cy + 40 * a + fall, 18, 20, 5 * a, -1.1, 1.1); pin('knot', cx + 14 * a, cy - 230 * a + fall, 12, 11, 9 * a, 1.2);
      }
      return;
    }
    // the paper rips down the middle, then each side rolls back and shows its cream inside
    const rip = clamp((t - RIP) / (PEEL - RIP)), ripY = rip * rip * (VH + 20), half = VW / 2 + 60; let sh = CALM || t > PEEL ? 0 : Math.round(Math.sin(t * 70) * 1.5);
    for (let y = 0; y < VH; y++) {
      const m = cx + jag[y] + sh, gap = y < ripY ? Math.min(5, (ripY - y) * .06) : 0, p = clamp((t - PEEL) / .75 - (y / VH) * .22), d = gap + p * p * half, r = Math.round(Math.min(26, d * .5));
      if (y >= ripY) { g.drawImage(paper, 0, y, VW, 1, 0, y, VW, 1); if (sh) g.drawImage(paper, 0, y, VW, 1, sh, y, VW, 1); continue; }
      const a = Math.round(m - d), b = Math.round(m + d);
      if (a > 0) g.drawImage(paper, 0, y, a, 1, 0, y, a, 1); if (b < VW) g.drawImage(paper, b, y, VW - b, 1, b, y, VW - b, 1);
      if (r > 1) { const u = r / 4; g.fillStyle = 'rgba(50,6,16,.35)'; g.fillRect(a - r - 5, y, 5, 1); g.fillRect(b + r, y, 5, 1); ['#c99a78', '#f0d2b0', '#fff0d8', '#e2bd98'].forEach((c, i) => { g.fillStyle = c; const s = Math.round(i * u), e = Math.round((i + 1) * u); g.fillRect(a - r + s, y, e - s, 1); g.fillRect(b + r - e, y, e - s, 1); }); }
      else { g.fillStyle = '#fff0d8'; g.fillRect(a - 2, y, 2, 1); g.fillRect(b, y, 2, 1); }
    }
  }
  function drawShow(t, dt) { // t counts from SHOW
    g.drawImage(scene, 0, 0); const [hx, hy] = L.heart;
    g.save(); g.translate(hx, hy); g.rotate(CALM ? 0 : T * .16); g.fillStyle = '#ffd98a'; const R = Math.hypot(VW, VH) * out3((t + .5) / 1.1); // slow golden rays behind the heart
    for (const [rr, al] of [[R, .13]]) { g.globalAlpha = al; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); g.lineTo(Math.cos(a + .26) * rr, Math.sin(a + .26) * rr); g.fill(); } } g.restore();
    for (const [x, y, r] of L.glow) { const f = 1 + .05 * Math.sin(T * 7 + x); g.fillStyle = '#ffce70'; for (const k of [1, .66, .36]) { g.globalAlpha = .12; g.beginPath(); g.arc(x, y, r * k * f, 0, 7); g.fill(); } } g.globalAlpha = 1;
    if (L.smoke) for (let i = 0; i < 5; i++) { const a = (T * .35 + i / 5) % 1, r = 2 + Math.round(a * 4); g.globalAlpha = .5 * (1 - a); g.fillStyle = '#dfe8f0'; g.fillRect(Math.round(L.smoke[0] + Math.sin(a * 5 + i) * 4 + a * 8 - r / 2), Math.round(L.smoke[1] - a * 34), r, r); } g.globalAlpha = 1;
    drawSnow(dt, 'rgba(255,255,255,.85)');
    if (t > 0) { // heart: pops in, then beats
      const beat = CALM ? 0 : Math.max(0, Math.sin(t * 5.2)) ** 6 * .09 + Math.max(0, Math.sin(t * 5.2 - .9)) ** 6 * .05, s = back(t / .45) * (1 + (t > .6 ? beat : 0));
      if (t < .6) { g.strokeStyle = '#fff4dc'; g.globalAlpha = 1 - t / .6; g.lineWidth = 3; g.beginPath(); g.arc(hx, hy, 20 + out3(t / .6) * 70, 0, 7); g.stroke(); g.globalAlpha = 1; }
      pin('heart', hx, hy, 28, 28, CALM ? 0 : (1 - clamp(t / .45)) * -.8, s);
    }
    for (const c of L.ch) {
      if (!c.big) { const a = t - L.subT; if (a > 0) { g.globalAlpha = Math.ceil(clamp(a / .5) * 5) / 5; put(g, c.k, c.x, c.y + Math.round(4 * (1 - out3(a / .5)))); g.globalAlpha = 1; } continue; }
      const a = t - .3 - c.t; if (a <= 0) continue; const f = FR[c.k];
      if (a < .3) pin(c.k, c.x + f[2] / 2, c.y + f[3] / 2 - 9 * Math.sin(clamp(a / .3) * Math.PI), f[2] / 2, f[3] / 2, 0, Math.max(.05, back(a / .3)));
      else { const wave = CALM ? 0 : Math.max(0, Math.sin(t * 2.1 - c.x * .035)) ** 12 * 3; put(g, c.k, c.x, c.y - wave); }
      once('c' + c.x + '_' + c.y, a, () => { pop(380 + c.t * 420); if (c.k[0] === 'n') burst(3, c.x + 8, c.y + 12, 60, ['h0', 'h1', 'star']); });
    }
    if (!CALM && t > 1.5 && Math.random() < dt * 1.6) bits.push({ x: rnd(8, VW - 8), y: VH + 6, vx: 0, vy: -rnd(120, 190), k: ['h0', 'h1', 'h2'][Math.floor(Math.random() * 3)], t: T, life: 3, p: rnd(0, 6) });
  }
  function heartPath(x, y, s) { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.2832; g.lineTo(x + s * Math.sin(a) ** 3, y - s * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16); } g.closePath(); }

  function frame(now) {
    if (dead) return; requestAnimationFrame(frame);
    try {
      const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; T += dt; // a slow frame while the game loads behind never skips the show
      if (!isDay() && open < 0) return end();
      const t = open < 0 ? -1 : T - open; g.globalAlpha = 1; g.clearRect(0, 0, VW, VH);
      if (t > RIP) drawShow(t - SHOW, dt);
      if (t < PEEL + 1) drawWrapped(t); if (t < BOW) drawSnow(dt, 'rgba(255,240,226,.55)');
      if (t > 0) {
        const cx = VW >> 1, cy = Math.round(VH * (VH > VW ? .46 : .44));
        once('bow', t - BOW, () => { burst(46, cx, cy, 230, ['dot', 'dot', 'star', 'h2'], 40); pop(300); pop(520, .06); noise(900, 3200, 0, .3, .35); });
        once('rip', t - RIP, () => { noise(2600, 1300, 0, .62, 1.3, true); });
        if (t > RIP && t < PEEL && Math.random() < .5) burst(1, cx, clamp((t - RIP) / (PEEL - RIP)) ** 2 * VH, 90, ['rip']);
        once('peel', t - PEEL, () => { burst(16, cx, VH * .5, 210, ['rip'], 60); noise(1500, 600, 0, .5, .4, true); });
        once('show', t - SHOW, () => { burst(80, L.heart[0], L.heart[1], 300, ['dot', 'dot', 'dot', 'h0', 'h1', 'star', 'flake'], 50); pop(240); tune(); say.textContent = 'Merry Christmas Sabrina! ♥ ' + LINE; box.setAttribute('aria-label', 'Merry Christmas Sabrina!'); });
        once('btn', t - SHOW - L.end, () => { btn.classList.add('on'); btn.tabIndex = 0; box.style.cursor = 'default'; });
      }
      drawBits(dt);
      if (shut >= 0) { // a heart opens in the middle and lets the game through
        const p = (T - shut) / .8; box.style.background = 'none'; g.globalAlpha = 1; g.fillStyle = '#000'; g.globalCompositeOperation = 'destination-out'; heartPath(VW / 2, VH / 2, Math.hypot(VW, VH) * 1.5 * clamp(p) ** 2.2); g.fill(); g.globalCompositeOperation = 'source-over'; if (p >= 1) end();
      }
    } catch (e) { console.warn('gift', e); end(); }
  }
  function tap(x, y) { // anywhere: first unwraps, later taps throw hearts
    if (shut >= 0 || !L) return; audio();
    if (open < 0) { open = T; pop(260); noise(700, 1500, 0, .4, .25, true); return; }
    if (T - open > SHOW) { burst(9, x, y, 120, ['h0', 'h1', 'h2', 'star'], 40); pop(rnd(420, 700)); }
  }
  function leave() { if (shut >= 0 || open < 0 || !btn.classList.contains('on')) return; shut = T; btn.classList.remove('on'); [0, 4, 7, 12].forEach((n, i) => bell(784 * 2 ** (n / 12), i * .07, .1)); try { sessionStorage.setItem(SEEN, location.search); } catch (e) { } }
  function end() { if (dead) return; dead = true; box.remove(); removeEventListener('resize', refit); removeEventListener('keydown', keys, true); if (ac) { const a = ac; try { out.gain.setTargetAtTime(0, a.currentTime + .4, .25); } catch (e) { } setTimeout(() => a.close().catch(() => { }), 1800); } }
  function refit() { if (img.naturalWidth) try { layout(); } catch (e) { end(); } }
  function keys(e) { if (e.ctrlKey || e.metaKey || e.altKey || /^F\d/.test(e.key)) return; e.stopImmediatePropagation(); if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); if (e.repeat) return; if (btn.classList.contains('on')) leave(); else if (open < 0) tap(0, 0); } else if (e.key === 'Tab') e.preventDefault(); }
  addEventListener('keydown', keys, true); addEventListener('resize', refit);
  for (const n of ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click', 'wheel', 'contextmenu']) box.addEventListener(n, e => e.stopPropagation());
  box.addEventListener('click', e => { if (btn.contains(e.target)) return leave(); tap(e.clientX * dpr / Z, e.clientY * dpr / Z); });
  const late = setTimeout(end, 12000); // never keep anyone out of the game because a picture didn't load
  img.onload = () => { clearTimeout(late); if (dead) return; refit(); requestAnimationFrame(n => { last = n; frame(n); }); };
  img.onerror = end; img.src = 'ui/gift.png';
})();
