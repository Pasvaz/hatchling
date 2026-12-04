'use strict';
// ---------- tiny utility layer + shared game object ----------
const TAU = Math.PI * 2;
const G = { time: 0 };            // global game state, filled by main.js

function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function dist(ax, ay, bx, by) { const dx = bx - ax, dy = by - ay; return Math.hypot(dx, dy); }
function angTo(ax, ay, bx, by) { return Math.atan2(by - ay, bx - ax); }

// deterministic RNG (world gen)
let _seed = 987654321;
function srand(s) { _seed = (s >>> 0) || 1; }
function rnd() {
  _seed ^= _seed << 13; _seed >>>= 0;
  _seed ^= _seed >> 17;
  _seed ^= _seed << 5; _seed >>>= 0;
  return _seed / 4294967296;
}
function rrange(a, b) { return a + rnd() * (b - a); }

// hash / value noise (world gen, static detail)
function hash2(x, y) {
  let n = (x * 374761393 + y * 668265263) >>> 0;
  n = ((n ^ (n >>> 13)) * 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const a = hash2(xi, yi), b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  const sx = xf * xf * (3 - 2 * xf), sy = yf * yf * (3 - 2 * yf);
  return lerp(lerp(a, b, sx), lerp(c, d, sx), sy);
}
function fbm(x, y) { return vnoise(x, y) * 0.62 + vnoise(x * 2.13 + 5.2, y * 2.13 + 1.3) * 0.38; }

// ---------- colors ----------
function hexRGB(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbHex(r, g, b) {
  return '#' + ((1 << 24) | (clamp(r, 0, 255) << 16) | (clamp(g, 0, 255) << 8) | clamp(b, 0, 255)).toString(16).slice(1);
}
function shade(hex, f) {
  const [r, g, b] = hexRGB(hex);
  return rgbHex(Math.round(r * f), Math.round(g * f), Math.round(b * f));
}
function mixHex(h1, h2, t) {
  const a = hexRGB(h1), b = hexRGB(h2);
  return rgbHex(Math.round(lerp(a[0], b[0], t)), Math.round(lerp(a[1], b[1], t)), Math.round(lerp(a[2], b[2], t)));
}

// ---------- growth stages ----------
function stageOf(g) {
  if (g >= 0.999) return 'Full Adult';
  if (g >= 0.9) return 'Adult';
  if (g >= 0.3) return 'Sub-adult';
  if (g >= 0.2) return 'Adolescent';
  if (g >= 0.1) return 'Juvenile';
  return 'Hatchling';
}
function sizeScale(g) { return 0.30 + 0.70 * g; }

// ---------- genders: every playable comes in two loadouts ----------
// females wear plain coats but are quicker and earn more growths; males wear
// bright showy coats and are bigger, tougher and stronger — but slower, and
// they earn less. NPCs carry no gender and get the neutral row.
const GENDER_MOD = {
  f: { hp: 1.0, dmg: 1.0, speed: 1.06, size: 1.0, earn: 1.25 },
  m: { hp: 1.3, dmg: 1.2, speed: 0.9, size: 1.09, earn: 0.8 },
};
const GENDER_NEUTRAL = { hp: 1, dmg: 1, speed: 1, size: 1, earn: 1 };
// an ELDER giant (incredibly rare) is a fifth again the size of the rest —
// the art and every hitbox read size from here; its hits are scaled in dealDamage
const ELDER_MOD = { hp: 1, dmg: 1, speed: 1, size: 1.2, earn: 1 };
const ELDER_DMG = 1.25;
// a skin may carry a small stat mod (Slayer of Giants): it multiplies into the
// gender loadout everywhere the loadout is read — size, hp, damage, the lot
const SKIN_MODS = {};
// …and a bloodline carries an edge: every generation after the first that
// settled the land adds 4% health and bite, up to Gen V (+16%)
function genEdge(e) { return e && e.isPlayer && e.gen > 1 ? 1 + 0.04 * Math.min(4, e.gen - 1) : 1; }
function genderMod(e) {
  if (e && e.elder) return ELDER_MOD;
  const g = (e && GENDER_MOD[e.gender]) || GENDER_NEUTRAL;
  const sm = e && e.isPlayer && typeof SKINS !== 'undefined' && SKINS[e.skin] && SKINS[e.skin].mod;
  const ge = genEdge(e);
  if (!sm && ge === 1) return g;
  const id = (e.gender || 'n') + ':' + e.skin + ':' + ge;
  if (!SKIN_MODS[id]) {
    const o = {};
    for (const k in g) o[k] = g[k] * ((sm && sm[k]) || 1) * (k === 'hp' || k === 'dmg' ? ge : 1);
    SKIN_MODS[id] = o;
  }
  return SKIN_MODS[id];
}

// ---------- tiny synth SFX ----------
const SFX = (() => {
  let ac = null, muted = false;
  function ctx() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(freq, dur, type, vol, slide) {
    const a = ctx(); if (!a || muted) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || 'square'; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), a.currentTime + dur);
    g.gain.value = vol || 0.08;
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
    o.connect(g); g.connect(a.destination);
    o.start(); o.stop(a.currentTime + dur);
  }
  function noise(dur, vol, lp) {
    const a = ctx(); if (!a || muted) return;
    const len = Math.floor(a.sampleRate * dur);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp || 900;
    const g = a.createGain(); g.gain.value = vol || 0.1;
    src.connect(f); f.connect(g); g.connect(a.destination); src.start();
  }
  // ---- boss music: a stomping little D-minor loop, each step scheduled a
  // moment ahead on the audio clock (so frame hitches never stutter it).
  // Bass gallop + kick every bar; the motif rides the back half of every
  // other loop. Fades in when a boss bar appears and out when it goes.
  let boss = null;
  const BOSS_STEP = 0.15;
  const BOSS_ROOT = [73.42, 73.42, 58.27, 55.0];   // D D B♭ A
  const BOSS_LEAD = { 0: 293.66, 3: 349.23, 6: 329.63, 8: 293.66, 12: 220, 16: 233.08, 19: 220, 22: 196, 24: 220 };
  function bossNote(bus, t, f, dur, type, vol, slide) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.02);
  }
  function bossHit(bus, t, dur, vol, lp) {
    const len = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource(); src.buffer = buf;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp;
    const g = ac.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(bus); src.start(t);
  }
  function bossStep(bus, t, n) {
    const s = n % 16, bar = (n >> 4) % 4, root = BOSS_ROOT[bar];
    if (s === 0 || s === 8 || (bar === 3 && s === 6)) { bossHit(bus, t, 0.25, 0.16, 160); bossNote(bus, t, 70, 0.22, 'sine', 0.12, 30); }
    if (s === 4 || s === 12) bossHit(bus, t, 0.09, 0.04, 2600);
    if ([0, 2, 3, 6, 8, 10, 11, 14].includes(s)) bossNote(bus, t, s === 3 || s === 11 ? root * 2 : root, BOSS_STEP * 0.9, 'square', 0.03);
    if ((n >> 6) % 2 === 1 && bar >= 2) { const f = BOSS_LEAD[n % 32]; if (f) bossNote(bus, t, f, BOSS_STEP * 2.6, 'triangle', 0.045); }
  }
  return {
    bossMusic(on) {
      if (on && !muted) {
        const a = ctx(); if (!a) return;
        if (!boss) {
          const bus = a.createGain();
          bus.gain.setValueAtTime(0.0001, a.currentTime);
          bus.gain.exponentialRampToValueAtTime(1, a.currentTime + 1.2);
          bus.connect(a.destination);
          boss = { bus, next: a.currentTime + 0.08, n: 0 };
        }
        if (boss.next < a.currentTime) boss.next = a.currentTime + 0.05;   // the tab slept: pick up from now
        while (boss.next < a.currentTime + 0.3) { bossStep(boss.bus, boss.next, boss.n++); boss.next += BOSS_STEP; }
      } else if (boss) {
        const b = boss; boss = null;
        b.bus.gain.setTargetAtTime(0.0001, ac.currentTime, 0.5);
        setTimeout(() => { try { b.bus.disconnect(); } catch (e) { } }, 3000);
      }
    },
    toggleMute() { muted = !muted; if (muted) this.bossMusic(false); return muted; },
    bite() { noise(0.09, 0.16, 1400); tone(110, 0.1, 'square', 0.06, 60); },
    hurt() { tone(240, 0.22, 'sawtooth', 0.09, 70); },
    eat() { noise(0.06, 0.1, 700); setTimeout(() => noise(0.06, 0.08, 600), 90); },
    drink() { tone(500, 0.08, 'sine', 0.05, 700); setTimeout(() => tone(560, 0.08, 'sine', 0.05, 760), 110); },
    splash() { noise(0.25, 0.08, 500); },
    stage() { [392, 494, 587, 784].forEach((f, i) => setTimeout(() => tone(f, 0.16, 'triangle', 0.07), i * 110)); },
    coin() { tone(740, 0.07, 'triangle', 0.045); setTimeout(() => tone(988, 0.1, 'triangle', 0.045), 70); },
    buy() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.12, 'triangle', 0.06), i * 80)); },
    die() { tone(180, 0.6, 'sawtooth', 0.1, 40); },
    kill() { noise(0.18, 0.12, 800); tone(90, 0.3, 'square', 0.07, 45); },
    // the giant's front end coming down: a thud you feel in your teeth
    stomp() { noise(0.55, 0.22, 200); tone(52, 0.7, 'sine', 0.16, 26); },
    // the Great Walk's ending: a slow little homecoming tune
    settle() {
      const seq = [[392, 0, 0.4], [494, 0.42, 0.4], [587, 0.84, 0.4], [784, 1.26, 0.9],
        [659, 2.3, 0.4], [587, 2.72, 0.4], [494, 3.14, 0.4], [587, 3.56, 0.5], [784, 4.2, 1.8]];
      for (const [f, t, d] of seq) setTimeout(() => { tone(f, d, 'triangle', 0.07); tone(f / 2, d, 'sine', 0.04); }, t * 1000);
    },
    // ---- calls: every playable has its OWN voice (see VOICE below) ----
    // kind 1 broadcast · 2 friendly · 3 aggressive
    call(kind, sp, growth) {
      const a = ctx(); if (!a || muted) return;
      const v = VOICE[sp] || { style: 'roar', f: 200 };
      const wave = v.wave || VOICE_WAVE[v.style] || 'sawtooth';
      const f = v.f * (1.5 - 0.55 * (growth == null ? 1 : growth));   // babies pipe, adults boom
      const rasp = v.rasp || 0;
      // one voiced note at time t0: tone + vibrato + optional gravel underneath
      const note = (t0, fm, dur, vol, bend, r) => {
        const at = a.currentTime + t0;
        const o = a.createOscillator(), g = a.createGain();
        o.type = wave;
        o.frequency.setValueAtTime(f * fm, at);
        if (bend) o.frequency.exponentialRampToValueAtTime(Math.max(24, f * fm * bend), at + dur);
        if (v.vib) {
          const l = a.createOscillator(), lg = a.createGain();
          l.frequency.value = v.vibR || 5;
          lg.gain.value = f * fm * v.vib;
          l.connect(lg); lg.connect(o.frequency);
          l.start(at); l.stop(at + dur + 0.05);
        }
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(vol, at + Math.min(0.09, dur * 0.35));
        g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
        o.connect(g); g.connect(a.destination);
        o.start(at); o.stop(at + dur + 0.06);
        const rr = r == null ? rasp : r;
        if (rr > 0) {
          const len = Math.floor(a.sampleRate * dur);
          const buf = a.createBuffer(1, len, a.sampleRate);
          const dd = buf.getChannelData(0);
          for (let i = 0; i < len; i++) dd[i] = (Math.random() * 2 - 1) * (1 - i / len);
          const src = a.createBufferSource(); src.buffer = buf;
          const fl = a.createBiquadFilter(); fl.type = 'bandpass';
          fl.frequency.value = f * fm * 2.2; fl.Q.value = 0.7;
          const ng = a.createGain(); ng.gain.value = vol * rr;
          src.connect(fl); fl.connect(ng); ng.connect(a.destination);
          src.start(at);
        }
      };
      const S = v.style;
      if (kind === 1) {          // BROADCAST: the long claim, in this body's voice
        if (S === 'roar') note(0, 1, 2.1, 0.075, 0.78);
        else if (S === 'bellow') note(0, 1, 2.0, 0.07, 0.85);
        else if (S === 'honk') { note(0, 1, 1.0, 0.07, 1.06); note(0.95, 1.25, 1.1, 0.065, 0.92); }
        else if (S === 'boom') { note(0, 1, 2.4, 0.09, 0.9); note(0.15, 2.01, 2.0, 0.02, 0.9); }
        else if (S === 'shriek') note(0, 1, 1.8, 0.06, 0.55);
        else if (S === 'chatter') { for (let i = 0; i < 6; i++) note(i * 0.24, 1 + i * 0.06, 0.16, 0.055, 1.1); note(1.5, 1.4, 0.6, 0.06, 0.85); }
        else if (S === 'hiss') { note(0, 1, 2.0, 0.06, 0.85, rasp + 0.7); note(0.1, 0.5, 1.8, 0.05, 0.9); }
        else if (S === 'howl') { note(0, 0.85, 1.1, 0.07, 1.35); note(1.05, 1.15, 1.15, 0.07, 0.72); }
      } else if (kind === 2) {   // FRIENDLY: the same voice, short and soft
        if (S === 'honk') note(0, 1.1, 0.3, 0.05, 1.2);
        else if (S === 'chatter') { for (let i = 0; i < 3; i++) note(i * 0.16, 1.1 + i * 0.12, 0.11, 0.045, 1.15); }
        else if (S === 'boom') note(0, 1.2, 0.6, 0.05, 1.1);
        else if (S === 'hiss') { note(0, 0.9, 0.18, 0.045, 1.1, 0.3); note(0.22, 1.1, 0.24, 0.045, 1.15, 0.2); }
        else note(0, 1.15, 0.4, 0.05, 1.25, rasp * 0.3);   // a soft rising version of itself
      } else {                   // AGGRESSIVE: the voice torn into sharp edges
        if (S === 'roar') { [1, 1.2, 0.9].forEach((m, i) => note(i * 0.28, m, 0.2, 0.08, 0.8, rasp + 0.3)); note(0.95, 1.1, 0.6, 0.085, 0.6, rasp + 0.4); }
        else if (S === 'bellow') { [1, 0.9, 1.1].forEach((m, i) => note(i * 0.42, m, 0.32, 0.08, 0.75, rasp + 0.3)); }
        else if (S === 'honk') { [1, 1.35, 1, 1.4, 0.95].forEach((m, i) => note(i * 0.24, m, 0.15, 0.075, 0.95)); }
        else if (S === 'boom') { [1, 0.92, 1.05].forEach((m, i) => note(i * 0.5, m, 0.44, 0.1, 0.8)); }
        else if (S === 'shriek') { [1, 1.5, 0.8, 1.6, 0.9].forEach((m, i) => note(i * 0.24, m, 0.16, 0.07, 0.62, rasp + 0.2)); }
        else if (S === 'chatter') { [1, 1.5, 0.9, 1.6, 1.1, 1.7, 0.8, 1.4].forEach((m, i) => note(i * 0.17, m, 0.1, 0.065, 0.9, 0.25)); }
        else if (S === 'hiss') { [1, 0.85, 1.1, 0.9].forEach((m, i) => note(i * 0.34, m, 0.24, 0.075, 0.8, rasp + 0.8)); }
        else if (S === 'howl') { [1, 1.35, 0.85, 1.25].forEach((m, i) => note(i * 0.36, m, 0.3, 0.075, i % 2 ? 0.7 : 1.3, rasp + 0.2)); }
      }
    },
  };
})();

// ---------------------------------------------------------------------------
// VOICE REGISTRY — every playable's calls in its own voice, matched to how it
// plays. style picks the vocal archetype, f the adult pitch (growth raises
// it), rasp adds gravel, vib/vibR a waver. New playables fall back to a roar.
//   roar    — carnivore's tearing cry        bellow — big herbivore's chest blast
//   honk    — ornithopod/ceratopsian trumpet boom   — sauropod sub-bass
//   shriek  — raptor scream                  chatter— small social yipping
//   hiss    — croc-snout gurgle              howl   — polar wind-cry
// ---------------------------------------------------------------------------
const VOICE_WAVE = { roar: 'sawtooth', bellow: 'triangle', honk: 'triangle', boom: 'sine', shriek: 'sawtooth', chatter: 'square', hiss: 'square', howl: 'sawtooth' };
const VOICE = {
  raja:      { style: 'roar',    f: 200, rasp: 0.5 },                 // the classic hunter's rasp
  campto:    { style: 'honk',    f: 320 },                            // the plains runner's alarm
  rioja:     { style: 'bellow',  f: 150, rasp: 0.35 },                // the brawler's chest
  ichthyo:   { style: 'hiss',    f: 170 },                            // swamp gurgle
  qianzho:   { style: 'shriek',  f: 260, rasp: 0.3 },                 // the long snout keens
  scutello:  { style: 'chatter', f: 420 },                            // quick nervous trills
  metria:    { style: 'roar',    f: 230, rasp: 0.6 },                 // the herd-runner's bark
  giganto:   { style: 'bellow',  f: 110, vib: 0.02, vibR: 3.5 },      // a foghorn on legs
  crista:    { style: 'hiss',    f: 140, rasp: 0.3 },                 // the shoreline croc-rumble
  linhe:     { style: 'shriek',  f: 380 },                            // the ridge's knife-scream
  preno:     { style: 'honk',    f: 230, rasp: 0.2 },                 // short blunt head-down huffs
  vulcano:   { style: 'boom',    f: 62, rasp: 0.2 },                  // the mountain clears its throat
  shanag:    { style: 'chatter', f: 560 },                            // ash-sparrow scatter-peeps
  achillo:   { style: 'shriek',  f: 300, rasp: 0.5 },                 // the cinder bear's saw-scream
  nothro:    { style: 'bellow',  f: 160, rasp: 0.5 },                 // a huffing pot-bellied blast
  aardi:     { style: 'chatter', f: 360 },                            // the pack's yipping tongue
  centro:    { style: 'honk',    f: 190, wave: 'square' },            // a nose-horn blast
  omni:      { style: 'shriek',  f: 320, rasp: 0.4 },                 // the working raptor's snarl
  eotrach:   { style: 'honk',    f: 150, vib: 0.015, vibR: 4 },
  kunduro:   { style: 'honk',    f: 125, vib: 0.02, vibR: 3 },         // the Reach's barge: a flat, deep bellow-honk
  coelo:     { style: 'shriek',  f: 340, rasp: 0.25 },                 // the desert's thin whistling scream
  regali:    { style: 'honk',    f: 140, rasp: 0.25, wave: 'square' }, // the crowned wall: a rough, low horn-blast
  tamery:    { style: 'roar',    f: 120, rasp: 0.7 },                  // the desert apex: a dry, rolling roar
  ekrix:     { style: 'roar',    f: 160, rasp: 0.65 },                 // the island abelisaur: a wet, gravelly bellow
  iani:      { style: 'honk',    f: 340 },                            // a bright, reedy call
  marsho:    { style: 'roar',    f: 210, rasp: 0.5 },                  // a lean hunter's dry, rising snarl
  hespero:   { style: 'bellow',  f: 135, vib: 0.02, vibR: 3 },         // a stegosaur's low grumbling bellow
  chenani:   { style: 'roar',    f: 125, rasp: 0.75 },                 // the bigger abelisaur: deeper, rougher
  kaiwhe:    { style: 'hiss',    f: 260 },                            // a plesiosaur's breath, blown out at the surface
  ptero:     { style: 'shriek',  f: 640, rasp: 0.35 },                 // a gull's cry, thin and harsh
  hatzego:   { style: 'boom',    f: 95, rasp: 0.4 },                   // a huge throat: a low, hollow, rasping boom
  tethys:    { style: 'honk',    f: 270 },                            // a reedy island honk
  magyaro:   { style: 'boom',    f: 120, rasp: 0.15 },                // a small sauropod's hollow call
  aero:      { style: 'shriek',  f: 190, rasp: 0.5 },                  // orkoraptor's scream, deeper and longer-winded
  procomp:   { style: 'chatter', f: 460 },                             // the pack's quick yips
  homalo:    { style: 'bellow',  f: 240, rasp: 0.2 },                  // the flat-head's short grunt
  eocarch:   { style: 'roar',    f: 170, rasp: 0.7 },                  // the fierce-eye's chest-roar
  deltadro:  { style: 'shriek',  f: 300, rasp: 0.2 },                  // the sprinter's bark
  suchos:    { style: 'hiss',    f: 160 },                             // the river's croc gurgle
  willina:   { style: 'honk',    f: 140, vib: 0.015, vibR: 4 },        // the barge's bellow
  beishan:   { style: 'honk',    f: 190 },                             // the big ostrich's boom       // the old duckbill's crest-trumpet
  loki:      { style: 'honk',    f: 160, wave: 'square', rasp: 0.2 }, // the trickster's war-horn
  moro:      { style: 'boom',    f: 70 },                             // the ground answers
  spino:     { style: 'hiss',    f: 110, rasp: 0.7 },                 // gurgling thunder off the water
  tyranno:   { style: 'roar',    f: 130, rasp: 0.7 },                 // the land apex, full throat
  jianchang: { style: 'chatter', f: 450 },                            // thin mountain peeping
  eshano:    { style: 'howl',    f: 240, vib: 0.04, vibR: 6.5 },      // the climber's reedy warble
  nanuq:     { style: 'howl',    f: 160, rasp: 0.5, vib: 0.02, vibR: 4.5 },  // the whiteout king's wind-cry
  nivalo:    { style: 'boom',    f: 55, vib: 0.01, vibR: 2.5 },       // old ice, groaning
  nivarex:   { style: 'roar',    f: 105, rasp: 0.85 },                // the abyss with teeth
  simo:      { style: 'chatter', f: 440 },                            // squeaks from the square face
  korea:     { style: 'honk',    f: 260, wave: 'square' },            // a wet little horn-blast
  sarco:     { style: 'shriek',  f: 340, rasp: 0.3 },                 // the bone-breaker's cry
  drypto:    { style: 'roar',    f: 125, rasp: 0.6 },                 // the long tyrant, low and dry
  gastonia:  { style: 'bellow',  f: 120, rasp: 0.3 },                 // armor with lungs
  buitre:    { style: 'chatter', f: 470, rasp: 0.15 },                // a wader's clattering rattle
  hypsi:     { style: 'chatter', f: 540 },                            // thin panic-peeps
  adratik:   { style: 'bellow',  f: 128, rasp: 0.25 },                // a low wall clearing its throat
  orkor:     { style: 'shriek',  f: 240, rasp: 0.45 },                // the hook-handed scream
  neove:     { style: 'roar',    f: 165, rasp: 0.55 },                // the quiet hunter, finally loud
  coahuila:  { style: 'honk',    f: 135, wave: 'square', rasp: 0.25 },// the great horns' war-trumpet
  poekilo:   { style: 'roar',    f: 112, rasp: 0.75 },                // the apex: gravel and thunder
  yunmeng:   { style: 'boom',    f: 44, vib: 0.012, vibR: 2 },        // the giant: felt more than heard
  aegisu:    { style: 'hiss',    f: 84, rasp: 0.6 },                  // the guardian's pond-bottom growl
};
