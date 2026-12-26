/* Our Little Island: voice chat while playing (Dec 23). Installable home only (the claude.ai copy has no microphone).
   - Off until each player taps the microphone; nothing is captured or heard before that. Tap again = mute, red phone = leave.
   - Sound goes straight between the two phones (WebRTC, encrypted). Supabase Realtime channel v-<house>-<island> only
     introduces them: presence says who has voice on, broadcast 'sig' carries offers, answers and candidates.
   - The partner's voice is evened out here (quiet talking is lifted, loud talking is capped) and has its own volume, up to 3x.
   - The microphone also pauses whenever the game is not on screen.
   - Optional relay for networks that block direct calls: window.ISL_CFG.ice = [{ urls, username, credential }]. */
(function () {
  'use strict';
  const sb = window.__sb; if (!sb) return; // not joined to an island yet, or no backend
  const LS = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const UID = LS('isl-uid'), HOUSE = LS('isl-house');
  const PEER = Math.random().toString(36).slice(2, 12);
  const ICE = [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }].concat((window.ISL_CFG || {}).ice || []);
  const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const myName = () => { try { return JSON.parse(LS('isl-me') || '{}').name || 'Your partner'; } catch (e) { return 'Your partner'; } };

  let ch = null, on = false, starting = false, muted = false, mic = null, micBtn = null, endBtn = null, volBtn = null;
  const others = new Map(); // peer -> { name, on, muted }: the partner's devices on this island
  const calls = new Map();  // peer -> { pc, sid, audio, q, out, outT, t0, tries, nextTry, ok, warned }

  // ---------------------------------------------------------------- buttons
  function build() {
    const tr = document.getElementById('tr'); if (!tr || micBtn) return;
    const s = document.createElement('style');
    s.textContent = `#micBtn::before{background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAMCAYAAABWdVznAAAAa0lEQVR4nGNkQANWsiL/kfnHHr9hRFeDovj/rw8oGN0AFmwaz506xcDAwMBw8sRZDDkmnNbhAEzY3I3LuVhtwOccBgYsfsClEAYYka079vgNI7ZgRZZHcSM2v6CLM6JLYnMG3sjDZxtZNgAA+qpBtQw8pi8AAAAASUVORK5CYII=)!important}#micBtn.muted::before,#micBtn.off::before{background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAMCAYAAABWdVznAAAAvElEQVR4nIWRLQ7CQBBG3xActrYYEChEVVMcd+AGPUEVp+AE3IBz0LRNWF0BprW1VYiidjPdbcKob2fn5ZsfqQ7JBJC2RgCyOJpQUfaD6LdYAKAYO56ft/7ntNvPoHXaGgfdNlsATNMAUFcv/FjpdgDq4zkoCoAsjiYNffNrUGhnW+lkMXZOL0EBAGDyi9PJ/REAs1WW/SBW2wVo57IfxPWtIZvTK7czzo7iH813Slsj4hcsuWmnvw4WtNAPPuFPj7bm2hcAAAAASUVORK5CYII=)!important}
#micBtn.off::before{filter:grayscale(1);opacity:.7}#micBtn.live{box-shadow:0 0 0 2px #8fd16a}#micBtn.wait::before{animation:micWait 1.2s ease-in-out infinite}@keyframes micWait{50%{opacity:.35}}
#micBtn.talk{box-shadow:0 0 0 3px #fff3c4,0 0 10px 4px rgba(143,209,106,.95)}#micBtn .bdg{background:#4f9a3a!important;border-color:#23501a!important}
#endBtn::before{background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAMCAYAAABWdVznAAAAU0lEQVR4nGNgoDVgROZYyYr8x6bo2OM3cHWMyAqP3r2D1VRrZRW4RkYrWZH/uBRi08iCyzQYQDeMBV0xsnuhYiguYCLKLejASlbkP64QIkZ+gAEA+78fNxhtiWoAAAAASUVORK5CYII=)!important}#endBtn[hidden],#volBtn[hidden]{display:none}#volBtn::before{background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAMCAYAAABWdVznAAAAdklEQVR4nGNgwAKsZEX+YxNnYGBgYCJGMU4DrGRF/v//9eE/Pk0s+Ky3khX5f+zxG0aspiJjZEPQ2XA/nDt1iuHcqVO4LIMDDE8TpWH6pOkMJ0+cJU6HlazIf2Q8racd7gdsfmFBDgX0EMMIIXw2oosR1IRLDgAPDUjV8CjGqgAAAABJRU5ErkJggg==)!important}#vcBox{display:flex;gap:5px}
@media (max-width:720px){#vcBox{position:absolute;top:calc(100% + 6px);right:49px;flex-flow:row-reverse wrap;width:max-content;max-width:93px}#micBtn{order:-1}#endBtn{order:1}}@media (max-width:720px) and (max-height:640px){#vcBox{right:0;max-width:none}}
@media (prefers-reduced-motion:reduce){#micBtn.wait::before{animation:none}}`;
    document.head.appendChild(s);
    const mk = (id, cls, label) => { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.className = 'btn ' + cls; b.innerHTML = '<span></span>'; b.firstChild.textContent = label; return b; };
    micBtn = mk('micBtn', 'ghost', 'Voice'); endBtn = mk('endBtn', '', 'Leave'); endBtn.hidden = true;
    endBtn.setAttribute('aria-label', 'Leave voice chat'); endBtn.title = 'Leave voice chat';
    volBtn = mk('volBtn', 'ghost', 'Volume'); volBtn.hidden = true; volBtn.setAttribute('aria-label', 'Volume'); volBtn.title = 'Volume';
    volBtn.onclick = () => { if (window.islVolume) window.islVolume(); };
    micBtn.onclick = () => { if (starting) return; if (on) setMuted(!muted); else turnOn(); };
    endBtn.onclick = () => { turnOff(); toast('Voice chat off'); };
    const box = document.createElement('div'); box.id = 'vcBox'; box.append(endBtn, volBtn, micBtn); tr.prepend(box); paint(); // upright phones: a second row under the others, clear of the clock
  }
  const partner = () => [...others.values()].find(o => o.on);
  const connected = () => [...calls.values()].some(c => c.ok);
  function paint() {
    if (!micBtn) return; const p = partner(), live = on && connected();
    micBtn.className = 'btn ghost' + (on ? muted ? ' muted' : '' : ' off') + (live && !muted ? ' live' : '') + (starting || (on && p && !live) ? ' wait' : '');
    const label = !on ? (p ? p.name + ' is on voice chat. Join in' : 'Turn on voice chat') : muted ? 'Unmute my microphone (V)' : 'Mute my microphone (V)';
    micBtn.setAttribute('aria-label', label); micBtn.title = label; micBtn.firstChild.textContent = !on ? 'Voice' : muted ? 'Muted' : 'Mic on';
    let b = micBtn.querySelector('.bdg'); if (!on && p) { if (!b) { b = document.createElement('i'); b.className = 'bdg'; b.textContent = '!'; micBtn.appendChild(b); } } else if (b) b.remove();
    endBtn.hidden = !on; volBtn.hidden = !on || !window.islVolume;
  }
  function toast(msg, ms) { const box = document.getElementById('toast'); if (!box) return; const d = document.createElement('div'); d.textContent = msg; if (ms) d.style.animationDuration = ms + 'ms'; box.appendChild(d); while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => d.remove(), ms || 2700); }

  // ---------------------------------------------------------------- on, off, mute
  function session(type) { try { if (navigator.audioSession && navigator.audioSession.type !== type) navigator.audioSession.type = type; } catch (e) { } }
  async function turnOn() {
    if (!navigator.mediaDevices || !window.RTCPeerConnection) return toast(window.isSecureContext ? "This browser can't do voice chat" : 'Voice chat needs the secure address, starting with https://', 5000);
    starting = true; paint();
    try {
      session('play-and-record'); wakeOut(); // iPhone: the game's usual 'ambient' setting doesn't allow a microphone
      mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch (e) {
      session('ambient'); starting = false; paint(); console.warn('voice mic', e);
      return toast(e.name === 'NotAllowedError' ? (IOS ? 'The microphone is blocked. Allow it in Settings, then Safari, then Microphone.' : 'The microphone is blocked. Allow it in the site settings next to the address.') : e.name === 'NotFoundError' ? 'No microphone found on this device' : "The microphone couldn't start. Is another app using it?", 6000);
    }
    starting = false; on = true; muted = false;
    const t = mic.getAudioTracks()[0]; if (t) t.onended = () => { if (on) { turnOff(); toast('Voice chat stopped because the microphone was taken away', 5000); } }; // a phone call, or permission removed
    applyMic(); announce(); check(); paint();
    const p = partner(); toast(p ? 'Voice chat on. Connecting to ' + p.name + '...' : "Voice chat on. Your partner will hear you once they tap their microphone too", 4500);
  }
  function turnOff() {
    on = false; muted = false; for (const id of [...calls.keys()]) hangUp(id, true);
    if (mic) for (const t of mic.getTracks()) { t.onended = null; t.stop(); } mic = null;
    if (VC) VC.suspend().catch(() => { }); session('ambient'); announce(); paint();
  }
  function setMuted(v) { muted = v; applyMic(); announce(); paint(); toast(v ? 'You are muted' : 'Your microphone is on'); }
  function applyMic() { if (mic) for (const t of mic.getAudioTracks()) t.enabled = !muted && !document.hidden; }
  document.addEventListener('visibilitychange', () => { applyMic(); if (!document.hidden) check(); });
  addEventListener('keydown', e => { if ((e.key === 'v' || e.key === 'V') && on && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target.closest && e.target.closest('input,textarea'))) setMuted(!muted); });
  addEventListener('pagehide', () => { if (on) for (const id of calls.keys()) sig(id, { bye: 1 }); });

  // ---------------------------------------------------------------- who is here
  function join() {
    const code = LS('isl-code'); if (ch || !code) return;
    ch = sb.channel('v-' + HOUSE + '-' + code, { config: { presence: { key: PEER }, broadcast: { self: false } } });
    ch.on('presence', { event: 'sync' }, () => {
      const st = ch.presenceState(), before = partner(); others.clear();
      for (const k of Object.keys(st)) { const m = (st[k] || []).slice(-1)[0] || {}; if (k !== PEER && m.uid && m.uid !== UID) others.set(k, { name: String(m.name || 'Your partner').slice(0, 20), on: !!m.on, muted: !!m.muted }); }
      const p = partner();
      if (p && !before && !on) toast(p.name + ' turned on voice chat. Tap the microphone to talk', 5000);
      if (!p && before && on) toast(before.name + ' left voice chat');
      if (p && before && on && p.muted !== before.muted) toast(p.name + (p.muted ? ' is muted' : ' can talk again'));
      check(); paint();
    }).on('broadcast', { event: 'sig' }, ({ payload: m }) => { if (m && m.to === PEER) heard(m); })
      .subscribe(st => { if (st === 'SUBSCRIBED') announce(); });
  }
  function announce() { if (ch) Promise.resolve(ch.track({ uid: UID, name: myName(), on, muted })).catch(() => { }); }
  function sig(to, m) { if (ch) Promise.resolve(ch.send({ type: 'broadcast', event: 'sig', payload: Object.assign({ to, from: PEER }, m) })).catch(() => { }); }

  // ---------------------------------------------------------------- calls: the device with the lower id always rings, so they never ring each other at once
  const rings = id => PEER < id;
  function check() {
    for (const [id, c] of [...calls]) if (!on || (others.has(id) ? !others.get(id).on : !c.ok)) hangUp(id); // keep a working call through a short presence gap
    if (!on) return; const t = Date.now();
    for (const [id, o] of others) {
      if (!o.on || !rings(id)) continue; const c = calls.get(id);
      if (!c) ring(id, 0); else if (!c.ok && t > c.nextTry) ring(id, c.tries);
    }
  }
  setInterval(() => { if (on) { check(); if (mic) session('play-and-record'); } }, 1000); // the game sets 'ambient' again when its sound is switched on
  function newCall(id, sid, tries) {
    const old = calls.get(id); if (old) shut(old);
    const pc = new RTCPeerConnection({ iceServers: ICE });
    const c = { pc, sid, tries, q: Promise.resolve(), out: [], outT: 0, ok: false, audio: null, warned: !!(old && old.warned), nextTry: Date.now() + (tries < 3 ? 12000 : 30000) };
    calls.set(id, c);
    for (const t of mic.getAudioTracks()) pc.addTrack(t, mic);
    pc.onicecandidate = e => { if (!e.candidate) return; c.out.push(e.candidate.toJSON()); if (!c.outT) c.outT = setTimeout(() => { c.outT = 0; sig(id, { sid, ice: c.out.splice(0) }); }, 150); };
    pc.ontrack = e => { const a = c.audio = c.audio || new Audio(); a.autoplay = true; a.setAttribute('playsinline', ''); a.srcObject = e.streams[0] || new MediaStream([e.track]); chain(c, a.srcObject); a.play().catch(() => addEventListener('pointerdown', () => a.play().catch(() => { }), { once: true })); };
    pc.onconnectionstatechange = () => {
      if (calls.get(id) !== c) return; const s = pc.connectionState;
      if (s === 'connected') { const again = c.lost; c.lost = false; c.ok = true; c.tries = 0; c.warned = false; clearTimeout(c.dropT); if (!again) toast('You can talk to ' + nameOf(id) + ' now'); }
      else if (s === 'disconnected') { c.lost = true; c.dropT = setTimeout(() => lost(id, c), 5000); } // moving between wifi and mobile data
      else if (s === 'failed') lost(id, c);
      paint();
    };
    return c;
  }
  const nameOf = id => (others.get(id) || {}).name || 'your partner';
  function lost(id, c) {
    if (calls.get(id) !== c || c.pc.connectionState === 'connected') return; clearTimeout(c.dropT); c.ok = false; c.nextTry = Math.min(c.nextTry, Date.now() + (c.tries < 3 ? 0 : 30000));
    if (c.tries >= 2) warn(id, c); paint(); check();
  }
  function warn(id, c) { if (c.warned) return; c.warned = true; toast("Can't reach " + nameOf(id) + ' for voice. One of your networks may block it: try wifi instead of mobile data', 7000); }
  function ring(id, tries) {
    const sid = Math.random().toString(36).slice(2, 10), c = newCall(id, sid, tries + 1); if (c.tries > 3) warn(id, c); paint();
    c.q = c.q.then(async () => { await c.pc.setLocalDescription(await c.pc.createOffer()); sig(id, { sid, tries: c.tries, sdp: c.pc.localDescription.toJSON ? c.pc.localDescription.toJSON() : c.pc.localDescription }); }).catch(e => console.warn('voice offer', e));
  }
  function heard(m) {
    const id = m.from; if (!on || !mic) return;
    if (m.bye) { if (calls.has(id)) hangUp(id); return paint(); }
    let c = calls.get(id);
    if (m.sdp && m.sdp.type === 'offer') {
      if (rings(id)) return; c = newCall(id, m.sid, m.tries || 1); if (c.tries > 3) warn(id, c); paint();
      c.q = c.q.then(async () => { await c.pc.setRemoteDescription(m.sdp); await c.pc.setLocalDescription(await c.pc.createAnswer()); const d = c.pc.localDescription; sig(id, { sid: m.sid, sdp: { type: d.type, sdp: d.sdp } }); }).catch(e => console.warn('voice answer', e));
    } else if (c && c.sid === m.sid) {
      if (m.sdp) c.q = c.q.then(() => c.pc.setRemoteDescription(m.sdp)).catch(e => console.warn('voice', e));
      if (m.ice) c.q = c.q.then(async () => { for (const i of m.ice) await c.pc.addIceCandidate(i).catch(() => { }); });
    }
  }
  function shut(c) { clearTimeout(c.outT); clearTimeout(c.dropT); c.pc.onconnectionstatechange = c.pc.onicecandidate = c.pc.ontrack = null; try { c.pc.close(); } catch (e) { } if (c.nodes) { for (const n of c.nodes) n.disconnect(); c.nodes = null; } if (c.audio) { c.audio.pause(); c.audio.srcObject = null; } }
  function hangUp(id, tell) { const c = calls.get(id); if (!c) return; calls.delete(id); shut(c); if (tell) sig(id, { bye: 1 }); paint(); }

  // ---------------------------------------------------------------- how loud the partner is
  // An audio element can't go above 100%, and a voice is only sometimes quiet (further from the phone, talking softly), so the
  // sound runs through: evening out -> the player's own volume -> a limiter. The element keeps playing, muted, because Chrome
  // needs it. If this route isn't running or comes out silent, the plain element takes over, so nobody goes unheard.
  let VC = null, vol = Math.max(0, Math.min(3, parseFloat(LS('isl-voicevol')) || (LS('isl-voicevol') === '0' ? 0 : 1)));
  function wakeOut() { try { if (!VC) { VC = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); VC.onstatechange = routeAll; } if (VC.state !== 'running') VC.resume().catch(() => { }); } catch (e) { VC = null; } }
  addEventListener('pointerdown', () => { if (on && VC && VC.state !== 'running') wakeOut(); }, true);
  function chain(c, stream) {
    if (VC && !c.nodes) try {
      const src = VC.createMediaStreamSource(stream), an = c.an = VC.createAnalyser(), even = c.even = VC.createGain(), user = c.user = VC.createGain(), lim = VC.createDynamicsCompressor(), trim = VC.createGain(); trim.gain.value = .8; an.fftSize = 2048;
      lim.threshold.value = -6; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .003; lim.release.value = .15;
      src.connect(an); src.connect(even); even.connect(user); user.connect(lim); lim.connect(trim); trim.connect(VC.destination); c.nodes = [src, an, even, user, lim, trim]; c.buf = new Float32Array(2048); c.sp = .1; c.mute = 0;
    } catch (e) { console.warn('voice volume', e); }
    route(c);
  }
  function route(c) { if (!c.audio) return; const use = c.boosted = !!(c.nodes && !c.dead && VC.state === 'running'); if (c.user) c.user.gain.value = use ? vol : 0; c.audio.muted = use; c.audio.volume = Math.min(1, vol); }
  function routeAll() { for (const c of calls.values()) route(c); }
  function even(c, heard) { // ten times a second: follow how loudly they talk, and bring it to a steady level
    if (!c.boosted) return; c.an.getFloatTimeDomainData(c.buf); let e = 0; for (const v of c.buf) e += v * v; const rms = Math.sqrt(e / c.buf.length);
    c.mute = heard > .02 && rms === 0 ? c.mute + 1 : 0; if (c.mute > 15) { c.dead = true; return route(c); }
    if (rms > .006) { c.sp += (rms - c.sp) * (rms > c.sp ? .12 : .05); c.even.gain.setTargetAtTime(Math.max(.8, Math.min(4, .1 / c.sp)), VC.currentTime, .4); }
  }

  // the button glows while the partner is talking
  let quiet = 0;
  setInterval(() => {
    if (!on || !micBtn) return; let lvl = 0;
    for (const c of calls.values()) if (c.ok) { let l = 0; for (const r of c.pc.getReceivers()) { const s = r.getSynchronizationSources && r.getSynchronizationSources()[0]; if (s && s.audioLevel > l) l = s.audioLevel; } even(c, l); lvl = Math.max(lvl, l); }
    if (lvl > .02) quiet = Date.now() + 350; micBtn.classList.toggle('talk', Date.now() < quiet);
  }, 100);

  // ---------------------------------------------------------------- start once the island is on screen
  function watch() {
    const hud = document.getElementById('hud'); if (!hud) return;
    const go = () => { if (!hud.hidden) { build(); join(); } };
    new MutationObserver(go).observe(hud, { attributes: true, attributeFilter: ['hidden'] }); go();
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', watch); else watch();
  window.__voice = { vol: () => vol, setVol: v => { vol = Math.max(0, Math.min(3, +v || 0)); try { localStorage.setItem('isl-voicevol', String(vol)); } catch (e) { } routeAll(); }, talking: () => on && Date.now() < quiet + 700,
    levels: () => [...calls.values()].map(c => ({ boosted: !!c.boosted, even: c.even ? c.even.gain.value : 0, vol: c.user ? c.user.gain.value : 0, muted: c.audio ? c.audio.muted : null, elvol: c.audio ? c.audio.volume : null, ctx: VC ? VC.state : null })), state: () => ({ on, muted, partner: partner() || null, calls: [...calls.values()].map(c => ({ state: c.pc.connectionState, tries: c.tries })) }) };
})();
