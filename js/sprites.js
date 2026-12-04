'use strict';
// ============================================================================
// Procedural dinosaur illustration engine.
// Each dinosaur is built as one continuous silhouette (tail tip -> spine ->
// skull -> snout, skinned with a width profile), then layered: cel-shaded
// tonal shading (feathered dorsal/belly bands, a light-from-above gradient,
// ambient occlusion), species pattern, pebbled scale texture, skin folds, a
// soft rim light and a tinted outline that thickens on the shadow side.
// CLADE maps each species to a family and SKULL gives every family its
// skull profile, tooth row, neck thickness and (for raptors) a sickle claw.
// Legs are three-segment digitigrade limbs: thigh and shin solved by IK to
// a raised hock, then a metatarsus dropping onto three clawed toes (per
// species: mtMul scales the metatarsus, toeMul the toes). Bipeds carry a
// jointed three-fingered arm on each side; the far arm sits behind the body.
// ============================================================================

const DINO = {
  raja: {
    // abelisaurid: bulldog face, forehead horn boss, thick neck, vestigial arms
    name: 'Rajasaurus', full: 'Rajasaurus narmadensis', diet: 'carn', biped: true, scale: 1.0,
    L: { body: [46, 25], tail: [48, 9], neckLen: 9, neckAng: 0.18, head: [18, 13], leg: [25, 7.5] },
    col: {
      top: '#7c3f22', mid: '#af6a3c', belly: '#ecd9ac', line: '#2e1a0c',
      acc: '#c43b26', eye: '#e8c25a', pat: '#5a2d16', shade: '#8f5330',
    },
    tailUp: 0.34, armScale: 0.5, hornBoss: true, pattern: 'stripes',
  },
  // ---- the Lesser Archipelago ----
  ekrix: {
    // the island abelisaur: a stocky slab of a carnivore with a short, very
    // deep skull crusted in rugose bone, arms that are barely there, and a
    // hide the grey of wet basalt. A decent swimmer — it has to be
    name: 'Ekrixinatosaurus', full: 'Ekrixinatosaurus novasi', diet: 'carn', biped: true, scale: 1.2,
    L: { body: [48, 26], tail: [46, 9.5], neckLen: 9, neckAng: 0.2, head: [18, 14.5], leg: [25, 7.5] },
    col: {
      top: '#4b4f52', mid: '#7a8083', belly: '#d8d8d0', line: '#1a1c1e',
      acc: '#a8aeb0', eye: '#e8c25a', pat: '#363a3d', shade: '#62676a',
    },
    tailUp: 0.3, armScale: 0.36, snoutBumps: true,
    snoutW: 0.34, snoutMidW: 0.58, pattern: 'dapple',
  },
  chenani: {
    // CHENANISAURUS: the bigger, slower island abelisaur, out of the
    // phosphate beds of Morocco. A huge brute with a skull that is all
    // depth and no length: the snout is cut off blunt, the lower jaw a
    // great curved slab. Dusk-brown, with a darker saddle across the back
    name: 'Chenanisaurus', full: 'Chenanisaurus barbaricus', diet: 'carn', biped: true, scale: 1.45,
    L: { body: [50, 28], tail: [46, 10], neckLen: 9, neckAng: 0.2, head: [15, 16.5], leg: [25, 8.5] },
    col: {
      top: '#4a3828', mid: '#86684a', belly: '#dccbaa', line: '#1e150e',
      acc: '#b89a72', eye: '#f0b648', pat: '#33251a', shade: '#6c5238',
    },
    tailUp: 0.28, armScale: 0.32, snoutBumps: true,
    snoutW: 0.4, snoutMidW: 0.66, pattern: 'band',
  },
  kaiwhe: {
    // KAIWHEKEA: a plesiosaur from the seas off New Zealand. A barrel body,
    // four long flippers, a neck that is short for its family, and a big
    // rounded head full of fine needle teeth for small fish. Sea-blue above,
    // white below. It lives fully under the surface, and is helpless on land
    name: 'Kaiwhekea', full: 'Kaiwhekea katiki', diet: 'carn', biped: false, scale: 1.25, marine: true,
    L: { body: [40, 16], tail: [14, 5], neckLen: 22, neckAng: 0, head: [15, 8.5], leg: [3, 2] },
    // laid over the drawing (body centre at PLESIO_CY of its depth): two on
    // the round head, two down the neck, three along the barrel, the tail
    hitZones: [
      { dx: 49, dy: 0, dz: 10.5, r: 3.4, part: 'head' }, { dx: 42, dy: 0, dz: 11, r: 4.6, part: 'head' },
      { dx: 31, dy: 0, dz: 10.6, r: 3.8, part: 'body' }, { dx: 22, dy: 0, dz: 9.6, r: 4.6, part: 'body' },
      { dx: 10, dy: 0, dz: 7.2, r: 7.5, part: 'body' }, { dx: -2, dy: 0, dz: 7.2, r: 8, part: 'body' },
      { dx: -13, dy: 0, dz: 7.2, r: 6.5, part: 'body' }, { dx: -25, dy: 0, dz: 7.2, r: 3.6, part: 'tail' },
    ],
    col: {
      top: '#1d5d93', mid: '#3a8fca', belly: '#f2f6f8', line: '#0b2238',
      acc: '#9fd2f0', eye: '#101820', pat: '#174a78', shade: '#2c76ad',
    },
    tailUp: 0,
  },
  hatzego: {
    // HATZEGOPTERYX: the largest pterosaur, an azhdarchid giant from Hateg
    // Island — drawn by drawAzhdarchid (stilt limbs, stiff thick neck, a
    // three-metre skull). Standing, it looks down on Morosaurus
    name: 'Hatzegopteryx', full: 'Hatzegopteryx thambema', diet: 'carn', biped: false, scale: 2.4, flyer: true, azhdarchid: true, zoomOut: 0.2,
    L: { body: [26, 14], tail: [3, 2], neckLen: 22, neckAng: 1.15, head: [34, 11], leg: [20, 4.5] },
    foreLen: 30,
    hitZones: [
      { dx: 25, dz: 46, r: 6.5, part: 'head' }, { dx: 34, dz: 34, r: 4, part: 'head' },
      { dx: 14, dz: 42, r: 4.5 },
      { dx: 7, dz: 30, r: 6 }, { dx: 0, dz: 26, r: 8 },
      { dx: -7, dz: 9, r: 4, part: 'leg' }, { dx: 11, dz: 10, r: 4, part: 'leg' },
    ],
    col: {
      top: '#4a4448', mid: '#d6d0c6', belly: '#f6f2ea', line: '#221c1c',
      acc: '#c8402a', eye: '#2a1a10', pat: '#6a625e', shade: '#5c4a46',
    },
    tailUp: 0,
  },
  ptero: {
    // PTERODACTYLUS: a small, short-tailed pterosaur — a long narrow beak
    // lined with fine teeth, a little crest at the back of the skull, wings
    // of skin stretched from one enormous finger. A gull of the old islands
    name: 'Pterodactylus', full: 'Pterodactylus antiquus', diet: 'carn', biped: false, scale: 1.05, flyer: true,
    L: { body: [18, 10], tail: [4, 2], neckLen: 10, neckAng: 0.8, head: [17, 5], leg: [8, 2.5] },
    hitZones: [
      { dx: 22, dz: 17, r: 3.6, part: 'head' }, { dx: 13, dz: 16, r: 3.2, part: 'head' },
      { dx: 3, dz: 12.5, r: 6 }, { dx: -6, dz: 11.5, r: 4.4, part: 'tail' },
    ],
    col: {
      top: '#5a5048', mid: '#9a8a78', belly: '#efe6d4', line: '#241c16',
      acc: '#d8763a', eye: '#2a1c10', pat: '#3e3630', shade: '#7c6e60',
    },
    tailUp: 0,
  },
  zalmox: {
    // the rhabdodontid: a squat little island ornithopod with a deep,
    // triangular head and a beak like a pair of shears — it lives on every
    // island but the one the abelisaur hatches on
    name: 'Zalmoxes', full: 'Zalmoxes robustus', diet: 'herb', biped: true, scale: 0.62,
    L: { body: [40, 24], tail: [36, 9], neckLen: 9, neckAng: 0.42, head: [15, 11], leg: [19, 6] },
    col: {
      top: '#6a5a3c', mid: '#a08a5e', belly: '#ece0c0', line: '#2a2214',
      acc: '#c8743e', eye: '#3c2c16', pat: '#4e4228', shade: '#86744c',
    },
    tailUp: 0.16, armScale: 1.2, arch: 1, forageQuad: true, pattern: 'band',
  },
  iani: {
    // IANI: a light, long-legged ornithopod from the mid-Cretaceous, with a
    // strong, deep jaw for its size. On the islands it lives on Drevan and
    // its neighbour Kesh
    name: 'Iani', full: 'Iani smithi', diet: 'herb', biped: true, scale: 0.72,
    L: { body: [36, 17], tail: [44, 7], neckLen: 12, neckAng: 0.55, head: [14, 8], leg: [23, 5] },
    col: {
      top: '#5c3e2a', mid: '#a06a40', belly: '#efe0c2', line: '#24160c',
      acc: '#d8a24a', eye: '#2e1c0c', pat: '#3e2616', shade: '#84563a',
    },
    tailUp: 0.32, armScale: 0.95, pattern: 'band',
  },
  marsho: {
    // MARSHOSAURUS: a lean megalosaur built for distance. Long shins and a
    // narrow, low skull: the only thing on Drevan and Kesh that can run an
    // Iani down, and the reason the stegosaurs there keep together
    name: 'Marshosaurus', full: 'Marshosaurus bicentesimus', diet: 'carn', biped: true, scale: 1.18,
    L: { body: [46, 21], tail: [52, 8], neckLen: 11, neckAng: 0.32, head: [21, 10], leg: [27, 6.5] },
    col: {
      top: '#5a3018', mid: '#9a5a2c', belly: '#e6d2a8', line: '#22120a',
      acc: '#d88a2e', eye: '#f0c84a', pat: '#3a1e0e', shade: '#7a4824',
    },
    tailUp: 0.3, armScale: 0.85, browRidge: true, snoutW: 0.2, pattern: 'stripes',
  },
  hespero: {
    // HESPEROSAURUS: a short-headed stegosaur with broad, oval plates. Herds
    // with their young on Drevan and Kesh; a full-grown one is too much for
    // a lone Marshosaurus, so they come in twos and threes for it
    name: 'Hesperosaurus', full: 'Hesperosaurus mjosi', diet: 'herb', biped: false, scale: 1.32,
    L: { body: [54, 27], tail: [46, 10], neckLen: 10, neckAng: 0.2, head: [11, 8], leg: [17, 7] },
    col: {
      top: '#4e5236', mid: '#7c8054', belly: '#dcd6ac', line: '#1c1e10',
      acc: '#c0582e', eye: '#4a3c22', pat: '#3a3d26', shade: '#666a44',
    },
    tailUp: 0.14, plates: true, plateMul: 1.15, tailWeapon: true, pattern: 'dapple', foreLift: -0.1,
  },
  fylax: {
    // a small plain hadrosaur from the old island sea: low, quick for its
    // kind, and wary — the herd prey of Narapa
    name: 'Fylax', full: 'Fylax thyrakolasus', diet: 'herb', biped: false, scale: 0.76,
    L: { body: [40, 21], tail: [38, 8], neckLen: 12, neckAng: 0.45, head: [16, 8.5], leg: [19, 5.2] },
    col: {
      top: '#4e5a62', mid: '#7d8c92', belly: '#e4e2d4', line: '#1e2428',
      acc: '#c9a25a', eye: '#4a3c22', pat: '#3c464e', shade: '#66747a',
    },
    tailUp: 0.24, armScale: 1.15, arch: 1, forageQuad: true, tailWeapon: true, duckbill: true, pattern: 'stripes',
  },
  magyaro: {
    // MAGYAROSAURUS: the dwarf titanosaur of Hateg Island, a sauropod no
    // longer than a minibus. Small enough to live among the trees, and
    // (until it is full grown) small enough for Hatzegopteryx to carry off.
    // Bony osteoderms stud its back
    name: 'Magyarosaurus', full: 'Magyarosaurus dacus', diet: 'herb', biped: false, scale: 0.82,
    L: { body: [44, 21], tail: [42, 8], neckLen: 25, neckAng: 0.62, head: [10, 6.5], leg: [17, 6.5] },
    col: {
      top: '#5a3c2c', mid: '#9a6a4a', belly: '#e2cfb0', line: '#22160e',
      acc: '#c88a52', eye: '#2c1c10', pat: '#3e2a1e', shade: '#7e5640',
    },
    tailUp: 0.24, tailWeapon: true, neckW: 0.62, neckArc: 0.06, sauroHead: true,
    beak: false, scutes: true, pattern: 'dapple',
  },
  tethys: {
    // the island dwarf of Tethys: long and low in the skull, and its bill is
    // like no other duckbill's — a narrow spout whose cutting edge is
    // SERRATED, a row of saw-like denticles along the beak. It lives on the
    // islands round Taku Rei
    name: 'Tethyshadros', full: 'Tethyshadros insularis', diet: 'herb', biped: false, scale: 0.8,
    L: { body: [40, 20], tail: [44, 7.5], neckLen: 13, neckAng: 0.42, head: [19, 8], leg: [21, 5] },
    col: {
      top: '#5c4a3a', mid: '#94785a', belly: '#eadcc0', line: '#261c12',
      acc: '#d8b46a', eye: '#3a2c18', pat: '#46382a', shade: '#7a6248',
    },
    tailUp: 0.22, armScale: 1.1, arch: 0.8, forageQuad: true, tailWeapon: true, duckbill: true, serratedBill: true, pattern: 'dapple',
  },
  garami: {
    // GARAMIRALA (imagined): an ichthyosaur the length of a grown abelisaur —
    // a slate-dark torpedo with a long toothed rostrum, a crescent tail, and
    // the huge red-rimmed eye of something that hunts in the deep. It guards
    // the pathway off Utoriana, and the narrow channels elsewhere
    name: 'Garamirala', full: 'Garamirala (imagined)', diet: 'carn', biped: false, scale: 1.5, fish: true, fishKind: 'ichthyo', submerged: true,
    L: { body: [50, 13], tail: [12, 5], neckLen: 1, neckAng: 0, head: [14, 7], leg: [3, 1] },
    hitZones: [{ dx: 16, dy: 0, dz: 1.5, r: 5.5 }, { dx: 0, dy: 0, dz: 1.5, r: 7 }, { dx: -15, dy: 0, dz: 1.5, r: 5.5 }],
    col: {
      top: '#24323c', mid: '#4a6070', belly: '#d6dfdb', line: '#0e161c',
      acc: '#c6d4d0', eye: '#e4402e', pat: '#18222a', shade: '#3a4c5a',
    },
    tailUp: 0,
  },
  campto: {
    // ornithopod: heavy arched body, small long low head, real forearms,
    // drops onto all fours to graze
    name: 'Camptosaurus', full: 'Camptosaurus', diet: 'herb', biped: true, scale: 1.0,
    L: { body: [48, 28], tail: [44, 10], neckLen: 13, neckAng: 0.5, head: [17, 9.5], leg: [24, 6.5] },
    col: {
      top: '#577032', mid: '#87a355', belly: '#e5e6b6', line: '#222e14',
      acc: '#8a6f3a', eye: '#4a3a24', pat: '#465c28', shade: '#6f8a45',
    },
    tailUp: 0.18, armScale: 1.25, arch: 1, forageQuad: true, pattern: 'dapple',
  },
  rioja: {
    // the valley's late bloomer: a Triassic sauropodomorph held half-upright —
    // long neck, small head, heavy tail, two great thumb-claws. An early
    // draft of the sauropods that could still throw a punch
    name: 'Riojasaurus', full: 'Riojasaurus incertus', diet: 'herb', biped: true, scale: 1.2,
    L: { body: [46, 22], tail: [50, 9], neckLen: 30, neckAng: 0.8, head: [12, 7.5], leg: [22, 8] },
    col: {
      top: '#4f6236', mid: '#8a9a5c', belly: '#eee8c8', line: '#252a12',
      acc: '#d8c890', eye: '#3a2d1a', pat: '#39481f', shade: '#6f7f4a',
    },
    tailUp: 0.22, foreLift: 0.3, armScale: 1.15, armUp: 0.1, bigClaws: true, clawLen: 8,
    armSwipe: true, clawSecond: true, sauroHead: true, beak: false, tailWeapon: true,
    neckArc: 0.08, pattern: 'band',
  },
  coelo: {
    // THE DESERT'S PLAYABLE: a Triassic coelophysoid — Lophostropheus' build
    // on shorter legs, with a deeper S-curve to the neck: fast, dangerous,
    // sand-coloured with rust bars, and it hunts the little ribbon-tailed
    // Epidexipteryx through the river belt
    name: 'Coelophysis', full: 'Coelophysis bauri', diet: 'carn', biped: true, scale: 0.85,
    L: { body: [34, 13], tail: [46, 5.5], neckLen: 16, neckAng: 0.8, head: [14, 7.5], leg: [22, 4.6] },
    col: {
      top: '#9a6a3c', mid: '#c89a62', belly: '#efe2c0', line: '#3a2410',
      acc: '#c8502c', eye: '#e8c25a', pat: '#7a3e22', shade: '#a67c4c',
    },
    tailUp: 0.3, fuzz: true, snoutW: 0.2, neckArc: 0.14, pattern: 'stripes',
  },
  aero: {
    // THE DESERT'S RUNNING APEX: Orkoraptor grown big — the same long low
    // skull, hooked hands and low hump, on much longer legs, with a feather
    // cape down the back. Deep teal over copper, cream below, a gold flash.
    name: 'Aerosteon', full: 'Aerosteon riocoloradensis', diet: 'carn', biped: true, scale: 1.3,
    L: { body: [46, 18], tail: [54, 7], neckLen: 14, neckAng: 0.36, head: [24, 9.5], leg: [34, 6.5] },
    col: {
      top: '#1e4a52', mid: '#3e8088', belly: '#f2e6d2', line: '#0c1c20',
      acc: '#f0b848', eye: '#ffd860', pat: '#e0703a', shade: '#2e6670',
    },
    tailUp: 0.3, fuzz: true, armScale: 1.35, armUp: 0.1, bigClaws: true, clawLen: 10,
    armBend: 1, armSwipe: true, armAndJaw: true, clawSecond: true, humpLow: true,
    snoutW: 0.22, snoutMidW: 0.44, pattern: 'streak',
  },
  tamery: {
    // THE DESERT'S APEX: Poekilopleuron's barrel body and short beam-thick
    // arms, grown to Tyrannotitan's size — but wearing Neovenator's head:
    // the long lean allosauroid skull with its low brow ridges (clade
    // 'allosaur', neove's snout). Sun-bleached ochre with dark rust bars.
    name: 'Tameryraptor', full: 'Tameryraptor markgrafi', diet: 'carn', biped: true, scale: 1.42,
    L: { body: [60, 23], tail: [62, 9], neckLen: 12, neckAng: 0.32, head: [28, 13], leg: [28, 7.5] },
    col: {
      top: '#7a5430', mid: '#b08250', belly: '#ecdcb6', line: '#22140a',
      acc: '#b8402a', eye: '#f0cc58', pat: '#4e2e18', shade: '#946a40',
    },
    // armScale 0.79 at scale 1.42 = Poekilopleuron's exact arms (0.75 at 1.5)
    tailUp: 0.26, browRidge: true, armScale: 0.79, armUp: 0.06,
    bigClaws: true, clawLen: 5.5, armBend: 1, armThick: 1.7, armSwipe: true, armAndJaw: true,
    snoutW: 0.2, snoutMidW: 0.46, pattern: 'stripes',
  },
  procomp: {
    // THE DESERT'S FIRST PLAYABLE: a miniature coelophysoid — the same lean
    // frame at half the size, with a slimmer, longer head for its body, and
    // feathered from hatching. Runs with its own kind, and never tires
    name: 'Procompsognathus', full: 'Procompsognathus triassicus', diet: 'carn', biped: true, scale: 0.5,
    L: { body: [26, 10], tail: [36, 4], neckLen: 12, neckAng: 0.75, head: [13, 5.4], leg: [17, 3.6] },
    col: {
      top: '#7a6a44', mid: '#b8a06a', belly: '#f0e6c8', line: '#302410',
      acc: '#d0662e', eye: '#e8c25a', pat: '#5a4a2a', shade: '#9a8454',
    },
    tailUp: 0.32, fuzz: true, featherCoat: true, snoutW: 0.17, neckArc: 0.12, pattern: 'stripes',
  },
  homalo: {
    // the desert's second rung: a pachycephalosaur with a FLAT dome — a thick
    // table of bone on the skull instead of Prenocephale's high crown. Between
    // the two coelophysoids in size, a pack animal, and its pounce lands
    // skull-first hard enough to break bones
    name: 'Homalocephale', full: 'Homalocephale calathocercos', diet: 'herb', biped: true, scale: 0.68,
    L: { body: [30, 15], tail: [30, 6], neckLen: 8, neckAng: 0.35, head: [13, 8.5], leg: [20, 5] },
    col: {
      top: '#8a5a3a', mid: '#c08a5a', belly: '#f0e2c4', line: '#3a2210',
      acc: '#e8dcc0', eye: '#3f3116', pat: '#6a4028', shade: '#a67448',
    },
    tailUp: 0.3, headButt: true, flatDome: true, snoutW: 0.3, snoutMidW: 0.5, pattern: 'dapple',
  },
  regali: {
    // THE CROWNED WALL: the desert's last rung before the apex fork. A
    // centrosaur-built ceratopsian whose frill margin carries a CROWN of great
    // pentagonal plates (crownFrill), one tall nose horn and only nubs for
    // brow horns. A brick-red display patch on a sand-coloured shield
    name: 'Regaliceratops', full: 'Regaliceratops peterhewsi', diet: 'herb', biped: false, scale: 1.18,
    L: { body: [56, 29], tail: [27, 9.5], neckLen: 6, neckAng: 0.15, head: [24, 15], leg: [16.5, 8] },
    col: {
      top: '#8a5a30', mid: '#c89a5a', belly: '#f2e2bc', line: '#2e180a',
      acc: '#a84e2e', eye: '#3a2412', pat: '#6a3a1c', shade: '#a87a46',
    },
    tailUp: 0.1, frill: 'plain', crownFrill: true, frillMul: 1.08, noseHorn: 1.25, headButt: true, pattern: 'band',
  },
  yunmeng: {
    // THE GIANT OF THE RED SAND: a euhelopodid at Nivalotitan's scale — the
    // shoulders stand above the hips, the long neck is carried high (not
    // the frozen giant's tower: a crane's reach, out and up into the
    // canopy), the tail is short and heavy. Rust saddle over ochre flanks.
    // Elders (o.scar) wear a pale claw-rake across the eye
    name: 'Yunmenglong', full: 'Yunmenglong ruyangensis', diet: 'herb', biped: false, scale: 2.15,
    L: { body: [80, 36], tail: [50, 11.5], neckLen: 84, neckAng: 1.02, head: [13.5, 8.5], leg: [34, 12] },
    col: {
      top: '#7a4426', mid: '#b98250', belly: '#f0dcb4', line: '#2a160a',
      acc: '#d9a05a', eye: '#3a2a14', pat: '#58301a', shade: '#9a6a3e',
    },
    tailUp: 0.26, neckW: 0.8, neckArc: 0.1, sauroHead: true, beak: false, foreLift: 0.5, chest: 1.15, shFwd: 0.05,
    neckGrow: true, snoutW: 0.44, snoutMidW: 0.58, highBrowse: true, tailWeapon: true, pattern: 'band',
    headOutOfReach: true,   // no hit circles on the head or neck (entities.js hitZonesOf)
  },
  aegisu: {
    // THE GUARDIAN OF THE GIANTS' CRADLE: the shieldcroc — a flat, broad
    // skull with a raised boss of bone over the eyes (shieldSkull), on a
    // body bigger than anything else in the water. Underwater it is a
    // ghost; ashore, a slab of armoured mud
    name: 'Aegisuchus', full: 'Aegisuchus witmeri', diet: 'carn', biped: false, scale: 2.0,
    L: { body: [60, 18], tail: [56, 10], neckLen: 5, neckAng: 0.08, head: [26, 8], leg: [7, 4.5] },
    col: {
      top: '#3e3a2a', mid: '#6a6448', belly: '#d2ccaa', line: '#16140c',
      acc: '#6e6440', eye: '#c8d070', pat: '#2a281c', shade: '#555038',
    },
    tailUp: 0.04, scutes: true, shieldSkull: true, pattern: 'band', ghostWater: true,
  },
  // ---- the hadrosaurs of the desert: seven, no two alike ----
  willina: {
    // the biggest: a barge of a saurolophine, long low skull, deep tail
    name: 'Willinakaqe', full: 'Willinakaqe salitralensis', diet: 'herb', biped: false, scale: 1.45,
    L: { body: [52, 28], tail: [52, 12], neckLen: 14, neckAng: 0.5, head: [21, 9], leg: [26, 8] },
    col: { top: '#5a4c36', mid: '#8c7a5a', belly: '#e6dcc4', line: '#241c10', acc: '#b89060', eye: '#3a2e1c', pat: '#43382a', shade: '#726048' },
    tailUp: 0.2, armScale: 1.3, arch: 1, forageQuad: true, tailWeapon: true, duckbill: true, pattern: 'band',
  },
  bonaparte: {
    // robust and short-tailed, a rise over the hips — the survivor
    name: 'Bonapartesaurus', full: 'Bonapartesaurus rionegrensis', diet: 'herb', biped: false, scale: 1.3,
    L: { body: [48, 27], tail: [40, 10], neckLen: 13, neckAng: 0.5, head: [18, 9], leg: [25, 7.5] },
    col: { top: '#6a5a3a', mid: '#a08a5c', belly: '#ece2c8', line: '#2a2010', acc: '#c47a3a', eye: '#3a2e1c', pat: '#4e4028', shade: '#82704a' },
    tailUp: 0.22, armScale: 1.25, arch: 1, humpLow: true, forageQuad: true, tailWeapon: true, duckbill: true, pattern: 'dapple',
  },
  huallas: {
    // slender, long-necked, a Roman nose — the kritosaur
    name: 'Huallasaurus', full: 'Huallasaurus australis', diet: 'herb', biped: false, scale: 1.1,
    L: { body: [44, 23], tail: [46, 9], neckLen: 17, neckAng: 0.55, head: [18, 8.5], leg: [25, 6.2] },
    col: { top: '#4a6a3a', mid: '#7c9a58', belly: '#e4e8c4', line: '#1c2a14', acc: '#d0a040', eye: '#3a2e1c', pat: '#3a5030', shade: '#648048' },
    tailUp: 0.26, armScale: 1.2, arch: 1, skullArch: true, forageQuad: true, tailWeapon: true, duckbill: true, pattern: 'stripes',
  },
  kelumapu: {
    // mid-sized, with a tail as deep as its body — the swimmer of the seven
    name: 'Kelumapusaura', full: 'Kelumapusaura machi', diet: 'herb', biped: false, scale: 1.05,
    L: { body: [44, 24], tail: [50, 13], neckLen: 13, neckAng: 0.48, head: [17, 8.5], leg: [23, 6.5] },
    col: { top: '#3e5a5a', mid: '#6a8c88', belly: '#dce8e0', line: '#142222', acc: '#c8b060', eye: '#3a2e1c', pat: '#2e4644', shade: '#567472' },
    tailUp: 0.18, armScale: 1.2, arch: 1, forageQuad: true, tailWeapon: true, duckbill: true, paddleTail: true, pattern: 'band',
  },
  gilmoreo: {
    // the basal one: longer arms, more upright, a beak instead of a bill
    name: 'Gilmoreosaurus', full: 'Gilmoreosaurus mongoliensis', diet: 'herb', biped: false, scale: 1.1,
    L: { body: [42, 22], tail: [44, 9], neckLen: 14, neckAng: 0.6, head: [16, 8], leg: [25, 6] },
    col: { top: '#7a5a3a', mid: '#b08a5c', belly: '#f0e4cc', line: '#2e1e10', acc: '#c8b090', eye: '#3a2e1c', pat: '#5a4028', shade: '#94724a' },
    tailUp: 0.28, armScale: 1.4, arch: 0.6, foreLift: 0.12, forageQuad: true, tailWeapon: true, pattern: 'dapple',
  },
  bactro: {
    // stocky, short-legged, a low ridge of tall spines down the back
    name: 'Bactrosaurus', full: 'Bactrosaurus johnsoni', diet: 'herb', biped: false, scale: 0.9,
    L: { body: [42, 24], tail: [40, 9], neckLen: 11, neckAng: 0.45, head: [15, 8], leg: [18, 6.5] },
    col: { top: '#5c5040', mid: '#8e8066', belly: '#e8e0cc', line: '#241e14', acc: '#b09060', eye: '#3a2e1c', pat: '#463c30', shade: '#766850' },
    tailUp: 0.22, armScale: 1.3, arch: 1, ridge: true, forageQuad: true, tailWeapon: true, pattern: 'band',
  },
  plesio: {
    // the dune runner: light, long-legged, the one that lives out on the sand
    name: 'Plesiohadros', full: 'Plesiohadros djadokhtaensis', diet: 'herb', biped: false, scale: 1.0,
    L: { body: [40, 20], tail: [44, 8], neckLen: 14, neckAng: 0.55, head: [16, 7.5], leg: [28, 5.5] },
    col: { top: '#a88a5a', mid: '#d0b47e', belly: '#f6eedc', line: '#3a2a14', acc: '#c07a3a', eye: '#3a2e1c', pat: '#86683e', shade: '#b89a68' },
    tailUp: 0.28, armScale: 1.2, arch: 1, forageQuad: true, tailWeapon: true, duckbill: true, pattern: 'streak',
  },
  // ---- the two land theropods ----
  deltadro: {
    // the sprinter: absurdly long legs on a light frame, a small head on a
    // long neck — built to run down the ostrich herds on open sand
    name: 'Deltadromeus', full: 'Deltadromeus agilis', diet: 'carn', biped: true, scale: 1.15,
    L: { body: [40, 16], tail: [50, 6], neckLen: 14, neckAng: 0.5, head: [15, 7.5], leg: [36, 5] },
    col: { top: '#6a4a34', mid: '#a67e5c', belly: '#ecdcc0', line: '#2c1a0e', acc: '#d0522a', eye: '#e8c25a', pat: '#4e3422', shade: '#8a6648' },
    tailUp: 0.3, fuzz: true, snoutW: 0.2, mtMul: 1.4, pattern: 'streak',
  },
  eocarch: {
    // "fierce-eye": a heavy carcharodontosaur with great bony brow bosses
    // over the eyes — the belt's ambush killer at the waterside
    name: 'Eocarcharia', full: 'Eocarcharia dinops', diet: 'carn', biped: true, scale: 1.5,
    L: { body: [56, 26], tail: [56, 10], neckLen: 11, neckAng: 0.32, head: [26, 14], leg: [26, 8] },
    col: { top: '#3e3a44', mid: '#6e6672', belly: '#d8d0c8', line: '#181418', acc: '#b03a2e', eye: '#f0b448', pat: '#2c2830', shade: '#565060' },
    tailUp: 0.28, browRidge: true, skullArch: true, armScale: 0.65, snoutW: 0.3, snoutMidW: 0.5, pattern: 'stripes',
  },
  suchos: {
    // the river's theropod: a croc-snouted spinosaurid, low and long, that
    // fishes the channels and takes anything that comes down to drink
    name: 'Suchosaurus', full: 'Suchosaurus cultridens', diet: 'carn', biped: true, scale: 1.2,
    L: { body: [50, 22], tail: [58, 8], neckLen: 11, neckAng: 0.2, head: [26, 9], leg: [20, 6.5] },
    col: { top: '#465a3c', mid: '#748a5c', belly: '#e0e0b8', line: '#1a2414', acc: '#c8862e', eye: '#e8c25a', pat: '#324430', shade: '#5e744c' },
    tailUp: 0.18, armScale: 1.3, ridge: true, paddleTail: true, crocTeeth: true, nostrilBack: true, snoutW: 0.4, snoutMidW: 0.48, pattern: 'stripes',
  },
  // ---------------- THE DEATH DESERT ----------------
  // six raptors, six ornithomimosaurs, one ribbon-tail — the Gobi's dune animals
  shri: {
    name: 'Shri', full: 'Shri devi', diet: 'carn', biped: true, scale: 0.6,
    L: { body: [26, 12], tail: [34, 4.5], neckLen: 9, neckAng: 0.5, head: [12.5, 7.5], leg: [19, 4] },
    col: { top: '#8a5a34', mid: '#c49262', belly: '#efe3c8', line: '#3a2410', acc: '#d0662e', eye: '#e8c25a', pat: '#6a3e22', shade: '#a67a4e' },
    tailUp: 0.32, fuzz: true, plume: true, pattern: 'stripes',
  },
  kuru: {
    name: 'Kuru', full: 'Kuru kulla', diet: 'carn', biped: true, scale: 0.68,
    L: { body: [28, 13], tail: [36, 5], neckLen: 10, neckAng: 0.5, head: [13.5, 8], leg: [20, 4.4] },
    col: { top: '#5a4a3c', mid: '#8c7a62', belly: '#e6dcc4', line: '#2a2018', acc: '#c04a2e', eye: '#e8c25a', pat: '#463628', shade: '#74644e' },
    tailUp: 0.32, fuzz: true, plume: true, pattern: 'mask',
  },
  tsaagan: {
    name: 'Tsaagan', full: 'Tsaagan mangas', diet: 'carn', biped: true, scale: 0.64,
    L: { body: [27, 12], tail: [36, 4.6], neckLen: 10, neckAng: 0.48, head: [14, 7.5], leg: [20, 4.2] },
    col: { top: '#c4b49a', mid: '#e0d2b4', belly: '#f6f0e0', line: '#4a3e2c', acc: '#b8483a', eye: '#3a2e1c', pat: '#a08a68', shade: '#c8b898' },
    tailUp: 0.32, fuzz: true, plume: true, pattern: 'dapple',
  },
  mahakala: {
    name: 'Mahakala', full: 'Mahakala omnogovae', diet: 'carn', biped: true, scale: 0.38,
    L: { body: [18, 8], tail: [26, 3.2], neckLen: 7, neckAng: 0.55, head: [9, 5.6], leg: [14, 3] },
    col: { top: '#3a3230', mid: '#66585a', belly: '#d4c8bc', line: '#1c1614', acc: '#e07a2a', eye: '#f0b448', pat: '#2a2220', shade: '#524648' },
    tailUp: 0.3, fuzz: true, plume: true, bigEye: 1.2, pattern: 'streak',
  },
  luanchuan: {
    name: 'Luanchuanraptor', full: 'Luanchuanraptor henanensis', diet: 'carn', biped: true, scale: 0.56,
    L: { body: [25, 11], tail: [33, 4.2], neckLen: 9, neckAng: 0.5, head: [12, 7], leg: [19, 3.8] },
    col: { top: '#6a5a2e', mid: '#a4924e', belly: '#ece4c4', line: '#2e2610', acc: '#d48a2a', eye: '#e8c25a', pat: '#52441e', shade: '#8a7a40' },
    tailUp: 0.32, fuzz: true, plume: true, pattern: 'stripes',
  },
  adasaurus: {
    name: 'Adasaurus', full: 'Adasaurus mongoliensis', diet: 'carn', biped: true, scale: 0.6,
    L: { body: [26, 12], tail: [34, 4.6], neckLen: 9, neckAng: 0.5, head: [12.5, 7.6], leg: [19, 4] },
    col: { top: '#7a3e2a', mid: '#b06a48', belly: '#ecd8bc', line: '#341a10', acc: '#e8a040', eye: '#e8c25a', pat: '#5c2c1c', shade: '#96563a' },
    tailUp: 0.32, fuzz: true, plume: true, pattern: 'dapple',
  },
  garudi: {
    name: 'Garudimimus', full: 'Garudimimus brevipes', diet: 'omni', biped: true, scale: 0.86,
    L: { body: [30, 16], tail: [26, 4.2], neckLen: 17, neckAng: 0.98, head: [10, 6.4], leg: [26, 4.2] },
    col: { top: '#7a6a4a', mid: '#a89a74', belly: '#f0ebda', line: '#2e2818', acc: '#c8862e', eye: '#3a3020', pat: '#5e5038', shade: '#8e8060' },
    tailUp: 0.26, plume: true, casque: true, pattern: 'streak',
  },
  harpy: {
    name: 'Harpymimus', full: 'Harpymimus okladnikovi', diet: 'omni', biped: true, scale: 0.8,
    L: { body: [28, 15], tail: [26, 4], neckLen: 16, neckAng: 0.95, head: [10.5, 6], leg: [25, 4] },
    col: { top: '#8c6a48', mid: '#b89a70', belly: '#f2e8d2', line: '#342614', acc: '#a04c2e', eye: '#3a3020', pat: '#6a5034', shade: '#a08862' },
    tailUp: 0.26, plume: true, pattern: 'dapple',
  },
  sinorni: {
    name: 'Sinornithomimus', full: 'Sinornithomimus dongi', diet: 'omni', biped: true, scale: 0.78,
    L: { body: [28, 15], tail: [26, 4], neckLen: 18, neckAng: 1.0, head: [9.5, 6], leg: [27, 3.8] },
    col: { top: '#5e6a6e', mid: '#8e9a9c', belly: '#eef0e6', line: '#262c2e', acc: '#c9b78a', eye: '#3a3020', pat: '#4a5456', shade: '#78848a' },
    tailUp: 0.26, plume: true, pattern: 'streak',
  },
  kinnaree: {
    name: 'Kinnareemimus', full: 'Kinnareemimus khonkaenensis', diet: 'omni', biped: true, scale: 0.72,
    L: { body: [26, 14], tail: [24, 3.8], neckLen: 16, neckAng: 1.0, head: [9, 5.8], leg: [25, 3.6] },
    col: { top: '#6a7a4a', mid: '#9aa870', belly: '#eef0dc', line: '#2a3218', acc: '#d0b060', eye: '#3a3020', pat: '#4e5c36', shade: '#829060' },
    tailUp: 0.26, plume: true, pattern: 'dapple',
  },
  beishan: {
    name: 'Beishanlong', full: 'Beishanlong grandis', diet: 'omni', biped: true, scale: 1.25,
    L: { body: [34, 19], tail: [30, 5], neckLen: 20, neckAng: 0.95, head: [12, 7], leg: [30, 5.2] },
    col: { top: '#6a5a44', mid: '#9c8c6c', belly: '#f0eadc', line: '#2a2418', acc: '#b48a3a', eye: '#3a3020', pat: '#544634', shade: '#847458' },
    tailUp: 0.26, plume: true, pattern: 'streak',
  },
  aepyorni: {
    name: 'Aepyornithomimus', full: 'Aepyornithomimus tugrikinensis', diet: 'omni', biped: true, scale: 0.82,
    L: { body: [28, 15], tail: [26, 4], neckLen: 17, neckAng: 1.0, head: [10, 6.2], leg: [28, 4] },
    col: { top: '#b48a5a', mid: '#d8b484', belly: '#f8f0dc', line: '#3a2a16', acc: '#e0a050', eye: '#3a3020', pat: '#8c6a40', shade: '#c09c70' },
    tailUp: 0.26, plume: true, pattern: 'dapple',
  },
  epidex: {
    // the ribbon-tail: a sparrow of a thing with four long tail streamers —
    // the coelophysis' favourite meal
    name: 'Epidexipteryx', full: 'Epidexipteryx hui', diet: 'omni', biped: true, scale: 0.42,
    L: { body: [13, 6], tail: [9, 2.2], neckLen: 6, neckAng: 0.7, head: [7.5, 4.8], leg: [10, 2.2] },
    col: { top: '#4a3a30', mid: '#7a6250', belly: '#e8d8c4', line: '#22180f', acc: '#d8a030', eye: '#3a2e1c', pat: '#33261e', shade: '#5e4a3c' },
    tailUp: 0.35, fuzz: true, ribbonTail: true, bigEye: 1.3, pattern: 'streak',
  },
  lophos: {
    // the valley's frail assassin: a slender coelophysoid (a close cousin of
    // Liliensternus) — long legs, whip tail, narrow head, a lean wispy killer.
    // Charcoal slate with a blood-red flash: a warning nobody heeds in time
    name: 'Lophostropheus', full: 'Lophostropheus airelensis', diet: 'carn', biped: true, scale: 0.9,
    L: { body: [36, 14], tail: [46, 6], neckLen: 15, neckAng: 0.62, head: [15, 8], leg: [30, 4.5] },
    col: {
      top: '#38363f', mid: '#5f5a60', belly: '#cabfae', line: '#161519',
      acc: '#c2352a', eye: '#e8c25a', pat: '#242229', shade: '#4a4650',
    },
    tailUp: 0.3, fuzz: true, snoutW: 0.22, pattern: 'streak',
  },
  guanlong: {
    name: 'Guanlong', full: 'Guanlong wucaii', diet: 'carn', biped: true, scale: 0.62,
    L: { body: [26, 13], tail: [30, 5], neckLen: 9, neckAng: 0.5, head: [13, 8.5], leg: [18, 4] },
    col: {
      top: '#33353f', mid: '#575b68', belly: '#c9c3ae', line: '#14161e',
      acc: '#e07b28', eye: '#e8d878', pat: '#22242c', shade: '#454955',
    },
    tailUp: 0.3, fuzz: true, pattern: 'mask',
  },
  moros: {
    name: 'Moros', full: 'Moros intrepidus', diet: 'carn', biped: true, scale: 0.85,
    L: { body: [34, 16], tail: [38, 6], neckLen: 11, neckAng: 0.45, head: [15, 9], leg: [26, 4.5] },
    col: {
      top: '#6b532c', mid: '#a98f58', belly: '#eadcb0', line: '#33270f',
      acc: '#8a6a38', eye: '#e8c25a', pat: '#55401e', shade: '#8d7546',
    },
    tailUp: 0.32, fuzz: true, pattern: 'stripes',
  },
  ornitho: {
    name: 'Ornithomimus', full: 'Ornithomimus', diet: 'omni', biped: true, scale: 0.8,
    L: { body: [28, 15], tail: [26, 4], neckLen: 18, neckAng: 1.0, head: [9.5, 6], leg: [28, 3.8] },
    col: {
      top: '#5f6370', mid: '#8e929e', belly: '#efede1', line: '#26282f',
      acc: '#c9b78a', eye: '#3a3020', pat: '#4a4d59', shade: '#787c88',
    },
    tailUp: 0.26, plume: true, pattern: 'streak',
  },
  scelido: {
    name: 'Scelidosaurus', full: 'Scelidosaurus', diet: 'herb', biped: false, scale: 0.85,
    L: { body: [46, 22], tail: [40, 9], neckLen: 9, neckAng: 0.28, head: [14.5, 10], leg: [15, 5.5] },
    col: {
      top: '#42482a', mid: '#6d7442', belly: '#c9c491', line: '#1c2010',
      acc: '#2f351c', eye: '#4a3c22', pat: '#565d33', shade: '#5a6136',
    },
    tailUp: 0.12, scutes: true, tailWeapon: true, pattern: 'band',
  },
  huayango: {
    name: 'Huayangosaurus', full: 'Huayangosaurus', diet: 'herb', biped: false, scale: 1.05,
    L: { body: [52, 26], tail: [46, 10], neckLen: 10, neckAng: 0.22, head: [11, 7.5], leg: [17, 6.5] },
    col: {
      top: '#6e3a22', mid: '#a25e38', belly: '#e2c494', line: '#2a1408',
      acc: '#dc9c3c', eye: '#4a3218', pat: '#7e4426', shade: '#8a4e2e',
    },
    tailUp: 0.16, plates: true, tailWeapon: true, pattern: 'dapple', foreLift: -0.12,
  },

  // ---------------- SKULL PRAIRIE ----------------
  ichthyo: {
    // spinosaurid: crocodile snout, two-lobed sail, strong arms, a swimmer —
    // low-slung on short legs, long paddle-tipped tail
    name: 'Ichthyovenator', full: 'Ichthyovenator laosensis', diet: 'carn', biped: true, scale: 1.05,
    L: { body: [48, 21], tail: [58, 8], neckLen: 11, neckAng: 0.22, head: [26, 9], leg: [18, 6.5] },
    col: {
      top: '#39625f', mid: '#65948c', belly: '#e8e4c0', line: '#182c2a',
      acc: '#d96a3a', eye: '#e8c25a', pat: '#2c4d4e', shade: '#547f78',
    },
    tailUp: 0.2, armScale: 1.35, sail: true, paddleTail: true, pattern: 'stripes',
  },
  qianzho: {
    // alioramin tyrannosaurid: the long-snouted "Pinocchio rex"
    name: 'Qianzhousaurus', full: 'Qianzhousaurus sinensis', diet: 'carn', biped: true, scale: 1.0,
    L: { body: [44, 22], tail: [48, 8], neckLen: 11, neckAng: 0.3, head: [25, 9.5], leg: [28, 7] },
    col: {
      top: '#6e3a2e', mid: '#a56a4a', belly: '#ead9b0', line: '#2c140c',
      acc: '#c8543a', eye: '#e8d878', pat: '#54291e', shade: '#8a5638',
    },
    tailUp: 0.3, fuzz: true, snoutBumps: true, armScale: 0.7, pattern: 'stripes',
  },
  scutello: {
    // little early thyreophoran: armored back, whip of a tail
    name: 'Scutellosaurus', full: 'Scutellosaurus lawleri', diet: 'herb', biped: true, scale: 0.7,
    L: { body: [34, 16], tail: [50, 5], neckLen: 8, neckAng: 0.35, head: [11, 7.5], leg: [16, 4.5] },
    col: {
      top: '#4c5530', mid: '#7a8248', belly: '#d9d8a8', line: '#20260f',
      acc: '#b0a678', eye: '#4a3a24', pat: '#5c6436', shade: '#666e3c',
    },
    tailUp: 0.22, scutes: true, armScale: 1.1, pattern: 'band',
  },
  troodon: {
    name: 'Troodon', full: 'Troodon formosus', diet: 'carn', biped: true, scale: 0.64,
    L: { body: [26, 12], tail: [32, 5], neckLen: 10, neckAng: 0.55, head: [12.5, 8], leg: [19, 4] },
    col: {
      top: '#4a5638', mid: '#77855c', belly: '#d8d2b0', line: '#1c2414',
      acc: '#c8783a', eye: '#e8d878', pat: '#33402a', shade: '#5f6c48',
    },
    tailUp: 0.32, fuzz: true, pattern: 'stripes',
  },
  eotyrannus: {
    name: 'Eotyrannus', full: 'Eotyrannus lengi', diet: 'carn', biped: true, scale: 0.92,
    L: { body: [40, 15], tail: [42, 6], neckLen: 11, neckAng: 0.4, head: [16, 9], leg: [27, 4.8] },
    col: {
      top: '#5c5644', mid: '#948a68', belly: '#ece0bc', line: '#2a2414',
      acc: '#8a6a38', eye: '#e8c25a', pat: '#453f2c', shade: '#7a7154',
    },
    tailUp: 0.3, fuzz: true, pattern: 'stripes',
  },
  grunos: {
    // fictional abelisaurid bruiser — slow, heavy, hunts everything
    name: 'Grunos', full: 'Grunos ferox (†imagined)', diet: 'carn', biped: true, scale: 1.02,
    L: { body: [46, 26], tail: [44, 9], neckLen: 8, neckAng: 0.16, head: [18, 15], leg: [23, 7.5] },
    col: {
      top: '#34363f', mid: '#5e626e', belly: '#c9c3ae', line: '#12141c',
      acc: '#b8352a', eye: '#e86a3a', pat: '#22242c', shade: '#4a4e58',
    },
    tailUp: 0.3, armScale: 0.45, hornBoss: true, pattern: 'mask',
  },
  archeo: {
    // fictional heterodontosaurid: tiny, tusked, quick
    name: 'Archeornithos', full: 'Archeornithos parvus (†imagined)', diet: 'herb', biped: true, scale: 0.5,
    L: { body: [22, 11], tail: [26, 4], neckLen: 8, neckAng: 0.5, head: [10, 7], leg: [15, 3.4] },
    col: {
      top: '#7a5a34', mid: '#b08a56', belly: '#eee2c2', line: '#33230f',
      acc: '#d8b46a', eye: '#3a2c18', pat: '#5c421f', shade: '#96754a',
    },
    tailUp: 0.28, fuzz: true, armScale: 1.1, tusks: true, pattern: 'dapple',
  },
  leaellyna: {
    // big-eyed, fuzzy, with a spectacular streaming tail
    name: 'Leaellynasaura', full: 'Leaellynasaura amicagraphica', diet: 'herb', biped: true, scale: 0.52,
    L: { body: [22, 12], tail: [58, 3.6], neckLen: 8, neckAng: 0.5, head: [10, 7], leg: [16, 3.5] },
    col: {
      top: '#6a4a30', mid: '#a3805c', belly: '#e8dcc0', line: '#2c1c0e',
      acc: '#8a5c3a', eye: '#3c2e1c', pat: '#4c3018', shade: '#8a6a4a',
    },
    tailUp: 0.42, fuzz: true, armScale: 1.05, bigEye: 1.35, pattern: 'dapple',
  },
  kosmo: {
    name: 'Kosmoceratops', full: 'Kosmoceratops richardsoni', diet: 'herb', biped: false, scale: 1.05,
    L: { body: [54, 28], tail: [30, 9], neckLen: 6, neckAng: 0.15, head: [24, 15], leg: [16, 7.5] },
    col: {
      top: '#5c4a2e', mid: '#8f7648', belly: '#dcc898', line: '#241a0c',
      acc: '#c87a4a', eye: '#4a3218', pat: '#6e5a36', shade: '#7a6540',
    },
    tailUp: 0.1, frill: true, headButt: true, pattern: 'dapple',
  },
  lepisosteus: {
    // gar — drawn by its own little fish renderer, not the dino engine
    name: 'Lepisosteus', full: 'Lepisosteus (gar)', diet: 'carn', biped: false, scale: 0.5, fish: true,
    L: { body: [26, 7], tail: [8, 3], neckLen: 1, neckAng: 0, head: [10, 4], leg: [4, 1] },
    // body peculiarity: one slim spindle, no neck or legs — hand-tuned hit zones
    hitZones: [{ dx: 9, dy: 0, r: 3 }, { dx: 0, dy: 0, r: 3.8 }, { dx: -9, dy: 0, r: 2.8 }],
    col: {
      top: '#465840', mid: '#77876a', belly: '#d8d8b8', line: '#222c1e',
      acc: '#b0b890', eye: '#2c2416', pat: '#3a4a36', shade: '#66765a',
    },
    tailUp: 0,
  },

  // ---------------- COASTAL SCRUBS ----------------
  megoro: {
    // imagined giant crocodilian: flat skull, armored back, a shadow offshore
    name: 'Megorontosuchus', full: 'Megorontosuchus (imagined)', diet: 'carn', biped: false, scale: 1.35,
    L: { body: [54, 17], tail: [52, 9], neckLen: 5, neckAng: 0.08, head: [26, 8], leg: [6.5, 4] },
    col: {
      top: '#3a4a30', mid: '#5c7046', belly: '#cfcfa0', line: '#141f10',
      acc: '#8aa050', eye: '#d8c860', pat: '#2c3a24', shade: '#4e6039',
    },
    tailUp: 0.04, scutes: true, pattern: 'band',
  },
  ugru: {
    // medium hadrosaur: herd animal with a heavyweight tail swing
    name: 'Ugrunaaluk', full: 'Ugrunaaluk kuukpikensis', diet: 'herb', biped: false, scale: 1.0,
    L: { body: [46, 26], tail: [46, 10], neckLen: 13, neckAng: 0.45, head: [19.5, 10], leg: [23, 6.5] },
    col: {
      top: '#4e5a2e', mid: '#7e8a48', belly: '#e2ddb0', line: '#1e2610',
      acc: '#c08a3c', eye: '#4a3c22', pat: '#3c4822', shade: '#68743c',
    },
    tailUp: 0.26, armScale: 1.2, arch: 1, forageQuad: true, tailWeapon: true, duckbill: true, pattern: 'band',
  },
  charono: {
    // huge tube-crested hadrosaur: lord of the beach, too big for crocodiles
    name: 'Charonosaurus', full: 'Charonosaurus jiayinensis', diet: 'herb', biped: false, scale: 1.4,
    L: { body: [56, 30], tail: [52, 11], neckLen: 13, neckAng: 0.5, head: [19, 10], leg: [26, 8] },
    col: {
      top: '#4c525e', mid: '#7c828e', belly: '#e5e2d0', line: '#1e222b',
      acc: '#b8683a', eye: '#4a3c26', pat: '#3a3f4a', shade: '#666c78',
    },
    tailUp: 0.22, armScale: 1.25, arch: 1, forageQuad: true, tailWeapon: true, tubeCrest: true, duckbill: true, pattern: 'stripes',
  },
  archaomim: {
    // imagined ornithomimid: ornitho's frame with real muscle and a mean kick
    name: 'Archaomimus', full: 'Archaomimus (imagined)', diet: 'omni', biped: true, scale: 0.88,
    L: { body: [30, 17], tail: [26, 4.5], neckLen: 17, neckAng: 0.95, head: [10, 6.5], leg: [26, 5.4] },
    col: {
      top: '#6e5a34', mid: '#a08a52', belly: '#efe8cc', line: '#2c2412',
      acc: '#c9a86a', eye: '#3a3020', pat: '#584828', shade: '#88744a',
    },
    tailUp: 0.26, plume: true, pattern: 'streak',
  },
  hesper: {
    // imagined azure raider: guanlong's build, blunter snout, no crest at all
    name: 'Hesperaptor', full: 'Hesperaptor (imagined)', diet: 'carn', biped: true, scale: 0.64,
    L: { body: [26, 13], tail: [34, 5], neckLen: 9, neckAng: 0.5, head: [12, 7.6], leg: [19, 4] },
    col: {
      top: '#28556e', mid: '#4788a2', belly: '#dcece6', line: '#102630',
      acc: '#84d8e8', eye: '#e8d878', pat: '#1c3f52', shade: '#3a7188',
    },
    tailUp: 0.3, fuzz: true, pattern: 'streak',
  },
  concav: {
    // hump-backed carcharodontosaur: swims, sprints, short-legged and low
    name: 'Concavenator', full: 'Concavenator corcovatus', diet: 'carn', biped: true, scale: 1.05,
    L: { body: [44, 23], tail: [42, 8], neckLen: 10, neckAng: 0.35, head: [17, 10], leg: [17, 6] },
    col: {
      top: '#7a4a28', mid: '#a87848', belly: '#e8d8ac', line: '#2c180a',
      acc: '#d8a038', eye: '#e8c25a', pat: '#5c3618', shade: '#8d6338',
    },
    tailUp: 0.3, armScale: 0.9, hump: true, pattern: 'dapple',
  },
  crista: {
    // baryonychine heavyweight: thick BLUNT muzzle (snoutW override — no
    // point on it anywhere), long paddle tail, low keeled ridge (no tall
    // sail — that's ichthyo's), stocky build. The shoreline tank.
    name: 'Cristatusaurus', full: 'Cristatusaurus lapparenti', diet: 'carn', biped: true, scale: 1.25,
    L: { body: [50, 26], tail: [58, 8], neckLen: 11, neckAng: 0.25, head: [28, 9.5], leg: [22, 7.5] },
    col: {
      top: '#4e4a2a', mid: '#7d7444', belly: '#e6e0b8', line: '#1e1c0e',
      acc: '#c9b06a', eye: '#e8a83a', pat: '#35331c', shade: '#68613a',
    },
    tailUp: 0.2, armScale: 1.3, ridge: true, paddleTail: true, snoutW: 0.42, snoutMidW: 0.5, pattern: 'stripes',
  },
  metria: {
    // the coast's playable hunter: storm-grey allosauroid with a low spine ridge
    name: 'Metriacanthosaurus', full: 'Metriacanthosaurus parkeri', diet: 'carn', biped: true, scale: 1.1,
    L: { body: [46, 24], tail: [46, 9], neckLen: 11, neckAng: 0.32, head: [19, 12], leg: [26, 7] },
    col: {
      top: '#474c58', mid: '#747a88', belly: '#dfdcca', line: '#191c24',
      acc: '#c86438', eye: '#e8c25a', pat: '#343846', shade: '#5e6472',
    },
    tailUp: 0.34, armScale: 0.8, ridge: true, pattern: 'stripes',
  },
  giganto: {
    // gigantspinosaurus: tiny head, huge swept shoulder spines, all thagomizer
    name: 'Gigantspinosaurus', full: 'Gigantspinosaurus sichuanensis', diet: 'herb', biped: false, scale: 1.2,
    L: { body: [56, 28], tail: [50, 11], neckLen: 10, neckAng: 0.2, head: [12, 8], leg: [18, 7] },
    col: {
      top: '#3e4a4e', mid: '#5f7276', belly: '#cfd4bc', line: '#161f22',
      acc: '#d8b04c', eye: '#4a3c22', pat: '#2c383c', shade: '#52646a',
    },
    tailUp: 0.14, plates: true, tailWeapon: true, shoulderSpine: true, pattern: 'dapple', foreLift: -0.12,
  },

  // ---------------- ASHFALL RIDGE ----------------
  tarbo: {
    // the tyrant of the ash: a mountain of charcoal and ember
    name: 'Tarbosaurus', full: 'Tarbosaurus bataar', diet: 'carn', biped: true, scale: 1.5,
    L: { body: [58, 30], tail: [56, 11], neckLen: 10, neckAng: 0.3, head: [27, 16], leg: [30, 9] },
    col: {
      top: '#33241e', mid: '#5c4034', belly: '#d8c4a4', line: '#160d09',
      acc: '#d84a26', eye: '#ffd23e', pat: '#241812', shade: '#4a332a',
    },
    tailUp: 0.32, snoutBumps: true, pattern: 'stripes', armScale: 0.42,
  },
  linhe: {
    // deep-cut dromaeosaur from Inner Mongolia — rusty, masked, always hunting
    name: 'Linheraptor', full: 'Linheraptor exquisitus', diet: 'carn', biped: true, scale: 0.62,
    L: { body: [26, 12], tail: [34, 4.5], neckLen: 9, neckAng: 0.45, head: [13, 7.5], leg: [19, 4.2] },
    col: {
      top: '#8a4226', mid: '#bd7444', belly: '#efdfba', line: '#331a0c',
      acc: '#e8cf9e', eye: '#e8d878', pat: '#4c2210', shade: '#a2603a',
    },
    tailUp: 0.34, fuzz: true, pattern: 'mask',
  },
  nothro: {
    // pot-bellied therizinosaurid held nearly upright — a short tail, a long
    // craning neck, and scythe claws that hang lower than its knees
    name: 'Nothronychus', full: 'Nothronychus mckinleyi', diet: 'herb', biped: true, scale: 1.3,
    L: { body: [40, 31], tail: [28, 8.5], neckLen: 20, neckAng: 1.0, head: [11, 7], leg: [24, 7] },
    col: {
      top: '#7a5a30', mid: '#a8875a', belly: '#f0e6c4', line: '#33240e',
      acc: '#ece2ce', eye: '#4a3c24', pat: '#5c3f20', shade: '#8f7248',
    },
    tailUp: 0.3, fuzz: true, armScale: 1.4, bigClaws: true, clawWeapon: true, pattern: 'dapple',
  },
  vulcano: {
    // VOLCANO TOOTH — a real dinosaur, dug from between two lava flows in
    // Zimbabwe. A basal sauropod: stockier and lower than the later giants,
    // deeper head (the real skull was never found — the ridge shaped ours),
    // hide like cooled basalt crust with ember seams still glowing in it
    name: 'Vulcanodon', full: 'Vulcanodon karibaensis', diet: 'herb', biped: false, scale: 1.45,
    L: { body: [56, 27], tail: [52, 10], neckLen: 23, neckAng: 0.64, head: [12.5, 8], leg: [24, 8.5] },
    col: {
      top: '#3c3a3c', mid: '#6b625c', belly: '#d9cfc0', line: '#171314',
      acc: '#d2622e', eye: '#e0b64e', pat: '#2a2628', shade: '#57504c',
    },
    tailUp: 0.24, tailWeapon: true, neckW: 0.62, neckArc: 0.05, sauroHead: true, beak: false,
    snoutW: 0.46, snoutMidW: 0.6, highBrowse: true, pattern: 'crackle',
  },
  shanag: {
    // the ash sparrow: a crow-sized basal dromaeosaur whose species name is
    // literally ASHILE. Soot-dark with the black cap its Buddhist-dancer
    // name promises, and one ember-orange flick in the plume
    name: 'Shanag', full: 'Shanag ashile', diet: 'carn', biped: true, scale: 0.4,
    L: { body: [16, 7], tail: [22, 3], neckLen: 6, neckAng: 0.5, head: [8.5, 5], leg: [12, 2.8] },
    col: {
      top: '#34303c', mid: '#6b6472', belly: '#d3cbc0', line: '#141218',
      acc: '#d2622e', eye: '#f0b448', pat: '#211d29', shade: '#544d5c',
    },
    tailUp: 0.4, fuzz: true, plume: true, bigEye: 1.3, pattern: 'mask',
  },
  preno: {
    // the battering ram: a pachycephalosaur — high dome of solid bone on a
    // sprinter's frame, a ring of knobs behind it, tail held stiff for the
    // charge. Dusty scrub-tan under a bone-bright crown
    name: 'Prenocephale', full: 'Prenocephale prenes', diet: 'herb', biped: true, scale: 0.85,
    L: { body: [30, 15], tail: [30, 6], neckLen: 8, neckAng: 0.35, head: [13, 9], leg: [20, 5] },
    col: {
      top: '#5f5138', mid: '#8d7a55', belly: '#e6dcc0', line: '#2b1e0e',
      acc: '#e6dabc', eye: '#3f3116', pat: '#463a22', shade: '#786849',
    },
    tailUp: 0.3, headButt: true, dome: true, snoutW: 0.3, snoutMidW: 0.5, pattern: 'dapple',
  },
  achillo: {
    // the cinder bear: Mongolia's heavyweight dromaeosaur — a raptor built
    // like a brawler, deep skull, deep chest, stocky legs. Burnt-maroon
    // with ember striping: a coal that learned to run
    name: 'Achillobator', full: 'Achillobator giganteus', diet: 'carn', biped: true, scale: 0.95,
    L: { body: [34, 17], tail: [38, 6.5], neckLen: 10, neckAng: 0.42, head: [16, 9.5], leg: [20, 5.5] },
    col: {
      top: '#4a2a22', mid: '#7c4a34', belly: '#e2cba6', line: '#1c0f0a',
      acc: '#e07a2e', eye: '#eed24e', pat: '#2e1812', shade: '#663c2c',
    },
    tailUp: 0.32, fuzz: true, plume: true, browRidge: true, pattern: 'stripes',
  },
  eshano: {
    // the Wall's shaggy climber: a VERY unique therizinosaur — held nearly
    // UPRIGHT on short stumpy legs, chest high, tail low, with short arms
    // ending in outsized scythe claws. A fat feathered pear on ice-picks.
    name: 'Eshanosaurus', full: 'Eshanosaurus deleensis', diet: 'herb', biped: true, scale: 0.9,
    L: { body: [29, 26], tail: [19, 7.5], neckLen: 15, neckAng: 1.3, head: [9.5, 6.2], leg: [14, 6] },
    col: {
      top: '#5c6672', mid: '#98a2ac', belly: '#eef2f5', line: '#232830',
      acc: '#d8e4ec', eye: '#e8c25a', pat: '#3f4854', shade: '#7a848e',
    },
    tailUp: 0.1, foreLift: 0.55, fuzz: true, armScale: 0.85, armUp: 0.2, bigClaws: true, clawLen: 12, clawWeapon: true, pattern: 'streak',
  },
  jianchang: {
    // eshano's little cousin: slender, rusty, half-upright — the babies climb
    name: 'Jianchangosaurus', full: 'Jianchangosaurus yixianensis', diet: 'herb', biped: true, scale: 0.72,
    L: { body: [26, 16], tail: [24, 5.5], neckLen: 13, neckAng: 0.9, head: [9, 6], leg: [19, 4.5] },
    col: {
      top: '#7a4a2e', mid: '#b08054', belly: '#f0e2c8', line: '#31200f',
      acc: '#e8d8c0', eye: '#e8c25a', pat: '#4a2c18', shade: '#8f6a44',
    },
    tailUp: 0.24, foreLift: 0.2, fuzz: true, armScale: 1.05, armUp: 0.1, bigClaws: true, clawLen: 8, clawWeapon: true, pattern: 'mask',
  },
  kunduro: {
    // THE SODDEN REACH'S WALL OF MEAT: a big flat-headed saurolophine from the
    // Amur floodplain — crestless, deep-tailed, built like a barge. Three
    // weapons and no bite: the tail whip, a head-butt, and the kick — it
    // rears onto its tail and throws both hind feet forward hard enough to
    // break bones. Deep river-purple over a lilac belly
    name: 'Kundurosaurus', full: 'Kundurosaurus nagornyi', diet: 'herb', biped: false, scale: 1.5,
    L: { body: [50, 27], tail: [46, 10], neckLen: 14, neckAng: 0.62, head: [17, 9], leg: [26, 8] },
    col: {
      top: '#4a2e5c', mid: '#7a5490', belly: '#e0d2e6', line: '#1c1024',
      acc: '#c98ad6', eye: '#3a2e1c', pat: '#36203f', shade: '#5f4272',
    },
    tailUp: 0.22, armScale: 1.3, arch: 1, forageQuad: true, tailWeapon: true, headButt: true, kick: true,
    duckbill: true, pattern: 'dapple',
  },
  kerbero: {
    // the polar edmontosaur-alike: huge, flat-headed, crestless — a wall of
    // warm meat the whole mountain huddles beside (carefully)
    name: 'Kerberosaurus', full: 'Kerberosaurus manakini', diet: 'herb', biped: false, scale: 1.35,
    L: { body: [46, 24], tail: [40, 8], neckLen: 15, neckAng: 0.7, head: [15, 8.5], leg: [26, 7] },
    col: {
      top: '#4e4a44', mid: '#8a8078', belly: '#e8e2d4', line: '#221e1a',
      acc: '#b8a890', eye: '#3c3222', pat: '#3a3630', shade: '#6e665e',
    },
    tailUp: 0.24, armScale: 1.25, arch: 1, forageQuad: true, tailWeapon: true, duckbill: true, pattern: 'band',
  },
  beipiao: {
    // the shaggiest thing on the mountain: a charcoal therizinosaur wearing
    // half a snowdrift, scythes tucked high like folded shears
    name: 'Beipiaosaurus', full: 'Beipiaosaurus inexpectus', diet: 'herb', biped: true, scale: 0.8,
    L: { body: [27, 20], tail: [18, 6.5], neckLen: 14, neckAng: 1.1, head: [9, 6], leg: [16, 5.5] },
    col: {
      top: '#38363c', mid: '#6a6870', belly: '#d8d4d8', line: '#1b191e',
      acc: '#cfc8bc', eye: '#e8c25a', pat: '#26242a', shade: '#54525a',
    },
    tailUp: 0.14, foreLift: 0.35, fuzz: true, armScale: 0.95, armUp: 0.15, bigClaws: true, clawLen: 10, clawWeapon: true, pattern: 'streak',
  },
  pectino: {
    // the scavenger gang: snow-white troodontids with sooty masks — you see
    // the dark eyes before you see the bird
    name: 'Pectinodon', full: 'Pectinodon bakkeri', diet: 'carn', biped: true, scale: 0.58,
    L: { body: [20, 10], tail: [22, 3.6], neckLen: 10, neckAng: 0.75, head: [9, 6], leg: [16, 3.2] },
    col: {
      top: '#c8ccd4', mid: '#e8eaee', belly: '#ffffff', line: '#26262c',
      acc: '#3a3a42', eye: '#e8d878', pat: '#8e929c', shade: '#b8bcc4',
    },
    tailUp: 0.32, fuzz: true, plume: true, pattern: 'mask',
  },
  nanuq: {
    // the polar tyrant: a compact white-and-slate TYRANNOSAURID — deep boxy
    // skull, blunt bone-crushing muzzle, rugose snout, stub arms — a fist in
    // a fur glove, built on the tarbosaurus pattern
    name: 'Nanuqsaurus', full: 'Nanuqsaurus hoglundi', diet: 'carn', biped: true, scale: 1.3,
    L: { body: [50, 24], tail: [50, 9], neckLen: 9, neckAng: 0.35, head: [24, 14], leg: [26, 7.5] },
    col: {
      top: '#5a6470', mid: '#c2ccd4', belly: '#f2f4f6', line: '#1e222a',
      acc: '#8a1f1a', eye: '#e8d878', pat: '#42484f', shade: '#98a2ac',
    },
    tailUp: 0.2, fuzz: true, snoutBumps: true, armScale: 0.42,
    snoutW: 0.42, snoutMidW: 0.55, pattern: 'mask',
  },
  nivarex: {
    // the end of the ladder: Tyrannotitan's mountain cousin — the same deep
    // shark-toothed skull and rugose brow bosses, but bigger, heavier, and
    // wrapped shoulder-to-tail in a deep brown feather blanket. The largest
    // carnivore on the whole mountain
    name: 'Nivarex', full: 'Nivarex carcharodon (imagined)', diet: 'carn', biped: true, scale: 1.7,
    L: { body: [62, 28], tail: [62, 10.5], neckLen: 12, neckAng: 0.3, head: [28, 14], leg: [27, 8.5] },
    col: {
      top: '#4e3a26', mid: '#7a5c3a', belly: '#e8dcc2', line: '#221408',
      acc: '#c8a86a', eye: '#e8c25a', pat: '#362416', shade: '#63492e',
    },
    tailUp: 0.3, fuzz: true, featherCoat: true, armScale: 0.6, browRidge: true, skullArch: true,
    snoutW: 0.19, snoutMidW: 0.52, pattern: 'stripes',
  },
  titanov: {
    // the titan-killer: a colossal bone-white theropod with a blood-red blade
    // crest — the only warm color on the whole mountain, and the last one
    // most things see. Built long and deep like the carcharodontosaurids
    name: 'Titanovenator', full: 'Titanovenator gelidus (imagined)', diet: 'carn', biped: true, scale: 1.6,
    L: { body: [58, 26], tail: [56, 10], neckLen: 12, neckAng: 0.35, head: [25, 13], leg: [27, 8] },
    col: {
      top: '#7a8494', mid: '#dfe6ec', belly: '#f8fafc', line: '#1a1e26',
      acc: '#b8231c', eye: '#e8d878', pat: '#525a66', shade: '#aab4be',
    },
    tailUp: 0.2, fuzz: true, fanCrest: 0.85, skullArch: true, pattern: 'streak',
  },
  korean: {
    // the snowball underfoot: a tiny round burrowing ornithopod, all fluff
    // and nerves — the bottom of every food chain on the mountain
    name: 'Koreanosaurus', full: 'Koreanosaurus boseongensis', diet: 'herb', biped: false, scale: 0.48,
    L: { body: [20, 12], tail: [14, 4], neckLen: 8, neckAng: 0.6, head: [8, 5.5], leg: [10, 3] },
    col: {
      top: '#8a7a66', mid: '#c4b6a2', belly: '#f4eee2', line: '#2e261c',
      acc: '#e8dcc8', eye: '#3a2e1e', pat: '#6e6052', shade: '#a89a86',
    },
    tailUp: 0.2, fuzz: true, bigEye: 1.35, forageQuad: true, pattern: 'band',
  },
  nivalo: {
    // THE FROZEN GIANT: the mountain's namesake, built to the PE Brachiosaurus
    // silhouette — towering shoulders on long forelimbs, the back plunging to
    // low hips, a NEAR-VERTICAL neck, a short high-held tail. A glacier on legs
    name: 'Nivalotitan', full: 'Nivalotitan vallis (imagined)', diet: 'herb', biped: false, scale: 2.1,
    // the neck IS the animal: 100 units at neckAng 1.35 rises ~97 — twice
    // the torso's whole keeled depth, and longer than the body itself.
    // neckGrow keeps hatchlings stubby; the tower is earned at Full Adult
    L: { body: [76, 34], tail: [44, 10], neckLen: 100, neckAng: 1.35, head: [13, 8], leg: [34, 11] },
    col: {
      top: '#4a5c74', mid: '#9fb4c8', belly: '#eef4fa', line: '#1c2430',
      acc: '#d8e8f4', eye: '#e8c25a', pat: '#3a4a5e', shade: '#7a90a6',
    },
    tailUp: 0.3, neckW: 0.78, neckArc: 0.12, sauroHead: true, beak: false, foreLift: 0.8, chest: 1.2, shFwd: 0.08,
    neckGrow: true, zoomOut: 0.28, snoutW: 0.42, snoutMidW: 0.56, highBrowse: true, tailWeapon: true, pattern: 'dapple',
  },
  // ---------------- THE GREAT MOORS OF MARTULISTH ----------------
  simo: {
    // the pug of the Cretaceous: absolutely tiny, quadrupedal, armored in
    // little scutes, and wearing the most adorable SQUARE face in the game —
    // a snub blunt muzzle that ends like a box
    name: 'Simosuchus', full: 'Simosuchus clarki', diet: 'herb', biped: false, scale: 0.55,
    L: { body: [23, 11], tail: [10, 4.5], neckLen: 6, neckAng: 0.35, head: [9.5, 7.5], leg: [9, 3.4] },
    col: {
      top: '#565c4e', mid: '#7e8468', belly: '#d8d4b8', line: '#22261a',
      acc: '#a6ac86', eye: '#362e18', pat: '#404638', shade: '#6a7056',
    },
    tailUp: 0.12, forageQuad: true, scutes: true, bigEye: 1.25,
    snoutW: 0.66, snoutMidW: 0.74, pattern: 'band',
  },
  korea: {
    // the horned swimmer: a protoceratops-grade frame with a DEEP finned
    // paddle tail — half ceratopsian, half oar
    name: 'Koreaceratops', full: 'Koreaceratops hwaseongensis', diet: 'herb', biped: false, scale: 0.68,
    L: { body: [30, 15], tail: [26, 7], neckLen: 6, neckAng: 0.2, head: [14, 10], leg: [11, 4.2] },
    col: {
      top: '#4a5658', mid: '#71807e', belly: '#d2d8c8', line: '#1c2426',
      acc: '#98b4a8', eye: '#3c3218', pat: '#38444a', shade: '#5c6a68',
    },
    tailUp: 0.2, frill: true, headButt: true, paddleTail: true, forageQuad: true, pattern: 'band',
  },
  sarco: {
    // the bone-breaker: a true ceratosaurid — deep barrel body slung LOW on
    // short heavy legs, a long skull, and the little paired horn bosses
    name: 'Sarcosaurus', full: 'Sarcosaurus woodi', diet: 'carn', biped: true, scale: 0.95,
    L: { body: [41, 23], tail: [46, 9], neckLen: 9, neckAng: 0.3, head: [21, 13], leg: [16.5, 6.5] },
    col: {
      top: '#5e5448', mid: '#8a7c68', belly: '#e0d6bc', line: '#241e14',
      acc: '#b8543a', eye: '#e8c25a', pat: '#453c30', shade: '#726656',
    },
    tailUp: 0.3, ceratoHorns: true, snoutW: 0.3, snoutMidW: 0.52, pattern: 'stripes',
  },
  drypto: {
    // the long tyrant: everything about it STRETCHED — a low lengthened
    // skull on a lengthened frame, big grasping arms, mist-grey over bone
    name: 'Dryptosaurus', full: 'Dryptosaurus aquilunguis', diet: 'carn', biped: true, scale: 1.45,
    L: { body: [64, 24], tail: [58, 9.5], neckLen: 13, neckAng: 0.32, head: [30, 12], leg: [28, 7.5] },
    col: {
      top: '#4e5258', mid: '#7a7e82', belly: '#e2e0d2', line: '#1c1e22',
      acc: '#9a4a3a', eye: '#e8d878', pat: '#3a3e44', shade: '#65696e',
    },
    tailUp: 0.26, armScale: 0.85, fuzz: true, snoutW: 0.24, snoutMidW: 0.48, pattern: 'streak',
  },
  gastonia: {
    // the fortress: a HORIZONTAL OVAL of a body slung low on short legs,
    // visible armor scutes all over, an ankylosaurid box of a head, swept
    // shoulder spikes that grow with it, and a long spiked tail — no club,
    // the whole tail is the argument
    name: 'Gastonia', full: 'Gastonia burgei', diet: 'herb', biped: false, scale: 1.15,
    L: { body: [56, 24], tail: [50, 9], neckLen: 7, neckAng: 0.15, head: [15, 10], leg: [12, 5.5] },
    col: {
      top: '#4c5044', mid: '#767a62', belly: '#ccc8ac', line: '#1e2018',
      acc: '#b0a878', eye: '#3c3018', pat: '#363a2e', shade: '#626650',
    },
    tailUp: 0.12, scutes: true, shoulderSpine: true, tailWeapon: true,
    snoutW: 0.5, snoutMidW: 0.62, pattern: 'band',
  },
  gracili: {
    // the mist-pack: spindly microraptorine ghosts, all legs and tail
    name: 'Graciliraptor', full: 'Graciliraptor lujiatunensis', diet: 'carn', biped: true, scale: 0.5,
    L: { body: [20, 9], tail: [24, 3.5], neckLen: 7, neckAng: 0.55, head: [9, 6], leg: [14, 3] },
    col: {
      top: '#565060', mid: '#7e7888', belly: '#d8d4dc', line: '#201c26',
      acc: '#a89ab8', eye: '#e8d878', pat: '#403a4c', shade: '#686274',
    },
    tailUp: 0.3, fuzz: true, plume: true, pattern: 'mask',
  },
  telmato: {
    // the marsh dwarf: a small plain crestless hadrosaur, herd prey
    name: 'Telmatosaurus', full: 'Telmatosaurus transsylvanicus', diet: 'herb', biped: false, scale: 0.85,
    L: { body: [40, 22], tail: [38, 8.5], neckLen: 11, neckAng: 0.45, head: [16, 9], leg: [19, 5.5] },
    col: {
      top: '#5a6050', mid: '#868c74', belly: '#e0dcc4', line: '#242a1e',
      acc: '#a8845c', eye: '#4a3c22', pat: '#454c3c', shade: '#707660',
    },
    tailUp: 0.24, armScale: 1.15, arch: 1, forageQuad: true, tailWeapon: true, duckbill: true, pattern: 'band',
  },
  tanius: {
    // the flat-head: a sturdy plain heavyweight of the herds
    name: 'Tanius', full: 'Tanius sinensis', diet: 'herb', biped: false, scale: 1.1,
    L: { body: [48, 27], tail: [46, 10], neckLen: 12, neckAng: 0.45, head: [19, 9.5], leg: [24, 7] },
    col: {
      top: '#4e5446', mid: '#7a8068', belly: '#dedac0', line: '#1e2418',
      acc: '#8c6c44', eye: '#4a3c22', pat: '#3c4234', shade: '#646a56',
    },
    tailUp: 0.26, armScale: 1.2, arch: 1, forageQuad: true, tailWeapon: true, duckbill: true, pattern: 'dapple',
  },
  secerno: {
    // the separated one: a mid duckbill wandering far from every kin
    name: 'Secernosaurus', full: 'Secernosaurus koerneri', diet: 'herb', biped: false, scale: 0.95,
    L: { body: [44, 24], tail: [42, 9], neckLen: 12, neckAng: 0.45, head: [17, 9], leg: [21, 6] },
    col: {
      top: '#5c5648', mid: '#8a8168', belly: '#e4dec2', line: '#26221a',
      acc: '#a08a54', eye: '#4a3c22', pat: '#484236', shade: '#726a56',
    },
    tailUp: 0.25, armScale: 1.15, arch: 1, forageQuad: true, tailWeapon: true, duckbill: true, pattern: 'band',
  },
  spiclypeus: {
    // the spiked shield: frill blades jutting sideways and curling — a
    // gnarled crown looming grey out of the mist
    name: 'Spiclypeus', full: 'Spiclypeus shipporum', diet: 'herb', biped: false, scale: 1.1,
    L: { body: [54, 28], tail: [30, 9], neckLen: 6, neckAng: 0.15, head: [24, 14.5], leg: [16, 7.5] },
    col: {
      top: '#565248', mid: '#807a6a', belly: '#d8d2ba', line: '#221e16',
      acc: '#b07a52', eye: '#4a3218', pat: '#443f34', shade: '#6a6456',
    },
    tailUp: 0.1, frill: true, headButt: true, pattern: 'dapple',
  },
  mercuri: {
    // the winged helm: elegant frill fins like the god's own hat
    name: 'Mercuriceratops', full: 'Mercuriceratops gemini', diet: 'herb', biped: false, scale: 1.0,
    L: { body: [50, 26], tail: [28, 8.5], neckLen: 6, neckAng: 0.15, head: [22, 13.5], leg: [15, 7] },
    col: {
      top: '#4c5254', mid: '#747c7e', belly: '#d6d8cc', line: '#1e2224',
      acc: '#92aab0', eye: '#4a3218', pat: '#3a4244', shade: '#5e6668',
    },
    tailUp: 0.1, frill: true, headButt: true, pattern: 'band',
  },
  coahuila: {
    // the horns: possibly the longest brow horns anything ever grew — and a
    // committed charge on the far end of them
    name: 'Coahuilaceratops', full: 'Coahuilaceratops magnacuerna', diet: 'herb', biped: false, scale: 1.25,
    L: { body: [58, 30], tail: [32, 10], neckLen: 7, neckAng: 0.15, head: [26, 15.5], leg: [17, 8] },
    col: {
      top: '#585044', mid: '#847862', belly: '#dcd4b8', line: '#241e14',
      acc: '#d0c49a', eye: '#4a3218', pat: '#463e30', shade: '#6e6452',
    },
    tailUp: 0.1, frill: true, headButt: true, longHorns: 1, pattern: 'dapple',
  },
  bravo: {
    // the vast frill: a huge poorly-known chasmosaurine — big everything
    name: 'Bravoceratops', full: 'Bravoceratops polyphemus', diet: 'herb', biped: false, scale: 1.35,
    L: { body: [60, 31], tail: [34, 10], neckLen: 7, neckAng: 0.15, head: [27, 16], leg: [18, 8.5] },
    col: {
      top: '#504c42', mid: '#7a745e', belly: '#d8d0b4', line: '#201c12',
      acc: '#b89468', eye: '#4a3218', pat: '#403a2c', shade: '#645e4c',
    },
    tailUp: 0.1, frill: true, headButt: true, pattern: 'band',
  },
  duria: {
    // the Dorset hunter: a heavy megalosaur the color of wet slate — the
    // moor's tireless, routless terror
    name: 'Duriavenator', full: 'Duriavenator hesperis', diet: 'carn', biped: true, scale: 1.35,
    L: { body: [54, 27], tail: [50, 10], neckLen: 11, neckAng: 0.32, head: [23, 13], leg: [25, 8] },
    col: {
      top: '#3e4448', mid: '#646c70', belly: '#d4d4c8', line: '#161c20',
      acc: '#8a5a3a', eye: '#e8d878', pat: '#2e3438', shade: '#525a5e',
    },
    tailUp: 0.3, snoutBumps: true, pattern: 'stripes',
  },
  ovi: {
    // crested egg thief: fast, nosy, first to every carcass
    name: 'Oviraptor', full: 'Oviraptor philoceratops', diet: 'omni', biped: true, scale: 0.72,
    L: { body: [24, 13], tail: [22, 4], neckLen: 12, neckAng: 0.8, head: [10, 7.5], leg: [18, 4] },
    col: {
      top: '#5c5450', mid: '#a89e90', belly: '#f0ead8', line: '#241f1c',
      acc: '#3e8ac2', eye: '#2c2416', pat: '#3c3630', shade: '#8a8074',
    },
    tailUp: 0.3, fuzz: true, armScale: 1.2, casque: true, plume: true, pattern: 'band',
  },
  shuv: {
    // a sparrow of a dinosaur — all legs and nerves
    name: 'Shuvuuia', full: 'Shuvuuia deserti', diet: 'omni', biped: true, scale: 0.5,
    L: { body: [18, 9], tail: [22, 3.2], neckLen: 9, neckAng: 0.6, head: [8, 5.5], leg: [14, 2.8] },
    col: {
      top: '#8a7a54', mid: '#b3a276', belly: '#efe6c8', line: '#3a301c',
      acc: '#c9b88a', eye: '#2c2416', pat: '#6a5c3e', shade: '#9c8c64',
    },
    tailUp: 0.3, fuzz: true, bigEye: 1.25, pattern: 'streak',
  },
  // ---------------- fish (all drawn by drawFish, keyed on fishKind) ----------------
  bassb: {
    // the lake's darting shadow: deep-bodied, dark-backed, harmless — and
    // surprisingly hard to actually kill
    name: 'Black-back Bass', full: 'black-back bass (imagined)', diet: 'carn', biped: false, scale: 0.42, fish: true, fishKind: 'bass',
    L: { body: [16, 9], tail: [6, 3], neckLen: 1, neckAng: 0, head: [5, 4], leg: [3, 1] },
    hitZones: [{ dx: 4, dy: 0, r: 3.2 }, { dx: -3, dy: 0, r: 3 }],
    col: {
      top: '#20293a', mid: '#5a6d7c', belly: '#d8dcd2', line: '#101722',
      acc: '#8fa3ae', eye: '#2c2416', pat: '#182130', shade: '#48586a',
    },
    tailUp: 0,
  },
  herrie: {
    // the coelacanth that rules the surf: slow, colossal for a fish, and its
    // tail slap is a real weapon. No easy catch.
    name: 'Herrietopus', full: 'Herrietopus (imagined)', diet: 'carn', biped: false, scale: 1.15, fish: true, fishKind: 'coel', tailWeapon: true,
    L: { body: [42, 12], tail: [16, 7], neckLen: 1, neckAng: 0, head: [12, 7], leg: [4, 1] },
    hitZones: [{ dx: 14, dy: 0, r: 5.5 }, { dx: 0, dy: 0, r: 6.5 }, { dx: -14, dy: 0, r: 5.5 }, { dx: -24, dy: 0, r: 4.5 }],
    col: {
      top: '#2c3c52', mid: '#4c5f7a', belly: '#b8c2cc', line: '#121c28',
      acc: '#e8ecf0', eye: '#d8c860', pat: '#1e2c40', shade: '#3e5068',
    },
    tailUp: 0,
  },
  scutelich: {
    // a little basking cruiser with a bony skull-shield: head hits glance
    // off — it just swims away
    name: 'Scutelocephalichthyus', full: 'Scutelocephalichthyus (imagined)', diet: 'carn', biped: false, scale: 0.6, fish: true, fishKind: 'shark',
    L: { body: [26, 8], tail: [9, 4], neckLen: 1, neckAng: 0, head: [8, 5], leg: [3, 1] },
    hitZones: [{ dx: 8, dy: 0, r: 3.4 }, { dx: 0, dy: 0, r: 3.6 }, { dx: -8, dy: 0, r: 2.8 }],
    col: {
      top: '#4a5560', mid: '#77828c', belly: '#dee2e0', line: '#1c232a',
      acc: '#cfd2c0', eye: '#20262c', pat: '#39434e', shade: '#636e78',
    },
    tailUp: 0,
  },
  pinaco: {
    // ankylosaur: a walking boulder with a hammer on the end
    name: 'Pinacosaurus', full: 'Pinacosaurus grangeri', diet: 'herb', biped: false, scale: 1.1,
    L: { body: [50, 24], tail: [42, 9], neckLen: 8, neckAng: 0.18, head: [14, 9], leg: [14, 6] },
    col: {
      top: '#4c4438', mid: '#7a6e58', belly: '#d0c4a4', line: '#201b14',
      acc: '#c9a86a', eye: '#3c3018', pat: '#3a342a', shade: '#665c48',
    },
    tailUp: 0.12, scutes: true, tailWeapon: true, tailClub: true, pattern: 'band',
  },

  // ---------------- LERTENTOUS DELTA ----------------
  magnapaulia: {
    // giant Mexican lambeosaurine: a wall of muscle that answers teeth with tail
    name: 'Magnapaulia', full: 'Magnapaulia laticaudus', diet: 'herb', biped: false, scale: 1.45,
    L: { body: [54, 30], tail: [52, 11], neckLen: 14, neckAng: 0.5, head: [19, 10], leg: [26, 8] },
    col: {
      top: '#6e4a30', mid: '#a2764a', belly: '#ecdcb4', line: '#2c1a0c',
      acc: '#c25438', eye: '#4a3c22', pat: '#54341c', shade: '#8a6440',
    },
    tailUp: 0.24, armScale: 1.25, arch: 1, forageQuad: true, tailWeapon: true, duckbill: true, fanCrest: 0.75, pattern: 'band',
  },
  panoplo: {
    // nodosaur: no club, no hurry — shoulder spikes and patience
    name: 'Panoplosaurus', full: 'Panoplosaurus mirus', diet: 'herb', biped: false, scale: 1.0,
    L: { body: [48, 22], tail: [34, 8], neckLen: 8, neckAng: 0.18, head: [14, 9.5], leg: [13, 5.5] },
    col: {
      top: '#4e4a34', mid: '#7d7654', belly: '#d6cca4', line: '#1e1c10',
      acc: '#cbb684', eye: '#3c3018', pat: '#3a3626', shade: '#686248',
    },
    tailUp: 0.1, scutes: true, shoulderSpine: true, pattern: 'band',
  },
  proto: {
    // the crested menace: knee-high, beaked, and absolutely furious
    name: 'Protoceratops', full: 'Protoceratops andrewsi', diet: 'herb', biped: false, scale: 0.62,
    L: { body: [28, 14], tail: [20, 6], neckLen: 6, neckAng: 0.2, head: [13, 9], leg: [11, 4] },
    col: {
      top: '#8a6438', mid: '#b8945c', belly: '#eee2c0', line: '#33230f',
      acc: '#c9703a', eye: '#4a3218', pat: '#6a4a26', shade: '#9c7c4a',
    },
    tailUp: 0.15, frill: 'plain', pattern: 'dapple',
  },
  atlas: {
    // the first sauropod in the game: leggy, dune-colored, and far too big
    // to argue with — the delta's walking mountain
    name: 'Atlasaurus', full: 'Atlasaurus imelakei', diet: 'herb', biped: false, scale: 1.9,
    L: { body: [66, 32], tail: [56, 11], neckLen: 36, neckAng: 0.7, head: [11, 7.5], leg: [30, 9] },
    col: {
      top: '#8a744a', mid: '#b59c68', belly: '#f0e6c6', line: '#332a12',
      acc: '#c9a86a', eye: '#3c3018', pat: '#6e5a36', shade: '#9c8656',
    },
    tailUp: 0.22, neckW: 0.58, neckArc: 0.05, sauroHead: true, beak: false, foreLift: 0.55,
    snoutW: 0.42, snoutMidW: 0.56, highBrowse: true, pattern: 'dapple',
  },
  dakota: {
    // big slate raptor: hunts in packs, and the pack fears nothing at all
    name: 'Dakotaraptor', full: 'Dakotaraptor steini', diet: 'carn', biped: true, scale: 0.78,
    L: { body: [32, 14], tail: [44, 5.5], neckLen: 10, neckAng: 0.5, head: [15, 8.5], leg: [23, 4.8] },
    col: {
      top: '#33383f', mid: '#5a6068', belly: '#dcd8ca', line: '#14181e',
      acc: '#e8e2d0', eye: '#e8d878', pat: '#22262c', shade: '#484e56',
    },
    tailUp: 0.34, fuzz: true, plume: true, pattern: 'streak',
  },
  yuty: {
    // the feathered tyrant: snow-buff coat, robust skull, a bite with a name
    name: 'Yutyrannus', full: 'Yutyrannus huali', diet: 'carn', biped: true, scale: 1.3,
    L: { body: [50, 26], tail: [48, 10], neckLen: 10, neckAng: 0.35, head: [23, 13.5], leg: [26, 7.5] },
    col: {
      top: '#8a7c62', mid: '#b3a486', belly: '#f0e8d2', line: '#33291a',
      acc: '#d88a3a', eye: '#e8c25a', pat: '#5c5240', shade: '#9c8e70',
    },
    tailUp: 0.3, fuzz: true, snoutBumps: true, pattern: 'stripes', armScale: 0.42,
  },
  oloro: {
    // 'titanic swan': the long-necked lambeosaurine with the fan crest —
    // the delta's answer to Charonosaurus
    name: 'Olorotitan', full: 'Olorotitan arharensis', diet: 'herb', biped: false, scale: 1.35,
    L: { body: [52, 28], tail: [50, 10.5], neckLen: 15, neckAng: 0.55, head: [18, 9.5], leg: [25, 7.5] },
    col: {
      top: '#46525c', mid: '#74828c', belly: '#e2e2d2', line: '#1a2228',
      acc: '#c24a44', eye: '#4a3c26', pat: '#343f48', shade: '#5f6c76',
    },
    tailUp: 0.24, armScale: 1.25, arch: 1, forageQuad: true, tailWeapon: true, duckbill: true, fanCrest: 1.25, pattern: 'stripes',
  },
  wuerho: {
    // massive flat-plated stegosaur: smacks with the tail, and — unusually
    // for its kind — will take a bite out of anything that stands at its face
    name: 'Wuerhosaurus', full: 'Wuerhosaurus homheni', diet: 'herb', biped: false, scale: 1.3,
    L: { body: [56, 26], tail: [48, 10], neckLen: 10, neckAng: 0.2, head: [11.5, 8], leg: [16, 6.5] },
    col: {
      top: '#4a4632', mid: '#767048', belly: '#d8d0a4', line: '#1c1a0e',
      acc: '#c9903c', eye: '#4a3c22', pat: '#35321f', shade: '#635e3c',
    },
    tailUp: 0.14, plates: true, plateMul: 0.55, tailWeapon: true, pattern: 'band', foreLift: -0.12,
  },
  sino: {
    // brick-red ceratopsian that answers threats at a dead run
    name: 'Sinoceratops', full: 'Sinoceratops zhuchengensis', diet: 'herb', biped: false, scale: 1.15,
    L: { body: [54, 28], tail: [26, 9], neckLen: 6, neckAng: 0.15, head: [23, 14.5], leg: [16, 7.5] },
    col: {
      top: '#6e3a28', mid: '#a2603c', belly: '#e6cc9c', line: '#2c140a',
      acc: '#7e4028', eye: '#4a3218', pat: '#54291a', shade: '#8a5232',
    },
    tailUp: 0.1, frill: 'plain', noseHorn: 1.3, headButt: true, pattern: 'dapple',
  },
  lourinha: {
    // Portuguese allosauroid: strong jaws, stronger grudge — its bite opens
    // wounds that do not close
    name: 'Lourinhanosaurus', full: 'Lourinhanosaurus antunesi', diet: 'carn', biped: true, scale: 1.15,
    L: { body: [46, 23], tail: [46, 9], neckLen: 11, neckAng: 0.32, head: [19, 11.5], leg: [26, 7] },
    col: {
      top: '#565232', mid: '#8a8452', belly: '#e8e0b8', line: '#242010',
      acc: '#c8443a', eye: '#e8c25a', pat: '#3e3a20', shade: '#746e44',
    },
    tailUp: 0.32, armScale: 0.85, pattern: 'stripes',
  },
  ichthyod: {
    // ICHTHYODECTES: Xiphactinus's smaller cousin — a silver torpedo with a
    // deeply forked tail and a bulldog face: the lower jaw juts up past the
    // snout, studded with fangs. The archipelago's barracuda
    name: 'Ichthyodectes', full: 'Ichthyodectes ctenodon', diet: 'carn', biped: false, scale: 0.75, fish: true, fishKind: 'xiph',
    L: { body: [38, 8], tail: [10, 4], neckLen: 1, neckAng: 0, head: [10, 5], leg: [3, 1] },
    hitZones: [{ dx: 14, dy: 0, r: 3.2 }, { dx: 2, dy: 0, r: 3.8 }, { dx: -12, dy: 0, r: 3 }],
    col: {
      top: '#2a4658', mid: '#8fa8b6', belly: '#eef3f2', line: '#0e1a22',
      acc: '#cfdde2', eye: '#e8c84a', pat: '#1c3242', shade: '#6a8494',
    },
    tailUp: 0,
  },
  onchop: {
    // the sawfish: a flattened cruiser with a toothed blade for a face.
    // Lethal, and permanently furious about something
    name: 'Onchopristis', full: 'Onchopristis numida', diet: 'carn', biped: false, scale: 1.05, fish: true, fishKind: 'saw',
    L: { body: [40, 9], tail: [12, 4], neckLen: 1, neckAng: 0, head: [14, 4], leg: [3, 1] },
    hitZones: [{ dx: 16, dy: 0, r: 3.5 }, { dx: 2, dy: 0, r: 4.2 }, { dx: -12, dy: 0, r: 3.2 }],
    col: {
      top: '#5c5a48', mid: '#8c8870', belly: '#e2ded0', line: '#26241a',
      acc: '#d8d2b8', eye: '#2c2416', pat: '#44422f', shade: '#767258',
    },
    tailUp: 0,
  },
  mawsonia: {
    // the greatest coelacanth that ever lived: a slab of the river given fins.
    // Slow, colossal, and very hard to convince of anything
    name: 'Mawsonia', full: 'Mawsonia gigas', diet: 'carn', biped: false, scale: 1.9, fish: true, fishKind: 'coel', tailWeapon: true,
    L: { body: [44, 13], tail: [17, 8], neckLen: 1, neckAng: 0, head: [13, 8], leg: [4, 1] },
    hitZones: [{ dx: 15, dy: 0, r: 6 }, { dx: 0, dy: 0, r: 7 }, { dx: -15, dy: 0, r: 6 }, { dx: -26, dy: 0, r: 5 }],
    col: {
      top: '#2c443c', mid: '#4c6a5c', belly: '#c2ccc0', line: '#12201a',
      acc: '#e8ece2', eye: '#d8c860', pat: '#1e332a', shade: '#3e584c',
    },
    tailUp: 0,
  },
  centro: {
    // the delta's starter tank: one great nose horn and no sense of retreat
    name: 'Centrosaurus', full: 'Centrosaurus apertus', diet: 'herb', biped: false, scale: 1.05,
    L: { body: [52, 26], tail: [28, 9], neckLen: 6, neckAng: 0.15, head: [22, 14], leg: [16, 7.5] },
    col: {
      top: '#6a4a2c', mid: '#9c7444', belly: '#e8d8ac', line: '#2a180a',
      acc: '#c9963c', eye: '#4a3218', pat: '#523618', shade: '#87643a',
    },
    tailUp: 0.1, frill: 'plain', noseHorn: 1.6, headButt: true, pattern: 'band',
  },
  loki: {
    // Centrosaurus, but cooler: midnight coat and the blade horns of Loki
    name: 'Lokiceratops', full: 'Lokiceratops rangiformis', diet: 'herb', biped: false, scale: 1.12,
    L: { body: [54, 28], tail: [30, 9], neckLen: 6, neckAng: 0.15, head: [23, 14.5], leg: [16.5, 7.8] },
    col: {
      top: '#333a4a', mid: '#586178', belly: '#dcdcd0', line: '#131722',
      acc: '#d8b45c', eye: '#e8c25a', pat: '#232936', shade: '#485064',
    },
    tailUp: 0.1, frill: 'plain', lokiHorns: true, headButt: true, pattern: 'stripes',
  },
  moro: {
    // the playable sauropod: sage-green, whip-tailed, and — eventually —
    // beyond nearly everything's appetite
    name: 'Morosaurus', full: 'Morosaurus impar', diet: 'herb', biped: false, scale: 1.75,
    L: { body: [62, 30], tail: [58, 11], neckLen: 26, neckAng: 0.6, head: [11.5, 8], leg: [26, 8.5] },
    col: {
      top: '#4c5c38', mid: '#7a8c58', belly: '#e6e6c0', line: '#1e2812',
      acc: '#a8b070', eye: '#3c3018', pat: '#3a4a28', shade: '#68794a',
    },
    tailUp: 0.24, tailWeapon: true, neckW: 0.62, neckArc: 0.05, sauroHead: true, beak: false,
    snoutW: 0.44, snoutMidW: 0.58, highBrowse: true, pattern: 'dapple',
  },
  spino: {
    // the undisputed apex, built to the Prior Extinction spinosaur: scaly
    // and crocodilian, M-shaped sail, upward-arcing neck with a throat
    // dewlap, its own skull (nasal crest, rosette snout, interlocking teeth,
    // far-back slit nostrils), thick tail base — and it fights with the
    // jaws AND the clawed arms together
    name: 'Sigilmassasaurus', full: 'Sigilmassasaurus brevicollis', diet: 'carn', biped: true, scale: 1.5,
    L: { body: [56, 25], tail: [64, 10], neckLen: 13, neckAng: 0.4, head: [30, 10], leg: [20, 7.5] },
    col: {
      top: '#3a4450', mid: '#647084', belly: '#ece4c4', line: '#161c26',
      acc: '#d84a30', eye: '#e8c25a', pat: '#28303e', shade: '#525e70',
    },
    tailUp: 0.2, armScale: 1.15, mSail: true, paddleTail: true, snoutW: 0.3, snoutMidW: 0.42,
    neckArc: 0.13, dewlap: true, crocTeeth: true, nostrilBack: true,
    bigClaws: true, clawLen: 6.5, armSwipe: true, armAndJaw: true, pattern: 'stripes',
  },
  omni: {
    // fast, strong, cheap: the working raptor of the delta islands
    name: 'Omniraptor', full: 'Omniraptor lertentous (imagined)', diet: 'carn', biped: true, scale: 0.95,
    L: { body: [36, 16], tail: [42, 6], neckLen: 11, neckAng: 0.45, head: [16, 9.5], leg: [24, 5.5] },
    col: {
      top: '#3c4c34', mid: '#647a52', belly: '#e4e0be', line: '#18220f',
      acc: '#d8b44a', eye: '#e8d878', pat: '#2a3822', shade: '#556848',
    },
    tailUp: 0.32, fuzz: true, plume: true, pattern: 'mask',
  },
  tyranno: {
    // carcharodontosaurid land apex, built to the Prior Extinction
    // Carcharodontosaurus likeness: a DEEP narrow shark-toothed skull under
    // heavy rugose brow bosses, low spine ridge, maroon and bone
    name: 'Tyrannotitan', full: 'Tyrannotitan chubutensis', diet: 'carn', biped: true, scale: 1.42,
    L: { body: [62, 28], tail: [64, 10], neckLen: 12, neckAng: 0.3, head: [30, 14], leg: [28, 8.5] },
    col: {
      top: '#5c2c24', mid: '#8a4a3a', belly: '#e8d4ae', line: '#26100c',
      acc: '#d8b48a', eye: '#e8c25a', pat: '#40201a', shade: '#763d30',
    },
    tailUp: 0.3, armScale: 0.6, browRidge: true, skullArch: true, snoutW: 0.19, snoutMidW: 0.52, pattern: 'stripes',
  },
  aardi: {
    // the son's own invention: a scruffy little burrow-raider — feather coat
    // over the whole upper body that stops dead at the bare belly, and a
    // great fox-brush of a tail
    name: 'Aardiraptor', full: 'Aardiraptor fossor (imagined)', diet: 'carn', biped: true, scale: 0.62,
    L: { body: [26, 13], tail: [26, 5], neckLen: 8, neckAng: 0.5, head: [11, 8], leg: [16, 4] },
    col: {
      top: '#6b4e2e', mid: '#9a7648', belly: '#e8dcbc', line: '#2a1c0e',
      acc: '#d8b878', eye: '#e8c25a', pat: '#4a3520', shade: '#7e6038',
    },
    tailUp: 0.34, fuzz: true, featherCoat: true, bushyTail: true, armScale: 0.9, pattern: 'mask',
  },
  eotrach: {
    // the oldest duckbill: tough, hardy, and built to outlast the delta
    name: 'Eotrachodon', full: 'Eotrachodon orientalis', diet: 'herb', biped: false, scale: 1.15,
    L: { body: [48, 27], tail: [46, 10], neckLen: 13, neckAng: 0.45, head: [18, 10], leg: [23, 7] },
    col: {
      top: '#5c5c30', mid: '#8f8c50', belly: '#e8e2b4', line: '#24240f',
      acc: '#c9a03c', eye: '#4a3c22', pat: '#454522', shade: '#787646',
    },
    tailUp: 0.24, armScale: 1.2, arch: 1, forageQuad: true, tailWeapon: true, duckbill: true, pattern: 'dapple',
  },
  // ---------------- THE SODDEN REACH ----------------
  buitre: {
    // the river ghost: a long light body on absurdly thin BLACK pin legs,
    // carrying a slender fish-trap of a snout. Feathered nose to tail-tip,
    // and that tail is nearly half the animal
    name: 'Buitreraptor', full: 'Buitreraptor gonzalezorum', diet: 'carn', biped: true, scale: 0.66,
    L: { body: [30, 11], tail: [46, 3.6], neckLen: 15, neckAng: 0.62, head: [19, 5.4], leg: [30, 2.2] },
    col: {
      top: '#3f4a52', mid: '#6d7f88', belly: '#d8dcd2', line: '#161c20',
      acc: '#c26a3a', eye: '#e0b64a', pat: '#2f3a42', shade: '#55656e',
    },
    tailUp: 0.3, fuzz: true, featherCoat: true, legCol: '#3a4750',   // dark stockings, but of the body's own slate — not black
    armScale: 1.2, armUp: 0.12, snoutW: 0.15, snoutMidW: 0.3, pattern: 'streak',
  },
  hypsi: {
    // the thicket mouse: a palmful of feathers on quick legs, huge eye, and
    // a little cropping beak — everything on the Reach wants to eat it
    name: 'Hypsilophodon', full: 'Hypsilophodon foxii', diet: 'herb', biped: true, scale: 0.5,
    L: { body: [22, 11], tail: [30, 3.4], neckLen: 7, neckAng: 0.5, head: [10, 6.2], leg: [17, 3.2] },
    col: {
      top: '#6b5a2e', mid: '#a8924e', belly: '#eee6c4', line: '#2a2210',
      acc: '#c9563c', eye: '#2e2414', pat: '#4d3f1c', shade: '#8c7840',
    },
    tailUp: 0.4, fuzz: true, armScale: 1.05, bigEye: 1.3, pattern: 'dapple',
  },
  adratik: {
    // the oldest stegosaur: a low spiked wall. Narrow plates all down the
    // spine, heavy shoulder spines, and a tail that ends in four spikes
    name: 'Adratiklit', full: 'Adratiklit boulahfa', diet: 'herb', biped: false, scale: 1.0,
    L: { body: [50, 25], tail: [46, 10], neckLen: 11, neckAng: 0.26, head: [12.5, 8], leg: [17, 6.5] },
    col: {
      top: '#4c5a36', mid: '#7d8c54', belly: '#ddd8ac', line: '#1e2412',
      acc: '#b8763c', eye: '#3a2e18', pat: '#3c4a28', shade: '#67764a',
    },
    tailUp: 0.16, plates: true, tailWeapon: true, shoulderSpine: true, pattern: 'band', foreLift: -0.12,
  },
  orkor: {
    // the last megaraptorid: long low skull, a stretched light frame, and
    // the hands — great hooked claws it leads every attack with
    name: 'Orkoraptor', full: 'Orkoraptor burkei', diet: 'carn', biped: true, scale: 1.05,
    L: { body: [44, 18], tail: [50, 7], neckLen: 13, neckAng: 0.36, head: [23, 9], leg: [27, 6] },
    col: {
      top: '#4a3f4e', mid: '#7d6f7c', belly: '#ddd0cc', line: '#1a1418',
      acc: '#c8863c', eye: '#e8c25a', pat: '#392f3c', shade: '#655a68',
    },
    tailUp: 0.3, fuzz: true, armScale: 1.35, armUp: 0.1, bigClaws: true, clawLen: 10,
    armBend: 1, armSwipe: true, armAndJaw: true, clawSecond: true, humpLow: true,
    snoutW: 0.22, snoutMidW: 0.44, pattern: 'streak',
  },
  neove: {
    // the quiet apex: an allosauroid built long and lean rather than heavy —
    // low brow ridges, a deep chest, and hands that work with the jaws
    name: 'Neovenator', full: 'Neovenator salerii', diet: 'carn', biped: true, scale: 1.35,
    L: { body: [52, 23], tail: [54, 9], neckLen: 12, neckAng: 0.34, head: [26, 12.5], leg: [26, 7.5] },
    col: {
      top: '#3d4632', mid: '#6f7a54', belly: '#dcd6b4', line: '#161a10',
      acc: '#c05a34', eye: '#f0cc58', pat: '#2e3626', shade: '#5b664a',
    },
    tailUp: 0.28, browRidge: true, armScale: 1.15, armUp: 0.08, bigClaws: true,
    clawLen: 9, armBend: 1, armSwipe: true, armAndJaw: true, clawSecond: true,
    snoutW: 0.2, snoutMidW: 0.46, pattern: 'stripes',
  },
  poekilo: {
    // the megalosaurid apex: a long keeled skull on a barrel of a body, and
    // arms SHORT but massively thick — raw power over reach, head and hands
    // striking together. The real fossil was destroyed in the war; only
    // casts survive, which suits an animal this hard to kill.
    name: 'Poekilopleuron', full: 'Poekilopleuron bucklandii', diet: 'carn', biped: true, scale: 1.5,
    L: { body: [56, 26], tail: [58, 10], neckLen: 12, neckAng: 0.3, head: [28, 12], leg: [26, 8] },
    col: {
      top: '#4a3524', mid: '#7d5f42', belly: '#e0d2ae', line: '#1a1009',
      acc: '#c05a2a', eye: '#e8c25a', pat: '#38281a', shade: '#654d38',
    },
    tailUp: 0.26, browRidge: true, skullArch: true, armScale: 0.75, armUp: 0.06,
    bigClaws: true, clawLen: 5.5, armBend: 1, armThick: 1.7, armSwipe: true, armAndJaw: true,
    snoutW: 0.18, snoutMidW: 0.5, snoutHook: true, pattern: 'stripes',
  },
  talenk: {
    // plate-ribbed browser: a light ornithopod carrying a row of thin bony
    // plates along its flanks — nothing else on the Reach wears them
    name: 'Talenkauen', full: 'Talenkauen santacrucensis', diet: 'herb', biped: false, scale: 0.92,
    L: { body: [40, 19], tail: [42, 7], neckLen: 13, neckAng: 0.48, head: [15, 8], leg: [22, 5] },
    col: {
      top: '#5d6a3e', mid: '#93a066', belly: '#e6e4bc', line: '#232a14',
      acc: '#b0864a', eye: '#33291a', pat: '#48542e', shade: '#7b8854',
    },
    tailUp: 0.22, forageQuad: true, arch: 0.7, ribPlates: true, pattern: 'dapple',
  },
  macrog: {
    // the big enigma: the same rib plates on a far heavier frame — the
    // anchor the smaller browsers gather behind
    name: 'Macrogryphosaurus', full: 'Macrogryphosaurus gondwanicus', diet: 'herb', biped: false, scale: 1.15,
    L: { body: [48, 24], tail: [46, 9], neckLen: 14, neckAng: 0.44, head: [17, 9], leg: [24, 6] },
    col: {
      top: '#55603a', mid: '#8a955e', belly: '#e2ddb2', line: '#20260f',
      acc: '#a87c44', eye: '#302614', pat: '#414c28', shade: '#727e4c',
    },
    tailUp: 0.2, forageQuad: true, arch: 0.8, ribPlates: true, pattern: 'band',
  },
  bonita: {
    // the guillotine beak: a titanosaur that crops the canopy with a
    // squared-off jaw, on a body too big to care what happens below it
    name: 'Bonitasaura', full: 'Bonitasaura salgadoi', diet: 'herb', biped: false, scale: 1.35,
    L: { body: [58, 27], tail: [56, 10], neckLen: 30, neckAng: 0.66, head: [12, 7.5], leg: [24, 8] },
    col: {
      top: '#4f5540', mid: '#848a66', belly: '#d8d6b8', line: '#1c2014',
      acc: '#9a7a46', eye: '#2e2818', pat: '#3d4433', shade: '#6d7458',
    },
    tailUp: 0.26, tailWeapon: true, neckW: 0.6, neckArc: 0.06, sauroHead: true,
    beak: false, highBrowse: true, pattern: 'dapple',
  },
  overo: {
    // the dwarf titanosaur: sauropod bulk squeezed down small enough to
    // move between the trunks — still far too much animal for most
    name: 'Overosaurus', full: 'Overosaurus paradasi', diet: 'herb', biped: false, scale: 1.1,
    L: { body: [50, 24], tail: [48, 9.5], neckLen: 22, neckAng: 0.58, head: [11, 7], leg: [19, 7] },
    col: {
      top: '#4a4a3a', mid: '#7e7e60', belly: '#d2d0b4', line: '#1a1a10',
      acc: '#8e7448', eye: '#2c2616', pat: '#3a3a2c', shade: '#686852',
    },
    tailUp: 0.24, tailWeapon: true, neckW: 0.64, neckArc: 0.05, sauroHead: true,
    beak: false, scutes: true, pattern: 'band',
  },
  skorpio: {
    // the bulldog abelisaur: a short deep skull crusted with rugose bone,
    // arms that do nothing at all, and a very short temper
    name: 'Skorpiovenator', full: 'Skorpiovenator bustingorryi', diet: 'carn', biped: true, scale: 1.12,
    L: { body: [44, 22], tail: [44, 8.5], neckLen: 9, neckAng: 0.24, head: [17, 13], leg: [22, 6.5] },
    col: {
      top: '#5a3f34', mid: '#8d6a56', belly: '#ded0bc', line: '#20140e',
      acc: '#c4502e', eye: '#eec24e', pat: '#452e24', shade: '#75543f',
    },
    tailUp: 0.3, armScale: 0.4, snoutBumps: true, hornBoss: true,
    snoutW: 0.3, snoutMidW: 0.54, pattern: 'stripes',
  },
  masiak: {
    // the hook-toothed oddity: low, quick, and wearing the strangest jaw in
    // the game — the front teeth jut FORWARD like a grappling hook
    name: 'Masiakasaurus', full: 'Masiakasaurus knopfleri', diet: 'carn', biped: true, scale: 0.66,
    L: { body: [26, 11], tail: [32, 4.2], neckLen: 11, neckAng: 0.46, head: [14, 6.4], leg: [19, 3.6] },
    col: {
      top: '#4e4230', mid: '#877450', belly: '#e0d6b8', line: '#1e1810',
      acc: '#c98a3c', eye: '#e6bc4a', pat: '#3c3324', shade: '#6d5d40',
    },
    tailUp: 0.34, fuzz: true, hookTeeth: true, armScale: 0.8,
    snoutW: 0.2, snoutMidW: 0.38, pattern: 'streak',
  },
  arari: {
    // the dog-croc: a crocodile that gave up on rivers — long legs, an
    // upright walk, and a short blunt muzzle full of odd teeth
    name: 'Araripesuchus', full: 'Araripesuchus buitreraensis', diet: 'carn', biped: false, scale: 0.6,
    L: { body: [30, 11], tail: [34, 5], neckLen: 8, neckAng: 0.3, head: [13, 6], leg: [15, 3] },
    col: {
      top: '#4a4438', mid: '#7f7660', belly: '#d6cfb4', line: '#1c1810',
      acc: '#a8763e', eye: '#d8b04a', pat: '#3a3428', shade: '#665f4c',
    },
    tailUp: 0.16, scutes: true, snoutW: 0.34, snoutMidW: 0.5, pattern: 'band',
  },
  fluvio: {
    // the river barge: an invented hippo-heavy iguanodont — all belly and
    // bad temper, with a thumb spike for anyone who tests it. Grazes on all
    // fours, and rears right up on its hind legs to strip the canopy.
    name: 'Fluviodon', full: 'Fluviodon ponderosus (imagined)', diet: 'herb', biped: true, scale: 1.35,
    L: { body: [52, 28], tail: [36, 10], neckLen: 11, neckAng: 0.45, head: [14, 9], leg: [17, 8] },
    col: {
      top: '#6e5f56', mid: '#9a8579', belly: '#ecc9b8', line: '#241c16',
      acc: '#d09280', eye: '#3a2d24', pat: '#57493f', shade: '#82706a',
    },
    tailUp: 0.18, armScale: 1.35, bigClaws: true, clawLen: 5.5, clawWeapon: true,
    forageQuad: true, arch: 0.4, snoutW: 0.5, snoutMidW: 0.62, pattern: 'band',
  },
};

// ---------------------------------------------------------------------------
// shared helpers (public API used by other files is unchanged)
// ---------------------------------------------------------------------------
function headWorldPos(e) {
  const d = DINO[e.species], L = d.L;
  const s = d.scale * sizeScale(e.growth != null ? e.growth : 1) * (e.elder ? ELDER_MOD.size : 1);
  const fwd = (L.body[0] * 0.38 + Math.cos(L.neckAng) * L.neckLen + L.head[0] * 0.35) * s;
  const up = (L.leg[0] + L.body[1] * 0.55 + Math.sin(L.neckAng) * L.neckLen) * s;
  return { x: e.x + (e.facing || 1) * fwd, y: e.y - up };
}
function bodyRadius(e) {
  const d = DINO[e.species];
  return d.L.body[0] * 0.32 * d.scale * sizeScale(e.growth != null ? e.growth : 1) * (e.elder ? ELDER_MOD.size : 1);
}
// a FLYER's shadow: always down on the ground (or the water) right under it,
// wings and all. It is where the animal really is — fights happen where
// shadows meet. Higher up it grows a touch smaller and fainter
function drawFlyShadow(ctx, e) {
  const d = DINO[e.species];
  const s = d.scale * sizeScale(e.growth != null ? e.growth : 1) * genderMod(e).size;
  const up = clamp((e.alt || 0) / 150, 0, 1);
  const k = 1 - 0.3 * up;
  const bl = d.L.body[0] * s * k;
  ctx.save();
  ctx.fillStyle = 'rgba(24,20,8,' + (0.3 - 0.12 * up).toFixed(3) + ')';
  ctx.beginPath();
  ctx.ellipse(e.x, e.y + 1.5, bl * 0.75, Math.max(2, bl * 0.24), 0, 0, TAU);
  if ((e.alt || 0) > 0.5 && d.flyer) {
    // spread wings: a broad thin band across the body's line
    const span = d.L.body[0] * 2.4 * s * k;
    ctx.moveTo(e.x + bl * 0.3, e.y + 1.5);
    ctx.ellipse(e.x - (e.facing || 1) * bl * 0.05, e.y + 1.5, bl * 0.3, Math.max(1.5, span * 0.3), 0, 0, TAU);
  }
  ctx.fill();
  ctx.restore();
}
function drawShadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(24,20,8,0.26)';
  ctx.beginPath();
  ctx.ellipse(x, y + 1.5, w, Math.max(2, w * 0.3), 0, 0, TAU);
  ctx.fill();
}

// small deterministic rng for texture speckles
function speckleRng(seed) {
  let n = seed >>> 0;
  return () => {
    n ^= n << 13; n >>>= 0; n ^= n >> 17; n ^= n << 5; n >>>= 0;
    return n / 4294967296;
  };
}

// two-bone IK: returns knee position between hip and foot
function legIK(hx, hy, fx, fy, l1, l2, bend) {
  let dx = fx - hx, dy = fy - hy;
  let d = Math.hypot(dx, dy);
  const maxD = (l1 + l2) * 0.999;
  if (d > maxD) { dx *= maxD / d; dy *= maxD / d; d = maxD; fx = hx + dx; fy = hy + dy; }
  if (d < 0.001) d = 0.001;
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const base = Math.atan2(dy, dx);
  const ang = base + a * bend;
  return { kx: hx + Math.cos(ang) * l1, ky: hy + Math.sin(ang) * l1, fx, fy };
}

// smooth closed path through offset points of a spine
function skinPath(pts) {
  // pts: array of {x, y, w} ordered tail -> snout
  const top = [], bot = [];
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(pts.length - 1, i + 1)];
    let dx = p1.x - p0.x, dy = p1.y - p0.y;
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l;   // normal (up when heading right)
    const p = pts[i];
    const tw = p.w + (p.hump || 0);   // hump: extra height on the TOP side only
    top.push({ x: p.x - nx * tw, y: p.y - ny * tw });
    bot.push({ x: p.x + nx * p.w, y: p.y + ny * p.w });
  }
  const path = new Path2D();
  const smooth = (arr, start) => {
    for (let i = start; i < arr.length - 1; i++) {
      const mx = (arr[i].x + arr[i + 1].x) / 2, my = (arr[i].y + arr[i + 1].y) / 2;
      path.quadraticCurveTo(arr[i].x, arr[i].y, mx, my);
    }
    path.lineTo(arr[arr.length - 1].x, arr[arr.length - 1].y);
  };
  path.moveTo(top[0].x, top[0].y);
  smooth(top, 1);
  smooth(bot.slice().reverse(), 0);
  path.closePath();
  return { path, top, bot };
}

// wavy horizontal band fill (for cel-shading with an organic edge)
function bandFill(ctx, color, yEdge, wave, seedPhase, x0, x1, yBottom) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x0, yEdge);
  const n = 9;
  for (let i = 1; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n;
    ctx.lineTo(x, yEdge + Math.sin(i * 1.9 + seedPhase) * wave);
  }
  ctx.lineTo(x1, yBottom);
  ctx.lineTo(x0, yBottom);
  ctx.closePath();
  ctx.fill();
}

// gender coats: males advertise — every color saturated and brightened, the
// accent (crest, sail, wattle) loudest of all; females blend in — the same
// palette pulled toward a dusty grey-brown. Outline and eye stay untouched so
// both still read as the species. Computed once per species+gender.
const GENDER_SKINS = {};
function satLum(hex, sat, lum) {
  const [r, g, b] = hexRGB(hex);
  const l = r * 0.3 + g * 0.59 + b * 0.11;
  return rgbHex(Math.round((l + (r - l) * sat) * lum),
    Math.round((l + (g - l) * sat) * lum),
    Math.round((l + (b - l) * sat) * lum));
}
function genderSkin(key, gender) {
  const d = DINO[key];
  if (!gender || !GENDER_MOD[gender]) return d.col;
  const id = key + ':' + gender;
  if (!GENDER_SKINS[id]) {
    const c = d.col, out = {};
    for (const k in c) {
      out[k] = k === 'line' || k === 'eye' ? c[k]
        : gender === 'm' ? satLum(c[k], 1.18, 1.03)
          : satLum(c[k], 0.72, 0.97);
    }
    if (gender === 'm') out.acc = satLum(c.acc, 1.45, 1.1);
    GENDER_SKINS[id] = out;
  }
  return GENDER_SKINS[id];
}

// ---------------------------------------------------------------------------
// skins: cosmetic coats picked in the lobby, one square per skin. Every dino
// has 'default' (the species palette + gender coat) and 'ripcel' (the body
// sunk toward black, navy flank stripes, shining lime dots). Add a skin here
// + a palette branch in skinColors (+ a drawPattern branch if it repaints the
// markings) and every playable's picker grows a new square.
// ---------------------------------------------------------------------------
const SKINS = {
  default: { name: 'Classic' },
  ripcel: { name: 'Ripcel', cost: 100 },   // cost is per species, paid in ❖
  // (`only` restricts a skin to the listed species' pickers)
  jungell: { name: 'Jungell', cost: 100, only: ['tyranno', 'nivarex'] },      // brown, green, shining lime
  wylord: { name: 'Wylord', cost: 100, only: ['buitre', 'aardi', 'omni'] },   // teal, dark blue waves
  klanderx: { name: 'Klanderx', cost: 100, only: ['nivarex', 'tyranno'] },    // black & magenta, white stars
  litherim: { name: 'Litherim', cost: 100, only: ['orkor', 'neove'] },        // silver, light grey streaks
  granulon: { name: 'Granulon', cost: 100, only: ['moro', 'nivalo', 'eotrach', 'campto'] },  // granite & earth
  // EARNED coats: `req` names a deed the save must hold before the swatch
  // will sell (main.js skinReqMet reads it and says what's missing)
  slayer: { name: 'Slayer of Giants', cost: 500, only: ['poekilo'], req: 'kunduroKill',
    mod: { size: 1.06, hp: 1.08, dmg: 1.08 } },                                       // dark potato brown, scarred; a little bigger and stronger
  tideripper: { name: 'Tideripper', cost: 600, only: ['coahuila'], req: 'storms3', immune: 'monsoon' },   // teal with wave patterns; the flood can't touch it
  dunerider: { name: 'Dunerider', cost: 400, only: ['coelo'], heatResist: 0.35, feathers: true },        // a full feather coat, pale dune-sand — the sun bounces off it
  // OLDEE: Oldee Bob's own coat, old brown worn through to faded mint in
  // patches, and old green eyes. Only by eating him (entities.js eatOldee)
  oldee: { name: 'Oldee', cost: 0, only: ['procomp'], req: 'oldeeEaten', tag: 'OLDEE', loud: true, motif: 'patch',
    pal: { top: '#3e2c1e', mid: '#6a4e34', belly: '#b9a487', shade: '#54402a', pat: '#9cc2ad', acc: '#b4d4c2', eye: '#86a86a', line: '#1a110a' } },
};
// LEGACY COATS: one fixed design per species, earned by leading a family home
// on the Great Walk (req 'settled'). Free once earned. Each is a loud,
// one-of-a-kind livery: a saturated palette of its own plus a MOTIF that
// repaints the markings wholesale (drawLegacyMotif) — tiger, bands, rosette,
// dapple, ocellus, chevron, stripe, lightning, flame, speckle, garden.
// `acc2` is a second accent some motifs use (the garden's flower hearts).
// shade/line are optional — derived below when left out.
const LEGACY_PAL = {
  raja:      { motif: 'tiger',     top: '#7a1010', mid: '#c8281e', belly: '#f4d8a8', pat: '#1a0606', acc: '#ffc21a', eye: '#ffe14a' },   // crimson tiger
  campto:    { motif: 'dapple',    top: '#2f7a1e', mid: '#5cb82e', belly: '#f2f0a0', pat: '#1c4a10', acc: '#ffe23a' },                  // spring meadow
  rioja:     { motif: 'bands',     top: '#a8401a', mid: '#f07a2a', belly: '#ffe2b0', pat: '#5a1e6a', acc: '#ffd040' },                  // sunset, violet saddles
  ichthyo:   { motif: 'chevron',   top: '#0e5a6a', mid: '#1aa0a8', belly: '#dff6ea', pat: '#0a2e4a', acc: '#ffb81e' },                  // lagoon teal, gold arrows
  qianzho:   { motif: 'stripe',    top: '#6a1e0e', mid: '#c84a1e', belly: '#fff0d8', pat: '#2a0a04', acc: '#fff4e0' },                  // rust racer, white stripe
  scutello:  { motif: 'ocellus',   top: '#1e6a4a', mid: '#34a878', belly: '#e8f8d0', pat: '#0e3a28', acc: '#ff8a1e' },                  // jade, orange eyespots
  metria:    { motif: 'lightning', top: '#1e2e5a', mid: '#3a5aa8', belly: '#dce4f4', pat: '#0e1630', acc: '#ffe81e' },                  // storm blue, yellow bolt
  giganto:   { motif: 'rosette',   top: '#4a1e5a', mid: '#8a3aa0', belly: '#f0dcf0', pat: '#260e30', acc: '#ffc82a' },                  // plum, gold rosettes
  crista:    { motif: 'flame',     top: '#0e3a6a', mid: '#2a6ab8', belly: '#e0ecf8', pat: '#08203e', acc: '#ff6a4a' },                  // deep sea, coral flame
  linhe:     { motif: 'tiger',     top: '#7a0e4a', mid: '#d8287e', belly: '#ffe0ee', pat: '#1e0414', acc: '#3ae0ff', eye: '#3ae0ff' },   // hot magenta tiger
  preno:     { motif: 'speckle',   top: '#2a5a9a', mid: '#4a90d8', belly: '#eaf4ff', pat: '#183a6a', acc: '#ffffff' },                  // sky dome, starlight
  vulcano:   { motif: 'flame',     top: '#1a1414', mid: '#3a2a26', belly: '#8a5a40', pat: '#ff4a0e', acc: '#ffb01e', eye: '#ff7a1e' },   // obsidian, lava
  nothro:    { motif: 'bands',     top: '#8a5a0e', mid: '#e0a020', belly: '#fff0c0', pat: '#3a1e08', acc: '#fff4d0' },                  // amber, chocolate saddles
  aardi:     { motif: 'chevron',   top: '#a8400e', mid: '#f07a1e', belly: '#fff4e8', pat: '#3a1406', acc: '#ffffff' },                  // fox fire
  centro:    { motif: 'ocellus',   top: '#8a6a0e', mid: '#e0b830', belly: '#fff4c8', pat: '#6a1e0e', acc: '#1ec8e0' },                  // gold, cyan eyespots
  omni:      { motif: 'tiger',     top: '#0e2a7a', mid: '#2a5ad8', belly: '#e0e8ff', pat: '#0a1440', acc: '#ff7a1e' },                  // cobalt tiger
  eotrach:   { motif: 'dapple',    top: '#3a7a0e', mid: '#7ad01e', belly: '#f4ffd0', pat: '#0e5a4a', acc: '#ffe81e' },                  // lime and teal
  loki:      { motif: 'lightning', top: '#0e1440', mid: '#22307a', belly: '#c8d0f0', pat: '#06081e', acc: '#ffd21e', eye: '#ffd21e' },   // midnight, gold bolt
  moro:      { motif: 'bands',     top: '#1e5a5a', mid: '#3a9a94', belly: '#e8faf4', pat: '#0e3434', acc: '#f4fff8' },                  // river teal giant
  spino:     { motif: 'chevron',   top: '#5a0e0e', mid: '#a82020', belly: '#f4dcc0', pat: '#2a0606', acc: '#ffc81e' },                  // crimson sail, gold
  tyranno:   { motif: 'rosette',   top: '#0e4a2a', mid: '#1e8a4a', belly: '#e4f4d8', pat: '#06240e', acc: '#ffd21e' },                  // emerald, gold rosettes
  eshano:    { motif: 'speckle',   top: '#7aa8c8', mid: '#d8eaf8', belly: '#ffffff', pat: '#2a5a8a', acc: '#4ac8ff' },                  // arctic frost
  jianchang: { motif: 'chevron',   top: '#8a3a0e', mid: '#d8702a', belly: '#fff0dc', pat: '#4a1a06', acc: '#2ad8c8' },                  // copper, turquoise
  nivalo:    { motif: 'stripe',    top: '#1e4a8a', mid: '#4aa0e0', belly: '#f0faff', pat: '#0e2a5a', acc: '#6affc8' },                  // glacier, aurora stripe
  nanuq:     { motif: 'tiger',     top: '#a8b0b8', mid: '#f4f6f8', belly: '#ffffff', pat: '#101418', acc: '#e0281e' },                  // snow tiger
  nivarex:   { motif: 'flame',     top: '#1a1416', mid: '#3a2a2e', belly: '#c8b8b0', pat: '#c8101e', acc: '#ff5a2a', eye: '#ff5a2a' },   // charcoal, crimson fire
  simo:      { motif: 'ocellus',   top: '#3a5a1e', mid: '#6a9a2e', belly: '#f0f4c0', pat: '#1e3a0e', acc: '#ffd81e' },                  // moss, yellow eyespots
  korea:     { motif: 'bands',     top: '#0e6a7a', mid: '#1ec0c8', belly: '#e8fff8', pat: '#0e3a4a', acc: '#ff8a2a' },                  // aqua, orange bands
  sarco:     { motif: 'lightning', top: '#8a1e06', mid: '#f0501e', belly: '#ffe4c8', pat: '#1a0604', acc: '#ffe81e' },                  // blood orange, bolt
  drypto:    { motif: 'chevron',   top: '#2a1e4a', mid: '#5a3a9a', belly: '#e4dcf4', pat: '#140a2a', acc: '#e0e8ff' },                  // violet, silver arrows
  gastonia:  { motif: 'rosette',   top: '#7a2e0e', mid: '#c85a2a', belly: '#f4dcc0', pat: '#3a1206', acc: '#ffd88a' },                  // terracotta
  buitre:    { motif: 'stripe',    top: '#101014', mid: '#2a2a30', belly: '#ffffff', pat: '#ffffff', acc: '#ff8a1e', eye: '#ff8a1e' },   // magpie, sunset stripe
  hypsi:     { motif: 'speckle',   top: '#1e7a2e', mid: '#3ac850', belly: '#f4fff0', pat: '#0e4a1a', acc: '#ffffff' },                  // fresh leaf
  adratik:   { motif: 'bands',     top: '#0e4a4a', mid: '#1e8a84', belly: '#e0f4ec', pat: '#6a1e0e', acc: '#ff6a1e' },                  // teal plate, rust bands
  orkor:     { motif: 'tiger',     top: '#3a0e5a', mid: '#7a2aa8', belly: '#ecdcf8', pat: '#1a0628', acc: '#9aff2a', eye: '#9aff2a' },   // royal purple, lime
  neove:     { motif: 'ocellus',   top: '#0e3a1e', mid: '#2a7a3a', belly: '#e0f0d0', pat: '#061a0e', acc: '#ff2a1e' },                  // forest, scarlet eyes
  coahuila:  { motif: 'bands',     top: '#a8780e', mid: '#f0c81e', belly: '#fff8d8', pat: '#2a1a06', acc: '#ff5a1e' },                  // sunflower, black bands
  procomp:   { motif: 'speckle',   top: '#4a8a0e', mid: '#8ae01e', belly: '#f8ffd8', pat: '#1e4a0e', acc: '#2ab8ff' },                  // lime, blue glitter
  homalo:    { motif: 'chevron',   top: '#2a4a8a', mid: '#4a7ad8', belly: '#eaf0ff', pat: '#14285a', acc: '#ffb01e' },                  // dome blue, amber arrows
  // GARDEN: leaf-green over a mossy back, vines along the spine and flowers
  // blooming down the flanks — pink petals around sunny yellow hearts
  tamery:    { motif: 'garden',    top: '#2e5a1e', mid: '#5a9a34', belly: '#eef4c8', pat: '#1e3e12', acc: '#ff6aa8', acc2: '#ffe04a', eye: '#ffd84a', line: '#10200a' },
  // SPLASH: a cream coat flicked all over with pastel paint — pink, mint,
  // lavender, peach and sky blue
  aero:      { motif: 'splash',    top: '#c4a8ec', mid: '#f8dcec', belly: '#fff6fa', shade: '#e0c0e4', pat: '#a088d8', acc: '#ff9ec4', eye: '#6ad0f4', line: '#4a3466',
               splash: ['#ff8ebc', '#6ee4b4', '#a890ff', '#ffb070', '#78bcff', '#ffe060'] },
  // OBSIDIAN: volcanic-glass black with molten bands — the islands' fire
  ekrix:     { motif: 'bands',     top: '#16181c', mid: '#363a42', belly: '#d4d8de', pat: '#08090c', acc: '#ff6a1e', eye: '#ff9a2a' },
  // WARLORD: blood-rust over bone, the dark saddle gone to soot
  chenani:   { motif: 'bands',     top: '#2a0e08', mid: '#7a2414', belly: '#e8d6b4', pat: '#120604', acc: '#f0d04a', eye: '#ffd24a' },
  // ABYSS: deep-sea black-violet, with glowing bioluminescent spots
  kaiwhe:    { motif: 'ocellus',   top: '#0c0a24', mid: '#241e5a', belly: '#c8d4ff', pat: '#06051a', acc: '#4af0ff', eye: '#7af8ff' },
  // STORMCROW: slate-black and gull-white, with a sunset crest
  ptero:     { motif: 'bands',     top: '#1a1c22', mid: '#4a4e58', belly: '#f4f4f0', pat: '#0c0d10', acc: '#ff7a2a', eye: '#ffcf4a' },
  // GRAVEWING: bone-white and storm-black, a blood-red beak
  hatzego:   { motif: 'bands',     top: '#16141a', mid: '#3c3640', belly: '#ece6dc', pat: '#08070a', acc: '#d41e1e', eye: '#ff3a2a' },
  // REEFRUNNER: lagoon-teal, with a gold-edged bill
  // EMBERSTRIPE: charcoal, with ember bands
  iani:      { motif: 'bands',     top: '#1e1612', mid: '#4a3022', belly: '#f0e2cc', pat: '#0c0806', acc: '#ff8a3a', eye: '#ffc46a' },
  tethys:    { motif: 'bands',     top: '#0e2a2a', mid: '#2a6a62', belly: '#e8f0dc', pat: '#061414', acc: '#f0c24a', eye: '#ffd86a' },
  // DUSKHIDE: twilight violet, with amber osteoderms
  magyaro:   { motif: 'ocellus',   top: '#2a1a3a', mid: '#5a3a7a', belly: '#efe2d0', pat: '#140a20', acc: '#e8a23a', eye: '#ffcf6a' },
  regali:    { motif: 'ocellus',   top: '#4a1e6a', mid: '#7a3aa8', belly: '#f4e8ff', pat: '#2a0e40', acc: '#ffc21a' },                  // royal purple, gold eyespots
  coelo:     { motif: 'tiger',     top: '#a86a0e', mid: '#f0b02a', belly: '#fff4d8', pat: '#8a0e0e', acc: '#ff3a1e' },                  // desert gold, crimson bars
  poekilo:   { motif: 'lightning', top: '#5a3a0e', mid: '#b07a2a', belly: '#f4e4c0', pat: '#2a1a06', acc: '#2ae0d0' },                  // bronze, turquoise bolt
};
for (const sp in LEGACY_PAL) {
  const P = LEGACY_PAL[sp];
  P.shade = P.shade || mixHex(P.top, P.mid, 0.5);
  P.line = P.line || shade(P.top, 0.3);
  SKINS['legacy_' + sp] = { name: 'Legacy', cost: 0, only: [sp], req: 'settled', legacy: true, pal: P, motif: P.motif };
}
// a skin fits a species when it has no `only`, or the species is on the list
function skinFits(sp, skinId) {
  const o = SKINS[skinId] && SKINS[skinId].only;
  return !o || o === sp || (Array.isArray(o) && o.includes(sp));
}
function skinColors(key, gender, skinId) {
  if (!skinId || skinId === 'default' || !SKINS[skinId]) return genderSkin(key, gender);
  const id = key + ':' + (gender || 'n') + ':' + skinId;
  if (!GENDER_SKINS[id]) {
    const c = DINO[key].col, out = {};
    // every named coat blends toward its palette so a whisper of the species'
    // own color survives — the same dino stays recognizable under the paint
    const SKIN_PALETTES = {
      jungell: {   // mossy green over brown flanks, lime highlights
        top: '#465c24', mid: '#7c6b38', belly: '#dde4a6', shade: '#575328',
        pat: '#2f461c', acc: '#9fe434', eye: '#d6ff6a', line: '#1c1a0a',
      },
      wylord: {    // teal waters, dark blue waves rolling through
        top: '#155e66', mid: '#2f9394', belly: '#c6eede', shade: '#20807c',
        pat: '#16386b', acc: '#3ad4c8', eye: '#b2f4e4', line: '#082024',
      },
      klanderx: {  // void black cut with magenta, white stars in places
        top: '#120d16', mid: '#291d31', belly: '#5c3164', shade: '#1c1422',
        pat: '#b0207e', acc: '#f43fae', eye: '#ff7ad2', line: '#050308',
      },
      litherim: {  // polished silver, light grey streaks in places
        top: '#848d97', mid: '#b6bcc3', belly: '#f0f1f3', shade: '#98a0a8',
        pat: '#dde2e7', acc: '#eef2f5', eye: '#3c4650', line: '#272b30',
      },
      slayer: {    // dark potato brown, the hide of something that has been bitten a lot
        top: '#3a2a1c', mid: '#5c4530', belly: '#a89478', shade: '#46341f',
        pat: '#2a1c11', acc: '#c9a98c', eye: '#f0c050', line: '#140c06',
      },
      dunerider: {   // pale dune sand, a darker cap and a warm cinnamon flank
        top: '#b8905a', mid: '#e0c48e', belly: '#fbf2dc', shade: '#c9a672',
        pat: '#9a6a3a', acc: '#d8842e', eye: '#f0c050', line: '#4a3418',
      },
      tideripper: {  // teal hide, dark sea-blue waves rolling down the flank
        top: '#136a70', mid: '#2a9a9c', belly: '#c8ecea', shade: '#1f807f',
        pat: '#0e3f6e', acc: '#5ce0d8', eye: '#c2f4ee', line: '#072426',
      },
      granulon: {  // granite flecked with earthy ochres
        top: '#57534a', mid: '#8a8274', belly: '#d9d1bd', shade: '#6c665a',
        pat: '#453f36', acc: '#a5794a', eye: '#2e2820', line: '#26221c',
      },
    };
    const P = SKIN_PALETTES[skinId] || SKINS[skinId].pal;
    const legacy = !!(SKINS[skinId].legacy || SKINS[skinId].loud);
    if (P) {
      // a legacy livery is meant to be LOUD: its palette all but replaces the species'
      for (const k in c) out[k] = P[k] ? mixHex(c[k], P[k], legacy ? 0.95 : 0.82) : c[k];
    } else {
      // ripcel: the species' own colors sunk toward black — silhouette and
      // extras keep a ghost of their identity instead of going flat
      for (const k in c) out[k] = mixHex(c[k], '#0d0f13', k === 'belly' ? 0.7 : 0.84);
      out.line = '#04050a';
      out.acc = '#a8e83c';    // shining lime
      out.pat = '#2a3f8f';    // navy stripes
      out.eye = '#d6ff6a';
    }
    // same rule as the coats: she mutes it, he turns it all the way up
    // (a legacy livery only softens on her — it never goes drab)
    if (gender === 'm') for (const k in out) { if (k !== 'line') out[k] = satLum(out[k], legacy ? 1.15 : 1.35, legacy ? 1.03 : 1.06); }
    else if (gender === 'f') for (const k in out) { if (k !== 'line') out[k] = satLum(out[k], legacy ? 0.8 : 0.55, 0.96); }
    GENDER_SKINS[id] = out;
  }
  return GENDER_SKINS[id];
}

// ---------------------------------------------------------------------------
// the illustration engine
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// clades: every species belongs to a family, and the family decides the
// things a field guide would — the skull profile, the neck, the teeth, the
// foot. Species flags (snoutW, skullArch, neckW…) still override the clade.
// ---------------------------------------------------------------------------
const CLADE = {
  raja: 'abelisaur', grunos: 'abelisaur', skorpio: 'abelisaur', sarco: 'ceratosaur', masiak: 'noasaur',
  tarbo: 'tyrannosaur', qianzho: 'tyrannosaur', nanuq: 'tyrannosaur', drypto: 'tyrannosaur', yuty: 'tyrannosaur',
  guanlong: 'tyrannosauroid', moros: 'tyrannosauroid', eotyrannus: 'tyrannosauroid',
  tyranno: 'carchar', nivarex: 'carchar', titanov: 'carchar', concav: 'carchar',
  metria: 'allosaur', lourinha: 'allosaur', neove: 'allosaur', tamery: 'allosaur', duria: 'megalosaur', poekilo: 'megalosaur', marsho: 'megalosaur',
  orkor: 'megaraptor', aero: 'megaraptor', ichthyo: 'spinosaur', crista: 'spinosaur', spino: 'spinosaur',
  lophos: 'coelophysoid', coelo: 'coelophysoid', herrie: 'fish',
  shri: 'dromaeosaur', kuru: 'dromaeosaur', tsaagan: 'dromaeosaur', mahakala: 'dromaeosaur', luanchuan: 'dromaeosaur', adasaurus: 'dromaeosaur',
  garudi: 'ornithomimid', harpy: 'ornithomimid', sinorni: 'ornithomimid', kinnaree: 'ornithomimid', beishan: 'ornithomimid', aepyorni: 'ornithomimid',
  epidex: 'dromaeosaur', procomp: 'coelophysoid', homalo: 'pachycephalosaur', regali: 'ceratopsian', yunmeng: 'sauropod', aegisu: 'croc',
  willina: 'hadrosaur', bonaparte: 'hadrosaur', huallas: 'hadrosaur', kelumapu: 'hadrosaur', plesio: 'hadrosaur',
  gilmoreo: 'iguanodont', bactro: 'iguanodont', deltadro: 'noasaur', eocarch: 'carchar', suchos: 'spinosaur',
  hesper: 'dromaeosaur', linhe: 'dromaeosaur', shanag: 'dromaeosaur', achillo: 'dromaeosaur', dakota: 'dromaeosaur',
  gracili: 'dromaeosaur', omni: 'dromaeosaur', aardi: 'dromaeosaur', buitre: 'dromaeosaur',
  troodon: 'troodontid', pectino: 'troodontid', ornitho: 'ornithomimid', archaomim: 'ornithomimid', shuv: 'alvarezsaur',
  ovi: 'oviraptorosaur', nothro: 'therizinosaur', eshano: 'therizinosaur', jianchang: 'therizinosaur', beipiao: 'therizinosaur',
  campto: 'ornithopod', leaellyna: 'ornithopod', korean: 'ornithopod', hypsi: 'ornithopod', talenk: 'ornithopod', macrog: 'ornithopod',
  fluvio: 'iguanodont', archeo: 'heterodontosaur',
  ugru: 'hadrosaur', charono: 'hadrosaur', kerbero: 'hadrosaur', telmato: 'hadrosaur', tanius: 'hadrosaur', secerno: 'hadrosaur',
  magnapaulia: 'hadrosaur', oloro: 'hadrosaur', eotrach: 'hadrosaur',
  kosmo: 'ceratopsian', korea: 'ceratopsian', spiclypeus: 'ceratopsian', mercuri: 'ceratopsian', coahuila: 'ceratopsian',
  bravo: 'ceratopsian', proto: 'ceratopsian', sino: 'ceratopsian', centro: 'ceratopsian', loki: 'ceratopsian',
  preno: 'pachycephalosaur',
  ekrix: 'abelisaur', chenani: 'abelisaur', kaiwhe: 'plesiosaur', ptero: 'pterosaur', hatzego: 'pterosaur', ichthyod: 'fish', zalmox: 'ornithopod', iani: 'ornithopod', fylax: 'hadrosaur', tethys: 'hadrosaur', magyaro: 'sauropod', garami: 'fish',
  scelido: 'thyreophoran', scutello: 'thyreophoran', huayango: 'stegosaur', hespero: 'stegosaur', giganto: 'stegosaur', wuerho: 'stegosaur', adratik: 'stegosaur',
  gastonia: 'ankylosaur', pinaco: 'ankylosaur', panoplo: 'ankylosaur', overo: 'sauropod',
  rioja: 'sauropodomorph', vulcano: 'sauropod', atlas: 'sauropod', nivalo: 'sauropod', moro: 'sauropod', bonita: 'sauropod',
  megoro: 'croc', simo: 'croc', arari: 'croc',
};
// skull profiles, head-local fractions: [crown w] [brow x y w] [mid x y w] [snout w]
// (widths are half-heights in hh; y negative = up). teeth: closed-mouth
// tooth count for adults; neckW: neck thickness multiplier; sickle: raised
// second-toe claw
const SKULL = {
  default:          { cr: 0.62, brow: [0.2, -0.022, 0.56], mid: [0.36, 0.0, 0.42], snout: 0.24 },
  abelisaur:        { cr: 0.66, brow: [0.2, -0.04, 0.63], mid: [0.42, -0.02, 0.5], snout: 0.3, teeth: 5, neckW: 1.15 },
  ceratosaur:       { cr: 0.66, brow: [0.2, -0.055, 0.62], mid: [0.42, -0.02, 0.48], snout: 0.3, teeth: 5, neckW: 1.1 },
  noasaur:          { cr: 0.58, brow: [0.2, -0.022, 0.5], mid: [0.42, 0.0, 0.36], snout: 0.22, teeth: 3 },
  tyrannosaur:      { cr: 0.7, brow: [0.2, -0.066, 0.66], mid: [0.42, -0.06, 0.52], snout: 0.34, teeth: 6, neckW: 1.2 },
  tyrannosauroid:   { cr: 0.62, brow: [0.2, -0.033, 0.56], mid: [0.42, 0.0, 0.4], snout: 0.24, teeth: 4 },
  carchar:          { cr: 0.64, brow: [0.2, -0.088, 0.62], mid: [0.4, -0.1, 0.5], snout: 0.32, teeth: 6, neckW: 1.12 },
  allosaur:         { cr: 0.64, brow: [0.2, -0.066, 0.6], mid: [0.42, -0.04, 0.46], snout: 0.28, teeth: 5, neckW: 1.05 },
  megalosaur:       { cr: 0.62, brow: [0.2, -0.044, 0.58], mid: [0.44, -0.02, 0.46], snout: 0.3, teeth: 5, neckW: 1.1 },
  megaraptor:       { cr: 0.58, brow: [0.2, -0.022, 0.5], mid: [0.44, 0.0, 0.36], snout: 0.22, teeth: 4 },
  spinosaur:        { cr: 0.56, brow: [0.2, -0.033, 0.46], mid: [0.44, 0.02, 0.34], snout: 0.26, teeth: 0 },
  coelophysoid:     { cr: 0.56, brow: [0.2, -0.022, 0.48], mid: [0.44, 0.0, 0.34], snout: 0.2, teeth: 4 },
  dromaeosaur:      { cr: 0.6, brow: [0.2, -0.033, 0.54], mid: [0.42, 0.0, 0.38], snout: 0.22, teeth: 4, sickle: true },
  troodontid:       { cr: 0.62, brow: [0.2, -0.022, 0.52], mid: [0.42, 0.02, 0.34], snout: 0.2, teeth: 3, sickle: true },
  ornithomimid:     { cr: 0.6, brow: [0.2, -0.011, 0.48], mid: [0.4, 0.02, 0.3], snout: 0.16 },
  alvarezsaur:      { cr: 0.58, brow: [0.2, -0.011, 0.46], mid: [0.42, 0.02, 0.28], snout: 0.16 },
  oviraptorosaur:   { cr: 0.7, brow: [0.2, -0.055, 0.62], mid: [0.4, -0.02, 0.44], snout: 0.26 },
  therizinosaur:    { cr: 0.6, brow: [0.2, -0.011, 0.52], mid: [0.38, 0.02, 0.36], snout: 0.19 },
  ornithopod:       { cr: 0.6, brow: [0.2, -0.011, 0.52], mid: [0.38, 0.03, 0.38], snout: 0.19 },
  iguanodont:       { cr: 0.62, brow: [0.2, -0.011, 0.56], mid: [0.38, 0.03, 0.42], snout: 0.22 },
  heterodontosaur:  { cr: 0.64, brow: [0.2, -0.022, 0.58], mid: [0.38, 0.0, 0.4], snout: 0.2 },
  hadrosaur:        { cr: 0.62, brow: [0.2, -0.011, 0.56], mid: [0.4, 0.04, 0.4], snout: 0.22 },
  ceratopsian:      { cr: 0.74, brow: [0.2, -0.044, 0.7], mid: [0.4, 0.0, 0.5], snout: 0.2, neckW: 1.15 },
  pachycephalosaur: { cr: 0.7, brow: [0.2, -0.033, 0.62], mid: [0.4, 0.0, 0.4], snout: 0.19 },
  thyreophoran:     { cr: 0.62, brow: [0.2, -0.022, 0.56], mid: [0.38, 0.02, 0.4], snout: 0.21 },
  stegosaur:        { cr: 0.56, brow: [0.2, -0.011, 0.5], mid: [0.4, 0.03, 0.36], snout: 0.19 },
  ankylosaur:       { cr: 0.7, brow: [0.2, -0.033, 0.68], mid: [0.4, 0.0, 0.52], snout: 0.26, neckW: 1.2 },
  sauropodomorph:   { cr: 0.6, brow: [0.2, -0.022, 0.54], mid: [0.4, 0.0, 0.4], snout: 0.22 },
  sauropod:         { cr: 0.62, brow: [0.2, -0.033, 0.6], mid: [0.42, -0.02, 0.52], snout: 0.36 },
  croc:             { cr: 0.52, brow: [0.2, 0.000, 0.44], mid: [0.44, 0.02, 0.36], snout: 0.3, teeth: 0 },
};
function skullOf(key) { return SKULL[CLADE[key]] || SKULL.default; }

// ---------------------------------------------------------------------------
// SWIMMING. Every animal can wade into deep water now; there it swims, low:
// legs and the bottom of the belly under the surface. In the Archipelago's
// swimmer's depth it rides lower still — the whole belly and the underside
// of the tail submerged, only the head, the back and the top of the tail
// showing. waterSink is how far (px) the animal is lowered so its waterline
// sits on the surface; the hit circles drop by the same amount.
// ---------------------------------------------------------------------------
function waterSink(o, key) {
  if (!o || !(o.isPlayer || o.id != null) || typeof terAtPx !== 'function') return 0;
  const d = DINO[key || o.species];
  if (!d || d.fish || d.marine) return 0;
  if ((o.alt || 0) > 0.5) return 0;   // a flyer over the sea is not in it
  if (d.flyer) {   // afloat like a gull: only the legs go under
    const tf = terAtPx(o.x, o.y);
    return tf === T_DEEP || tf === T_SWIM ? d.L.leg[0] * d.scale * sizeScale(o.growth != null ? o.growth : 1) * genderMod(o).size * 1.05 : 0;
  }
  const t = terAtPx(o.x, o.y);
  if (t !== T_DEEP && t !== T_SWIM) return 0;
  const s = d.scale * sizeScale(o.growth != null ? o.growth : 1) * genderMod(o).size;
  const legLen = d.L.leg[0] * s, bodyH = d.L.body[1] * s;
  return t === T_SWIM ? legLen + bodyH * 0.45 : legLen + bodyH * 0.02;
}
function drawDino(ctx, key, o) {
  // being swallowed whole: drawn shrinking up into the bill that holds it
  if (o.swallowK > 0.01 && o.swallowAt && !o._sw) {
    const k = o.swallowK, f = Math.max(0.04, 1 - k * 0.92), px = o.swallowAt.x, py = o.swallowAt.y;
    ctx.save(); ctx.translate(px, py); ctx.scale(f, f); ctx.translate(-px, -py);
    ctx.globalAlpha *= clamp((1 - k) / 0.25, 0, 1);
    o._sw = true;
    try { drawDino(ctx, key, o); } finally { o._sw = false; ctx.restore(); }
    return;
  }
  if (DINO[key].fish) { drawFish(ctx, key, o); return; }
  if (DINO[key].marine) { drawPlesio(ctx, key, o); return; }
  if (DINO[key].flyer) { (DINO[key].azhdarchid ? drawAzhdarchid : drawPtero)(ctx, key, o); return; }
  // lifted off the ground (in a snatcher's jaws or feet, or falling from
  // them): the whole animal is drawn that much higher
  if ((o.alt || 0) > 0.5 && !o._lifted) {
    ctx.save(); ctx.translate(0, -o.alt); o._lifted = true;
    try { drawDino(ctx, key, o); } finally { o._lifted = false; ctx.restore(); }
    return;
  }
  // eased per animal, so wading in and climbing out glide instead of snapping
  const want = waterSink(o, key);
  const sk = o.sinkV = lerp(o.sinkV || 0, want, want > (o.sinkV || 0) ? 0.12 : 0.2);
  if (sk < 0.4) { o.sinkV = want ? sk : 0; drawDinoBody(ctx, key, o); return; }
  const d = DINO[key];
  const bl = d.L.body[0] * d.scale * sizeScale(o.growth != null ? o.growth : 1) * genderMod(o).size;
  // what's under the surface: a faint, water-tinted ghost of the limbs
  ctx.save();
  ctx.beginPath(); ctx.rect(o.x - 4000, o.y, 8000, 4000); ctx.clip();
  ctx.globalAlpha = 0.2;
  ctx.translate(0, sk);
  drawDinoBody(ctx, key, o);
  ctx.restore();
  // the surface itself: a darker water ring round the body
  ctx.fillStyle = 'rgba(16,40,52,0.28)';
  ctx.beginPath(); ctx.ellipse(o.x, o.y + 1, bl * 0.78, Math.max(3, bl * 0.16), 0, 0, TAU); ctx.fill();
  // what's above: the animal, cut clean at the waterline
  ctx.save();
  ctx.beginPath(); ctx.rect(o.x - 4000, o.y - 4000, 8000, 4000); ctx.clip();
  ctx.translate(0, sk);
  drawDinoBody(ctx, key, o);
  ctx.restore();
  // foam where the body breaks the water, and a slow ring spreading off it
  const ph = (G.time * 0.8 + (o.id || 0) * 0.37) % 1;
  ctx.strokeStyle = 'rgba(230,244,242,0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(o.x, o.y, bl * 0.62, Math.max(2, bl * 0.11), 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.strokeStyle = 'rgba(230,244,242,' + (0.3 * (1 - ph)).toFixed(3) + ')';
  ctx.beginPath(); ctx.ellipse(o.x, o.y, bl * (0.7 + ph * 0.5), Math.max(2.5, bl * (0.14 + ph * 0.1)), 0, 0, TAU); ctx.stroke();
}
function drawDinoBody(ctx, key, o) {
  const d = DINO[key], L = d.L, C0 = skinColors(key, o.gender, o.skin);
  // illustrated line: the outline is the hide's own colour sunk toward
  // black, never a flat ink line — it is also the colour every part shares
  const C = Object.assign({}, C0, { line: mixHex(C0.line, C0.top, 0.4) });
  // an ELDER has faded with age: its whole hide dimmer and greyer than the young
  if (o.elder) for (const k in C) { if (k !== 'line') C[k] = satLum(C[k], 0.45, 0.9); }
  const g = o.growth != null ? o.growth : 1;
  const s = d.scale * sizeScale(g) * genderMod(o).size;   // (the skin's size mod rides in genderMod)
  const headMul = 1 + 0.95 * Math.pow(1 - g, 1.4);
  const eyeMul = 1 + 1.9 * Math.pow(1 - g, 1.6);
  const move = o.move || 0, ph = o.phase || 0;
  const atk = o.attackT || 0;
  const hd = o.headDown || 0;
  // ---- performance blends: the updaters lerp these 0..1; the MOTION inside
  // each is keyed to o.actT (a per-animal clock) so every act starts on cue
  const run = o.run || 0, drink = o.drink || 0, chew = o.chew || 0, tear = o.tear || 0;
  const strain = o.strain || 0, thrash = o.thrash || 0;
  const aT = o.actT || 0;
  // DRINKING (2s loop): stretch low to the water, lap in quick sips, then
  // throw the head back and swallow — nothing like a graze
  const dCyc = aT % 2.0;
  const dSwal = drink * clamp(Math.min((dCyc - 1.45) / 0.14, (2.0 - dCyc) / 0.25) * 1.4, 0, 1);
  const dDip = drink * clamp(Math.min(dCyc / 0.3, (1.55 - dCyc) / 0.12), 0, 1) * (1 - dSwal);
  const lap = dDip * Math.max(0, Math.sin(aT * 11));
  // HERBIVORE MEAL (1.9s loop): pluck at the stems head-down, then lift to
  // mid height and GRIND — the jaw visibly works the mouthful
  const cCyc = aT % 1.9;
  const cDown = chew * clamp(Math.min(cCyc / 0.25, (0.85 - cCyc) / 0.15), 0, 1);
  const cMid = chew * clamp(Math.min((cCyc - 0.85) / 0.18, (1.9 - cCyc) / 0.2), 0, 1);
  const pluck = cDown * Math.max(0, Math.sin(aT * 12));
  const grind = cMid * (0.5 + 0.5 * Math.sin(aT * 14));
  // CARNIVORE FEED (1.5s loop): jaws buried and sawing at it, then one
  // violent WRENCH up-and-back with the mouthful, and a fast gulp
  const tCyc = aT % 1.5;
  const tDown = tear * clamp(Math.min(tCyc / 0.18, (0.62 - tCyc) / 0.1), 0, 1);
  const tRip = tDown * Math.max(0, Math.sin(aT * 13));
  const wrench = tear * (tCyc > 0.62 ? Math.exp(-(tCyc - 0.62) * 5.5) : 0);
  const tGulp = tear * (tCyc > 0.78 && tCyc < 1.35 ? 1 : 0);
  // ---- CALLS: broadcast cranes to the sky and drones; friendly is one
  // soft bow-and-coo; aggressive is a jagged, stamping threat display
  const callB = o.callB || 0, callK = o.callK || 0, cT = o.callT || 0;
  const callUp = callK === 1 ? callB : 0;
  const callBow = callK === 2 ? callB * Math.sin(clamp(cT / 0.7, 0, 1) * Math.PI) : 0;
  const callJerk = callK === 3 ? callB : 0;
  const callJaw = callK === 1 ? callB * (0.32 + 0.12 * Math.sin(G.time * 6.5))
    : callK === 2 ? callBow * 0.2
    : callJerk * (Math.sin(cT * 21) > 0 ? 0.45 : 0.06);

  // the CROUCH: belly low, head carried low and level — the stalk
  const crouch = o.crouch || 0;
  // the effective head-drop: the performances drive the neck themselves
  const hdA = Math.max(hd, dDip * 1.08, cDown, tDown * 1.05, crouch * 0.28);

  const breathe = Math.sin(G.time * 2.1 + (o.x || 0) * 0.05) * 0.5 * (1 - move);
  // running adds spring: a deeper bob plus an airborne beat between strides
  const bob = Math.sin(ph * 2) * 1.1 * (1 + 0.5 * run) * move * Math.min(1, s)
    + (0.5 - Math.abs(Math.sin(ph))) * 1.8 * run * move * Math.min(1.2, s)
    + breathe * Math.min(1, s);
  // tail-fighters whip the tail, claw-fighters swipe the arms, headbutters
  // (ceratopsians) toss the whole head — jaws shut for all three; only true
  // biters lunge with open mouths. The bite is a SNAP, not a wave: the head
  // strikes out in the first quarter of the swing and recovers slowly.
  const q = 1 - atk;
  let lunge = d.tailWeapon || d.clawWeapon || d.headButt || atk <= 0 ? 0 :
    (q < 0.22 ? Math.sin((q / 0.22) * Math.PI / 2) : Math.cos(((q - 0.22) / 0.78) * Math.PI / 2));
  // a browsing sauropod nibbles at the canopy — a soft jaw flutter, head high
  if (o.headUp > 0.3) lunge = Math.max(lunge, (0.5 + 0.5 * Math.sin(G.time * 6)) * 0.18 * o.headUp);
  // swallowing: head thrown back, jaws snapping fast as the food goes down
  if (o.gulp || tGulp > 0) lunge = Math.max(lunge, (0.5 + 0.5 * Math.sin(G.time * 13)) * 0.5 * Math.max(o.gulp ? 1 : 0, tGulp));
  // atkKind names the weapon that just struck (tail / ram / kick) — a
  // three-weapon animal (kundurosaurus) animates only that one. Absent, the
  // species' primary weapon is assumed
  const kind = o.atkKind || (d.tailWeapon ? 'tail' : d.headButt ? 'ram' : d.clawWeapon ? 'claw' : 'bite');
  const tailAtk = d.tailWeapon && kind === 'tail' ? atk : 0;
  // the horn toss: driven fully forward-up at the hit frame (damage is
  // instant), recoiling through and settling — same profile as the tail whip
  const ramPh = d.headButt && kind === 'ram' && atk > 0 ? 1 - atk : -1;
  const ram = ramPh >= 0 ? (1 - ramPh) * Math.sin((0.25 + ramPh * 1.1) * TAU) : 0;
  // the KICK: the animal rears onto its tail and both hind feet lash forward —
  // same hit-frame-first profile as the whip; drives the rear-up, the
  // backward pitch and the leg throw below
  const kickPh = d.kick && kind === 'kick' && atk > 0 ? 1 - atk : -1;
  const kick = kickPh >= 0 ? (1 - kickPh) * Math.sin((0.25 + kickPh * 1.1) * TAU) : 0;
  // the giant's PUNCH: the near forefoot lifts and draws back through the
  // windup (o.punchT counting down), then shoots forward at the hit frame
  const punchLift = o.punchT != null ? clamp(1 - o.punchT / 0.28, 0, 1) : 0;
  const punchPh = kind === 'punch' && atk > 0 ? 1 - atk : -1;
  // (held at full extension for the first third, so the jab reads at speed)
  const punch = punchPh >= 0 ? (punchPh < 0.3 ? 1 : 1 - (punchPh - 0.3) / 0.7) : 0;
  // ---- the whole body works every attack: these drives feed the weight
  // shift, the crouch and the lean, not just the weapon itself
  const swingPh = tailAtk > 0 ? 1 - tailAtk : 0;                        // 0 → 1 across the tail slam
  const swingDrive = tailAtk > 0 ? Math.sin(swingPh * Math.PI) : 0;     // hips loading into the whip
  const clawA = d.clawWeapon ? atk : d.clawSecond ? Math.max(o.clawT || 0, d.armAndJaw ? atk : 0) : 0;
  const clawDrive = clawA > 0 ? Math.sin((1 - clawA) * Math.PI) : 0;    // shoulders through the swipe
  const bth = o.bathe || 0;                                             // rolling in the mud bath

  const bodyL = L.body[0] * s, bodyH = L.body[1] * s;
  const legLen = L.leg[0] * s, legW = Math.max(0.9, L.leg[1] * s);   // the floor keeps hatchling legs visible without fattening the sparrows
  // resting: the whole body settles toward the ground; the legs, whose
  // segment lengths derive from hip height, fold under it on their own
  const rest = o.restT || 0;
  // strain crouches the wrestler low over braced feet; thrash jolts the
  // pinned body up and down as it fights the hold
  const cy = -(legLen + bodyH * 0.42) + bob + rest * legLen * 0.62
    + strain * legLen * 0.13 + thrash * Math.sin(G.time * 11) * 1.2
    + callJerk * Math.abs(Math.sin(cT * 11)) * 1.5    // the threat display stamps
    + swingDrive * legLen * 0.1 + clawDrive * legLen * 0.06   // sinking into the swing
    + bth * Math.sin(G.time * 6.5) * 1.5              // the wallowing wriggle
    + kick * legLen * 0.28                             // the kick sits the rump back onto the tail
    + crouch * legLen * 0.45;                          // knees folded, belly to the ground
  const lineW = Math.max(0.55, Math.min(1.5, 1.05 * s));

  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(o.facing || 1, 1);
  // heading pitch: the nose leads into diagonal/vertical movement,
  // rotating around the body's centre of mass with a hint of foreshortening
  // (foraging quadrupeds also rock forward when their head goes down)
  // run leans the whole body into the sprint; the feed-wrench and the
  // wrestle-thrash both rock it around the centre of mass
  // …and every attack tips the whole animal: nose into the bite, forward
  // lean as the ram commences, shoulders rolling through the claw swipe,
  // the front end dipping as the tail comes around. Bathing rolls the body.
  const pitch = (o.pitch || 0) + (d.forageQuad ? hdA * 0.12 : 0)
    + run * 0.06 * move - wrench * 0.18 + thrash * Math.sin(G.time * 10.3) * 0.1
    + callJerk * Math.sin(cT * 23) * 0.05
    + lunge * 0.07 + ram * 0.12 + clawDrive * 0.09 + swingDrive * 0.06 - kick * 0.22
    + bth * Math.sin(G.time * 5.5) * 0.15;
  // weight shift: the body DRIVES forward into bites, rams and claw swipes,
  // and rocks back onto the hips as the tail whips through
  ctx.translate((lunge * 3.5 + ram * 4 + clawDrive * 2.5 - swingDrive * 2.2 - kick * 3) * s, 0);
  if (pitch) {
    ctx.scale(1 - 0.1 * Math.min(1, Math.abs(pitch) / 0.45), 1);
    ctx.translate(0, cy);
    ctx.rotate(pitch);
    ctx.translate(0, -cy);
  }
  // wrestling: both animals ride the same 8Hz tug — facing opposite ways,
  // the shared clock stretches the pair apart and slams them back together
  if (strain > 0.01 || thrash > 0.01) ctx.translate(Math.sin(G.time * 8) * (strain * 1.8 + thrash * 2.6) * Math.min(1.4, s), 0);
  if (o.hurtT > 0 && Math.floor(o.hurtT * 24) % 2 === 0) ctx.globalAlpha = 0.55;

  // ---------------- skeleton anchors ----------------
  // foreLift (atlasaurus): the giraffe posture — shoulders carried high on
  // long front legs, the whole back sloping down toward the hips.
  // o.rear is the DYNAMIC version of the same lift: a browser rearing up
  // on its hind legs to reach the canopy, easing back down afterwards
  const fl = ((d.foreLift || 0) + (o.rear || 0) * 0.7 + kick * 0.85) * bodyH;
  const hipX = -bodyL * 0.22, hipY = cy + bodyH * 0.16;
  // quad front shoulder — shFwd lets a species carry its forelimbs further
  // forward on the body (the brachiosaur front-heavy stance)
  const shX = bodyL * (0.27 + (d.shFwd || 0)), shY = cy + bodyH * 0.18 - fl * 0.62;
  const neckBase = { x: bodyL * 0.36, y: cy - bodyH * 0.14 - fl * 0.6 };
  // foraging quadrupeds keep a gentler neck bend — the lowered body does the rest
  const hdN = hdA * (d.forageQuad ? 0.62 : 1);
  let nAng = lerp(L.neckAng, -0.6, hdN);
  // canopy browsing (sauropods): the neck cranes UP into the trees instead —
  // its own animation, nothing like the head-down graze
  const hu = Math.max(o.headUp || 0, callUp);   // the broadcast cranes skyward
  if (hu > 0.01) nAng = lerp(nAng, 1.3, hu);
  // idle head scanning: standing animals slowly look around
  nAng += Math.sin(G.time * 0.55 + (o.x || 0) * 0.045) * 0.055 * (1 - move) * (1 - hdA);
  // the drink stretches the neck OUT as well as down — deeper than any
  // graze — and the swallow throws it back up, snout tipped skyward.
  // A run reaches the neck forward into the sprint.
  nAng -= dDip * 0.14;
  nAng = lerp(nAng, L.neckAng * 0.5 + 0.85, dSwal);
  nAng -= Math.min(0.38, Math.abs(nAng) * 0.4 + 0.1) * run * move * (1 - hdA);
  nAng -= callBow * 0.4;                          // the friendly bow dips smooth
  nAng += callJerk * Math.sin(cT * 19) * 0.26;    // the threat flings side to side
  // neckGrow (nivalotitan): hatchlings carry a proportionally SHORT neck and
  // grow into the full tower — the 2×-body neck is earned, not hatched with
  const nl = L.neckLen * s * (d.neckGrow ? 0.55 + 0.45 * g : 1);
  const headC = {
    x: neckBase.x + Math.cos(nAng) * nl + (lunge * 5 + ram * 6) * s,
    y: Math.min(neckBase.y - Math.sin(nAng) * nl + hdN * legLen * 0.85 - ram * 3 * s, -3.5 * s),
  };
  // the performances move the head itself: sips bob it at the water, the
  // pluck tugs it against the stems, the wrench heaves it up and back
  headC.x += (pluck * 1.3 - wrench * 3) * s;
  headC.y += (lap * 1.5 - dSwal * 2.5 - wrench * 4.5) * s;
  // head pitch: the ram tips the horn up, the swallow and the wrench throw
  // the snout skyward, the pluck angles it down into the stems
  const headAng = -nAng * 0.35 + hdN * 0.8 - ram * 0.55 - dSwal * 0.8 - wrench * 0.5 + pluck * 0.08
    + callBow * 0.3 + callJerk * Math.sin(cT * 27) * 0.28;
  const hl = L.head[0] * s * headMul, hh = L.head[1] * s * headMul;
  const cosH = Math.cos(headAng), sinH = Math.sin(headAng);
  const hPt = (fx, fy) => ({                              // head-local -> local
    x: headC.x + fx * hl * cosH - fy * hh * sinH,
    y: headC.y + fx * hl * sinH + fy * hh * cosH,
  });
  // snoutHook (poekilopleuron): the muzzle's crest keels gently UP along
  // its length, then the tip turns sharply DOWN — the tip sits lower
  const snout = hPt(0.74, d.snoutHook ? 0.16 : 0.02);

  // ---------------- legs ----------------
  function footPose(off, stride, baseX) {
    // running stretches the stride and snaps the feet higher; a pinned
    // victim scrabbles — short frantic strokes on its own fast clock; a
    // straining wrestler digs its feet in wide and stays planted
    const kick = Math.max(thrash, bth * 0.5);   // pinned scrabble, or a lazy bath-kick
    const mvL = Math.max(move, kick * 0.9);
    const phL = ph + G.time * (12 - 5 * bth) * kick;
    const str = stride * (1 + 0.5 * run) * (1 - 0.5 * kick);
    const sw = Math.sin(phL + off);
    // planted foot (sw < 0) travels backward under the body; lifted foot swings forward
    const fx = baseX - Math.cos(phL + off) * str * mvL
      + (1 - mvL) * (off > 2 ? -1.5 : 3.5) * s
      + strain * (off > 2 ? -2.6 : 2.6) * s;
    const lift = Math.max(0, sw) * 3.2 * (1 + 0.9 * run) * mvL * Math.min(1.2, s);
    return { x: fx, y: -lift };
  }
  function drawLeg(hx, hy, off, stride, far, front) {
    // a real dinosaur leg is a Z, not a hook: thigh angled forward to a
    // KNEE, shin angled back to a HOCK (the ankle, carried high off the
    // ground), then the metatarsus dropping forward onto a spread of toes.
    // The foot contact point is still what footPose plants; the hock is
    // raised above it and the two-bone IK solves thigh+shin to the hock.
    const reach = -hy;
    const f = footPose(off, stride, hx + (front ? 1 : 2.5) * s);
    if (!front && kick > 0) { f.x += kick * legLen * 1.6; f.y -= kick * legLen * 1.05; }   // the hind feet thrown forward and UP
    if (front && kick > 0) { f.y -= kick * legLen * 0.55; f.x += kick * 4 * s; }         // forelegs tucked up as it rears
    if (front && !far && punchLift > 0) { f.y -= punchLift * legLen * 0.4; f.x -= punchLift * legLen * 0.12; }   // the punch's tell: foot up, drawn back
    if (front && !far && punch > 0) { f.x += punch * legLen * 0.95; f.y -= punch * legLen * 0.3; }               // …and the jab
    // metatarsus: theropods run on long ones; front limbs and squat
    // quadrupeds carry a short pastern (mtMul tunes it per species)
    const mt = reach * (front ? 0.16 : 0.24) * (d.mtMul || 1);
    const hock = { x: f.x - mt * (front ? 0.15 : 0.42), y: f.y - mt * 0.92 };
    // thigh + shin only a little longer than the hip-to-hock drop: enough
    // to keep a bent knee, not so much slack that the knee pumps up and
    // down with every step (that read as a limp in the zoomed lobby preview)
    const ll1 = (reach - mt * 0.92) * (front ? 0.56 : 0.57), ll2 = (reach - mt * 0.92) * (front ? 0.62 : 0.62);
    const ik = legIK(hx, hy, hock.x, hock.y, ll1, ll2, front ? 0.55 : -0.6); // hind knee forward, front elbow back
    // near leg: body color so it reads as the same animal; far leg: shaded.
    // legCol overrides it outright — some birds wear black stockings
    const base = d.legCol || C.mid;
    const body = far ? shade(base, 0.6) : base;
    const dark = far ? shade(C.line, 1.35) : C.line;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const tw = legW * (front ? 0.7 : 1.3);        // half-width at hip
    const kw = legW * (front ? 0.48 : 0.62);      // half-width at knee
    const aw = legW * (front ? 0.36 : 0.36);      // half-width at hock
    const mw = legW * (front ? 0.32 : 0.28);      // half-width of the metatarsus
    const fx = ik.fx, fy = ik.fy;                 // the hock (IK end point)
    {
      const hyIn = hy - legW * 0.6;               // anchor pulled up into the body mass
      const d1x = ik.kx - hx, d1y = ik.ky - hyIn;
      const l1n = Math.hypot(d1x, d1y) || 1;
      const p1x = -d1y / l1n, p1y = d1x / l1n;
      const d2x = fx - ik.kx, d2y = fy - ik.ky;
      const l2n = Math.hypot(d2x, d2y) || 1;
      const p2x = -d2y / l2n, p2y = d2x / l2n;
      const d3x = f.x - fx, d3y = f.y - fy;
      const l3n = Math.hypot(d3x, d3y) || 1;
      const p3x = -d3y / l3n, p3y = d3x / l3n;
      const trace = (path) => {
        path.moveTo(hx - p1x * tw, hyIn - p1y * tw);
        path.quadraticCurveTo(                                     // outer thigh bulge
          hx + d1x * 0.45 - p1x * tw * 1.65, hyIn + d1y * 0.45 - p1y * tw * 1.65,
          ik.kx - p2x * kw, ik.ky - p2y * kw);
        path.quadraticCurveTo(                                     // outer shin (front of the drumstick)
          ik.kx + d2x * 0.45 - p2x * kw * 1.1, ik.ky + d2y * 0.45 - p2y * kw * 1.1,
          fx - p3x * aw, fy - p3y * aw);
        path.lineTo(f.x - p3x * mw, f.y - p3y * mw - 0.4);           // down the metatarsus
        path.lineTo(f.x + p3x * mw, f.y + p3y * mw - 0.4);
        path.lineTo(fx + p3x * aw * 1.15 - d3x * 0.06, fy + p3y * aw * 1.15 - d3y * 0.06);   // the hock knuckle
        path.quadraticCurveTo(                                     // back of the calf: the drumstick
          ik.kx + d2x * 0.42 + p2x * kw * 1.55, ik.ky + d2y * 0.42 + p2y * kw * 1.55,
          ik.kx + p2x * kw, ik.ky + p2y * kw);
        path.quadraticCurveTo(                                     // inner thigh
          hx + d1x * 0.4 + p1x * tw * 1.15, hyIn + d1y * 0.4 + p1y * tw * 1.15,
          hx + p1x * tw, hyIn + p1y * tw);
      };
      const fillP = new Path2D();
      trace(fillP);
      fillP.closePath();
      ctx.fillStyle = body;
      ctx.fill(fillP);
      // stroke only the limb contour (open path) so no seam cuts across the body
      const strokeP = new Path2D();
      trace(strokeP);
      // tone: the back of the thigh and calf sink into shadow, the front
      // catches the light — clipped to the limb so nothing spills
      ctx.save();
      ctx.clip(fillP);
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(20,12,4,0.2)';
      ctx.lineWidth = legW * (front ? 0.5 : 0.8);
      ctx.beginPath();
      ctx.moveTo(hx + p1x * tw * 1.1, hyIn + p1y * tw * 1.1);
      ctx.quadraticCurveTo(hx + d1x * 0.4 + p1x * tw * 1.3, hyIn + d1y * 0.4 + p1y * tw * 1.3, ik.kx + p2x * kw * 1.1, ik.ky + p2y * kw * 1.1);
      ctx.quadraticCurveTo(ik.kx + d2x * 0.42 + p2x * kw * 1.7, ik.ky + d2y * 0.42 + p2y * kw * 1.7, fx + p3x * aw * 1.2, fy + p3y * aw * 1.2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,205,0.16)';
      ctx.lineWidth = legW * (front ? 0.3 : 0.45);
      ctx.beginPath();
      ctx.moveTo(hx - p1x * tw * 0.9, hyIn - p1y * tw * 0.9);
      ctx.quadraticCurveTo(hx + d1x * 0.45 - p1x * tw * 1.3, hyIn + d1y * 0.45 - p1y * tw * 1.3, ik.kx - p2x * kw * 0.7, ik.ky - p2y * kw * 0.7);
      ctx.stroke();
      const grdL = ctx.createLinearGradient(0, hyIn, 0, f.y);
      grdL.addColorStop(0, 'rgba(20,10,4,0)');
      grdL.addColorStop(1, 'rgba(20,10,4,0.2)');
      ctx.fillStyle = grdL;
      ctx.fill(fillP);
      ctx.restore();
      ctx.strokeStyle = dark;
      ctx.lineWidth = lineW * 0.85;
      ctx.stroke(strokeP);
      if (!far) {
        // soft thigh shading crease, and the hollow behind the knee
        ctx.strokeStyle = 'rgba(20,12,4,0.25)';
        ctx.lineWidth = lineW * 0.7;
        if (!front) {
          ctx.beginPath();
          ctx.moveTo(hx + p1x * tw * 0.5, hyIn + p1y * tw * 0.55 + legW * 0.5);
          ctx.quadraticCurveTo(
            hx + d1x * 0.45, hyIn + d1y * 0.5 + legW * 0.3,
            ik.kx + p2x * kw * 0.4, ik.ky + p2y * kw * 0.4);
          ctx.stroke();
        }
        if (s > 0.5) {
          ctx.beginPath();
          ctx.moveTo(ik.kx + p2x * kw * 0.7, ik.ky + p2y * kw * 0.7);
          ctx.quadraticCurveTo(ik.kx + d2x * 0.3 + p2x * kw * 0.9, ik.ky + d2y * 0.3 + p2y * kw * 0.9,
            ik.kx + d2x * 0.55 + p2x * kw * 0.6, ik.ky + d2y * 0.55 + p2y * kw * 0.6);
          ctx.stroke();
        }
      }
    }
    // foot: a spread of three toes fanning forward off the ball of the foot,
    // each tipped with a claw — the foot is what says "dinosaur" at a glance
    ctx.fillStyle = body;
    ctx.strokeStyle = dark;
    ctx.lineWidth = lineW * 0.85;
    const quad = !d.biped;
    const tl = legW * (quad ? (front ? 0.85 : 0.95) : (front ? 1.05 : 1.35)) * (d.toeMul || 1);   // middle-toe length
    const toeW = Math.max(0.55, legW * (front ? 0.24 : 0.22));
    const heelX = f.x - mw * 1.1, heelY = f.y;
    const toes = quad ? [[0.55, -0.04], [0.95, 0], [0.78, 0.02]]
      : front ? [[0.42, -0.06], [0.92, 0]] : [[0.5, -0.05], [1.0, 0], [0.74, 0.02]];
    // the whole foot as one pad first, so the toes never gap at small sizes
    // (a quadruped's is a rounded column foot, not a wedge)
    ctx.beginPath();
    ctx.moveTo(heelX, heelY - mw * 0.9);
    if (quad) {
      ctx.quadraticCurveTo(f.x + tl * 0.5, f.y - legW * 0.75, f.x + tl, f.y - legW * 0.3);
      ctx.quadraticCurveTo(f.x + tl + 0.6 * s, f.y - legW * 0.1, f.x + tl + 0.3 * s, f.y);
    } else {
      ctx.quadraticCurveTo(f.x + tl * 0.4, f.y - legW * 0.55, f.x + tl, f.y - 0.5);
      ctx.lineTo(f.x + tl + 0.8 * s, f.y);
    }
    ctx.lineTo(heelX, f.y);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    if (s > 0.42 && !quad) {
      // individual toes over the pad (nearest toe drawn last, on top)
      for (const [len, dy] of toes) {
        const tipX = f.x + tl * len, tipY = f.y + dy * legW;
        ctx.beginPath();
        ctx.moveTo(f.x + mw * 0.2, f.y - legW * 0.42);
        ctx.quadraticCurveTo(f.x + tl * len * 0.55, f.y - legW * 0.45, tipX, tipY - toeW * 0.8);
        ctx.lineTo(tipX + 0.4 * s, tipY);
        ctx.lineTo(f.x + mw * 0.1, f.y);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
    }
    // the raptor's sickle: the second toe's great claw held up off the
    // ground, curving forward from the top of the foot
    if (!front && (d.sickle || skullOf(key).sickle) && s > 0.35) {
      const bx = f.x + mw * 0.6, by = f.y - legW * 0.5;
      ctx.fillStyle = mixHex(C.belly, C.line, 0.25);
      ctx.strokeStyle = dark;
      ctx.lineWidth = lineW * 0.6;
      ctx.beginPath();
      ctx.moveTo(bx - 0.9 * s, by + 0.2 * s);
      ctx.quadraticCurveTo(bx + 1.6 * s, by - legW * 0.9, bx + 2.6 * s, by - legW * 1.35);
      ctx.quadraticCurveTo(bx + 1.2 * s, by - legW * 0.55, bx + 0.9 * s, by + 0.3 * s);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // claws: dark hooks off every toe tip, biting into the ground — a
    // quadruped's are short blunt nails on the front of the pad
    ctx.fillStyle = dark;
    const cs = quad ? 0.6 : 1;
    for (const [len, dy] of toes) {
      const cxx = f.x + tl * len + 0.3 * s * cs, cyy = f.y + dy * legW;
      ctx.beginPath();
      ctx.moveTo(cxx - 0.9 * s * cs, cyy - Math.max(1, 1.5 * s * cs));
      ctx.quadraticCurveTo(cxx + 1.4 * s * cs, cyy - 0.9 * s * cs, cxx + 1.6 * s * cs, cyy + 0.1);
      ctx.lineTo(cxx - 0.9 * s * cs, cyy);
      ctx.closePath(); ctx.fill();
    }
    if (quad && s > 0.42) {
      // toe seams on the pad
      ctx.strokeStyle = dark; ctx.lineWidth = lineW * 0.5;
      for (const [len] of toes.slice(0, 2)) {
        const sx2 = f.x + tl * len * 0.8;
        ctx.beginPath(); ctx.moveTo(sx2, f.y - legW * 0.35); ctx.lineTo(sx2 + 0.3 * s, f.y); ctx.stroke();
      }
    }
  }

  // far-side limbs (foraging quadrupeds put their forelimbs down to graze)
  const quadNow = !d.biped || (d.forageQuad && hdA > 0.4);
  // the shoulder rides the CHEST: a fore-lifted (upright/rearing) body carries
  // its arms up with it, and armUp raises the socket further per species.
  // clawSecond species (riojasaurus) swing the tail on SPACE and the arm on M:
  // the arm swipe listens to its own clock (o.clawT), never the tail's attackT
  const armOpts = (far) => ({
    x: bodyL * 0.26 - (far ? 2.2 : 0) * s, y: cy + bodyH * (0.16 - (d.armUp || 0)) - fl * 0.6 + (far ? 1.4 : 0) * s,
    s: s * (d.armScale || 1), lineW, key, ph: far ? ph + Math.PI : ph, move, far,
    atk: d.clawSecond ? Math.max(o.clawT || 0, d.armAndJaw ? atk : 0) : atk,
  });
  drawLeg(hipX, hipY, Math.PI, legLen * 0.42, true, false);
  if (quadNow) drawLeg(shX, shY, Math.PI * 1.55, legLen * 0.36, true, true);
  else if (d.biped) drawArm(ctx, d, C, armOpts(true));

  // ---------------- spine & silhouette ----------------
  const tailLen = L.tail[0] * s;
  const tailBaseW = bodyH * 0.34;
  // walking sway plus a slow idle swish so standing dinos stay alive — a
  // run stiffens the tail into a rudder, a pinned victim LASHES it
  const sway = (t) => (Math.sin(ph * 0.85 + t * 2.4) * 1.2 * Math.min(1.3, s) * t
    + Math.sin(G.time * 1.5 + t * 2.1 + (o.x || 0) * 0.05) * 1.7 * Math.min(1.3, s) * t * (1 - move))
    * (1 - 0.55 * run * move)
    + Math.sin(G.time * 9.5 + t * 3.2) * 3.6 * Math.min(1.3, s) * t * thrash;
  // the tail whip: starts already wound up high the instant the attack lands,
  // slams down through neutral, follows through below and settles — amplitude
  // grows toward the tip so the whole tail (thagomizer and all) visibly swings
  // swingPh (0 → 1 across the swing) is hoisted above with the body drives
  const swingY = (t) => tailAtk > 0
    ? -(1 - swingPh) * Math.sin((0.25 + swingPh * 1.1) * TAU) * bodyH * 0.62 * Math.pow(t, 1.3)
    : 0;
  const tailY = (t) => cy - d.tailUp * tailLen * 0.34 * t + sway(t) + t * t * 1.5 * s + swingY(t) + kick * t * bodyH * 0.45
    - run * move * tailLen * 0.05 * t;   // streamed out level behind the sprint
  const pts = [];
  for (let i = 5; i >= 1; i--) {
    const t = i / 5;
    // paddle tails stay slender, then flare into a deep flat fin at the end;
    // the 0.82 keeps the flare from closing to a point, so the tip caps blunt
    const pad = d.paddleTail
      ? bodyH * 0.32 * Math.pow(Math.sin(clamp((t - 0.62) / 0.38, 0, 1) * Math.PI * 0.82), 0.75)
      : 0;
    pts.push({
      x: -bodyL * 0.42 - tailLen * t,
      y: tailY(t),
      w: Math.max(0.7 * s, tailBaseW * Math.pow(1 - t, 0.9) + 0.6 * s + pad),
    });
  }
  // ornithopods carry an arched back, highest over the hips; foreLift slopes
  // the whole torso up toward high shoulders instead (the atlasaurus stance);
  // chest deepens the FRONT of the torso into a brachiosaur keel — the body
  // is at its thickest right under the high shoulders instead of tapering
  const arch = d.arch || 0;
  const chest = d.chest || 0;
  const humpL = d.humpLow ? bodyH : 0;   // megaraptorid: slight rise over the hips
  pts.push({ x: -bodyL * 0.40, y: cy - bodyH * 0.02 + fl * 0.08, w: bodyH * 0.40, hump: humpL * 0.09 });
  pts.push({ x: -bodyL * 0.16, y: cy - bodyH * 0.09 * arch - fl * 0.12, w: bodyH * (0.5 + 0.06 * arch + 0.04 * chest), hump: humpL * 0.15 + bodyH * 0.025 });
  pts.push({ x: bodyL * 0.14, y: cy - bodyH * 0.02 - fl * 0.36, w: bodyH * (0.47 - 0.04 * arch + 0.15 * chest), hump: humpL * 0.04 + bodyH * 0.035 });
  pts.push({ x: bodyL * 0.34, y: cy - bodyH * 0.10 - fl * 0.58, w: bodyH * (0.38 - 0.05 * arch + 0.24 * chest) });
  // neck
  const nSeg = 3;
  const nW = d.neckW || skullOf(key).neckW || 1;   // sauropods slender, tyrannosaurs bull-necked
  for (let i = 1; i <= nSeg; i++) {
    const t = i / (nSeg + 0.4);
    pts.push({
      x: lerp(neckBase.x, headC.x - hl * 0.18 * cosH, t),
      // neckArc bows the neck upward mid-length — the spinosaur S-curve
      y: lerp(neckBase.y, headC.y - hl * 0.18 * sinH, t) - Math.sin(t * Math.PI) * bodyH * (0.03 + (d.neckArc || 0) * (1 - hdN)),
      w: lerp(bodyH * 0.34 * nW, hh * 0.5, Math.pow(t, 0.8)),
    });
  }
  // skull: cranium bump then taper to snout — species can override the taper
  // (snoutW / snoutMidW) for thick blunt muzzles that never come to a point,
  // and skullArch bows the crown upward mid-snout (the carcharodontosaurid
  // Roman-nosed profile)
  const SK = skullOf(key);
  const cr = hPt(-0.05, -0.06);
  const bw = hPt(SK.brow[0], SK.brow[1] - (d.skullArch ? 0.06 : 0));
  const mi = hPt(SK.mid[0], SK.mid[1] - (d.skullArch ? 0.08 : 0));
  pts.push({ x: cr.x, y: cr.y, w: hh * SK.cr });
  pts.push({ x: bw.x, y: bw.y, w: hh * SK.brow[2] });
  pts.push({ x: mi.x, y: mi.y, w: hh * (d.snoutMidW || SK.mid[2]) });
  if (d.snoutHook) {
    // the keel's high point just behind the tip, then the drop
    // centres climb while widths grow so the JAW stays level and only the
    // crest rises — then a narrow tip point drops it
    const kp = hPt(0.58, -0.2);
    pts.push({ x: kp.x, y: kp.y, w: hh * 0.56 });
    const tp = hPt(0.69, 0.02);
    pts.push({ x: tp.x, y: tp.y, w: hh * 0.32 });
  }
  pts.push({ x: snout.x, y: snout.y, w: hh * (d.snoutW || SK.snout) });

  const skin = skinPath(pts);

  // lower jaw (behind mouth wedge, drawn after body so it shows as chin/open
  // jaw) — the rip saws it, the chew grinds it, the lap sips with it
  const open = clamp(lunge * 0.55 + tRip * 0.5 + grind * 0.3 + lap * 0.15 + callJaw, 0, 0.9);
  const hinge = hPt(-0.02, 0.32);

  // silhouette fill + layered shading (clipped)
  ctx.fillStyle = C.mid;
  ctx.fill(skin.path);
  ctx.save();
  ctx.clip(skin.path);
  {
    // counter-shading that follows the animal: thick strokes along the
    // top and bottom outlines, half clipped away -> dorsal & belly bands
    const strokeAlong = (arr, color, width) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(arr[0].x, arr[0].y);
      for (let i = 1; i < arr.length - 1; i++) {
        const mx = (arr[i].x + arr[i + 1].x) / 2, my = (arr[i].y + arr[i + 1].y) / 2;
        ctx.quadraticCurveTo(arr[i].x, arr[i].y, mx, my);
      }
      ctx.lineTo(arr[arr.length - 1].x, arr[arr.length - 1].y);
      ctx.stroke();
    };
    // a tonal ramp instead of two hard bands: a wide soft dorsal tone, the
    // dorsal colour proper, the shade sinking toward the belly, the pale
    // belly, then a light-from-above gradient over everything so the
    // barrel, neck and tail all round away from the sky
    // each band is laid down in three feathered passes, so its edge blends
    // into the tone beneath instead of cutting a cel line across the hide
    const soft = (arr, color, width) => {
      ctx.globalAlpha = 0.3; strokeAlong(arr, color, width * 1.25);
      ctx.globalAlpha = 0.45; strokeAlong(arr, color, width);
      ctx.globalAlpha = 1; strokeAlong(arr, color, width * 0.7);
    };
    soft(skin.top, mixHex(C.top, C.mid, 0.5), bodyH * 0.95);
    soft(skin.top, C.top, bodyH * 0.55);
    ctx.globalAlpha = 0.35; strokeAlong(skin.bot, C.shade, bodyH * 1.05);
    ctx.globalAlpha = 0.5; strokeAlong(skin.bot, C.shade, bodyH * 0.8);
    ctx.globalAlpha = 1;
    soft(skin.bot, mixHex(C.belly, C.shade, 0.35), bodyH * 0.66);
    soft(skin.bot, C.belly, bodyH * 0.42);
    // species pattern
    drawPattern(ctx, key, d, C, { cy, bodyL, bodyH, s, pts, tailLen, g, coat: o.skin });
    // skin texture: a scatter of small scales in the hide's dark tone with a
    // lit fleck beside each — reads as pebbled hide, not confetti
    const rng = speckleRng(key.charCodeAt(0) * 7919 + 17);
    const scaleDark = 'rgba(20,12,4,0.18)', scaleLite = 'rgba(255,244,214,0.13)';
    const nSc = s > 0.6 ? 54 : 30;
    for (let i = 0; i < nSc; i++) {
      const sx = -bodyL * 0.55 - tailLen * 0.35 + rng() * (bodyL * 1.1 + tailLen * 0.35);
      const sy = cy - bodyH * 0.42 + rng() * bodyH * 0.8;
      const rx = (0.55 + rng() * 0.7) * s, ry = rx * (0.6 + rng() * 0.3);
      ctx.fillStyle = scaleDark;
      ctx.beginPath(); ctx.ellipse(sx, sy, rx, ry, 0.2, 0, TAU); ctx.fill();
      ctx.fillStyle = scaleLite;
      ctx.beginPath(); ctx.ellipse(sx - rx * 0.3, sy - ry * 0.5, rx * 0.55, ry * 0.45, 0.2, 0, TAU); ctx.fill();
    }
    // skin folds: loose hide creases at the throat, the shoulder, the hip
    // and the tail root — short soft curves in the shadow tone
    ctx.strokeStyle = 'rgba(20,12,4,' + (s > 0.8 ? 0.14 : 0.08) + ')';
    ctx.lineWidth = Math.max(0.5, lineW * 0.55);
    ctx.lineCap = 'round';
    const fold = (x0, y0, x1, y1, bx, by) => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(bx, by, x1, y1); ctx.stroke(); };
    for (let k = 0; k < 2; k++) {   // tail root: two soft rings
      const fx0 = -bodyL * 0.42 - k * 3 * s;
      fold(fx0 + 0.6 * s, cy - bodyH * (0.2 - k * 0.03), fx0 - 0.4 * s, cy + bodyH * (0.18 - k * 0.04), fx0 - 1.8 * s, cy - bodyH * 0.02);
    }
    for (let k = 0; k < 1; k++) {   // hip crease over the thigh root
      fold(hipX + bodyL * (0.02 + k * 0.05), cy + bodyH * 0.02, hipX + bodyL * (0.1 + k * 0.05), cy + bodyH * 0.34, hipX + bodyL * (0.02 + k * 0.05), cy + bodyH * 0.22);
    }
    for (let k = 0; k < 2; k++) {   // shoulder
      fold(bodyL * (0.2 + k * 0.06), cy - bodyH * 0.05, bodyL * (0.16 + k * 0.06), cy + bodyH * 0.3, bodyL * (0.24 + k * 0.06), cy + bodyH * 0.15);
    }
    for (let k = 0; k < 3; k++) {   // throat rings down the underside of the neck
      const t = 0.3 + k * 0.22;
      const nx = lerp(neckBase.x, headC.x, t), ny = lerp(neckBase.y, headC.y, t);
      const w = lerp(bodyH * 0.3, hh * 0.45, t);
      fold(nx - 1.5 * s, ny + w * 0.35, nx + 1.2 * s, ny + w * 0.95, nx - 1.4 * s, ny + w * 0.8);
    }
    // light from above: a soft vertical gradient over the whole animal
    const grd = ctx.createLinearGradient(0, cy - bodyH * 0.75, 0, cy + bodyH * 0.55);
    grd.addColorStop(0, 'rgba(255,242,210,0.16)');
    grd.addColorStop(0.45, 'rgba(255,242,210,0)');
    grd.addColorStop(0.7, 'rgba(20,10,4,0)');
    grd.addColorStop(1, 'rgba(20,10,4,0.22)');
    ctx.fillStyle = grd;
    ctx.fillRect(-bodyL - tailLen, cy - bodyH * 3 - L.neckLen * s, (bodyL + tailLen) * 2 + L.neckLen * s * 2, bodyH * 4 + L.neckLen * s);
    // ambient occlusion: where the thigh and the neck meet the barrel
    ctx.fillStyle = 'rgba(20,12,4,0.16)';
    ctx.beginPath();
    ctx.ellipse(hipX + bodyL * 0.03, hipY + bodyH * 0.14, bodyL * 0.16, bodyH * 0.2, 0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(20,12,4,0.1)';
    ctx.beginPath();
    ctx.ellipse(neckBase.x - bodyL * 0.02, neckBase.y + bodyH * 0.28, bodyL * 0.1, bodyH * 0.22, -0.3, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // rim light along the back
  ctx.strokeStyle = 'rgba(255,240,205,0.28)';
  ctx.lineWidth = Math.max(0.7, lineW * 0.9);
  ctx.beginPath();
  const rimA = Math.floor(skin.top.length * 0.18), rimB = Math.floor(skin.top.length * 0.72);
  for (let i = rimA; i <= rimB; i++) {
    const p = skin.top[i];
    if (i === rimA) ctx.moveTo(p.x + 0.6, p.y + 1); else ctx.lineTo(p.x + 0.6, p.y + 1);
  }
  ctx.stroke();

  // outline: a fine tinted line, thickening along the underside where the
  // hide turns into shadow — line weight that follows the light
  ctx.strokeStyle = C.line;
  ctx.lineWidth = lineW * 0.85;
  ctx.lineJoin = 'round';
  ctx.stroke(skin.path);
  ctx.lineWidth = lineW * 1.35;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 1; i < skin.bot.length - 1; i++) {
    const p = skin.bot[i], q = skin.bot[i + 1];
    if (i === 1) ctx.moveTo(p.x, p.y);
    ctx.quadraticCurveTo(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2);
  }
  ctx.stroke();

  // dorsal fuzz (feathered species) — jagged fringe along the back and tail.
  // Every quill TRAILS: it leaves the skin along the local spine direction and
  // sweeps toward the tail tip, so the tail streams instead of standing up in
  // bristles. (skin.top runs tail -> snout, so frac 0 is the tail end, where
  // the sweep is flattest and longest.)
  if (d.fuzz || (SKINS[o.skin] && SKINS[o.skin].feathers)) {
    ctx.strokeStyle = shade(C.top, 0.8);
    ctx.lineWidth = Math.max(0.6, lineW * 0.7);
    ctx.lineCap = 'round';
    for (let i = rimA; i < rimB; i += 2) {
      const p = skin.top[i];
      const a = skin.top[Math.max(0, i - 1)], b = skin.top[Math.min(skin.top.length - 1, i + 1)];
      let tx = b.x - a.x, ty = b.y - a.y;                 // tangent, pointing headward
      const tn = Math.hypot(tx, ty) || 1;
      tx /= tn; ty /= tn;
      const nx = ty, ny = -tx;                            // outward (up) normal
      const frac = (i - rimA) / Math.max(1, rimB - rimA); // 0 tail … 1 shoulder
      const back = lerp(2.3, 0.75, frac), up = lerp(0.5, 1.05, frac);
      let dx = -tx * back + nx * up, dy = -ty * back + ny * up;
      const dn = Math.hypot(dx, dy) || 1;
      const len = s * lerp(2.7, 1.9, frac);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + dx / dn * len, p.y + dy / dn * len);
      ctx.stroke();
    }
  }
  // feather coat (aardiraptor): soft shingle strokes texturing the whole
  // upper body — they thin out and STOP well above the bare underbelly
  const coatSkin = !!(SKINS[o.skin] && SKINS[o.skin].feathers);   // a skin can put a full coat on a bare species
  if (d.featherCoat || coatSkin) {
    ctx.save();
    ctx.clip(skin.path);
    ctx.lineWidth = Math.max(0.55, lineW * (coatSkin ? 0.8 : 0.6));
    const frng = speckleRng(key.charCodeAt(0) * 991 + 7);
    const nF = coatSkin ? 90 : 40, reach = coatSkin ? 0.62 : 0.52;   // a skin coat is longer and thicker
    for (let i = 0; i < nF; i++) {
      const x = -bodyL * 0.5 - (coatSkin ? tailLen * 0.3 : 0) + frng() * (bodyL + (coatSkin ? tailLen * 0.3 : 0));
      const yFrac = frng();                                  // 0 = spine … 1 = midline
      const y = cy - bodyH * 0.48 + yFrac * bodyH * reach;   // never reaches the belly
      ctx.globalAlpha = (coatSkin ? 0.55 : 0.42) + 0.4 * (1 - yFrac);
      ctx.strokeStyle = i % 3 ? shade(C.top, 0.84) : i % 3 === 1 ? shade(C.mid, 1.12) : mixHex(C.belly, C.mid, 0.4);
      const ln = coatSkin ? 4.2 : 3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x - ln * 0.5 * s, y + 1.3 * s, x - ln * s, y + 0.9 * s);
      ctx.stroke();
    }
    if (coatSkin) {
      // and a neck ruff: long soft plumes down the back of the neck
      ctx.lineWidth = Math.max(0.6, lineW * 0.75);
      for (let k = 0; k < 7; k++) {
        const t = 0.15 + k * 0.12;
        const nx = lerp(neckBase.x, headC.x, t), ny = lerp(neckBase.y, headC.y, t);
        const w = lerp(bodyH * 0.3, hh * 0.45, t);
        ctx.globalAlpha = 0.7;
        ctx.strokeStyle = k % 2 ? shade(C.top, 0.8) : shade(C.mid, 1.1);
        ctx.beginPath(); ctx.moveTo(nx, ny - w * 0.6); ctx.quadraticCurveTo(nx - 2.5 * s, ny - w * 0.9, nx - 4.5 * s, ny - w * 0.4); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  // species add-ons that sit on the silhouette (plates, scutes, plumes)
  drawBodyExtras(ctx, key, d, C, { cy, bodyL, bodyH, s, lineW, pts, skin, g, ph });

  // the dewlap: a soft throat pouch sagging from under the jaw down the
  // neck to the chest, with a lazy jiggle. Drawn before the head so the
  // jawline overlaps its root
  if (d.dewlap) {
    const j = hPt(-0.02, 0.36);                                // under the jaw hinge
    const chest = { x: bodyL * 0.36, y: cy + bodyH * 0.2 };    // where throat meets chest
    const jig = Math.sin(G.time * 2.2 + (o.x || 0) * 0.05) * 0.05 + move * 0.04;
    const sagX = (j.x + chest.x) / 2 - hl * 0.04;
    const sagY = Math.max(j.y, chest.y) + bodyH * (0.42 + jig);
    ctx.fillStyle = shade(C.belly, 0.94);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.85;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(j.x, j.y);
    ctx.quadraticCurveTo(sagX + hl * 0.12, sagY, sagX - hl * 0.05, sagY - bodyH * 0.02);
    ctx.quadraticCurveTo(chest.x - bodyL * 0.06, sagY - bodyH * 0.04, chest.x, chest.y);
    // seal the top edge back along the throat line (hidden under neck & head)
    ctx.quadraticCurveTo(neckBase.x + hl * 0.1, (j.y + chest.y) / 2 - bodyH * 0.04, j.x, j.y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // warm blush wash + two loose skin folds
    ctx.fillStyle = shade(C.acc, 1.05);
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.ellipse(sagX, sagY - bodyH * 0.1, hl * 0.16, bodyH * 0.14, 0.3, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(30,24,14,0.3)';
    ctx.lineWidth = lineW * 0.6;
    for (const fOff of [0.3, 0.55]) {
      ctx.beginPath();
      ctx.moveTo(lerp(j.x, chest.x, fOff), lerp(j.y, chest.y, fOff) + bodyH * 0.02);
      ctx.quadraticCurveTo(sagX, sagY - bodyH * 0.06 - fOff * 2 * s, lerp(j.x, chest.x, fOff + 0.24), lerp(j.y, chest.y, fOff + 0.24) + bodyH * 0.03);
      ctx.stroke();
    }
  }

  // ---------------- head details ----------------
  // a settled-down dino sleeps with its eyes closed (restT rides in on o)
  const blink = (o.restT || 0) > 0.55 || (hdA < 0.05 && ((G.time + (o.x || 0) * 0.137 + ph * 0.05) % 3.8) < 0.13);
  drawHead(ctx, key, d, C, {
    hPt, hl, hh, s, g, lineW, open, hinge, snout, eyeMul, headAng, blink, scar: o.scar,
  });

  // ---------------- near limbs & arms ----------------
  drawLeg(hipX, hipY, 0, legLen * 0.42, false, false);
  if (quadNow) drawLeg(shX, shY, Math.PI * 0.55, legLen * 0.36, false, true);
  else if (d.biped) drawArm(ctx, d, C, armOpts(false));

  // ---------------- weapon trails: every attack paints its own signature ----
  // a crescent chasing the tail sweep, twin slashes for the claws, a radial
  // burst off the ram, and a snap-flash streak behind closing jaws — all in
  // the species' own accent color, brightest at the hit frame
  const trailCol = mixHex(C.acc || '#ffe9a0', '#fff6dc', 0.55);
  ctx.lineCap = 'round';
  if (d.tailWeapon && kind === 'tail' && atk > 0.2) {
    const fade = (atk - 0.2) / 0.8;
    ctx.globalAlpha = 0.8 * fade;
    ctx.strokeStyle = trailCol;
    const rr = bodyL * 0.42 + tailLen * 0.72;
    ctx.lineWidth = 4.5 * s * fade + 0.8;
    ctx.beginPath();
    ctx.arc(-bodyL * 0.2, cy - bodyH * 0.1, rr, Math.PI * 0.62, Math.PI * (0.98 + swingPh * 0.3));
    ctx.stroke();
    ctx.lineWidth *= 0.45; ctx.globalAlpha *= 0.6;   // a thinner echo inside the sweep
    ctx.beginPath();
    ctx.arc(-bodyL * 0.2, cy - bodyH * 0.1, rr * 0.8, Math.PI * 0.66, Math.PI * (0.94 + swingPh * 0.3));
    ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (clawA > 0.25) {
    const fade = (clawA - 0.25) / 0.75, sw = 1 - clawA;   // sw sweeps the slash down-forward
    ctx.globalAlpha = 0.85 * fade;
    ctx.strokeStyle = trailCol;
    const cx0 = bodyL * 0.34, cy0 = cy - bodyH * 0.05, rr = L.leg[0] * s * 1.05;
    for (const off of [0, 0.22]) {                        // twin claw marks
      ctx.lineWidth = (3.4 - off * 6) * s * fade + 0.7;
      ctx.beginPath();
      ctx.arc(cx0, cy0, rr * (1 - off * 0.7), -1.3 + sw * 1.7, -0.55 + sw * 1.7);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (d.kick && kick > 0.25) {
    // the kick: speed-lines bursting forward off the hind feet
    ctx.globalAlpha = 0.85 * kick;
    ctx.strokeStyle = trailCol;
    ctx.lineWidth = 2 * s;
    const kx = hipX + legLen * 0.8, ky = hipY + legLen * 0.35;
    for (const aa of [-0.35, 0, 0.35]) {
      ctx.beginPath();
      ctx.moveTo(kx + Math.cos(aa) * 4 * s, ky + Math.sin(aa) * 4 * s);
      ctx.lineTo(kx + Math.cos(aa) * (4 + 9 * kick) * s, ky + Math.sin(aa) * (4 + 9 * kick) * s);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (d.headButt && ram > 0.25) {
    // impact burst: speed-lines radiating off the horn at the toss
    ctx.globalAlpha = 0.85 * ram;
    ctx.strokeStyle = trailCol;
    ctx.lineWidth = 1.7 * s;
    for (const aa of [-0.5, -0.15, 0.2]) {
      ctx.beginPath();
      ctx.moveTo(snout.x + Math.cos(aa) * 3 * s, snout.y + Math.sin(aa) * 3 * s);
      ctx.lineTo(snout.x + Math.cos(aa) * (3 + 7 * ram) * s, snout.y + Math.sin(aa) * (3 + 7 * ram) * s);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (lunge > 0.35 && !d.tailWeapon && !d.clawWeapon && !d.headButt) {
    // the snap-flash: a streak trailing the striking jaws
    ctx.globalAlpha = 0.75 * (lunge - 0.35) / 0.65;
    ctx.strokeStyle = trailCol;
    ctx.lineWidth = 2.6 * s;
    ctx.beginPath();
    ctx.moveTo(snout.x - lunge * 14 * s, snout.y + 1);
    ctx.lineTo(snout.x + 2 * s, snout.y);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// the submerged crocodile: a long dark shape under the surface. You were warned.
// ---------------------------------------------------------------------------
function drawCrocShadow(ctx, e) {
  const d = DINO[e.species];
  const s = d.scale;
  const len = (d.L.body[0] * 0.9 + d.L.tail[0] * 0.6) * s;
  const wid = d.L.body[1] * 0.55 * s;
  const ang = e.move > 0.2 && e.heading != null ? e.heading : (e.facing === 1 ? 0 : Math.PI);
  const sway = Math.sin(G.time * 1.1 + e.id * 2.7) * 0.05;
  // the Guardian of the Giants' Cradle is all but invisible down there:
  // a ghost of a shape, eyes that only catch the light now and then
  const gh = d.ghostWater ? 0.22 : 1;
  const glint = d.ghostWater ? 0.15 + 0.35 * Math.max(0, Math.sin(G.time * 0.7 + e.id)) : 0.75;
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.rotate(ang + sway);
  // body, snout and tail as soft dark lobes — barely more than murk
  ctx.fillStyle = 'rgba(14,32,28,' + (0.32 * gh).toFixed(3) + ')';
  ctx.beginPath(); ctx.ellipse(0, 0, len * 0.42, wid, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(14,32,28,' + (0.26 * gh).toFixed(3) + ')';
  ctx.beginPath(); ctx.ellipse(len * 0.5, 0, len * 0.24, wid * 0.5, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-len * 0.52, 0, len * 0.3, wid * 0.45, 0, 0, TAU); ctx.fill();
  // eyes just breaking the surface — the only warning there is
  ctx.fillStyle = 'rgba(214,196,92,' + glint.toFixed(3) + ')';
  ctx.beginPath(); ctx.arc(len * 0.36, -wid * 0.34, 1.1 * s, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(len * 0.36, wid * 0.34, 1.1 * s, 0, TAU); ctx.fill();
  ctx.restore();
  // faint wake ripple
  const pulse = (0.10 + 0.06 * Math.sin(G.time * 1.6 + e.id)) * gh;
  ctx.strokeStyle = 'rgba(225,240,238,' + pulse.toFixed(3) + ')';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(e.x, e.y, len * 0.55, wid * 1.7, 0, 0, TAU); ctx.stroke();
}

// ---------------------------------------------------------------------------
// fish, keyed on d.fishKind: 'gar' (slim toothy spindle), 'bass' (deep-bodied
// darter), 'coel' (thick lobe-finned coelacanth with a TAIL SLAP), 'shark'
// (elongate basker with a bony skull-shield)
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// PTERODACTYLUS (the flyer). Its body is lifted `alt` off its grounded
// shadow (the renderer draws the shadow, down on the ground: that is where
// the animal really IS). On land it stands on all fours, the wings folded up
// along its arms; afloat it sits on the sea like a gull; aloft the wings beat
// hard while it climbs (SPACE held) and spread into a glide as it sinks.
// The whole body tilts round the shared pivot by o.pitch, so a diagonal
// heading points the beak along the diagonal, exactly like the hit zones.
function drawPtero(ctx, key, o) {
  const d = DINO[key], L = d.L;
  const C = skinColors(key, o.gender, o.skin);
  const s = d.scale * sizeScale(o.growth != null ? o.growth : 1) * genderMod(o).size;
  const bl = L.body[0] * s, bh = L.body[1] * s, leg = L.leg[0] * s;
  const nl = L.neckLen * s, hl = L.head[0] * s, hh = L.head[1] * s;
  const alt = o.alt || 0, air = alt > 0.5;
  const sink = air ? 0 : waterSink(o, key);
  const wet = sink > 0;
  const move = o.move || 0, ph = o.phase || 0;
  const atk = o.attackT || 0;
  const strike = atk > 0 ? Math.sin(Math.min(1, atk) * Math.PI) : 0;
  // feeding: quick gull pecks (dip, tug, toss the morsel back)
  const tear = o.tear || 0, drink = o.drink || 0;
  let dip = 0, fGape = 0;
  if (tear > 0.02) {
    const ct = (o.actT || 0) % 0.9;
    const k = ct < 0.35 ? ct / 0.35 : ct < 0.6 ? 1 : 1 - (ct - 0.6) / 0.3;
    dip = k * tear;
    fGape = (ct > 0.6 ? 0.35 * Math.sin((ct - 0.6) / 0.3 * Math.PI) : 0.1 * k) * tear;
  }
  if (drink > 0.02) dip = Math.max(dip, drink * (0.7 + 0.3 * Math.sin((o.actT || 0) * 3)));
  if (o.gulp) fGape = Math.max(fGape, 0.3 * Math.abs(Math.sin(G.time * 12)));
  // CALLS (1: crane to the sky and cry · 2: a bow · 3: the threat, wings
  // half-flared and beak snapping) and REST (settled low, eyes shut)
  const cb = o.callB || 0, ck = o.callK || 0, cT = o.callT || 0;
  const callUp = ck === 1 ? cb : 0;
  const callBow = ck === 2 ? cb * Math.sin(clamp(cT / 0.7, 0, 1) * Math.PI) : 0;
  const callJerk = ck === 3 ? cb : 0;
  const callJaw = ck === 1 ? cb * (0.4 + 0.15 * Math.sin(G.time * 9)) : ck === 3 ? callJerk * (Math.sin(cT * 21) > 0 ? 0.5 : 0.08) : callBow * 0.2;
  const rest = air ? 0 : (o.restT || 0);
  const gape = strike * 0.55 + fGape + callJaw;
  const lw = Math.max(0.6, s * 0.8);
  const memb = C.shade || C.mid;
  ctx.save();
  ctx.translate(o.x, o.y);
  if (wet) {
    // the surface it floats on: a ripple ring, and nothing below it shows
    const rp = (G.time * 0.8 + (o.id || 0) * 0.37) % 1;
    ctx.strokeStyle = 'rgba(225,240,238,' + (0.35 * (1 - rp)).toFixed(3) + ')';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(0, 0, bl * (0.6 + rp * 0.4), bh * (0.35 + rp * 0.2), 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.rect(-bl * 4, -bl * 6, bl * 8, bl * 6); ctx.clip();
  }
  ctx.translate(0, sink - alt + (wet ? Math.sin(G.time * 2.2 + (o.id || 0)) * 0.6 : 0));
  ctx.scale(o.facing || 1, 1);
  if (o.hurtT > 0 && Math.floor(o.hurtT * 24) % 2 === 0) ctx.globalAlpha = 0.55;
  const cy = -(leg + bh * 0.42);   // the pivot (pitchPoint uses the same one)
  // the bill, in world terms (x, and height above the ground), so a carried
  // carcass rides in the drawn beak in every pose
  const billAt = (hx0, hy0, ang) => {
    const lx = hx0 + Math.cos(ang) * hl * 0.72 - Math.sin(ang) * hh * 0.2, ly = hy0 + Math.sin(ang) * hl * 0.72 + Math.cos(ang) * hh * 0.2;
    const pa = o.pitch || 0, dy = ly - cy;
    const x2 = lx * Math.cos(pa) - dy * Math.sin(pa), y2 = cy + lx * Math.sin(pa) + dy * Math.cos(pa);
    o.jawPt = { x: o.x + (o.facing || 1) * x2, h: alt - sink - y2, t: G.time, air };
  };
  if (o.pitch) { ctx.translate(0, cy); ctx.rotate(o.pitch); ctx.translate(0, -cy); }
  ctx.strokeStyle = C.line;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // a limb or neck: a thick outlined stroke through the given points
  const limb = (pts, w, col) => {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.strokeStyle = C.line; ctx.lineWidth = w + lw * 2; ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
    ctx.strokeStyle = C.line; ctx.lineWidth = lw;
  };
  // the head: a long, narrow, slightly downturned beak with fine teeth and
  // a little crest at the back of the skull
  const head = (x, y, ang) => {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = C.mid;   // lower jaw
    ctx.save(); ctx.rotate(gape);
    ctx.beginPath();
    ctx.moveTo(-hl * 0.08, hh * 0.05);
    ctx.lineTo(hl * 0.95, hh * 0.22);
    ctx.lineTo(hl * 0.9, hh * 0.36);
    ctx.quadraticCurveTo(hl * 0.3, hh * 0.5, -hl * 0.1, hh * 0.42);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f4f0e2';
    for (let k = 0; k < 5; k++) ctx.fillRect(hl * (0.3 + k * 0.12), hh * 0.06, Math.max(0.35, s * 0.4), -hh * 0.16);
    ctx.restore();
    ctx.fillStyle = C.top;   // skull and upper beak
    ctx.beginPath();
    ctx.moveTo(-hl * 0.14, hh * 0.3);
    ctx.quadraticCurveTo(-hl * 0.16, -hh * 0.5, hl * 0.12, -hh * 0.5);
    ctx.quadraticCurveTo(hl * 0.5, -hh * 0.3, hl, hh * 0.16);
    ctx.lineTo(hl * 0.92, hh * 0.24);
    ctx.quadraticCurveTo(hl * 0.4, hh * 0.12, -hl * 0.14, hh * 0.3);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f4f0e2';
    for (let k = 0; k < 6; k++) ctx.fillRect(hl * (0.26 + k * 0.11), hh * (0.16 + k * 0.012), Math.max(0.35, s * 0.4), hh * 0.17);
    ctx.fillStyle = C.acc;   // the crest
    ctx.beginPath();
    ctx.moveTo(-hl * 0.04, -hh * 0.45);
    ctx.quadraticCurveTo(-hl * 0.22, -hh * 1.05, -hl * 0.34, -hh * 0.75);
    ctx.quadraticCurveTo(-hl * 0.2, -hh * 0.45, -hl * 0.14, -hh * 0.1);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (rest > 0.55) {   // asleep: a closed eye
      ctx.strokeStyle = C.line; ctx.lineWidth = Math.max(0.5, lw * 0.8);
      ctx.beginPath(); ctx.moveTo(hl * 0.0, -hh * 0.1); ctx.quadraticCurveTo(hl * 0.07, -hh * 0.02, hl * 0.14, -hh * 0.1); ctx.stroke();
      ctx.lineWidth = lw;
    } else {
      ctx.fillStyle = '#f2ead6';   // eye
      ctx.beginPath(); ctx.arc(hl * 0.06, -hh * 0.12, Math.max(0.8, hh * 0.2), 0, TAU); ctx.fill();
      ctx.fillStyle = C.eye;
      ctx.beginPath(); ctx.arc(hl * 0.08, -hh * 0.12, Math.max(0.5, hh * 0.12), 0, TAU); ctx.fill();
    }
    ctx.restore();
  };
  // the body: dark back, white belly, along its own tilt
  const bodyEll = (x, y, rx, ry, rot) => {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
    ctx.save(); ctx.clip();
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = C.belly; ctx.fillRect(-rx * 2, -ry * 2, rx * 4, ry * 4);
    ctx.fillStyle = C.mid; ctx.fillRect(-rx * 2, -ry * 2, rx * 4, ry * 2.25);
    ctx.fillStyle = C.top; ctx.fillRect(-rx * 2, -ry * 2, rx * 4, ry * 1.55);
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.stroke();
  };
  if (air) {
    // ---------- ON THE WING ----------
    const span = L.body[0] * 2.7 * s;
    const fl = o.wing || 0;
    const t = G.time * 13 + (o.id || 0) * 1.7;
    const beat = lerp(0.22 + 0.08 * Math.sin(G.time * 2 + (o.id || 0)), Math.sin(t), fl);
    const Wx = bl * 0.14, Wy = cy - bh * 0.18;          // the shoulder
    const Hx = -bl * 0.62, Hy = cy + bh * 0.36;          // where the membrane meets the leg (the knee)
    const wing = (near) => {
      const tx = Wx - span * (near ? 0.12 : 0.18);
      const ty = near ? Wy + span * (0.4 - 0.6 * beat) : Wy - span * (0.4 + 0.45 * beat);
      const wx = Wx + (tx - Wx) * 0.4 + span * 0.16, wy = Wy + (ty - Wy) * 0.42;   // the wrist
      ctx.fillStyle = near ? memb : shade(memb, 0.7);
      ctx.beginPath();
      ctx.moveTo(Wx, Wy); ctx.lineTo(wx, wy); ctx.lineTo(tx, ty);
      ctx.quadraticCurveTo(Hx + (tx - Hx) * 0.55 - span * 0.12, Hy + (ty - Hy) * 0.55, Hx, Hy);
      ctx.lineTo(-bl * 0.2, cy + bh * 0.1);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // the arm and the great wing finger along the leading edge
      ctx.strokeStyle = near ? C.top : shade(C.top, 0.75);
      ctx.lineWidth = Math.max(1, bh * 0.16);
      ctx.beginPath(); ctx.moveTo(Wx, Wy); ctx.lineTo(wx, wy); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.strokeStyle = C.line; ctx.lineWidth = lw;
    };
    wing(false);
    // legs trailing behind
    const kick = Math.sin(t * 0.5) * 0.6 * fl;
    limb([[-bl * 0.28, cy + bh * 0.2], [-bl * 0.55 - leg * 0.55, cy + bh * 0.42 + kick]], Math.max(0.8, bh * 0.16), C.mid);
    // tail stub
    ctx.fillStyle = C.mid;
    ctx.beginPath(); ctx.moveTo(-bl * 0.42, cy - bh * 0.15); ctx.lineTo(-bl * 0.5 - L.tail[0] * s, cy + bh * 0.05); ctx.lineTo(-bl * 0.42, cy + bh * 0.15); ctx.closePath(); ctx.fill(); ctx.stroke();
    bodyEll(0, cy, bl * 0.55, bh * 0.42, 0);
    // neck straight out ahead, head level and searching
    const n0x = bl * 0.4, n0y = cy - bh * 0.12;
    const hx = n0x + nl * (0.9 + strike * 0.35), hy = n0y - nl * 0.22 + strike * bh * 0.1;
    limb([[n0x, n0y], [hx, hy]], Math.max(1, bh * 0.34), C.mid);
    { const hA = 0.12 - strike * 0.1 - callUp * 0.5 + callBow * 0.5 + callJerk * Math.sin(cT * 21) * 0.12; head(hx, hy, hA); billAt(hx, hy, hA); }
    wing(true);
  } else {
    // ---------- ON THE GROUND (or afloat): all fours, wings folded ----------
    const step = Math.sin(ph) * move;
    const hx = -bl * 0.28, hy = -leg * 0.95 * (1 - rest * 0.55);   // resting: sunk down onto folded legs
    const sx = bl * 0.22, sy = -leg * 1.55 * (1 - rest * 0.5);
    const knee = -leg * 0.45 * (1 - rest * 0.7);
    const rot = Math.atan2(sy - hy, sx - hx);
    if (!wet) {   // far legs
      limb([[hx, hy], [hx + bl * 0.06 - step * 2 + rest * bl * 0.12, knee], [hx - step * 3, 0]], Math.max(0.8, bh * 0.15), shade(C.mid, 0.72));
      limb([[sx, sy], [sx + bl * 0.02, sy + leg * 0.55], [sx + bl * 0.2 + step * 2, -leg * 0.3], [sx + bl * 0.24 + step * 2, 0]], Math.max(0.8, bh * 0.15), shade(C.mid, 0.72));
    }
    ctx.fillStyle = C.mid;   // tail stub
    ctx.beginPath(); ctx.moveTo(hx, hy - bh * 0.15); ctx.lineTo(hx - L.tail[0] * s * 1.3, hy + bh * 0.08); ctx.lineTo(hx + bl * 0.05, hy + bh * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
    bodyEll((hx + sx) / 2, (hy + sy) / 2 - bh * 0.08, bl * 0.56, bh * 0.48, rot);
    // the neck: up and forward, bowed down to feed or drink
    const na = L.neckAng * (1 - dip * 1.3) - strike * 0.5 + callUp * 0.55 - callBow * 0.9 - rest * 1.0;
    const n0x = sx + bl * 0.06, n0y = sy - bh * 0.2;
    const ex = n0x + Math.cos(na) * nl * (1 + strike * 0.3), ey = n0y - Math.sin(na) * nl + dip * leg * 0.8;
    limb([[n0x, n0y], [ex, ey]], Math.max(1, bh * 0.34), C.mid);
    { const hA = 0.28 + dip * 0.9 + strike * 0.1 - callUp * 1.0 + callBow * 0.7 - rest * 0.2 + callJerk * Math.sin(cT * 21) * 0.15; head(ex, ey, hA); billAt(ex, ey, hA); }
    // near legs: the hind leg, and the arm walking on its knuckles with the
    // great wing finger folded back up along the flank
    if (!wet) limb([[hx, hy], [hx + bl * 0.06 + step * 2 + rest * bl * 0.12, knee], [hx + step * 3, 0]], Math.max(0.8, bh * 0.16), C.mid);
    // the threat display flares the folded wing up off the flank
    const ftx = hx - bl * 0.1 - callJerk * bl * 0.25, fty = hy - bh * 0.55 - callJerk * bh * 1.8;
    const wrx = sx + bl * 0.22 - step * 2, wry = wet ? sy + leg * 0.3 : -leg * 0.3;
    ctx.fillStyle = shade(memb, 0.85);   // the folded membrane
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(wrx, wry); ctx.lineTo(ftx, fty); ctx.closePath(); ctx.fill(); ctx.stroke();
    limb([[sx, sy], [sx + bl * 0.02, sy + leg * 0.55], [wrx, wry]].concat(wet ? [] : [[wrx + bl * 0.04, 0]]), Math.max(0.8, bh * 0.16), C.mid);
    ctx.strokeStyle = C.top; ctx.lineWidth = Math.max(0.9, bh * 0.13);   // the folded finger
    ctx.beginPath(); ctx.moveTo(wrx, wry); ctx.lineTo(ftx, fty); ctx.stroke();
    ctx.strokeStyle = C.line; ctx.lineWidth = lw;
  }
  ctx.restore();
}

// HATZEGOPTERYX — the AZHDARCHID build, nothing like the little
// pterodactyls: it stalks on four long, stilt-like limbs (the arms longest,
// so the back slopes up to the shoulders), the folded wing finger standing
// up past the shoulder like a rolled umbrella, a short, enormously thick
// neck, and a skull three metres long ending in a toothless dagger of a
// beak. In the air: a vast wingspan, legs trailing, neck and skull out in
// front. Same pivot / pitch / altitude rules as drawPtero.
function drawAzhdarchid(ctx, key, o) {
  const d = DINO[key], L = d.L;
  const g = o.growth != null ? o.growth : 1;
  // the YOUNG are not small adults: a flapling has a short stubby bill on a
  // deep round head with a big eye, a short neck, a plump fluffy body, short
  // stilts and wings, barely a crest, and a paler, fuzzier coat
  const yk = clamp(1 - g, 0, 1);
  const C0 = skinColors(key, o.gender, o.skin), C = Object.assign({}, C0);
  if (yk > 0) for (const k of ['top', 'mid', 'shade', 'acc']) if (C[k]) C[k] = mixHex(C[k], C0.belly, 0.3 * yk);
  const s = d.scale * sizeScale(g) * genderMod(o).size;
  const bl = L.body[0] * s * (1 - 0.05 * yk), bh = L.body[1] * s * (1 + 0.5 * yk), leg = L.leg[0] * s * (1 - 0.3 * yk), fore = (d.foreLen || L.leg[0] * 1.5) * s * (1 - 0.3 * yk);
  const nl = L.neckLen * s * (1 - 0.45 * yk), hl = L.head[0] * s * (1 - 0.5 * yk), hh = L.head[1] * s * (1 + 0.6 * yk);
  const crK = 1 - 0.85 * yk;   // the crest grows in with age
  const alt = o.alt || 0, air = alt > 0.5;
  const sink = air ? 0 : waterSink(o, key);
  const wet = sink > 0;
  const move = o.move || 0, ph = o.phase || 0;
  const atk = o.attackT || 0;
  const strike = atk > 0 ? Math.sin(Math.min(1, atk) * Math.PI) : 0;
  const tear = o.tear || 0, drink = o.drink || 0;
  let dip = 0, fGape = 0;
  if (tear > 0.02) {   // feeding: the great beak drives down, wrenches, tosses
    const ct = (o.actT || 0) % 1.2;
    const k = ct < 0.45 ? ct / 0.45 : ct < 0.8 ? 1 : 1 - (ct - 0.8) / 0.4;
    dip = k * tear;
    fGape = (ct > 0.8 ? 0.3 * Math.sin((ct - 0.8) / 0.4 * Math.PI) : 0.08 * k) * tear;
  }
  if (drink > 0.02) dip = Math.max(dip, drink * (0.75 + 0.25 * Math.sin((o.actT || 0) * 3)));
  if (o.gulp) fGape = Math.max(fGape, 0.25 * Math.abs(Math.sin(G.time * 10)));
  const cb = o.callB || 0, ck = o.callK || 0, cT = o.callT || 0;
  const callUp = ck === 1 ? cb : 0;
  const callBow = ck === 2 ? cb * Math.sin(clamp(cT / 0.7, 0, 1) * Math.PI) : 0;
  const callJerk = ck === 3 ? cb : 0;
  const callJaw = ck === 1 ? cb * (0.32 + 0.1 * Math.sin(G.time * 7)) : ck === 3 ? callJerk * (Math.sin(cT * 21) > 0 ? 0.42 : 0.06) : callBow * 0.15;
  const rest = air ? 0 : (o.restT || 0);
  const gape = strike * 0.4 + fGape + callJaw;
  const lw = Math.max(0.6, Math.min(1.6, s * 0.7));
  // the palette: membranes a deep warm brown that glows toward the edge, the
  // bill pale horn flushed with the crest's colour at its root, an amber eye
  const memb = C.shade || C.mid, membEdge = mixHex(memb, C.acc, 0.22);
  const horn = mixHex(C.belly, '#d9c39c', 0.55), hornBase = mixHex(horn, C.acc, 0.4);
  const iris = mixHex('#f0b443', C.eye, 0.2);
  ctx.save();
  ctx.translate(o.x, o.y);
  if (wet) {
    const rp = (G.time * 0.6 + (o.id || 0) * 0.37) % 1;
    ctx.strokeStyle = 'rgba(225,240,238,' + (0.35 * (1 - rp)).toFixed(3) + ')';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(0, 0, bl * (0.7 + rp * 0.4), bh * (0.45 + rp * 0.2), 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.rect(-bl * 6, -bl * 8, bl * 12, bl * 8); ctx.clip();
  }
  ctx.translate(0, sink - alt + (wet ? Math.sin(G.time * 1.8 + (o.id || 0)) * 0.8 : 0));
  ctx.scale(o.facing || 1, 1);
  if (o.hurtT > 0 && Math.floor(o.hurtT * 24) % 2 === 0) ctx.globalAlpha = 0.55;
  const cy = -(leg + bh * 0.42);   // the shared pivot
  // body-local point → world x and height above the ground (undoing the
  // facing mirror, the pitch tilt, the float and the altitude)
  const grip = (lx, ly) => {
    const pa = o.pitch || 0, dy = ly - cy;
    const x2 = lx * Math.cos(pa) - dy * Math.sin(pa), y2 = cy + lx * Math.sin(pa) + dy * Math.cos(pa);
    return { x: o.x + (o.facing || 1) * x2, h: alt - sink - y2, t: G.time, air };
  };
  const billTip = (hx, hy, ang) => grip(hx + Math.cos(ang) * hl * 0.78 - Math.sin(ang) * hh * 0.2, hy + Math.sin(ang) * hl * 0.78 + Math.cos(ang) * hh * 0.2);
  if (o.pitch) { ctx.translate(0, cy); ctx.rotate(o.pitch); ctx.translate(0, -cy); }
  ctx.strokeStyle = C.line; ctx.lineWidth = lw;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const qp = (a, b, c, u) => (1 - u) * (1 - u) * a + 2 * (1 - u) * u * b + u * u * c;   // a point on a quadratic
  // A LIMB as one smooth tapering shape through its joints: the width given
  // at each joint, so a thigh swells and a shin runs fine
  const taper = (pts, ws, col) => {
    const n = pts.length, A = [], B = [], ang = [];
    for (let i = 0; i < n; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(n - 1, i + 1)];
      const a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), w = ws[i] / 2;
      ang.push(a);
      A.push([pts[i][0] - Math.sin(a) * w, pts[i][1] + Math.cos(a) * w]);
      B.push([pts[i][0] + Math.sin(a) * w, pts[i][1] - Math.cos(a) * w]);
    }
    const side = (P, rev) => {
      const Q = rev ? P.slice().reverse() : P;
      for (let i = 1; i < n - 1; i++) ctx.quadraticCurveTo(Q[i][0], Q[i][1], (Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2);
      ctx.lineTo(Q[n - 1][0], Q[n - 1][1]);
    };
    ctx.beginPath(); ctx.moveTo(A[0][0], A[0][1]);
    side(A, false);
    ctx.arc(pts[n - 1][0], pts[n - 1][1], ws[n - 1] / 2, ang[n - 1] + Math.PI / 2, ang[n - 1] - Math.PI / 2, true);
    side(B, true);
    ctx.arc(pts[0][0], pts[0][1], ws[0] / 2, ang[0] - Math.PI / 2, ang[0] - Math.PI * 1.5, true);
    ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.stroke();
  };
  const claws = (x, y, dir, len, n) => {
    ctx.lineWidth = Math.max(0.6, lw * 0.9);
    for (let i = 0; i < n; i++) {
      const a = dir + (i - (n - 1) / 2) * 0.4;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); ctx.stroke();
    }
    ctx.lineWidth = lw;
  };
  // fine fur (pycnofibres) standing off an edge, swept back
  const fuzz = (pts, len, col) => {
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(0.6, lw * (col === C.top ? 1.3 : 0.7));
    for (let i = 0; i < pts.length; i++) {
      const [x, y, nx, ny] = pts[i], Lf = len * (1 + 0.35 * Math.sin(i * 2.3));
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + nx * Lf - Lf * 0.45, y + ny * Lf); ctx.stroke();
    }
    ctx.strokeStyle = C.line; ctx.lineWidth = lw;
  };
  // THE BODY: deep and round in the chest, falling away to small hips and a
  // stub of tail; a dark furry saddle down the back over a pale underside
  const torso = (x, y, rx, ry, rot) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(-rx * 1.1, -ry * 0.12);
      ctx.bezierCurveTo(-rx * 0.95, -ry * 0.72, -rx * 0.45, -ry * 0.96, rx * 0.05, -ry * 0.98);
      ctx.bezierCurveTo(rx * 0.6, -ry * 1.02, rx * 1.02, -ry * 0.62, rx * 1.02, ry * 0.02);
      ctx.bezierCurveTo(rx * 1.02, ry * 0.72, rx * 0.5, ry * 1.04, -rx * 0.1, ry * 0.96);
      ctx.bezierCurveTo(-rx * 0.6, ry * 0.9, -rx * 0.95, ry * 0.42, -rx * 1.1, -ry * 0.12);
      ctx.closePath();
    };
    path();
    const gr = ctx.createLinearGradient(0, -ry, 0, ry);
    gr.addColorStop(0, C.mid); gr.addColorStop(0.5, mixHex(C.mid, C.belly, 0.45)); gr.addColorStop(1, C.belly);
    ctx.fillStyle = gr; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = C.top;
    ctx.beginPath(); ctx.moveTo(-rx * 1.3, -ry * 1.3); ctx.lineTo(rx * 1.3, -ry * 1.3);
    const N = 16;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      ctx.lineTo(lerp(rx * 1.3, -rx * 1.3, u), -ry * lerp(0.4, 0.02, u) + (i % 2 ? ry * 0.13 : 0));
    }
    ctx.closePath(); ctx.fill();
    const hi = ctx.createRadialGradient(rx * 0.3, -ry * 0.55, 0, rx * 0.3, -ry * 0.55, rx * 0.95);
    hi.addColorStop(0, 'rgba(255,255,255,0.22)'); hi.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hi; ctx.fillRect(-rx * 1.3, -ry * 1.3, rx * 2.6, ry * 2.6);
    const sh = ctx.createLinearGradient(0, ry * 0.25, 0, ry);
    sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.2)');
    ctx.fillStyle = sh; ctx.fillRect(-rx * 1.3, -ry * 1.3, rx * 2.6, ry * 2.6);
    ctx.restore();
    path(); ctx.stroke();
    const nF = 10 + Math.round(8 * yk), F = [];
    for (let i = 0; i < nF; i++) {
      const a = Math.PI + 0.3 + (i + 0.5) / nF * (Math.PI - 0.75);
      F.push([Math.cos(a) * rx * 0.97, Math.sin(a) * ry * 0.97, Math.cos(a) * 0.5, Math.sin(a)]);
    }
    fuzz(F, ry * (0.07 + 0.16 * yk), yk > 0.15 ? mixHex(C.belly, C.mid, 0.4) : C.top);
    ctx.restore();
  };
  // the neck: short, thick at the shoulders, still thick at the skull. It is
  // WELDED on at both ends: the root is sunk into the body and the tip tucked
  // under the skull, the fill covers the body's outline where they meet, and
  // only the two side contours are inked, so no seam lines show. A ruff of
  // fur where it leaves the shoulders
  const neck = (x0, y0, x1, y1) => {
    const a = Math.atan2(y1 - y0, x1 - x0), ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    const w0 = bh * 0.4, w1 = bh * 0.21, root = bh * 0.4;
    const bx = x0 - ux * root, by = y0 - uy * root;          // the root, inside the body
    const tx = x1 + ux * hh * 0.15, ty = y1 + uy * hh * 0.15; // the tip, under the skull
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, wm = (w0 + w1) * 0.47;
    const gr = ctx.createLinearGradient(mx - nx * wm, my - ny * wm, mx + nx * wm, my + ny * wm);
    gr.addColorStop(0, mixHex(C.top, C.mid, 0.3)); gr.addColorStop(0.4, C.mid); gr.addColorStop(1, C.belly);
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.moveTo(bx + nx * w0, by + ny * w0);
    ctx.quadraticCurveTo(mx + nx * wm, my + ny * wm, tx + nx * w1, ty + ny * w1);
    ctx.lineTo(tx - nx * w1, ty - ny * w1);
    ctx.quadraticCurveTo(mx - nx * wm, my - ny * wm, bx - nx * w0, by - ny * w0);
    ctx.closePath(); ctx.fill();
    const side = (k) => {
      ctx.beginPath();
      ctx.moveTo(x0 + ux * bh * 0.04 + nx * w0 * 0.95 * k, y0 + uy * bh * 0.04 + ny * w0 * 0.95 * k);
      ctx.quadraticCurveTo(mx + nx * wm * k, my + ny * wm * k, x1 + nx * w1 * k, y1 + ny * w1 * k);
      ctx.stroke();
    };
    side(1); side(-1);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(0.8, bh * 0.08);   // light down the throat
    ctx.beginPath(); ctx.moveTo(x0 + nx * w0 * 0.6, y0 + ny * w0 * 0.6); ctx.quadraticCurveTo(mx + nx * wm * 0.62, my + ny * wm * 0.62, x1 + nx * w1 * 0.45 - ux * hh * 0.2, y1 + ny * w1 * 0.45 - uy * hh * 0.2); ctx.stroke();
    // the young: a fluffy ruff down the nape
    ctx.strokeStyle = C.line; ctx.lineWidth = lw;
    if (yk < 0.15) return;
    const R = [];
    for (let i = 0; i < 4; i++) {
      const u = 0.02 + i * 0.08, w = lerp(w0, w1, u) * 0.96;
      R.push([lerp(x0, x1, u) - nx * w, lerp(y0, y1, u) - ny * w, -nx, -ny]);
    }
    fuzz(R, bh * (0.09 + 0.1 * yk), yk > 0.15 ? mixHex(C.belly, C.mid, 0.4) : C.top);
  };
  // THE HEAD: one long skull, deep at the back and running out into a great
  // straight bill of pale horn. A dark stripe through an amber eye under a
  // heavy brow, the gape curling up at the back into a grim smile, and the
  // crest, a veined sail of colour, rising off the back of the skull
  const head = (x, y, ang) => {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang);
    const grad = ctx.createLinearGradient(-hl * 0.2, 0, hl, 0);
    grad.addColorStop(0, C.mid); grad.addColorStop(0.36, C.mid);
    grad.addColorStop(0.45, hornBase); grad.addColorStop(0.8, horn); grad.addColorStop(1, shade(horn, 0.72));
    // the mouth, dark inside when it opens — only at the CORNER: from the side
    // you see through an open bill, and only the back, where cheek skin and
    // throat close it in, is dark (a full triangle reads as a web of skin)
    const hgx = -hl * 0.06, hgy = hh * 0.3;
    if (gape > 0.03) {
      const lowAt = (px, py) => { const dx = px - hgx, dy = py - hgy; return [hgx + dx * Math.cos(gape) - dy * Math.sin(gape), hgy + dx * Math.sin(gape) + dy * Math.cos(gape)]; };
      const ux = hl * 0.3, uy = hh * 0.185;            // on the upper bill's cutting edge
      const [lx, ly] = lowAt(hl * 0.24, hh * 0.157);    // on the lower bill's, a little shorter
      const [cx, cy] = lowAt(hl * 0.1, hh * 0.17);      // the front edge bows back toward the hinge
      const mg = ctx.createLinearGradient(hgx, hh * 0.2, ux, uy);
      mg.addColorStop(0, '#2e1414'); mg.addColorStop(1, '#6a3030');
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.moveTo(hgx, hh * 0.2); ctx.lineTo(ux, uy);
      ctx.quadraticCurveTo((ux + cx) / 2, (uy + cy) / 2, lx, ly);
      ctx.closePath(); ctx.fill();
    }
    // lower jaw, hinged under the back of the skull
    ctx.save();
    ctx.translate(hgx, hgy); ctx.rotate(gape); ctx.translate(-hgx, -hgy);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-hl * 0.1, hh * 0.16);
    ctx.lineTo(hl * 0.95, hh * 0.15);
    ctx.quadraticCurveTo(hl * 0.55, hh * 0.36, hl * 0.06, hh * 0.38);
    ctx.quadraticCurveTo(-hl * 0.12, hh * 0.36, -hl * 0.1, hh * 0.16);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    // the crest first, so the skull's outline sits over its root
    const cH = hh * (0.5 + 0.8 * crK);
    const cg = ctx.createLinearGradient(hl * 0.05, -hh * 0.4, -hl * 0.15, -cH);
    cg.addColorStop(0, shade(C.acc, 0.72)); cg.addColorStop(0.55, C.acc); cg.addColorStop(1, mixHex(C.acc, '#ffe6b0', 0.4));
    const crest = () => {
      ctx.beginPath();
      ctx.moveTo(hl * 0.3, -hh * 0.36);
      ctx.bezierCurveTo(hl * 0.12, -hh * 0.5 - cH * 0.25, -hl * 0.02, -cH, -hl * (0.12 + 0.1 * crK), -cH * 0.98);
    ctx.quadraticCurveTo(-hl * (0.22 + 0.06 * crK), -cH * 0.8, -hl * 0.17, -hh * 0.18);
      ctx.closePath();
    };
    crest(); ctx.fillStyle = cg; ctx.fill();
    if (crK > 0.4) {   // veins in the sail
      ctx.save(); crest(); ctx.clip();
      ctx.strokeStyle = shade(C.acc, 0.6); ctx.lineWidth = lw * 0.6;
      for (let i = 0; i < 3; i++) {
        const u = 0.3 + i * 0.22, ex = lerp(hl * 0.18, -hl * 0.2, u), ey = -lerp(hh * 0.55, cH * 0.92, Math.sin(u * Math.PI * 0.9));
        ctx.beginPath(); ctx.moveTo(hl * 0.06 - i * hl * 0.05, -hh * 0.38); ctx.quadraticCurveTo(lerp(hl * 0.06, ex, 0.5) + hl * 0.03, lerp(-hh * 0.38, ey, 0.5), ex, ey); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.strokeStyle = C.line; ctx.lineWidth = lw;
    crest(); ctx.stroke();
    // the skull-and-bill
    const skull = () => {
      ctx.beginPath();
      ctx.moveTo(-hl * 0.12, hh * 0.24);
      ctx.quadraticCurveTo(-hl * 0.24, -hh * 0.12, -hl * 0.08, -hh * 0.44);
      ctx.quadraticCurveTo(hl * 0.06, -hh * 0.6, hl * 0.24, -hh * 0.42);
      ctx.quadraticCurveTo(hl * 0.62, -hh * 0.25, hl, hh * 0.08);
      ctx.lineTo(hl * 0.975, hh * 0.15);
      ctx.quadraticCurveTo(hl * 0.55, hh * 0.15, hl * 0.08, hh * 0.24);
      ctx.closePath();
    };
    skull(); ctx.fillStyle = grad; ctx.fill();
    const ex0 = hl * (0.02 + 0.06 * yk), ey0 = -hh * (0.24 - 0.04 * yk), er = Math.max(1, hh * 0.115 * (1 + 1.6 * yk));
    ctx.save(); skull(); ctx.clip();
    // the dark stripe through the eye, from the bill's root back
    ctx.fillStyle = mixHex(C.top, C.mid, 0.2);
    ctx.beginPath();
    ctx.moveTo(hl * 0.24, -hh * 0.22);
    ctx.quadraticCurveTo(ex0, ey0 - er * 1.7, -hl * 0.3, -hh * 0.34);
    ctx.lineTo(-hl * 0.3, -hh * 0.02);
    ctx.quadraticCurveTo(ex0, ey0 + er * 1.5, hl * 0.24, -hh * 0.18);
    ctx.closePath(); ctx.fill();
    // where skin gives way to horn, and a gleam along the top of the bill
    ctx.strokeStyle = shade(hornBase, 0.72); ctx.lineWidth = lw * 0.7;
    ctx.beginPath(); ctx.moveTo(hl * 0.33, -hh * 0.4); ctx.quadraticCurveTo(hl * 0.27, -hh * 0.08, hl * 0.32, hh * 0.22); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = Math.max(0.7, hh * 0.07);
    ctx.beginPath(); ctx.moveTo(hl * 0.4, -hh * 0.27); ctx.quadraticCurveTo(hl * 0.65, -hh * 0.14, hl * 0.9, hh * 0.03); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = C.line; ctx.lineWidth = lw;
    skull(); ctx.stroke();
    // the gape line, curling up at the back; the nostril
    ctx.strokeStyle = shade(horn, 0.45); ctx.lineWidth = lw * 0.8;
    ctx.beginPath(); ctx.moveTo(hl * 0.94, hh * 0.15); ctx.quadraticCurveTo(hl * 0.5, hh * 0.19, hl * 0.06, hh * 0.22); ctx.quadraticCurveTo(-hl * 0.02, hh * 0.22, -hl * 0.03, hh * 0.12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hl * 0.4, -hh * 0.2); ctx.lineTo(hl * 0.47, -hh * 0.15); ctx.stroke();
    ctx.strokeStyle = C.line; ctx.lineWidth = lw;
    // the eye
    if (rest > 0.55) {
      ctx.beginPath(); ctx.moveTo(ex0 - er, ey0); ctx.quadraticCurveTo(ex0, ey0 + er * 0.7, ex0 + er, ey0); ctx.stroke();
    } else {
      ctx.fillStyle = yk > 0.5 ? C.eye : iris;
      ctx.beginPath(); ctx.arc(ex0, ey0, er, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#120a06';
      ctx.beginPath(); ctx.arc(ex0 + er * 0.12, ey0, er * (0.5 + 0.3 * yk), 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(ex0 + er * 0.32, ey0 - er * 0.35, er * 0.28, 0, TAU); ctx.fill();
    }
    // the brow: a heavy ridge that hoods the eye (the young have none yet)
    if (yk < 0.6) {
      const bk = 1 - yk / 0.6, eb = er / (1 + 1.6 * yk);
      ctx.fillStyle = shade(C.mid, 0.82);
      ctx.beginPath();
      ctx.moveTo(ex0 - er - eb * 0.6, ey0 - er * 0.55);
      ctx.quadraticCurveTo(ex0, ey0 - er - eb * (0.5 + 0.5 * bk), ex0 + er + eb * 0.9, ey0 - er * 0.35);
      ctx.quadraticCurveTo(ex0 + er * 0.3, ey0 - er * (1 - 0.45 * bk), ex0 - er - eb * 0.6, ey0 - er * 0.55);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  };
  if (air) {
    // ---------- ON THE WING ----------
    const span = L.body[0] * 3.8 * s * (1 - 0.25 * yk);
    const fl = o.wing || 0;
    const t = G.time * 7 + (o.id || 0) * 1.7;   // big wings beat slower
    const beat = lerp(0.18 + 0.06 * Math.sin(G.time * 1.3 + (o.id || 0)), Math.sin(t), fl);
    const Wx = bl * 0.2, Wy = cy - bh * 0.22;
    const Hx = -bl * 0.62, Hy = cy + bh * 0.38;
    // each wing: the arm along the leading edge to the wrist, then the one
    // enormous finger out to the tip; the membrane's trailing edge sweeps in
    // from the tip to the ankle, fine fibres fanning through it
    const wing = (near) => {
      const tx = Wx - span * (near ? 0.36 : 0.36);
      const ty = near ? Wy + span * (0.36 - 0.55 * beat) : Wy - span * (0.36 + 0.42 * beat);
      const dy = ty - Wy, k = near ? 1 : 0.68;
      const Ex = Wx + span * 0.07, Ey = Wy + dy * 0.18;
      const Rx = Wx + span * 0.12, Ry = Wy + dy * 0.4;
      const Mx = lerp(Rx, tx, 0.5) + span * 0.035, My = lerp(Ry, ty, 0.5);
      const mhx = lerp(tx, Hx, 0.5), mhy = lerp(ty, Hy, 0.5);
      const Qx = mhx + (Mx - mhx) * 0.8, Qy = mhy + (My - mhy) * 0.8;
      const gr = ctx.createLinearGradient(Wx, Wy, tx, ty);
      gr.addColorStop(0, shade(memb, k)); gr.addColorStop(0.6, shade(membEdge, k)); gr.addColorStop(1, shade(mixHex(membEdge, C.belly, 0.2), k));
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.moveTo(Wx, Wy); ctx.lineTo(Ex, Ey); ctx.lineTo(Rx, Ry); ctx.quadraticCurveTo(Mx, My, tx, ty);
      ctx.quadraticCurveTo(Qx, Qy, Hx, Hy);
      ctx.lineTo(-bl * 0.2, cy + bh * 0.1);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,' + (0.16 * k).toFixed(3) + ')'; ctx.lineWidth = lw * 0.6;
      for (let i = 1; i <= 4; i++) {
        const u = i / 5, v = 1 - u * 0.85;
        ctx.beginPath();
        ctx.moveTo(qp(Rx, Mx, tx, u), qp(Ry, My, ty, u));
        ctx.lineTo(qp(tx, Qx, Hx, 1 - v), qp(ty, Qy, Hy, 1 - v));
        ctx.stroke();
      }
      ctx.strokeStyle = C.line; ctx.lineWidth = lw;
      // the small forward flap between shoulder and wrist
      ctx.fillStyle = shade(membEdge, k * 1.08);
      ctx.beginPath(); ctx.moveTo(Wx, Wy); ctx.quadraticCurveTo(lerp(Wx, Rx, 0.5) + span * 0.06, lerp(Wy, Ry, 0.5), Rx, Ry); ctx.lineTo(Ex, Ey); ctx.closePath(); ctx.fill(); ctx.stroke();
      taper([[Wx, Wy], [Ex, Ey], [Rx, Ry]], [bh * 0.3, bh * 0.2, bh * 0.14], shade(C.mid, k));
      taper([[Rx, Ry], [Mx, My], [tx, ty]], [bh * 0.13, bh * 0.08, bh * 0.03], shade(C.top, k));
      claws(Rx, Ry, 0.3, bh * 0.14, 3);
    };
    wing(false);
    const kick = Math.sin(t * 0.5) * 0.5 * fl;
    const fx = -bl * 0.58 - leg * 0.5, fy = cy + bh * 0.45 + kick;
    o.feetPt = grip(fx, fy);
    taper([[-bl * 0.3, cy + bh * 0.12], [-bl * 0.52, cy + bh * 0.32 + kick * 0.5], [fx, fy]], [bh * 0.34, bh * 0.14, bh * 0.08], C.mid);
    claws(fx, fy, Math.PI * 0.95, bh * 0.14, 3);
    torso(0, cy, bl * 0.55, bh * 0.45, 0);
    const n0x = bl * 0.42, n0y = cy - bh * 0.15;
    const na = 0.32 + callUp * 0.4 - callBow * 0.3;
    const ex = n0x + Math.cos(na) * nl * (1 + strike * 0.2), ey = n0y - Math.sin(na) * nl;
    neck(n0x, n0y, ex, ey);
    const hAng = 0.22 + strike * 0.15 - callUp * 0.6 + callBow * 0.5 + callJerk * Math.sin(cT * 21) * 0.1;
    head(ex, ey, hAng);
    o.jawPt = billTip(ex, ey, hAng);
    wing(true);
  } else {
    // ---------- STANDING: four stilts, arms longest ----------
    // The walk is a slow four-beat stride: each foot swings a long way
    // forward, lifted clear, and plants (near hind, near fore, far hind,
    // far fore, a quarter-cycle apart), the body riding gently over them
    const STR = bl * 0.3 * move, LIFT = leg * 0.3 * move;
    const gait = (f) => ({ dx: Math.sin(f) * STR, up: Math.max(0, Math.cos(f)) * LIFT });
    const gNH = gait(ph), gNF = gait(ph + Math.PI * 0.5), gFH = gait(ph + Math.PI), gFF = gait(ph + Math.PI * 1.5);
    const bob = Math.abs(Math.sin(ph * 2)) * leg * 0.05 * move;
    const hx = -bl * 0.3, hy = -leg * (1 - rest * 0.55) - bob;
    // feeding or drinking, the arms bend and the shoulders come down so the
    // bill can reach the ground
    const sx = bl * 0.3, sy = -fore * (1 - rest * 0.5 - dip * 0.3) - bob;
    const rot = Math.atan2(sy - hy, sx - hx);
    // hind leg: a swelling thigh, the knee forward, a fine shin, a flat foot
    const hind = (gg) => {
      const fx = hx + gg.dx, fy = -gg.up;
      const kx = hx + bl * 0.15 + gg.dx * 0.5, ky = hy * 0.5 - gg.up * 0.6;
      return [[hx, hy - bh * 0.12], [lerp(hx, kx, 0.5) + bl * 0.03, lerp(hy, ky, 0.5)], [kx, ky], [fx - bl * 0.03, fy - leg * 0.08], [fx + bl * 0.11, fy]];
    };
    const hindW = [bh * 0.48, bh * 0.36, bh * 0.15, bh * 0.1, bh * 0.07];
    // arm: a stout upper arm, the elbow back, a long forearm and longer hand
    // bone down to the knuckle, the small fingers on the ground ahead
    const arm = (gg) => [
      [sx, sy + bh * 0.05],
      [sx - bl * 0.05 + gg.dx * 0.12, lerp(sy, -gg.up, 0.15)],
      [sx - bl * 0.09 + gg.dx * 0.25, lerp(sy, -gg.up, 0.3)],
      [sx + bl * 0.03 + gg.dx * 0.5, lerp(sy, -gg.up, 0.58)],
      [sx + bl * 0.12 + gg.dx * 0.85, -fore * 0.07 * (1 - rest * 0.5) - gg.up * 0.6],
      [sx + bl * 0.2 + gg.dx, -gg.up],
    ];
    const armW = [bh * 0.24, bh * 0.3, bh * 0.2, bh * 0.15, bh * 0.12, bh * 0.06];
    // the folded wing: the great finger runs from the knuckle up past the
    // shoulder (flared out and up in the threat display), the membrane
    // pleated between it, the arm and the flank
    const ftx = sx - bl * (0.55 - 0.15 * callJerk), fty = sy + bh * (0.05 - 2.4 * callJerk);
    const fold = (A, tx, ty, k) => {
      const K = A[4], E = A[2], Wr = A[3];
      const Mx = lerp(K[0], tx, 0.5) - bl * 0.02, My = lerp(K[1], ty, 0.5) + bh * 0.12;
      const Bx = sx - bl * 0.12, By = sy + bh * 0.45;
      const gr = ctx.createLinearGradient(K[0], K[1], tx, ty);
      gr.addColorStop(0, shade(memb, k * 0.85)); gr.addColorStop(1, shade(membEdge, k));
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(sx - bl * 0.42, sy + bh * 0.15, Bx, By);
      ctx.lineTo(E[0], E[1]); ctx.lineTo(Wr[0], Wr[1]); ctx.lineTo(K[0], K[1]);
      ctx.quadraticCurveTo(Mx, My, tx, ty);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = lw * 0.7;   // the pleats
      for (let i = 1; i <= 2; i++) {
        const u = i / 3;
        ctx.beginPath(); ctx.moveTo(lerp(Wr[0], K[0], 0.5), lerp(Wr[1], K[1], 0.5));
        ctx.quadraticCurveTo(lerp(Mx, Bx, u) + bl * 0.02, lerp(My, By, u), qp(tx, sx - bl * 0.42, Bx, u * 0.8), qp(ty, sy + bh * 0.15, By, u * 0.8));
        ctx.stroke();
      }
      ctx.strokeStyle = C.line; ctx.lineWidth = lw;
      return [K, [Mx, My], [tx, ty]];
    };
    const finger = (P, k) => {
      taper(P, [bh * 0.17, bh * 0.12, bh * 0.05], shade(mixHex(memb, C.mid, 0.3), k));
      ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = Math.max(0.6, bh * 0.04);
      ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); ctx.quadraticCurveTo(P[1][0], P[1][1], P[2][0], P[2][1]); ctx.stroke();
      ctx.strokeStyle = C.line; ctx.lineWidth = lw;
    };
    const limbC = mixHex(C.mid, C.top, 0.18);
    const hand = (A) => claws(A[5][0], A[5][1], -0.05, bh * 0.13, 3);
    // far side: limbs and wing in shadow
    const farA = arm(gFF);
    taper(hind(gFH), hindW, shade(C.mid, 0.7));
    const farF = fold(farA, ftx + bl * 0.08, fty + bh * 0.1, 0.7);
    taper(farA, armW, shade(C.mid, 0.7)); hand(farA);
    finger(farF, 0.7);
    torso((hx + sx) / 2, (hy + sy) / 2, bl * 0.56, bh * 0.5, rot);
    // the neck rises steeply from the shoulders; the skull hangs off it
    // pointing down at the ground ahead — a stork with a building for a head
    const na = L.neckAng + callUp * 0.25 - callBow * 0.5 - dip * 0.65 - strike * 0.2 - rest * 0.75 + (o.swallowK || 0) * 0.5;
    const n0x = sx + bl * 0.06, n0y = sy - bh * 0.25;
    const ex = n0x + Math.cos(na) * nl, ey = n0y - Math.sin(na) * nl;
    neck(n0x, n0y, ex, ey);
    const hAng = 0.9 + strike * 0.35 + dip * 0.62 - callUp * 1.6 - (o.swallowK || 0) * 1.7 + callBow * 0.4 - rest * 0.45 + callJerk * Math.sin(cT * 21) * 0.12 + Math.sin(ph * 2) * 0.03 * move;
    head(ex, ey, hAng);
    o.jawPt = billTip(ex, ey, hAng);
    o.feetPt = grip(hx + (gNH.dx + gFH.dx) * 0.5 + bl * 0.1, -Math.max(gNH.up, gFH.up));
    // near side on top: the hind leg, the folded wing, the arm over it
    const nearH = hind(gNH);
    taper(nearH, hindW, limbC);
    claws(nearH[4][0], nearH[4][1], 0, bh * 0.1, 3);
    const nearA = arm(gNF);
    const nearF = fold(nearA, ftx, fty, 1);
    taper(nearA, armW, limbC); hand(nearA);
    finger(nearF, 1);
  }
  ctx.restore();
}

// PLESIOSAUR (kaiwhekea): a barrel body rowed along by four long flippers,
// a short-for-its-kind neck and a round head lined with needle teeth. In the
// water it swims fully UNDER the surface: drawn dimmed and blue-tinted
// beneath a ripple, still easy to read. Hauled out on land it lies flat, its
// flippers splayed and useless.
const PLESIO_CY = 0.45;   // body centre height, as a fraction of body depth (hit zones match it)
function drawPlesio(ctx, key, o) {
  const d = DINO[key], L = d.L;
  const C = skinColors(key, o.gender, o.skin);
  const s = d.scale * sizeScale(o.growth != null ? o.growth : 1) * genderMod(o).size;
  const bl = L.body[0] * s, bh = L.body[1] * s;
  const wet = typeof isWaterPx === 'function' && isWaterPx(o.x, o.y);
  const move = o.move || 0;
  // the stroke: flippers beat with the stride clock while swimming, idle
  // sculling otherwise (slow and lazy) — on land, a feeble flop
  const ph = (o.phase || 0) * 0.9 + G.time * (wet ? 1.1 : 0.5);
  const beat = Math.sin(ph) * (wet ? 0.12 + 0.22 * move : 0.05) * (1 - 0.7 * (o.restT || 0));   // resting: barely sculling
  const atk = o.attackT || 0;
  const strike = atk > 0 ? Math.sin(Math.min(1, atk) * Math.PI) : 0;   // the head darts out and back
  const sway = Math.sin(G.time * 1.6 + (o.id || 0)) * bh * 0.08;
  ctx.save();
  ctx.translate(o.x, o.y);
  // the dark of the water over it, and the surface ripple above
  if (wet) {
    ctx.fillStyle = 'rgba(8,30,48,0.30)';
    ctx.beginPath(); ctx.ellipse(0, -bh * 0.3, bl * 0.95, bh * 0.75, 0, 0, TAU); ctx.fill();
    const rp = (G.time * 0.7 + (o.id || 0) * 0.31) % 1;
    ctx.strokeStyle = 'rgba(225,240,238,' + (0.28 * (1 - rp)).toFixed(3) + ')';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(0, -bh * 0.3, bl * (0.75 + rp * 0.4), bh * (0.5 + rp * 0.25), 0, 0, TAU); ctx.stroke();
  }
  ctx.scale(o.facing || 1, 1);
  if (o.hurtT > 0 && Math.floor(o.hurtT * 24) % 2 === 0) ctx.globalAlpha = 0.55;
  const cy = -bh * PLESIO_CY;     // body centre — and the pivot it tilts round
  // swimming on a diagonal: the whole animal tilts into its heading
  if (o.pitch) { ctx.translate(0, cy); ctx.rotate(o.pitch); ctx.translate(0, -cy); }
  ctx.strokeStyle = C.line;
  ctx.lineWidth = Math.max(0.7, s * 0.9);
  ctx.lineJoin = 'round';
  // one flipper: a long tapered leaf from its root, swept back by `a`
  const flipper = (rx, ry, len, w, a, col) => {
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(-a);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, -w * 0.5);
    ctx.quadraticCurveTo(-len * 0.45, -w * 0.9, -len, 0);
    ctx.quadraticCurveTo(-len * 0.5, w * 0.55, 0, w * 0.5);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  };
  const splay = wet ? 0 : 0.5;   // on land the flippers lie out flat
  // far-side flippers first, a shade darker
  flipper(bl * 0.2, cy + bh * 0.1, bl * 0.58, bh * 0.3, 0.36 - beat - splay * 0.3, shade(C.mid, 0.72));
  flipper(-bl * 0.26, cy + bh * 0.12, bl * 0.46, bh * 0.26, 0.28 + beat - splay * 0.25, shade(C.mid, 0.72));
  // short tail
  ctx.fillStyle = C.mid;
  ctx.beginPath();
  ctx.moveTo(-bl * 0.42, cy - bh * 0.22);
  ctx.quadraticCurveTo(-bl * 0.5 - L.tail[0] * s * 0.6, cy - bh * 0.05 + sway, -bl * 0.5 - L.tail[0] * s, cy + sway * 1.5);
  ctx.quadraticCurveTo(-bl * 0.5 - L.tail[0] * s * 0.5, cy + bh * 0.2 + sway, -bl * 0.42, cy + bh * 0.22);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // the neck: thick at the shoulders, tapering into the head, a gentle S
  // FEEDING (the same performance clock the land animals use, o.actT):
  // on a carcass the head dives down onto it, jaws working, then WRENCHES
  // a mouthful loose with a hard head-shake, then lifts and gulps it down.
  // A swallow tips the head up with snapping jaws; a drink is a slow dip
  const tear = o.tear || 0, drink = o.drink || 0;
  let eDrop = 0, eExt = 0, eGape = 0, eTilt = 0;
  if (tear > 0.02) {
    const ct = (o.actT || 0) % 1.5;
    if (ct < 0.62) {          // the dive: down onto the meat, jaws open and bite
      const k = Math.sin((ct / 0.62) * Math.PI * 0.5);
      eDrop = k; eExt = 0.2 * k; eTilt = 0.45 * k;
      eGape = (ct < 0.4 ? ct / 0.4 : 1 - (ct - 0.4) / 0.22) * 0.45;
    } else if (ct < 1.0) {    // the wrench: a violent shake, tearing it free
      const k = (ct - 0.62) / 0.38;
      eDrop = 1 - 0.6 * k; eExt = 0.2 * (1 - k);
      eTilt = 0.45 - 0.7 * k + Math.sin(ct * 55) * 0.16;
    } else {                  // the gulp: head up, the mouthful worked down
      const k = (ct - 1.0) / 0.5;
      eDrop = 0.4 * (1 - k); eTilt = -0.3 * Math.sin(k * Math.PI);
      eGape = 0.18 * Math.abs(Math.sin(k * Math.PI * 3));
    }
    eDrop *= tear; eExt *= tear; eGape *= tear; eTilt *= tear;
  }
  if (o.gulp) { eTilt = -0.4; eGape = 0.25 * Math.abs(Math.sin(G.time * 13)); }
  if (drink > 0.02) {
    const k = 0.6 + 0.4 * Math.sin((o.actT || 0) * 3.2);
    eDrop = Math.max(eDrop, drink * k); eTilt = Math.max(eTilt, 0.35 * drink * k);
    eGape = Math.max(eGape, 0.12 * drink * Math.abs(Math.sin((o.actT || 0) * 9)));
  }
  // CALLS: 1 rears the head up out of the water and cries · 2 a slow bow ·
  // 3 snapping threat jerks. REST: drifting still, head drooped, eyes shut
  const cb = o.callB || 0, ck = o.callK || 0, cT = o.callT || 0;
  const callUp = ck === 1 ? cb : 0;
  const callBow = ck === 2 ? cb * Math.sin(clamp(cT / 0.7, 0, 1) * Math.PI) : 0;
  const callJerk = ck === 3 ? cb : 0;
  const rest = o.restT || 0;
  eDrop += callBow * 0.9 + rest * 0.85 - callUp * 1.3;
  eTilt += callBow * 0.4 - callUp * 0.55 + rest * 0.2 + callJerk * Math.sin(cT * 21) * 0.18;
  eGape += ck === 1 ? callUp * (0.3 + 0.1 * Math.sin(G.time * 8)) : callJerk * (Math.sin(cT * 21) > 0 ? 0.4 : 0.05);
  eExt += callUp * 0.25 - rest * 0.3;   // asleep: the neck drawn in, head low on the water
  const nl = L.neckLen * s * (1 + strike * 0.35 + eExt);
  const n0x = bl * 0.4, n0y = cy - bh * 0.08;
  const hx = n0x + nl, hy = cy - bh * 0.22 + sway * 2 - strike * bh * 0.08 + eDrop * bh * 0.85;
  const mx = n0x + nl * 0.5, my = cy - bh * 0.3 - sway + eDrop * bh * 0.3;
  const w0 = bh * 0.34, w1 = L.head[1] * s * 0.36;
  ctx.fillStyle = C.mid;
  ctx.beginPath();
  ctx.moveTo(n0x - bl * 0.06, n0y - w0);
  ctx.quadraticCurveTo(mx, my - (w0 + w1) * 0.5, hx, hy - w1);
  ctx.lineTo(hx, hy + w1);
  ctx.quadraticCurveTo(mx, my + (w0 + w1) * 0.5, n0x - bl * 0.06, n0y + w0);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // the barrel body: dark back, white belly
  ctx.beginPath(); ctx.ellipse(0, cy, bl * 0.5, bh * 0.5, 0, 0, TAU);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = C.belly; ctx.fillRect(-bl, cy - bh, bl * 2, bh * 2);
  ctx.fillStyle = C.mid; ctx.fillRect(-bl, cy - bh, bl * 2, bh * 0.92);
  ctx.fillStyle = C.top; ctx.fillRect(-bl, cy - bh, bl * 2, bh * 0.66);
  // a soft line of spots along the flank
  ctx.fillStyle = C.pat;
  ctx.globalAlpha *= 0.5;
  for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(-bl * 0.3 + k * bl * 0.14, cy - bh * 0.12, Math.max(0.6, bh * 0.06), 0, TAU); ctx.fill(); }
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, cy, bl * 0.5, bh * 0.5, 0, 0, TAU); ctx.stroke();
  // belly sweep carried up the underside of the neck
  ctx.strokeStyle = C.belly;
  ctx.lineWidth = Math.max(0.8, bh * 0.12);
  ctx.beginPath(); ctx.moveTo(n0x, n0y + w0 * 0.6); ctx.quadraticCurveTo(mx, my + (w0 + w1) * 0.32, hx - L.head[0] * s * 0.1, hy + w1 * 0.6); ctx.stroke();
  ctx.strokeStyle = C.line;
  ctx.lineWidth = Math.max(0.7, s * 0.9);
  // the head: round-crowned, a long jaw lined with needle teeth
  const hl = L.head[0] * s, hh = L.head[1] * s;
  const gape = strike * 0.35 + eGape;
  ctx.save();
  ctx.translate(hx, hy);
  if (eTilt) ctx.rotate(eTilt);   // feeding: the head dips, shakes, tips back
  ctx.fillStyle = C.mid;   // lower jaw (drops on the strike)
  ctx.save(); ctx.rotate(gape);
  ctx.beginPath();
  ctx.moveTo(-hl * 0.1, hh * 0.05);
  ctx.quadraticCurveTo(hl * 0.6, hh * 0.45, hl * 0.95, hh * 0.12);
  ctx.lineTo(hl * 0.9, hh * 0.02);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f4f0e2';
  for (let k = 0; k < 6; k++) { const tx = hl * (0.25 + k * 0.11); ctx.fillRect(tx, hh * 0.02 - hh * 0.16, Math.max(0.4, s * 0.35), hh * 0.16); }
  ctx.restore();
  ctx.fillStyle = C.top;   // skull
  ctx.beginPath();
  ctx.moveTo(-hl * 0.15, hh * 0.1);
  ctx.quadraticCurveTo(-hl * 0.1, -hh * 0.55, hl * 0.35, -hh * 0.45);
  ctx.quadraticCurveTo(hl * 0.85, -hh * 0.28, hl, 0);
  ctx.lineTo(hl * 0.92, hh * 0.04);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f4f0e2';   // upper needle teeth, overlapping the jaw line
  for (let k = 0; k < 7; k++) { const tx = hl * (0.22 + k * 0.1); ctx.fillRect(tx, hh * 0.02, Math.max(0.4, s * 0.35), hh * 0.18); }
  if (rest > 0.55) {   // asleep: a closed eye
    ctx.strokeStyle = C.line;
    ctx.beginPath(); ctx.moveTo(hl * 0.22, -hh * 0.16); ctx.quadraticCurveTo(hl * 0.3, -hh * 0.08, hl * 0.38, -hh * 0.16); ctx.stroke();
  } else {
    ctx.fillStyle = '#e8f2f6';   // eye
    ctx.beginPath(); ctx.arc(hl * 0.3, -hh * 0.18, Math.max(0.9, hh * 0.15), 0, TAU); ctx.fill();
    ctx.fillStyle = C.eye;
    ctx.beginPath(); ctx.arc(hl * 0.32, -hh * 0.18, Math.max(0.5, hh * 0.09), 0, TAU); ctx.fill();
  }
  ctx.restore();
  // near-side flippers on top
  flipper(bl * 0.24, cy + bh * 0.22, bl * 0.62, bh * 0.32, 0.3 + beat - splay * 0.25, C.mid);
  flipper(-bl * 0.22, cy + bh * 0.24, bl * 0.5, bh * 0.28, 0.22 - beat - splay * 0.2, C.mid);
  // under the surface: a soft wash of sea over the whole animal
  if (wet) {
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(bl * 0.5, cy);
    ctx.scale(1, 0.42);
    const R = bl * 1.4;
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
    g.addColorStop(0, 'rgba(26,74,104,0.46)');
    g.addColorStop(0.72, 'rgba(26,74,104,0.42)');
    g.addColorStop(1, 'rgba(26,74,104,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawFish(ctx, key, o) {
  const d = DINO[key], C = d.col;
  const s = d.scale * sizeScale(o.growth != null ? o.growth : 1);
  const bl = d.L.body[0] * s, bh = d.L.body[1] * s;
  const ph = o.phase || 0, move = o.move || 0;
  const kind = d.fishKind || 'gar';
  // tail slap (coelacanth): the rear end whips on attack — pre-loaded high at
  // the hit frame, same timing profile as the land tail whip
  const atk = o.attackT || 0;
  const slapPh = atk > 0 && d.tailWeapon ? 1 - atk : -1;
  const slap = slapPh >= 0 ? (1 - slapPh) * Math.sin((0.25 + slapPh * 1.1) * TAU) : 0;
  const wig = (t) => Math.sin(G.time * 3.2 + ph * 2 + t * 2.6) * (0.8 + 1.6 * move) * s * t
    + slap * bh * 0.9 * t;
  ctx.save();
  ctx.translate(o.x, o.y);
  if (o.hurtT > 0 && Math.floor(o.hurtT * 24) % 2 === 0) ctx.globalAlpha = 0.55;
  // surface ripple rings
  ctx.strokeStyle = 'rgba(225,240,238,0.30)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(0, 0, bl * 0.72, bh * 0.6, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(225,240,238,0.13)';
  ctx.beginPath();
  ctx.ellipse(0, 0, bl * 0.72 + 3 + Math.sin(G.time * 2 + ph) * 1.5, bh * 0.6 + 2.4, 0, 0, TAU);
  ctx.stroke();
  const sunk = d.submerged && typeof isWaterPx === 'function' && isWaterPx(o.x, o.y);
  if (sunk) {   // the darker water it moves through
    ctx.fillStyle = 'rgba(8,30,48,0.30)';
    ctx.beginPath(); ctx.ellipse(0, -1.5 * s, bl * 0.85, bh * 1.1, 0, 0, TAU); ctx.fill();
  }
  ctx.scale(o.facing || 1, 1);
  // body width profile per kind (t: 0 = tail, 1 = nose)
  const prof = (t) => {
    if (kind === 'bass') return t < 0.12 ? bh * 0.4 * (t / 0.12 * 0.7 + 0.3)
      : bh * (0.3 + 0.72 * Math.sin(Math.pow((t - 0.12) / 0.88, 0.85) * Math.PI));
    if (kind === 'coel') return t < 0.14 ? bh * 0.55 * (t / 0.14 * 0.7 + 0.4)
      : bh * (0.5 + 0.52 * Math.sin(Math.pow((t - 0.14) / 0.86, 0.9) * Math.PI));
    if (kind === 'shark') return t < 0.12 ? bh * 0.42 * (t / 0.12 * 0.7 + 0.3)
      : t < 0.7 ? bh * (0.5 + 0.3 * Math.sin((t - 0.12) / 0.58 * Math.PI * 0.9))
        : bh * lerp(0.78, 0.34, (t - 0.7) / 0.3);   // wide shielded head, blunt nose
    if (kind === 'ichthyo') return t < 0.14 ? bh * 0.3 * (t / 0.14 * 0.7 + 0.3)   // a thin tail stock…
      : t < 0.7 ? bh * (0.4 + 0.6 * Math.sin((t - 0.14) / 0.56 * Math.PI * 0.92))  // …a deep torpedo body…
        : bh * lerp(0.66, 0.1, Math.pow((t - 0.7) / 0.3, 0.8));                   // …into the long rostrum
    if (kind === 'xiph') return t < 0.12 ? bh * 0.28 * (t / 0.12 * 0.7 + 0.3)   // a thin wrist to the tail…
      : t < 0.76 ? bh * (0.36 + 0.56 * Math.sin((t - 0.12) / 0.64 * Math.PI * 0.85))  // …a long torpedo…
        : bh * lerp(0.84, 0.56, (t - 0.76) / 0.24);                                  // …and a blunt bulldog head
    if (kind === 'saw') return t < 0.12 ? bh * 0.4 * (t / 0.12 * 0.7 + 0.3)
      : t < 0.6 ? bh * (0.5 + 0.4 * Math.sin((t - 0.12) / 0.48 * Math.PI * 0.85))
        : bh * lerp(0.85, 0.42, (t - 0.6) / 0.4);   // broad flat forequarters — the blade takes over from here
    return t < 0.15 ? bh * 0.45 * (t / 0.15 * 0.7 + 0.3)   // gar
      : t < 0.72 ? bh * (0.58 + 0.3 * Math.sin((t - 0.15) / 0.57 * Math.PI))
        : bh * lerp(0.58, 0.14, (t - 0.72) / 0.28);
  };
  const pts = [];
  for (let i = 0; i <= 7; i++) {
    const t = i / 7;
    pts.push({ x: -bl * 0.62 + t * bl * 1.24, y: wig(1 - t) * 0.6 - 1.5 * s, w: prof(t) });
  }
  const skin = skinPath(pts);
  ctx.fillStyle = C.mid;
  ctx.fill(skin.path);
  ctx.save();
  ctx.clip(skin.path);
  ctx.fillStyle = C.top;
  ctx.fillRect(-bl, -bh - 1.5 * s, bl * 2, bh * 0.72);   // dark back
  ctx.fillStyle = C.belly;
  ctx.fillRect(-bl, -1.5 * s + bh * 0.16, bl * 2, bh);   // pale underside
  if (kind === 'gar') {
    // ganoid diamond scales
    ctx.strokeStyle = 'rgba(20,28,16,0.25)';
    ctx.lineWidth = 0.7;
    for (let i = -3; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(i * bl * 0.12 - bl * 0.1, -bh * 0.5 - 1.5 * s);
      ctx.lineTo(i * bl * 0.12 + bl * 0.1, bh * 0.5 - 1.5 * s);
      ctx.stroke();
    }
  } else if (kind === 'coel') {
    // the coelacanth's white flecks
    ctx.fillStyle = C.acc;
    ctx.globalAlpha = 0.7;
    const rng = speckleRng(key.charCodeAt(0) * 131 + 9);
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(-bl * 0.45 + rng() * bl * 0.9, -bh * 0.6 - 1.5 * s + rng() * bh, Math.max(0.6, bh * 0.06), 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  ctx.strokeStyle = C.line;
  ctx.lineWidth = Math.max(0.7, s);
  ctx.stroke(skin.path);

  const tx0 = -bl * 0.62, ty0 = wig(1) * 0.6 - 1.5 * s;
  if (kind === 'bass') {
    // forked tail + spiny dorsal
    ctx.fillStyle = shade(C.mid, 0.85);
    ctx.beginPath();
    ctx.moveTo(tx0, ty0);
    ctx.lineTo(tx0 - bh * 0.75, ty0 - bh * 0.55 + wig(1.3));
    ctx.lineTo(tx0 - bh * 0.35, ty0 + wig(1.35));
    ctx.lineTo(tx0 - bh * 0.75, ty0 + bh * 0.55 + wig(1.3));
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = shade(C.top, 1.2);
    ctx.beginPath();
    ctx.moveTo(-bl * 0.18, -bh * 0.72 - 1.5 * s);
    for (let i = 0; i < 4; i++) {
      ctx.lineTo(-bl * 0.14 + i * bl * 0.09, -bh * (1.12 - i * 0.1) - 1.5 * s);
      ctx.lineTo(-bl * 0.1 + i * bl * 0.09, -bh * 0.72 - 1.5 * s);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (kind === 'coel') {
    // three-lobed paddle tail (rides the slap) + two round lobed fins below
    ctx.fillStyle = shade(C.mid, 0.85);
    ctx.beginPath();
    ctx.moveTo(tx0, ty0);
    ctx.quadraticCurveTo(tx0 - bh * 0.9, ty0 - bh * 0.7 + wig(1.35), tx0 - bh * 1.15, ty0 + wig(1.45));
    ctx.quadraticCurveTo(tx0 - bh * 0.9, ty0 + bh * 0.7 + wig(1.35), tx0, ty0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = shade(C.mid, 0.95);
    ctx.beginPath();   // the little middle lobe
    ctx.ellipse(tx0 - bh * 1.1 + wig(1.5) * 0.3, ty0 + wig(1.5), bh * 0.3, bh * 0.18, 0.1, 0, TAU);
    ctx.fill(); ctx.stroke();
    // stalked lobe-fins hanging below the body line — the coelacanth signature
    for (const fx of [bl * 0.18, -bl * 0.14]) {
      ctx.fillStyle = shade(C.mid, 0.85);
      ctx.beginPath();
      ctx.ellipse(fx - bh * 0.12, bh * 0.68 - 1.5 * s, bh * 0.3, bh * 0.14, 0.55, 0, TAU);
      ctx.fill(); ctx.stroke();
    }
  } else if (kind === 'shark') {
    // crescent tail (long upper lobe) + tall dorsal + the bony skull-shield
    ctx.fillStyle = shade(C.mid, 0.85);
    ctx.beginPath();
    ctx.moveTo(tx0, ty0);
    ctx.quadraticCurveTo(tx0 - bh * 0.7, ty0 - bh * 1.0 + wig(1.3), tx0 - bh * 1.0, ty0 - bh * 0.9 + wig(1.4));
    ctx.quadraticCurveTo(tx0 - bh * 0.45, ty0 - bh * 0.15 + wig(1.3), tx0 - bh * 0.55, ty0 + bh * 0.45 + wig(1.35));
    ctx.quadraticCurveTo(tx0 - bh * 0.3, ty0 + bh * 0.2, tx0, ty0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = shade(C.mid, 0.9);
    ctx.beginPath();   // tall dorsal
    ctx.moveTo(-bl * 0.1, -bh * 0.6 - 1.5 * s);
    ctx.quadraticCurveTo(-bl * 0.2, -bh * 1.5 - 1.5 * s, -bl * 0.3, -bh * 0.55 - 1.5 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // the skull-shield: a bony helmet plate over the whole head
    ctx.fillStyle = C.acc;
    ctx.strokeStyle = C.line;
    ctx.beginPath();
    ctx.moveTo(bl * 0.24, -bh * 0.66 - 1.5 * s);
    ctx.quadraticCurveTo(bl * 0.52, -bh * 0.85 - 1.5 * s, bl * 0.63, -bh * 0.1 - 1.5 * s);
    ctx.quadraticCurveTo(bl * 0.5, -bh * 0.05 - 1.5 * s, bl * 0.24, -bh * 0.18 - 1.5 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = shade(C.acc, 0.75);
    for (const [rx, ry] of [[0.34, -0.5], [0.46, -0.42], [0.52, -0.25]]) {
      ctx.beginPath(); ctx.arc(bl * rx, bh * ry - 1.5 * s, Math.max(0.5, bh * 0.07), 0, TAU); ctx.fill();
    }
  } else if (kind === 'ichthyo') {
    // garamirala: a tall lunate tail (both lobes long), a sharp dorsal
    // fin, a paddle flipper hanging forward — and the toothed rostrum
    ctx.fillStyle = shade(C.mid, 0.85);
    ctx.beginPath();
    ctx.moveTo(tx0, ty0);
    ctx.quadraticCurveTo(tx0 - bh * 0.6, ty0 - bh * 0.9 + wig(1.3), tx0 - bh * 1.05, ty0 - bh * 1.15 + wig(1.4));
    ctx.quadraticCurveTo(tx0 - bh * 0.55, ty0 + wig(1.35), tx0 - bh * 1.05, ty0 + bh * 1.05 + wig(1.4));
    ctx.quadraticCurveTo(tx0 - bh * 0.6, ty0 + bh * 0.8 + wig(1.3), tx0, ty0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = shade(C.top, 1.1);
    ctx.beginPath();   // the dorsal: a tall raked triangle
    ctx.moveTo(bl * 0.04, -bh * 0.62 - 1.5 * s);
    ctx.quadraticCurveTo(-bl * 0.06, -bh * 1.45 - 1.5 * s, -bl * 0.18, -bh * 1.32 - 1.5 * s);
    ctx.quadraticCurveTo(-bl * 0.16, -bh * 0.9 - 1.5 * s, -bl * 0.22, -bh * 0.55 - 1.5 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = shade(C.mid, 0.78);
    ctx.beginPath();   // fore-flipper, swept back
    ctx.moveTo(bl * 0.24, bh * 0.36 - 1.5 * s);
    ctx.quadraticCurveTo(bl * 0.12, bh * 1.15 - 1.5 * s + wig(0.6) * 0.3, -bl * 0.02, bh * 1.0 - 1.5 * s);
    ctx.quadraticCurveTo(bl * 0.06, bh * 0.5 - 1.5 * s, bl * 0.12, bh * 0.36 - 1.5 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // pale flank streaks
    ctx.strokeStyle = 'rgba(214,226,222,0.4)';
    ctx.lineWidth = Math.max(0.6, bh * 0.07);
    for (const k of [0, 1, 2]) {
      ctx.beginPath();
      ctx.moveTo(-bl * 0.34 + k * bl * 0.16, -bh * 0.1 - 1.5 * s);
      ctx.lineTo(-bl * 0.24 + k * bl * 0.16, -bh * 0.36 - 1.5 * s);
      ctx.stroke();
    }
    // the rostrum's teeth: a row of small pale points along the jaw line
    ctx.fillStyle = '#f0ead6';
    ctx.strokeStyle = C.line;
    ctx.lineWidth = Math.max(0.4, s * 0.4);
    for (let k = 0; k < 7; k++) {
      const tx = bl * (0.42 + k * 0.026), ty = -1.5 * s + bh * 0.05;
      ctx.beginPath(); ctx.moveTo(tx - bh * 0.04, ty); ctx.lineTo(tx, ty + bh * 0.12); ctx.lineTo(tx + bh * 0.04, ty); ctx.closePath(); ctx.fill();
    }
  } else if (kind === 'xiph') {
    // ichthyodectes: a deeply forked tail, a small dorsal far back, a long
    // pectoral — and the BULLDOG JAW: the lower jaw juts up past the snout,
    // two big fangs standing up out of it
    ctx.fillStyle = shade(C.mid, 0.85);
    ctx.beginPath();
    ctx.moveTo(tx0, ty0);
    ctx.quadraticCurveTo(tx0 - bh * 0.7, ty0 - bh * 0.8 + wig(1.3), tx0 - bh * 1.25, ty0 - bh * 1.2 + wig(1.4));
    ctx.quadraticCurveTo(tx0 - bh * 0.75, ty0 + wig(1.35), tx0 - bh * 1.25, ty0 + bh * 1.2 + wig(1.4));
    ctx.quadraticCurveTo(tx0 - bh * 0.7, ty0 + bh * 0.8 + wig(1.3), tx0, ty0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = shade(C.top, 1.15);
    ctx.beginPath();   // little dorsal, set far back
    ctx.moveTo(-bl * 0.2, -bh * 0.48 - 1.5 * s);
    ctx.quadraticCurveTo(-bl * 0.3, -bh * 1.1 - 1.5 * s, -bl * 0.38, -bh * 0.42 - 1.5 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = shade(C.mid, 0.8);
    ctx.beginPath();   // long swept pectoral
    ctx.moveTo(bl * 0.3, bh * 0.3 - 1.5 * s);
    ctx.quadraticCurveTo(bl * 0.14, bh * 0.95 - 1.5 * s, bl * 0.02, bh * 0.8 - 1.5 * s);
    ctx.quadraticCurveTo(bl * 0.14, bh * 0.45 - 1.5 * s, bl * 0.22, bh * 0.3 - 1.5 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // silver lateral stripe
    ctx.strokeStyle = 'rgba(240,248,250,0.5)';
    ctx.lineWidth = Math.max(0.6, bh * 0.09);
    ctx.beginPath(); ctx.moveTo(-bl * 0.5, -1.5 * s - bh * 0.05); ctx.lineTo(bl * 0.42, -1.5 * s - bh * 0.12); ctx.stroke();
    // the jaw: an upturned underbite jutting past the snout, two fangs
    // hooked up out of its tip; it drops wide open on the bite
    const gp = (o.attackT || 0) > 0 ? 0.45 * Math.sin(Math.min(1, o.attackT) * Math.PI) : 0;
    const jx = bl * 0.46, jy = -1.5 * s + bh * 0.1;
    ctx.save();
    ctx.translate(jx, jy);
    if (gp > 0.02) {   // the open mouth
      ctx.fillStyle = '#3a1418';
      ctx.beginPath(); ctx.moveTo(-bh * 0.05, 0); ctx.lineTo(bl * 0.17, -bh * 0.08);
      ctx.lineTo(Math.cos(gp) * bl * 0.2, Math.sin(gp) * bl * 0.2 - bh * 0.05); ctx.closePath(); ctx.fill();
    }
    ctx.rotate(gp);
    ctx.lineWidth = Math.max(0.4, s * 0.5);
    ctx.strokeStyle = C.line;
    ctx.fillStyle = '#f4efdc';   // fangs first, so the jaw edge overlaps their roots
    for (const [fx, fy, fh] of [[0.165, -0.2, 0.62], [0.115, -0.08, 0.44]]) {
      const x = bl * fx, y = bh * fy;
      ctx.beginPath();
      ctx.moveTo(x - bh * 0.08, y + bh * 0.04);
      ctx.quadraticCurveTo(x - bh * 0.02, y - bh * fh * 0.6, x - bh * 0.07, y - bh * fh);
      ctx.lineTo(x + bh * 0.07, y + bh * 0.04);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = C.belly;
    ctx.beginPath();   // the jaw itself: deep under the head, rising to a chin
    ctx.moveTo(-bh * 0.15, bh * 0.36);
    ctx.quadraticCurveTo(bl * 0.13, bh * 0.36, bl * 0.2, -bh * 0.2);
    ctx.lineTo(bl * 0.16, -bh * 0.18);
    ctx.quadraticCurveTo(bl * 0.08, -bh * 0.02, -bh * 0.15, bh * 0.04);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (kind === 'saw') {
    // onchopristis: shark-ish tail, swept wing pectorals — and the SAW,
    // a long flat rostrum studded with teeth down both edges
    ctx.fillStyle = shade(C.mid, 0.85);
    ctx.beginPath();   // crescent tail, long upper lobe
    ctx.moveTo(tx0, ty0);
    ctx.quadraticCurveTo(tx0 - bh * 0.75, ty0 - bh * 0.95 + wig(1.3), tx0 - bh * 1.0, ty0 - bh * 0.8 + wig(1.4));
    ctx.quadraticCurveTo(tx0 - bh * 0.45, ty0 - bh * 0.1 + wig(1.3), tx0 - bh * 0.5, ty0 + bh * 0.4 + wig(1.35));
    ctx.quadraticCurveTo(tx0 - bh * 0.28, ty0 + bh * 0.15, tx0, ty0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // the wing: a broad swept pectoral hanging below the body line
    ctx.fillStyle = shade(C.mid, 0.8);
    ctx.beginPath();
    ctx.moveTo(bl * 0.22, bh * 0.3 - 1.5 * s);
    ctx.quadraticCurveTo(-bl * 0.02, bh * 1.05 - 1.5 * s, -bl * 0.22, bh * 0.85 - 1.5 * s);
    ctx.quadraticCurveTo(-bl * 0.06, bh * 0.4 - 1.5 * s, bl * 0.05, bh * 0.32 - 1.5 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // low far-back dorsal
    ctx.fillStyle = shade(C.mid, 0.9);
    ctx.beginPath();
    ctx.moveTo(-bl * 0.26, -bh * 0.5 - 1.5 * s);
    ctx.quadraticCurveTo(-bl * 0.38, -bh * 1.0 - 1.5 * s, -bl * 0.48, -bh * 0.45 - 1.5 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // THE SAW: flat pale blade off the nose, teeth alternating down both edges
    const r0 = bl * 0.58, r1 = bl * 1.12, ry = -1.5 * s - bh * 0.04;
    ctx.fillStyle = C.acc;
    ctx.strokeStyle = C.line;
    ctx.lineWidth = Math.max(0.7, s * 0.8);
    ctx.beginPath();
    ctx.moveTo(r0, ry - bh * 0.15);
    ctx.lineTo(r1, ry - bh * 0.06);
    ctx.quadraticCurveTo(r1 + bh * 0.12, ry, r1, ry + bh * 0.06);
    ctx.lineTo(r0, ry + bh * 0.15);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f2ead4';
    for (let i = 0; i < 5; i++) {
      const t = 0.12 + i * 0.19;
      const sxx = lerp(r0, r1, t);
      const half = lerp(bh * 0.14, bh * 0.06, t);
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sxx - bh * 0.045, ry + dir * half);
        ctx.lineTo(sxx + bh * 0.045, ry + dir * half);
        ctx.lineTo(sxx + (dir < 0 ? 0.01 : -0.01), ry + dir * (half + bh * 0.14));
        ctx.closePath(); ctx.fill();
      }
    }
    // blade midline
    ctx.strokeStyle = shade(C.acc, 0.7);
    ctx.lineWidth = Math.max(0.5, s * 0.6);
    ctx.beginPath(); ctx.moveTo(r0 + bh * 0.05, ry); ctx.lineTo(r1 - bh * 0.04, ry); ctx.stroke();
  } else {
    // gar: swaying tail fin + far-back dorsal
    ctx.fillStyle = shade(C.mid, 0.85);
    ctx.beginPath();
    ctx.moveTo(tx0, ty0);
    ctx.quadraticCurveTo(tx0 - bh * 0.7, ty0 - bh * 0.5 + wig(1.3), tx0 - bh * 0.9, ty0 + wig(1.4));
    ctx.quadraticCurveTo(tx0 - bh * 0.7, ty0 + bh * 0.5 + wig(1.3), tx0, ty0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = shade(C.mid, 0.9);
    ctx.beginPath();
    ctx.moveTo(-bl * 0.32, -bh * 0.4 - 1.5 * s);
    ctx.quadraticCurveTo(-bl * 0.44, -bh * 0.85 - 1.5 * s, -bl * 0.52, -bh * 0.42 - 1.5 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // eye
  const garish = kind === 'gar';
  const ex = bl * (garish ? 0.34 : kind === 'bass' ? 0.4 : kind === 'saw' ? 0.38 : kind === 'ichthyo' ? 0.3 : kind === 'xiph' ? 0.46 : 0.42);
  const ey = -bh * (kind === 'shark' ? 0.24 : kind === 'saw' ? 0.28 : kind === 'ichthyo' ? 0.16 : kind === 'xiph' ? 0.3 : 0.14) - 1.5 * s;
  // the ichthyosaur's eye is HUGE, rimmed in its own red ring of bone
  if (kind === 'ichthyo') { ctx.fillStyle = C.eye; ctx.beginPath(); ctx.arc(ex, ey, bh * 0.3, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#e8e0b0';
  ctx.beginPath(); ctx.arc(ex, ey, Math.max(0.9, bh * (kind === 'coel' ? 0.16 : 0.22)), 0, TAU); ctx.fill();
  ctx.fillStyle = C.line;
  ctx.beginPath(); ctx.arc(ex + 0.2, ey, Math.max(0.45, bh * 0.1), 0, TAU); ctx.fill();
  // mouth line (the sawfish's is underslung behind the blade — skip it)
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  if (kind === 'saw' || kind === 'xiph') {
    // no visible mouth
  } else if (garish) {
    ctx.moveTo(bl * 0.42, -1.2 * s + bh * 0.06);
    ctx.lineTo(bl * 0.62, -1.4 * s + bh * 0.02);
  } else {
    ctx.moveTo(bl * 0.5, -1.5 * s + bh * (kind === 'bass' ? 0.14 : 0.1));
    ctx.quadraticCurveTo(bl * 0.58, -1.5 * s + bh * 0.18, bl * 0.62, -1.5 * s + bh * 0.06);
  }
  ctx.stroke();
  // a SUBMERGED swimmer (garamirala) cruises under the surface: a soft wash
  // of sea over the whole animal, still easy to read
  if (sunk) {
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(bl * 0.02, -1.5 * s - bh * 0.2);
    ctx.scale(1, 0.62);
    const R = bl * 1.45;
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
    g.addColorStop(0, 'rgba(26,74,104,0.46)');
    g.addColorStop(0.72, 'rgba(26,74,104,0.42)');
    g.addColorStop(1, 'rgba(26,74,104,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// legacy motifs (inside the silhouette clip): one bold marking scheme per
// livery, in the coat's pat (dark) and acc (bright) — acc2 where a motif
// needs a third color. Body-local frame: +x is the head end, the body spans
// ±bodyL/2 around cy, and the tail runs out past -bodyL/2 for tailLen.
// ---------------------------------------------------------------------------
function drawLegacyMotif(ctx, key, C, a, motif, acc2, splash) {
  const { cy, bodyL, bodyH, s, tailLen } = a;
  const top = cy - bodyH * 0.5;
  const x0 = -bodyL * 0.5 - tailLen * 0.85, x1 = bodyL * 0.46;   // tail tip … shoulders
  const rng = speckleRng(key.charCodeAt(0) * 9109 + key.length * 31 + motif.length);
  // the back of the animal at x: the tail tapers and sits a little higher
  const backY = (x) => x > -bodyL * 0.5 ? top : top + bodyH * 0.18 * Math.min(1, (-bodyL * 0.5 - x) / tailLen);
  const depthAt = (x) => x > -bodyL * 0.5 ? bodyH : bodyH * (0.62 - 0.5 * Math.min(1, (-bodyL * 0.5 - x) / tailLen));
  const dot = (x, y, r, col, al) => { ctx.globalAlpha = al; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  const spots = (n, fn) => {
    for (let i = 0; i < n; i++) {
      const x = x0 + rng() * (x1 - x0);
      fn(x, backY(x) + depthAt(x) * (0.12 + rng() * 0.55), rng());
    }
  };
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (motif === 'tiger') {
    // bold tapering bars hanging from the spine, a hot accent edge on each
    for (let i = 0; i < 11; i++) {
      const x = x1 - (i + 0.3) * (x1 - x0) / 11, d = depthAt(x), y = backY(x);
      const w = bodyL * 0.035 * (d / bodyH + 0.4), len = d * (0.58 + 0.12 * Math.sin(i * 2.3));
      ctx.globalAlpha = 0.92; ctx.fillStyle = C.pat;
      ctx.beginPath();
      ctx.moveTo(x - w, y - 2 * s);
      ctx.quadraticCurveTo(x + w * 0.6, y + len * 0.5, x + w * 0.2, y + len);
      ctx.quadraticCurveTo(x + w * 1.4, y + len * 0.45, x + w, y - 2 * s);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 0.7; ctx.strokeStyle = C.acc; ctx.lineWidth = 0.6 * s;
      ctx.beginPath(); ctx.moveTo(x + w * 1.25, y); ctx.quadraticCurveTo(x + w * 1.6, y + len * 0.4, x + w * 0.5, y + len * 0.95); ctx.stroke();
    }
  } else if (motif === 'bands') {
    // broad saddles across the back and rings down the tail, accent-piped
    for (let i = 0; i < 6; i++) {
      const x = x1 - (i + 0.5) * (x1 - x0) / 6, d = depthAt(x), y = backY(x), w = bodyL * 0.075 * (d / bodyH + 0.3);
      ctx.globalAlpha = 0.9; ctx.fillStyle = C.pat;
      ctx.beginPath(); ctx.ellipse(x, y + d * 0.18, w, d * 0.62, 0.12, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.85; ctx.strokeStyle = C.acc; ctx.lineWidth = 0.9 * s;
      ctx.beginPath(); ctx.ellipse(x, y + d * 0.18, w + 1.2 * s, d * 0.62 + 1.2 * s, 0.12, 0, TAU); ctx.stroke();
    }
  } else if (motif === 'rosette') {
    // leopard rosettes: a broken dark ring around a bright heart
    spots(16, (x, y, r) => {
      const R = (1.6 + r * 1.4) * s;
      dot(x, y, R * 0.7, C.acc, 0.9);
      ctx.globalAlpha = 0.95; ctx.strokeStyle = C.pat; ctx.lineWidth = R * 0.45;
      for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x, y, R, k * TAU / 4 + r, k * TAU / 4 + r + 1.15); ctx.stroke(); }
    });
  } else if (motif === 'patch') {
    // worn patches: irregular blotches of faded mint (a cluster of soft
    // overlapping dabs each), and a scatter of paler flecks
    spots(9, (x, y, r) => {
      const R = Math.min(depthAt(x) * 0.42, (3.4 + r * 2.6) * s);
      for (let k = 0; k < 5; k++) dot(x + (rng() - 0.5) * R * 1.5, y + (rng() - 0.5) * R * 0.8, R * (0.5 + rng() * 0.35), C.pat, 0.9);
    });
    spots(12, (x, y, r) => dot(x, y, (0.6 + r * 0.7) * s, C.acc, 0.8));
  } else if (motif === 'dapple') {
    // sun-dapple: soft bright blots over darker ones
    spots(14, (x, y, r) => dot(x, y, (1.6 + r * 1.8) * s, C.pat, 0.55));
    spots(22, (x, y, r) => dot(x, y, (0.9 + r * 1.3) * s, C.acc, 0.85));
  } else if (motif === 'ocellus') {
    // eyespots in a row down the flank: dark ring, bright iris, dark pupil
    for (let i = 0; i < 7; i++) {
      const x = x1 - (i + 0.6) * (x1 - x0) / 7.4, d = depthAt(x), y = backY(x) + d * 0.38, R = Math.max(1.2 * s, d * 0.2);
      dot(x, y, R * 1.25, C.pat, 0.95);
      dot(x, y, R * 0.95, C.acc, 1);
      dot(x + R * 0.15, y, R * 0.42, C.pat, 1);
      dot(x - R * 0.3, y - R * 0.35, R * 0.2, '#ffffff', 0.8);
    }
  } else if (motif === 'chevron') {
    // arrowheads marching along the spine toward the head, on a dark saddle stripe
    ctx.globalAlpha = 0.6; ctx.strokeStyle = C.pat; ctx.lineWidth = bodyH * 0.22;
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) { const x = x0 + (x1 - x0) * i / 16; const y = backY(x) + depthAt(x) * 0.08; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.stroke();
    ctx.globalAlpha = 0.95; ctx.strokeStyle = C.acc;
    for (let i = 0; i < 9; i++) {
      const x = x1 - (i + 0.4) * (x1 - x0) / 9, d = depthAt(x), y = backY(x), h = d * 0.32;
      ctx.lineWidth = Math.max(0.8, 1.3 * s * (d / bodyH + 0.3));
      ctx.beginPath(); ctx.moveTo(x - h * 0.7, y - 1 * s); ctx.lineTo(x, y + h * 0.5); ctx.lineTo(x - h * 0.7, y + h); ctx.stroke();
    }
  } else if (motif === 'stripe') {
    // one bold racing stripe from shoulder to tail tip, dark-edged
    const path = () => {
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const x = x1 - (x1 - x0) * i / 20, y = backY(x) + depthAt(x) * 0.42;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
    };
    ctx.globalAlpha = 0.95; ctx.strokeStyle = C.pat; ctx.lineWidth = bodyH * 0.3; path(); ctx.stroke();
    ctx.strokeStyle = C.acc; ctx.lineWidth = bodyH * 0.17; path(); ctx.stroke();
  } else if (motif === 'lightning') {
    // a jagged bolt down the whole flank, dark halo under a bright core
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const x = x1 - (x1 - x0) * i / 12;
      pts.push([x, backY(x) + depthAt(x) * (i % 2 ? 0.62 : 0.2)]);
    }
    const bolt = () => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); };
    ctx.lineJoin = 'miter';
    ctx.globalAlpha = 0.95; ctx.strokeStyle = C.pat; ctx.lineWidth = 3.2 * s; bolt(); ctx.stroke();
    ctx.strokeStyle = C.acc; ctx.lineWidth = 1.6 * s; bolt(); ctx.stroke();
    ctx.strokeStyle = mixHex(C.acc, '#ffffff', 0.6); ctx.lineWidth = 0.5 * s; bolt(); ctx.stroke();
  } else if (motif === 'flame') {
    // tongues of fire licking up from the belly, a hot core in each
    for (let i = 0; i < 9; i++) {
      const x = x1 - (i + 0.4) * (x1 - x0) / 9, d = depthAt(x), base = backY(x) + d * 1.02, h = d * (0.6 + 0.2 * Math.sin(i * 1.9)), w = bodyL * 0.05 * (d / bodyH + 0.35);
      for (const [col, k] of [[C.pat, 1], [C.acc, 0.58]]) {
        ctx.globalAlpha = 0.92; ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(x - w * k, base);
        ctx.quadraticCurveTo(x - w * k * 0.9, base - h * k * 0.55, x + w * 0.5, base - h * k);
        ctx.quadraticCurveTo(x + w * k * 0.3, base - h * k * 0.45, x + w * k, base);
        ctx.closePath(); ctx.fill();
      }
    }
  } else if (motif === 'speckle') {
    // a dark cape over the back, then a scatter of glinting points
    ctx.globalAlpha = 0.55; ctx.strokeStyle = C.pat; ctx.lineWidth = bodyH * 0.34;
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) { const x = x0 + (x1 - x0) * i / 16; const y = backY(x) + depthAt(x) * 0.06; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.stroke();
    spots(40, (x, y, r) => {
      dot(x, y - depthAt(x) * 0.12, (0.45 + r * 0.7) * s, C.acc, 0.95);
    });
  } else if (motif === 'splash') {
    // paint flicked over the hide: pastel blots, each with a few satellite
    // droplets and a short drip, every color from the livery's splash list
    const cols = splash || [C.acc, C.pat];
    spots(26, (x, y, r) => {
      const col = cols[Math.floor(r * 997) % cols.length], R = (1.7 + r * 2) * s;
      dot(x, y, R, col, 0.95);
      for (let k = 0; k < 4; k++) {
        const ang = rng() * TAU, dd = R * (1.3 + rng() * 0.9);
        dot(x + Math.cos(ang) * dd, y + Math.sin(ang) * dd, R * (0.18 + rng() * 0.22), col, 0.95);
      }
      ctx.globalAlpha = 0.9; ctx.strokeStyle = col; ctx.lineWidth = R * 0.4;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + R * 0.2, y + R * (1.2 + r)); ctx.stroke();
    });
  } else if (motif === 'garden') {
    // a vine trails the spine, leaves sprouting off it, and flowers bloom
    // down the flank: five petals around a bright heart
    ctx.globalAlpha = 0.9; ctx.strokeStyle = C.pat; ctx.lineWidth = 1.1 * s;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const x = x0 + (x1 - x0) * i / 24, y = backY(x) + depthAt(x) * (0.16 + 0.07 * Math.sin(i * 1.3));
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.stroke();
    const leafCol = mixHex(C.mid, '#b8f060', 0.45);
    for (let i = 0; i < 14; i++) {
      const x = x0 + (x1 - x0) * (i + 0.5) / 14, y = backY(x) + depthAt(x) * (0.16 + 0.07 * Math.sin((i + 0.5) / 14 * 24 * 1.3));
      const up = i % 2 ? -1 : 1, L = (1.8 + rng() * 1.2) * s;
      ctx.globalAlpha = 0.95; ctx.fillStyle = i % 3 ? leafCol : C.pat;
      ctx.beginPath(); ctx.ellipse(x + L * 0.4, y + up * L * 0.5, L, L * 0.42, up * 0.7, 0, TAU); ctx.fill();
    }
    const heart = acc2 || mixHex(C.acc, '#ffffff', 0.5);
    spots(16, (x, y, r) => {
      const R = (1.35 + r * 0.9) * s * Math.min(1, depthAt(x) / bodyH + 0.35);
      const col = r < 0.3 ? mixHex(C.acc, '#ffffff', 0.45) : r > 0.8 ? mixHex(C.acc, '#a040e0', 0.4) : C.acc;
      for (let k = 0; k < 5; k++) {
        const ang = k * TAU / 5 + r * 3;
        dot(x + Math.cos(ang) * R, y + Math.sin(ang) * R, R * 0.72, col, 0.95);
      }
      dot(x, y, R * 0.55, heart, 1);
    });
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// species pattern layers (called inside silhouette clip)
// ---------------------------------------------------------------------------
function drawPattern(ctx, key, d, C, a) {
  const { cy, bodyL, bodyH, s, tailLen } = a;
  // a legacy livery repaints the markings wholesale with its motif
  const lsk = a.coat && SKINS[a.coat];
  if (lsk && lsk.motif) { drawLegacyMotif(ctx, key, C, a, lsk.motif, lsk.pal.acc2, lsk.pal.splash); return; }
  // the ripcel skin repaints the markings wholesale: navy flank stripes and
  // shining lime dots (bright rim, hot core) from the shoulders down the tail
  if (a.coat === 'ripcel') {
    ctx.fillStyle = C.pat;
    ctx.globalAlpha = 0.9;
    for (let i = 0; i < 4; i++) {
      const x = -bodyL * 0.34 + i * (bodyL * 0.72 / 3);
      const h = bodyH * (0.55 - 0.08 * Math.abs(i - 2));
      ctx.beginPath();
      ctx.moveTo(x - bodyL * 0.035, cy - bodyH * 0.5);
      ctx.quadraticCurveTo(x + bodyL * 0.02, cy - bodyH * 0.1, x - bodyL * 0.012, cy - bodyH * 0.5 + h);
      ctx.quadraticCurveTo(x + bodyL * 0.05, cy - bodyH * 0.1, x + bodyL * 0.045, cy - bodyH * 0.5);
      ctx.closePath(); ctx.fill();
    }
    for (let i = 0; i < 3; i++) {
      const t = 0.2 + i * 0.26;
      ctx.beginPath();
      ctx.ellipse(-bodyL * 0.42 - tailLen * t, cy - t * 2 * s, bodyL * 0.022, bodyH * (0.3 - t * 0.16), 0.1, 0, TAU);
      ctx.fill();
    }
    const rng = speckleRng(key.charCodeAt(0) * 4243 + 11);
    for (let i = 0; i < 12; i++) {
      const x = -bodyL * 0.44 - tailLen * 0.45 + rng() * (bodyL * 0.92 + tailLen * 0.45);
      const y = cy - bodyH * 0.36 + rng() * bodyH * 0.55;
      const r = (0.8 + rng() * 1.0) * s;
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = C.acc;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = mixHex(C.acc, '#ffffff', 0.55);   // the shine
      ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.3, r * 0.42, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    return;
  }
  if (a.coat === 'jungell') {
    // jungell: the species' own markings in deep leaf-green, plus a canopy of
    // lime leaf-flecks dappled along the back — sunlight through the jungle
    drawPattern(ctx, key, d, C, Object.assign({}, a, { coat: null }));
    const rng = speckleRng(key.charCodeAt(0) * 7717 + 5);
    for (let i = 0; i < 14; i++) {
      const x = -bodyL * 0.44 - tailLen * 0.4 + rng() * (bodyL * 0.94 + tailLen * 0.4);
      const y = cy - bodyH * 0.46 + rng() * bodyH * 0.42;
      const r = (0.9 + rng() * 1.1) * s;
      const ang = rng() * TAU;
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = i % 3 ? C.acc : mixHex(C.acc, '#f4ffd0', 0.5);
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.25, r * 0.55, ang, 0, TAU);   // a little leaf
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    return;
  }
  if (a.coat === 'wylord') {
    // wylord: the species' markings in deep blue, plus dark blue WAVES
    // rolling along the flank — a sea worn as a hide
    drawPattern(ctx, key, d, C, Object.assign({}, a, { coat: null }));
    ctx.strokeStyle = C.pat;
    ctx.lineCap = 'round';
    for (let row = 0; row < 3; row++) {
      const y0 = cy - bodyH * (0.26 - row * 0.2);
      const x0 = -bodyL * 0.46 - tailLen * (0.42 - row * 0.14), x1 = bodyL * (0.42 - row * 0.06);
      ctx.globalAlpha = 0.6 - row * 0.1;
      ctx.lineWidth = (1.5 - row * 0.25) * s;
      ctx.beginPath();
      const nW = 7;
      for (let i = 0; i <= nW; i++) {
        const x = x0 + (x1 - x0) * i / nW;
        const y = y0 + Math.sin(i * 2.1 + row * 1.7) * bodyH * 0.07;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    return;
  }
  if (a.coat === 'klanderx') {
    // klanderx: magenta markings on the void, and WHITE STARS in some places —
    // four-point glints scattered over the dark upper body
    drawPattern(ctx, key, d, C, Object.assign({}, a, { coat: null }));
    const rng = speckleRng(key.charCodeAt(0) * 6367 + 3);
    for (let i = 0; i < 9; i++) {
      const x = -bodyL * 0.44 - tailLen * 0.42 + rng() * (bodyL * 0.92 + tailLen * 0.42);
      const y = cy - bodyH * 0.42 + rng() * bodyH * 0.5;
      const r = (0.7 + rng() * 1.1) * s;
      ctx.strokeStyle = '#f4f2ff';
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = 0.55 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - r, y); ctx.lineTo(x + r, y);
      ctx.moveTo(x, y - r); ctx.lineTo(x, y + r);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x, y, r * 0.28, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    return;
  }
  if (a.coat === 'slayer') {
    // slayer: the species' markings sunk into the dark hide, plus SCARS —
    // pale healed gashes raked across the flank and hip, each with its
    // stitch-marks, the record of every giant that fought back
    drawPattern(ctx, key, d, C, Object.assign({}, a, { coat: null }));
    const rng = speckleRng(key.charCodeAt(0) * 4177 + 19);
    ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const x = -bodyL * 0.44 - tailLen * 0.25 + rng() * (bodyL * 0.9 + tailLen * 0.25);
      const y = cy - bodyH * 0.38 + rng() * bodyH * 0.6;
      const len = (4 + rng() * 9) * s, ang = -0.5 + rng() * 1.2;
      const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
      ctx.globalAlpha = 0.75;
      ctx.strokeStyle = C.acc; ctx.lineWidth = (0.9 + rng() * 0.6) * s;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo((x + ex) / 2 + (rng() - 0.5) * 2 * s, (y + ey) / 2, ex, ey); ctx.stroke();
      // the stitch-marks across the gash
      ctx.lineWidth = 0.6 * s; ctx.globalAlpha = 0.55;
      const nSt = 2 + (rng() * 2 | 0);
      for (let k = 1; k <= nSt; k++) {
        const t = k / (nSt + 1), px = lerp(x, ex, t), py = lerp(y, ey, t);
        ctx.beginPath(); ctx.moveTo(px - Math.sin(ang) * 1.6 * s, py + Math.cos(ang) * 1.6 * s); ctx.lineTo(px + Math.sin(ang) * 1.6 * s, py - Math.cos(ang) * 1.6 * s); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    return;
  }
  if (a.coat === 'tideripper') {
    // tideripper: the markings in deep sea-blue, plus WAVES — three rows of
    // rolling crests down the flank, each with a foam-white lip
    drawPattern(ctx, key, d, C, Object.assign({}, a, { coat: null }));
    ctx.lineCap = 'round';
    for (let row = 0; row < 3; row++) {
      const y0 = cy - bodyH * (0.3 - row * 0.22);
      const x0 = -bodyL * 0.46 - tailLen * (0.45 - row * 0.12), x1 = bodyL * (0.44 - row * 0.05);
      const nW = Math.max(4, Math.round((x1 - x0) / (5.5 * s)));
      for (const [col, lw, dy, al] of [[C.pat, 1.7, 0, 0.7], [mixHex(C.acc, '#ffffff', 0.5), 0.8, -0.9, 0.55]]) {
        ctx.strokeStyle = col; ctx.lineWidth = lw * s; ctx.globalAlpha = al;
        ctx.beginPath();
        for (let i = 0; i <= nW; i++) {
          const x = x0 + (x1 - x0) * i / nW, xm = x0 + (x1 - x0) * (i - 0.5) / nW;
          const y = y0 + dy * s;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.quadraticCurveTo(xm, y - bodyH * 0.09, x, y);   // each crest curls up
        }
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    return;
  }
  if (a.coat === 'litherim') {
    // litherim: the markings in pale silver, plus LIGHT GREY STREAKS in
    // places — long polished brush-marks raking back along the flank
    drawPattern(ctx, key, d, C, Object.assign({}, a, { coat: null }));
    const rng = speckleRng(key.charCodeAt(0) * 9151 + 13);
    ctx.strokeStyle = C.pat;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const x = -bodyL * 0.42 - tailLen * 0.3 + rng() * (bodyL * 0.86 + tailLen * 0.3);
      const y = cy - bodyH * 0.34 + rng() * bodyH * 0.5;
      const len = (5 + rng() * 7) * s;
      ctx.globalAlpha = 0.5 + rng() * 0.25;
      ctx.lineWidth = (0.8 + rng() * 0.5) * s;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x - len * 0.5, y - 0.6 * s, x - len, y + 0.4 * s);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    return;
  }
  if (a.coat === 'granulon') {
    // granulon: the markings in dark stone, plus GRANITE GRAIN — angular
    // flecks in dark grit and warm ochre peppered across the hide
    drawPattern(ctx, key, d, C, Object.assign({}, a, { coat: null }));
    const rng = speckleRng(key.charCodeAt(0) * 5233 + 29);
    for (let i = 0; i < 18; i++) {
      const x = -bodyL * 0.46 - tailLen * 0.4 + rng() * (bodyL * 0.94 + tailLen * 0.4);
      const y = cy - bodyH * 0.42 + rng() * bodyH * 0.72;
      const r = (0.5 + rng() * 0.9) * s;
      ctx.globalAlpha = 0.45 + rng() * 0.25;
      ctx.fillStyle = i % 3 === 0 ? C.acc : i % 3 === 1 ? C.pat : mixHex(C.belly, '#ffffff', 0.2);
      ctx.beginPath();
      ctx.moveTo(x - r, y + r * 0.4);
      ctx.lineTo(x - r * 0.2, y - r);
      ctx.lineTo(x + r, y - r * 0.2);
      ctx.lineTo(x + r * 0.4, y + r);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
    return;
  }
  ctx.fillStyle = C.pat;
  if (d.pattern === 'stripes') {
    // tiger bars, not pyjamas: a handful of tapered strokes born at the
    // spine, each bowing back as it falls, breaking off at its own height
    // with its own spacing, softening before the belly; the tail carries
    // the same bars, shorter, at the same rhythm
    const rng = speckleRng(key.charCodeAt(0) * 3313 + key.charCodeAt(1) * 7 + 3);
    ctx.globalAlpha = key === 'ichthyo' ? 0.42 : 0.52;
    const n = 3 + (rng() * 3 | 0);
    for (let i = 0; i < n; i++) {
      const x = -bodyL * 0.36 + (i + 0.5) * (bodyL * 0.76 / n) + (rng() - 0.5) * bodyL * 0.08;
      const h = bodyH * (0.32 + rng() * 0.3);           // how far down the flank it reaches — never the belly
      const w = bodyL * (0.03 + rng() * 0.02);          // width at the spine
      const bow = bodyL * (0.03 + rng() * 0.05);        // backward sweep
      const yTop = cy - bodyH * 0.5;
      ctx.beginPath();
      ctx.moveTo(x - w, yTop);
      ctx.quadraticCurveTo(x - w * 0.4 - bow * 0.5, yTop + h * 0.55, x - bow, yTop + h);
      ctx.quadraticCurveTo(x + w * 0.4 - bow * 0.5, yTop + h * 0.55, x + w, yTop);
      ctx.closePath(); ctx.fill();
      // a broken-off shard below some bars, the way stripes fray
      if (rng() > 0.5) {
        ctx.beginPath();
        ctx.ellipse(x - bow * 1.1, yTop + h + bodyH * 0.08, w * 0.7, bodyH * 0.05, 0.3, 0, TAU);
        ctx.fill();
      }
    }
    for (let i = 0; i < 3; i++) {
      const t = 0.18 + i * 0.26 + (rng() - 0.5) * 0.06;
      const x = -bodyL * 0.42 - tailLen * t;
      const hT = bodyH * (0.22 - t * 0.1) * (0.8 + rng() * 0.5);
      ctx.beginPath();
      ctx.moveTo(x - bodyL * 0.02, cy - t * 2 * s - hT);
      ctx.quadraticCurveTo(x - bodyL * 0.03, cy - t * 2 * s + hT * 0.3, x - bodyL * 0.04, cy - t * 2 * s + hT);
      ctx.quadraticCurveTo(x, cy - t * 2 * s + hT * 0.3, x + bodyL * 0.02, cy - t * 2 * s - hT);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (d.pattern === 'dapple') {
    // dappled blotches along the upper flank
    ctx.globalAlpha = 0.5;
    const rng = speckleRng(key.charCodeAt(1) * 3571 + 5);
    for (let i = 0; i < 9; i++) {
      const x = -bodyL * 0.45 + rng() * bodyL * 0.9;
      const y = cy - bodyH * 0.34 + rng() * bodyH * 0.4;
      ctx.beginPath();
      ctx.ellipse(x, y, (1.6 + rng() * 2.4) * s, (1.1 + rng() * 1.4) * s, rng() * 2, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (d.pattern === 'mask') {
    // dark mask over the back half, pale throat handled by belly band
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(-bodyL * 0.16, cy - bodyH * 0.3, bodyL * 0.42, bodyH * 0.42, 0.1, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (d.pattern === 'streak') {
    // dark streak from shoulder down the flank
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.ellipse(bodyL * 0.05, cy - bodyH * 0.1, bodyL * 0.34, bodyH * 0.16, 0.12, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (d.pattern === 'crackle') {
    // cooled-lava crust: dark branching seams run down the flank, and a
    // faint ember still glows in the heart of every third one
    const rng = speckleRng(key.charCodeAt(0) * 8779 + 41);
    ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      let x = -bodyL * 0.44 + rng() * bodyL * 0.88;
      let y = cy - bodyH * 0.18 + rng() * bodyH * 0.3;
      const seam = [[x, y]];
      const segs = 3 + (rng() * 2 | 0);
      for (let k = 0; k < segs; k++) {
        x += (rng() - 0.38) * 4.2 * s;
        y += (1.3 + rng() * 2.1) * s;
        seam.push([x, y]);
      }
      ctx.strokeStyle = C.pat;
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = Math.max(0.9, 1.3 * s) * 0.95;
      ctx.beginPath();
      ctx.moveTo(seam[0][0], seam[0][1]);
      for (const [sx, sy] of seam.slice(1)) ctx.lineTo(sx, sy);
      // one fork off the seam, like crust does
      const [fx, fy] = seam[1 + (rng() * (seam.length - 2) | 0)];
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + (rng() > 0.5 ? 1 : -1) * (2 + rng() * 3) * s, fy + (1 + rng() * 2) * s);
      ctx.stroke();
      if (i % 3 === 0) {
        // the ember: the middle stretch of the seam, barely alight
        ctx.strokeStyle = C.acc;
        ctx.globalAlpha = 0.6;
        ctx.lineWidth = Math.max(0.7, 1.3 * s) * 0.6;
        ctx.beginPath();
        ctx.moveTo(seam[1][0], seam[1][1]);
        ctx.lineTo(seam[2][0], seam[2][1]);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = C.pat;
  } else if (d.pattern === 'band') {
    // lighter keeled flank band between armour rows
    ctx.fillStyle = C.pat;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.ellipse(-bodyL * 0.02, cy + bodyH * 0.02, bodyL * 0.44, bodyH * 0.1, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------------------
// plates / scutes / plumes drawn on top of the silhouette
// ---------------------------------------------------------------------------
function drawBodyExtras(ctx, key, d, C, a) {
  const { cy, bodyL, bodyH, s, lineW, skin, ph } = a;
  if (d.plates) {
    // kite-shaped plates that follow the arch of the spine
    ctx.lineWidth = lineW * 0.9;
    const nTop = skin.top.length;
    const plateAt = (frac, size, dim) => {
      const i = clamp(Math.floor(nTop * frac), 1, nTop - 2);
      const p = skin.top[i], p0 = skin.top[i - 1], p1 = skin.top[i + 1];
      let tx = p1.x - p0.x, ty = p1.y - p0.y;
      const tl = Math.hypot(tx, ty) || 1;
      tx /= tl; ty /= tl;
      const nx = ty, ny = -tx;                 // outward (up) normal
      // plateMul: species with low rounded plates (wuerhosaurus) squash the row
      const h = bodyH * size * (d.plateMul || 1), w = bodyH * 0.16 * (0.65 + size);
      const bx1 = p.x - tx * w + nx * -1.5, by1 = p.y - ty * w + ny * -1.5;
      const bx2 = p.x + tx * w + nx * -1.5, by2 = p.y + ty * w + ny * -1.5;
      const tipx = p.x + nx * h + tx * h * 0.12, tipy = p.y + ny * h + ty * h * 0.12;
      ctx.fillStyle = dim ? shade(C.acc, 0.72) : C.acc;
      ctx.strokeStyle = C.line;
      ctx.beginPath();
      ctx.moveTo(bx1, by1);
      ctx.quadraticCurveTo(p.x - tx * w * 0.7 + nx * h * 0.62, p.y - ty * w * 0.7 + ny * h * 0.62, tipx, tipy);
      ctx.quadraticCurveTo(p.x + tx * w * 0.75 + nx * h * 0.55, p.y + ty * w * 0.75 + ny * h * 0.55, bx2, by2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      if (!dim) {
        // lit face on the front half of the plate
        ctx.fillStyle = 'rgba(255,230,170,0.35)';
        ctx.beginPath();
        ctx.moveTo(p.x + tx * w * 0.5, p.y + ty * w * 0.5);
        ctx.quadraticCurveTo(p.x + tx * w * 0.55 + nx * h * 0.5, p.y + ty * w * 0.55 + ny * h * 0.5, tipx, tipy);
        ctx.quadraticCurveTo(p.x + tx * w * 0.1 + nx * h * 0.5, p.y + ty * w * 0.1 + ny * h * 0.5, p.x + tx * w * 0.1, p.y + ty * w * 0.1);
        ctx.closePath(); ctx.fill();
      }
    };
    // back row (offset, darker) then front row — reads as two staggered rows
    for (const [f, sz] of [[0.35, 0.36], [0.45, 0.46], [0.55, 0.5], [0.65, 0.42]]) plateAt(f + 0.045, sz * 0.8, true);
    for (const [f, sz] of [[0.30, 0.4], [0.40, 0.52], [0.50, 0.58], [0.60, 0.52], [0.70, 0.4], [0.16, 0.3], [0.08, 0.2]]) plateAt(f, sz, false);
    // thagomizer: two big paired tail spikes
    const tp = skin.top[Math.max(0, Math.floor(nTop * 0.04))];
    ctx.strokeStyle = C.line;
    ctx.fillStyle = shade(C.acc, 1.12);
    for (const [dx, ang, len] of [[1.5 * s, -0.55, 10], [-4.5 * s, -0.85, 9]]) {
      ctx.beginPath();
      ctx.moveTo(tp.x + dx - 1.8 * s, tp.y + 2);
      ctx.lineTo(tp.x + dx + Math.cos(ang) * len * s, tp.y + Math.sin(ang) * len * s);
      ctx.lineTo(tp.x + dx + 2 * s, tp.y + 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  if (d.ribPlates) {
    // the elasmarian oddity: a row of thin bony plates lying flat along the
    // FLANK (not the spine) — overlapping ovals, like a set of shields hung
    // on the ribcage. Nothing else in the game wears them
    ctx.lineWidth = lineW * 0.6;
    for (let k = 0; k < 6; k++) {
      const t = 0.2 + k * 0.11;
      const px = -bodyL * 0.36 + bodyL * t * 0.92;
      const py = cy - bodyH * 0.06 + Math.sin(t * Math.PI) * bodyH * 0.05;
      ctx.fillStyle = mixHex(C.mid, C.belly, 0.45);
      ctx.strokeStyle = shade(C.line, 1.3);
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.ellipse(px, py, bodyH * 0.075, bodyH * 0.2, -0.3, 0, TAU);
      ctx.fill(); ctx.stroke();
      // lit upper edge so the plates read as raised, not painted on
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = 'rgba(255,250,232,0.7)';
      ctx.beginPath();
      ctx.ellipse(px, py, bodyH * 0.075, bodyH * 0.2, -0.3, Math.PI * 1.1, Math.PI * 1.85);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  if (d.scutes) {
    // two rows of bony osteoderms following the back line
    const nTop = skin.top.length;
    ctx.lineWidth = lineW * 0.7;
    for (let k = 0; k < 9; k++) {
      const p = skin.top[Math.floor(nTop * (0.16 + k * 0.065))];
      if (!p) continue;
      const r = Math.max(0.9, (1.9 - Math.abs(k - 4) * 0.16) * s);
      ctx.fillStyle = C.acc;
      ctx.strokeStyle = C.line;
      ctx.beginPath();
      ctx.moveTo(p.x - r, p.y + 1);
      ctx.quadraticCurveTo(p.x, p.y - r * 1.7, p.x + r, p.y + 1);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(240,235,200,0.5)';
      ctx.beginPath();
      ctx.ellipse(p.x - r * 0.2, p.y - r * 0.5, r * 0.32, r * 0.24, 0, 0, TAU);
      ctx.fill();
    }
    // flank stud row
    ctx.fillStyle = shade(C.acc, 1.4);
    for (let k = 0; k < 6; k++) {
      const x = -bodyL * 0.34 + k * bodyL * 0.13;
      ctx.beginPath();
      ctx.arc(x, cy + bodyH * 0.1, Math.max(0.7, 1.0 * s), 0, TAU);
      ctx.fill();
    }
  }
  if (d.tailClub) {
    // pinacosaurus: the bony hammer on the tail's end
    const tp = skin.top[0], bp = skin.bot[0];
    const cx2 = (tp.x + bp.x) / 2, cy2 = (tp.y + bp.y) / 2;
    ctx.fillStyle = shade(C.acc, 0.95);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.9;
    ctx.beginPath();
    ctx.ellipse(cx2 + 2.2 * s, cy2, 5.2 * s, 3.6 * s, 0.15, 0, TAU);
    ctx.fill(); ctx.stroke();
    // the two bone lobes
    ctx.strokeStyle = shade(C.line, 2.2);
    ctx.lineWidth = lineW * 0.6;
    ctx.beginPath(); ctx.moveTo(cx2 - 2.5 * s, cy2 - 3 * s); ctx.lineTo(cx2 - 2.5 * s, cy2 + 3 * s); ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,210,0.35)';
    ctx.beginPath();
    ctx.ellipse(cx2 - 3.6 * s, cy2 - 1.1 * s, 1.8 * s, 1.1 * s, -0.2, 0, TAU);
    ctx.fill();
  }
  if (d.shoulderSpine) {
    // gigantspinosaurus' signature: a parascapular blade sweeping back and
    // slightly DOWN along the flank, below the plate row (far-side one drawn
    // darker and offset so it reads as a pair)
    const sx = bodyL * 0.26, sy = cy - bodyH * 0.15;
    for (const [off, dim] of [[3 * s, true], [0, false]]) {
      ctx.fillStyle = dim ? shade(C.acc, 0.72) : C.acc;
      ctx.strokeStyle = C.line;
      ctx.lineWidth = lineW * 0.9;
      ctx.beginPath();
      ctx.moveTo(sx + 4 * s - off, sy - bodyH * 0.14);
      ctx.quadraticCurveTo(sx - bodyL * 0.14 - off, sy - bodyH * 0.08, sx - bodyL * 0.36 - off, sy + bodyH * 0.08);
      ctx.quadraticCurveTo(sx - bodyL * 0.12 - off, sy + bodyH * 0.15, sx + s - off, sy + bodyH * 0.18);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      if (!dim) {
        // lit keel line along the blade
        ctx.strokeStyle = 'rgba(255,235,190,0.4)';
        ctx.lineWidth = lineW * 0.8;
        ctx.beginPath();
        ctx.moveTo(sx + 2 * s, sy - bodyH * 0.06);
        ctx.quadraticCurveTo(sx - bodyL * 0.14, sy - bodyH * 0.01, sx - bodyL * 0.32, sy + bodyH * 0.07);
        ctx.stroke();
      }
    }
  }
  if (d.sail || d.bigSail || d.mSail || d.hump || d.ridge) {
    // smooth dorsal lobes along the back outline. Ichthyovenator's signature
    // is TWO separate sails split over the hips (as in the real fossil);
    // a `hump` is one sharp lobe (concavenator), a `ridge` one low long one.
    const nTop = skin.top.length;
    const sampleTop = (f) => {
      // interpolate along the (coarse) top outline so every sample is distinct
      const idx = clamp(f * (nTop - 1), 0, nTop - 1.001);
      const i0 = Math.floor(idx), ft = idx - i0;
      const p = skin.top[i0], q = skin.top[i0 + 1];
      let tx = q.x - p.x, ty = q.y - p.y;
      const tl = Math.hypot(tx, ty) || 1;
      return { x: lerp(p.x, q.x, ft), y: lerp(p.y, q.y, ft), nx: ty / tl, ny: -tx / tl };
    };
    const drawLobe = (f0, f1, hMax, pk = 0.75, shape = null) => {
      const N = shape ? 12 : 8;   // sculpted profiles get more samples
      const base = [], edge = [];
      let yRef = 0;
      for (let k = 0; k <= N; k++) {
        const t = k / N;
        const sp = sampleTop(f0 + (f1 - f0) * t);
        if (k === 0) yRef = sp.y;
        base.push({ x: sp.x - sp.nx * 1.4, y: sp.y - sp.ny * 1.4 });
        if (shape) {
          // sculpted profile (the spinosaurus M-sail): the TOP EDGE is the
          // shape, level in world space — drawn from a fixed waterline so the
          // outline rising toward the shoulders can't tilt or warp the M
          const hM = hMax * shape(t);
          edge.push({ x: sp.x, y: Math.min(yRef - hM, sp.y - 2), h: hM });
        } else {
          // dome by default (higher pk = sharper), riding the outline normals
          const h = hMax * Math.pow(Math.sin(t * Math.PI), pk);
          edge.push({ x: sp.x + sp.nx * h, y: sp.y + sp.ny * h, h });
        }
      }
      // one smooth outline: front base → over the dome (midpoint quads) → back base
      ctx.fillStyle = shade(C.top, 1.05);
      ctx.strokeStyle = C.line;
      ctx.lineWidth = lineW * 0.85;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(base[0].x, base[0].y);
      ctx.quadraticCurveTo(edge[0].x, edge[0].y, (edge[0].x + edge[1].x) / 2, (edge[0].y + edge[1].y) / 2);
      for (let k = 1; k < N; k++) {
        ctx.quadraticCurveTo(edge[k].x, edge[k].y, (edge[k].x + edge[k + 1].x) / 2, (edge[k].y + edge[k + 1].y) / 2);
      }
      ctx.quadraticCurveTo(edge[N].x, edge[N].y, base[N].x, base[N].y);
      ctx.closePath();                        // straight seam back through the body — hidden under it
      ctx.fill(); ctx.stroke();
      // membrane spines fanning to the edge
      ctx.strokeStyle = 'rgba(20,32,30,0.45)';
      ctx.lineWidth = lineW * 0.6;
      for (let k = 2; k <= N - 2; k += 2) {
        ctx.beginPath();
        ctx.moveTo(base[k].x, base[k].y);
        ctx.lineTo(lerp(base[k].x, edge[k].x, 0.88), lerp(base[k].y, edge[k].y, 0.88));
        ctx.stroke();
      }
      // warm translucent rim along the crest — clipped to where the sail is
      // actually TALL, so it never whips down the steep ends as a stray hair
      let k0 = 1, k1 = N - 1;
      if (shape) {
        while (k0 < N - 1 && edge[k0].h < hMax * 0.3) k0++;
        while (k1 > 1 && edge[k1].h < hMax * 0.3) k1--;
      }
      if (k1 > k0) {
        ctx.strokeStyle = 'rgba(217,106,58,0.55)';
        ctx.lineWidth = lineW * 1.1;
        ctx.beginPath();
        ctx.moveTo((edge[k0].x + edge[k0 + 1].x) / 2, (edge[k0].y + edge[k0 + 1].y) / 2);
        for (let k = k0 + 1; k < k1; k++) {
          ctx.quadraticCurveTo(edge[k].x, edge[k].y, (edge[k].x + edge[k + 1].x) / 2, (edge[k].y + edge[k + 1].y) / 2);
        }
        ctx.stroke();
      }
    };
    // skin.top runs tail → snout: low fracs are the tail side
    if (d.mSail) {
      // the Sigilmassasaurus signature: a sail shaped like the letter M — two even
      // rounded peaks with a saddle between them (per Prior Extinction).
      // Drawn level in world space (see drawLobe's shape mode), so the two
      // peaks match no matter how the back rises beneath them. The span stays
      // clear of the neck points — a lowered head must not drag the sail
      const mShape = (t) => {
        const peaks = Math.exp(-Math.pow((t - 0.28) / 0.18, 2))
          + 0.97 * Math.exp(-Math.pow((t - 0.72) / 0.17, 2));
        return Math.min(1, peaks) * Math.pow(Math.sin(t * Math.PI), 0.18);
      };
      drawLobe(0.30, 0.60, bodyH * 1.0, 0.75, mShape);
    } else if (d.bigSail) {
      drawLobe(0.26, 0.68, bodyH * 0.95, 0.9);   // ONE towering dome sail, hips to shoulders
    } else if (d.sail) {
      drawLobe(0.37, 0.61, bodyH * 0.66);   // tall dorsal sail over the torso
      drawLobe(0.17, 0.34, bodyH * 0.44);   // lower sacral sail over hips & tail base
    } else if (d.hump) {
      drawLobe(0.28, 0.42, bodyH * 0.55, 2.2);  // concavenator: tall narrow hump right before the hips
    } else {
      drawLobe(0.24, 0.66, bodyH * 0.17);       // metriacanthosaurus: long low even spine ridge
    }
  }
  if (d.bushyTail) {
    // a fox-brush: the whole tail wrapped in fur — fat overlapping tufts down
    // the spine (drawn over the skinny tail), two-toned, with flicked hairs.
    // a.pts is the FULL outline (tail pts are its first five entries)
    const tp = a.pts ? a.pts.slice(0, 4) : null;
    if (tp && tp.length) {
      // underlayer: one lumpy fur silhouette
      ctx.fillStyle = shade(C.mid, 1.02);
      ctx.strokeStyle = C.line;
      ctx.lineWidth = lineW * 0.85;
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < tp.length; i++) {
          const q = tp[i];
          const nx = i + 1 < tp.length ? tp[i + 1] : q;
          const ang = Math.atan2(nx.y - q.y, nx.x - q.x);
          const rr = Math.max(1.7 * s, q.w * 1.4 + 0.9 * s);
          if (pass === 0) {
            ctx.beginPath();
            ctx.ellipse(q.x, q.y, rr * 1.3, rr, ang, 0, TAU);
            ctx.fill();
            if (i === 0) { ctx.stroke(); }              // crisp rounded tip
          } else {
            // dark saddle along the top of the brush
            ctx.fillStyle = shade(C.top, 0.95);
            ctx.beginPath();
            ctx.ellipse(q.x, q.y - rr * 0.4, rr * 0.95, rr * 0.45, ang, 0, TAU);
            ctx.fill();
          }
        }
      }
      // flicked guard hairs off the top edge
      ctx.strokeStyle = shade(C.top, 0.8);
      ctx.lineWidth = Math.max(0.6, lineW * 0.65);
      for (let i = 0; i < tp.length; i += 1) {
        const q = tp[i];
        const rr = Math.max(1.7 * s, q.w * 1.4 + 0.9 * s);
        ctx.beginPath();
        ctx.moveTo(q.x, q.y - rr * 0.8);
        ctx.lineTo(q.x - 1.2 * s, q.y - rr * 0.8 - 1.8 * s);
        ctx.stroke();
      }
    }
  }
  if (d.ribbonTail) {
    // epidexipteryx: four long ribbon feathers streaming off the tail's end,
    // each a thin shaft with a paddle tip, rippling as it moves
    const tip = skin.top[1] || skin.top[0];
    if (tip) {
      for (let k = 0; k < 4; k++) {
        const ang = -0.55 + k * 0.32 + Math.sin(ph * 1.2 + k) * 0.08;
        const len = (16 + k * 2.5) * s;
        const ex = tip.x - Math.cos(ang) * len, ey = tip.y + Math.sin(ang) * len;
        const mx = tip.x - Math.cos(ang) * len * 0.5 + Math.sin(G.time * 3 + k) * 1.5 * s, my = tip.y + Math.sin(ang) * len * 0.5 - 2 * s;
        ctx.strokeStyle = C.line; ctx.lineWidth = Math.max(0.5, lineW * 0.55);
        ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
        ctx.fillStyle = k % 2 ? C.acc : shade(C.acc, 0.8); ctx.strokeStyle = C.line; ctx.lineWidth = lineW * 0.5;
        ctx.beginPath(); ctx.ellipse(ex, ey, 3.2 * s, 1.5 * s, ang, 0, TAU); ctx.fill(); ctx.stroke();
      }
    }
  }
  if (d.plume) {
    // ornithomimid tail fan
    // a fan of five vanes rooted at the tail's end, spread up and back,
    // outlined once as a whole so it reads as one plume
    const tip = skin.top[2];
    if (tip) {
      const rx = tip.x + 1.5 * s, ry = tip.y + 0.6 * s + Math.sin(ph) * 0.4;
      const vanes = [[-0.95, 7.5], [-0.62, 8.5], [-0.3, 8.8], [0.0, 8.2], [0.28, 7.0]];   // [angle, length]
      const pts = [];
      for (const [a, len] of vanes) pts.push({ x: rx - Math.cos(a) * len * s, y: ry + Math.sin(a) * len * s });
      ctx.fillStyle = shade(C.mid, 1.12);
      ctx.strokeStyle = C.line;
      ctx.lineWidth = lineW * 0.7;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      for (let k = 0; k < pts.length; k++) {
        const p = pts[k], n = pts[k + 1] || null;
        // each vane: a rounded tip, then a notch back toward the root
        ctx.quadraticCurveTo(p.x + 1.2 * s, p.y - 1.4 * s, p.x, p.y);
        if (n) ctx.quadraticCurveTo(lerp(p.x, n.x, 0.5) + 2.2 * s, lerp(p.y, n.y, 0.5) + 0.3 * s, n.x, n.y);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // the shafts
      ctx.strokeStyle = shade(C.top, 0.85);
      ctx.lineWidth = Math.max(0.5, lineW * 0.5);
      for (const p of pts) { ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(lerp(rx, p.x, 0.85), lerp(ry, p.y, 0.85)); ctx.stroke(); }
    }
  }
}

// ---------------------------------------------------------------------------
// heads: mouth, jaw, teeth/beak, eye, brow, nostril, crests
// ---------------------------------------------------------------------------
function drawHead(ctx, key, d, C, a) {
  const { hPt, hl, hh, s, g, lineW, open, hinge, snout, eyeMul, blink, headAng, scar } = a;
  const carn = d.diet === 'carn';
  // one beak decision for the whole head: herbivores/omnivores wear the
  // horny sheath — except duckbills, whose spoonbill IS their beak (both at
  // once looked like a sticker on a bill)
  const beaked = d.beak !== false && !carn && !d.duckbill;
  const beakFill = key === 'ornitho' ? C.acc : shade(C.belly, 0.88);

  // open-mouth interior
  if (open > 0.06) {
    const lipTop = hPt(0.68, 0.1);
    const jawTip = {
      x: hinge.x + (snout.x - hinge.x) * 0.92 * Math.cos(open) + (snout.y - hinge.y) * 0.92 * Math.sin(open) * 0.6,
      y: hinge.y + (snout.y - hinge.y) * 0.92 + Math.hypot(snout.x - hinge.x, snout.y - hinge.y) * Math.sin(open) * 0.8,
    };
    ctx.fillStyle = '#4a1410';
    ctx.beginPath();
    ctx.moveTo(hinge.x, hinge.y);
    ctx.lineTo(lipTop.x, lipTop.y);
    ctx.lineTo(jawTip.x, jawTip.y);
    ctx.closePath(); ctx.fill();
    // lower jaw
    ctx.fillStyle = shade(C.mid, 0.9);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.85;
    ctx.beginPath();
    ctx.moveTo(hinge.x - hl * 0.06, hinge.y - hh * 0.04);
    ctx.lineTo(jawTip.x, jawTip.y);
    ctx.lineTo(jawTip.x - hl * 0.05, jawTip.y + hh * 0.2);
    ctx.quadraticCurveTo(hinge.x, hinge.y + hh * 0.26, hinge.x - hl * 0.1, hinge.y + hh * 0.14);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // a beaked lower jaw keeps its horny tip when the mouth opens — without
    // this the open jaw was a bare fleshy slab hanging under the beak
    if (beaked || d.duckbill) {
      const jm = { x: lerp(hinge.x, jawTip.x, 0.55), y: lerp(hinge.y, jawTip.y, 0.55) };
      ctx.fillStyle = beaked ? beakFill : shade(C.belly, 0.9);
      ctx.strokeStyle = C.line;
      ctx.lineWidth = lineW * 0.7;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(jm.x, jm.y);
      ctx.lineTo(jawTip.x, jawTip.y);
      ctx.lineTo(jawTip.x - hl * 0.05, jawTip.y + hh * 0.2);
      ctx.lineTo(jm.x - hl * 0.03, jm.y + hh * 0.22);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // teeth on the upper lip
    if (carn && s > 0.4) {
      ctx.fillStyle = '#f2ead4';
      for (let i = 0; i < 4; i++) {
        const t = 0.25 + i * 0.2;
        const tx = lerp(hinge.x, lipTop.x, t), ty = lerp(hinge.y, lipTop.y, t) + hh * 0.02;
        ctx.beginPath();
        ctx.moveTo(tx - hl * 0.025, ty);
        ctx.lineTo(tx + hl * 0.025, ty);
        ctx.lineTo(tx, ty + hh * 0.14);
        ctx.closePath(); ctx.fill();
      }
    }
  } else {
    // closed mouth line
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.8;
    ctx.beginPath();
    const shortMouth = beaked || d.duckbill;
    const m0 = hPt(-0.02, 0.3), m1 = shortMouth ? hPt(0.2, 0.26) : hPt(0.52, 0.2), m2 = shortMouth ? hPt(0.34, 0.24) : d.snoutHook ? hPt(0.7, 0.24) : hPt(0.68, 0.08);
    ctx.moveTo(m0.x, m0.y);
    ctx.quadraticCurveTo(m1.x, m1.y + hh * 0.06, m2.x, m2.y);
    ctx.stroke();
    // the jaw angle: the mouth line turns down behind the hinge into the
    // throat, so the lower jaw reads as its own bone under the skull
    ctx.lineWidth = lineW * 0.65;
    ctx.beginPath();
    const ja = hPt(-0.02, 0.3), jb = hPt(-0.16, 0.44);
    ctx.moveTo(ja.x, ja.y);
    ctx.quadraticCurveTo(hPt(-0.1, 0.32).x, hPt(-0.1, 0.32).y, jb.x, jb.y);
    ctx.stroke();
    // resting teeth hint for big carnivores
    if (d.crocTeeth && s > 0.45) {
      // crocodilian interlocking teeth: a full row showing even with the
      // mouth shut — downward from the upper jaw, upward from the lower,
      // alternating all the way along the lip line
      ctx.fillStyle = '#f2ead4';
      for (let i = 0; i < 6; i++) {
        const t = 0.2 + i * 0.14;
        const tx = lerp(m0.x, m2.x, t), ty = lerp(m0.y, m2.y, t) + hh * 0.05;
        const up = i % 2 === 1;   // odd teeth rise from the lower jaw
        const len = hh * (0.11 - 0.012 * Math.abs(i - 2.5));
        ctx.beginPath();
        ctx.moveTo(tx - hl * 0.016, ty + (up ? hh * 0.05 : -hh * 0.04));
        ctx.lineTo(tx + hl * 0.016, ty + (up ? hh * 0.05 : -hh * 0.04));
        ctx.lineTo(tx, ty + (up ? -len : len));
        ctx.closePath(); ctx.fill();
      }
    } else if (carn && s > 0.6 && g > 0.35 && skullOf(key).teeth !== 0) {
      // the resting tooth row: big-jawed clades show a full picket of
      // teeth over the lip line, the little hunters a couple of fangs
      const nT = skullOf(key).teeth || 3;
      ctx.fillStyle = '#efe6cc';
      for (let i = 0; i < nT; i++) {
        const t = nT > 3 ? 0.22 + i * (0.68 / (nT - 1)) : 0.45 + i * 0.2;
        const tx = lerp(m0.x, m2.x, t), ty = lerp(m0.y, m2.y, t) + hh * 0.04;
        const len = hh * (nT > 3 ? 0.1 - 0.03 * Math.abs(t - 0.55) : 0.08);
        ctx.beginPath();
        ctx.moveTo(tx - hl * 0.018, ty - hh * 0.03);
        ctx.lineTo(tx + hl * 0.018, ty - hh * 0.03);
        ctx.lineTo(tx + hl * 0.004, ty + len);
        ctx.closePath(); ctx.fill();
      }
    }
  }

  // beak for herbivores / ornithomimus — a horny sheath that CAPS the snout:
  // it rides the top ridge, wraps PROUD of the tip (its own outline replaces
  // the snout line there) and tucks back under the chin, so the front of the
  // mouth genuinely sits inside the beak instead of under a floating patch
  if (beaked) {
    const bTop = hPt(0.34, -0.36);                                      // rooted on the ridge
    const bTip = { x: snout.x + hl * 0.09, y: snout.y + hh * 0.02 };    // proud of the outline
    const bHook = { x: snout.x + hl * 0.04, y: snout.y + hh * 0.26 };   // the down-turned hook
    const bChin = hPt(0.36, 0.36);                                      // under the jaw
    ctx.fillStyle = beakFill;
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.8;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(bTop.x, bTop.y);
    ctx.quadraticCurveTo(hPt(0.66, -0.36).x, hPt(0.66, -0.36).y, bTip.x, bTip.y);   // over the ridge, out past the tip
    ctx.quadraticCurveTo(bTip.x + hl * 0.02, bHook.y - hh * 0.06, bHook.x, bHook.y); // the hooked tip
    ctx.quadraticCurveTo(hPt(0.5, 0.36).x, hPt(0.5, 0.36).y, bChin.x, bChin.y);     // lower sheath back under the jaw
    ctx.quadraticCurveTo(hPt(0.4, 0.0).x, hPt(0.4, 0.0).y, bTop.x, bTop.y);          // inner rim, a soft S back up
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // the bite line between upper and lower sheath, and a lit ridge on top
    ctx.lineWidth = lineW * 0.65;
    ctx.beginPath();
    ctx.moveTo(hPt(0.36, 0.22).x, hPt(0.36, 0.22).y);
    ctx.quadraticCurveTo(hPt(0.6, 0.2).x, hPt(0.6, 0.2).y, bTip.x - hl * 0.02, bTip.y + hh * 0.1);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,244,220,0.45)';
    ctx.lineWidth = lineW * 0.6;
    ctx.beginPath();
    ctx.moveTo(hPt(0.4, -0.3).x, hPt(0.4, -0.3).y);
    ctx.quadraticCurveTo(hPt(0.6, -0.3).x, hPt(0.6, -0.3).y, bTip.x - hl * 0.03, bTip.y - hh * 0.06);
    ctx.stroke();
    // nostril at the beak's base, where horn meets skin
    ctx.fillStyle = C.line;
    const bn = hPt(0.52, -0.16);
    ctx.beginPath(); ctx.ellipse(bn.x, bn.y, hl * 0.024, hh * 0.032, 0.3, 0, TAU); ctx.fill();
  } else if (!d.sauroHead && !d.duckbill) {   // duckbills breathe through the bill
    // carnivore nostril — spinosaurs carry theirs as a slit far back up the
    // snout, almost at the eyes (nostrilBack)
    ctx.fillStyle = C.line;
    const nn = hPt(d.nostrilBack ? 0.32 : 0.58, -0.14);
    ctx.beginPath();
    if (d.nostrilBack) ctx.ellipse(nn.x, nn.y, hl * 0.045, hh * 0.022, 0.2, 0, TAU);
    else ctx.ellipse(nn.x, nn.y, hl * 0.025, hh * 0.035, 0.3, 0, TAU);
    ctx.fill();
  }

  if (d.sauroHead) {
    // a real sauropod skull (atlasaurus, morosaurus/camarasaurus): short,
    // deep and ROUND — a domed nasal arch crowning the whole head, the
    // nostril high on the dome, a soft cheek crease behind the mouth
    ctx.fillStyle = C.mid;
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.85;
    ctx.lineJoin = 'round';
    const d0 = hPt(-0.08, -0.22), dTop = hPt(0.18, -0.62), d1 = hPt(0.52, -0.16);
    ctx.beginPath();
    ctx.moveTo(d0.x, d0.y);
    ctx.quadraticCurveTo(hPt(-0.04, -0.56).x, hPt(-0.04, -0.56).y, dTop.x, dTop.y);   // rounded crown
    ctx.quadraticCurveTo(hPt(0.42, -0.52).x, hPt(0.42, -0.52).y, d1.x, d1.y);         // arch falls to the snout
    ctx.quadraticCurveTo(hPt(0.2, -0.2).x, hPt(0.2, -0.2).y, d0.x, d0.y);             // seam back into the face
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // lit crown of the arch
    ctx.strokeStyle = 'rgba(255,240,210,0.4)';
    ctx.lineWidth = lineW * 0.7;
    ctx.beginPath();
    ctx.moveTo(hPt(0.02, -0.48).x, hPt(0.02, -0.48).y);
    ctx.quadraticCurveTo(hPt(0.18, -0.6).x, hPt(0.18, -0.6).y, hPt(0.36, -0.5).x, hPt(0.36, -0.5).y);
    ctx.stroke();
    // the big nostril, high on the dome
    ctx.fillStyle = shade(C.mid, 0.55);
    const sn = hPt(0.3, -0.42);
    ctx.beginPath(); ctx.ellipse(sn.x, sn.y, hl * 0.05, hh * 0.06, 0.25, 0, TAU); ctx.fill();
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.5;
    ctx.stroke();
    // soft cheek crease
    ctx.strokeStyle = 'rgba(30,26,14,0.3)';
    ctx.lineWidth = lineW * 0.7;
    ctx.beginPath();
    ctx.moveTo(hPt(0.12, 0.06).x, hPt(0.12, 0.06).y);
    ctx.quadraticCurveTo(hPt(0.22, 0.16).x, hPt(0.22, 0.16).y, hPt(0.34, 0.18).x, hPt(0.34, 0.18).y);
    ctx.stroke();
  }

  // species crests
  if (d.frill) {
    // kosmoceratops: ornate frill with forward-hooking hornlets, brow horns, nose horn
    // the shield: a broad plate of bone flaring back from the skull over the
    // neck. It is drawn behind a clip at the crown, so the skull sits on top
    // of its front edge while the shield itself lies over the neck. The rear
    // margin carries the scallop of epoccipital knobs
    const fm = (d.frillMul || 1) * (0.4 + 0.6 * g);   // hatchlings wear a small shield; it grows with them
    const fP = (fx, fy) => hPt(-0.06 + (fx + 0.06) * fm, -0.3 + (fy + 0.3) * fm);
    ctx.save();
    ctx.beginPath();
    for (const [qx, qy] of [[-0.04, -4], [-0.04, 4], [-6, 4], [-6, -4]]) { const q = hPt(qx, qy); ctx.lineTo(q.x, q.y); }
    ctx.closePath(); ctx.clip();
    // the shield stays standing while the head dips to graze: it is
    // counter-rotated about its root against most of the skull's pitch
    { const r0 = hPt(-0.06, -0.3); ctx.translate(r0.x, r0.y); ctx.rotate(-headAng * 0.65); ctx.translate(-r0.x, -r0.y); }
    const frillCol = mixHex(mixHex(C.acc, C.mid, 0.45), C.belly, 0.2);
    const fTop = hPt(0.16, -0.5), fBack = fP(-0.95, -1.55), fLow = fP(-0.95, -0.05), fChin = hPt(-0.06, 0.4);
    // crownFrill (regaliceratops): a CROWN of great pentagonal plates standing
    // off the margin — drawn before the shield, so its edge overlaps their
    // roots and they read as growing out of the bone. Biggest over the back
    // corner, smaller toward the brow and the jaw
    if (d.crownFrill) {
      const cC = fP(-0.5, -0.7);   // the shield's middle: every plate points away from it
      const qPt = (a, c, b, t) => ({ x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x,
                                     y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y });
      const cTop = fP(-0.3, -1.45), cRear = fP(-1.4, -0.9);
      const spots = [[fTop, cTop, fBack, 0.5, 0.75], [fTop, cTop, fBack, 0.82, 0.95], [fBack, cRear, fLow, 0.08, 1.12],
                     [fBack, cRear, fLow, 0.34, 1.1], [fBack, cRear, fLow, 0.6, 0.95], [fBack, cRear, fLow, 0.86, 0.72]];
      const plateCol = shade(C.belly, 0.94), jewel = mixHex(C.acc, C.belly, 0.35);
      ctx.lineJoin = 'round';
      for (let k = 0; k < spots.length; k++) {
        const [a, c, b, t, big] = spots[k];
        const q = qPt(a, c, b, t);
        let ux = q.x - cC.x, uy = q.y - cC.y;
        const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;   // outward
        const S = hh * 0.42 * fm * big, W = S * 0.52;
        const P = (along, out) => ({ x: q.x - uy * along + ux * out, y: q.y + ux * along + uy * out });
        const plate = (sc) => {
          ctx.beginPath();
          for (const [al, ou] of [[-W, -S * 0.3], [-W * 0.92, S * 0.42], [0, S], [W * 0.92, S * 0.42], [W, -S * 0.3]]) {
            const v = P(al * sc, ou * sc + (1 - sc) * S * 0.25); ctx.lineTo(v.x, v.y);
          }
          ctx.closePath();
        };
        ctx.fillStyle = k % 2 ? shade(plateCol, 0.9) : plateCol;
        ctx.strokeStyle = C.line;
        ctx.lineWidth = lineW * 0.75;
        plate(1); ctx.fill(); ctx.stroke();
        // the jewel: each plate's face blushes with the display colour
        ctx.fillStyle = jewel;
        ctx.globalAlpha = 0.65;
        plate(0.55); ctx.fill();
        ctx.globalAlpha = 1;
        // a lit keel down the middle
        ctx.strokeStyle = 'rgba(255,240,215,0.45)';
        ctx.lineWidth = lineW * 0.55;
        ctx.beginPath();
        ctx.moveTo(P(0, S * 0.1).x, P(0, S * 0.1).y); ctx.lineTo(P(0, S * 0.82).x, P(0, S * 0.82).y);
        ctx.stroke();
      }
    }
    ctx.fillStyle = frillCol;
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.9;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(fTop.x, fTop.y);
    ctx.quadraticCurveTo(fP(-0.3, -1.45).x, fP(-0.3, -1.45).y, fBack.x, fBack.y);    // up over the crown
    ctx.quadraticCurveTo(fP(-1.4, -0.9).x, fP(-1.4, -0.9).y, fLow.x, fLow.y);        // the rounded rear margin
    ctx.quadraticCurveTo(fP(-0.55, 0.42).x, fP(-0.55, 0.42).y, fChin.x, fChin.y);     // under, to the jaw
    ctx.lineTo(hPt(0.2, 0.2).x, hPt(0.2, 0.2).y);                                     // sealed inside the skull
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // shading: the bone darkens toward its root and lower half, a lit crest
    // runs along the top, and a thin ridge of bone divides the two windows
    ctx.fillStyle = C.acc;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.ellipse(fP(-0.62, -0.78).x, fP(-0.62, -0.78).y, hl * 0.34 * fm, hh * 0.5 * fm, -0.7, 0, TAU);   // the display patch
    ctx.fill();
    ctx.fillStyle = shade(frillCol, 0.7);
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.ellipse(fP(-0.36, -0.1).x, fP(-0.36, -0.1).y, hl * 0.3 * fm, hh * 0.34 * fm, -0.5, 0, TAU);   // shadow toward the root
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(255,238,205,0.35)';
    ctx.lineWidth = lineW * 0.8;
    ctx.beginPath();
    ctx.moveTo(hPt(0.1, -0.56).x, hPt(0.1, -0.56).y);
    ctx.quadraticCurveTo(fP(-0.32, -1.3).x, fP(-0.32, -1.3).y, fP(-0.85, -1.42).x, fP(-0.85, -1.42).y);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(20,12,4,0.25)';
    ctx.lineWidth = lineW * 0.7;
    ctx.beginPath();
    ctx.moveTo(hPt(-0.08, -0.36).x, hPt(-0.08, -0.36).y);
    ctx.quadraticCurveTo(fP(-0.55, -0.7).x, fP(-0.55, -0.7).y, fP(-1.05, -0.75).x, fP(-1.05, -0.75).y);
    ctx.stroke();
    // epoccipitals: a row of low bone knobs scalloping the rear margin
    // (the crown's plates take their place)
    ctx.fillStyle = shade(C.belly, 0.9);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.6;
    for (let k = 0; k < (d.crownFrill ? 0 : 5); k++) {
      const t = k / 4;
      // walk the rear margin from top-back to low-back
      const q = { x: (1 - t) * (1 - t) * fBack.x + 2 * (1 - t) * t * fP(-1.4, -0.9).x + t * t * fLow.x,
                  y: (1 - t) * (1 - t) * fBack.y + 2 * (1 - t) * t * fP(-1.4, -0.9).y + t * t * fLow.y };
      ctx.beginPath(); ctx.ellipse(q.x, q.y, hl * 0.04, hh * 0.05, 0, 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    // the crowned frill's brow horns are mere nubs over the eyes
    if (d.crownFrill) {
      const bh = hPt(0.14, -0.3);
      ctx.fillStyle = shade(C.belly, 0.92);
      ctx.strokeStyle = C.line;
      ctx.lineWidth = lineW * 0.7;
      ctx.beginPath();
      ctx.moveTo(bh.x - hl * 0.05, bh.y);
      ctx.quadraticCurveTo(bh.x - hl * 0.01, bh.y - hh * 0.2, bh.x + hl * 0.05, bh.y - hh * 0.15);
      ctx.lineTo(bh.x + hl * 0.06, bh.y);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // longHorns (coahuilaceratops, the magnacuerna): the kosmo hornlets are
    // replaced by a matched PAIR of brow horns longer than the skull itself,
    // sweeping up and forward — the far horn drawn first and dimmer
    if (d.longHorns) {
      const L = d.longHorns;
      for (const [ox, oy, sh] of [[-0.07, 0.08, 0.78], [0, 0, 1]]) {
        const b = hPt(0.08 + ox, -0.24 + oy);
        const mid = hPt(0.4 + ox, (-0.68 - 0.14 * L) + oy);
        const tip = hPt((0.66 + 0.32 * L) + ox, (-0.98 - 0.42 * L) + oy);
        ctx.fillStyle = shade(C.belly, 0.95 * sh);
        ctx.strokeStyle = C.line;
        ctx.beginPath();
        ctx.moveTo(b.x - hl * 0.13, b.y);
        ctx.quadraticCurveTo(mid.x - hl * 0.06, mid.y - hh * 0.1, tip.x, tip.y);
        ctx.quadraticCurveTo(mid.x + hl * 0.1, mid.y + hh * 0.16, b.x + hl * 0.13, b.y);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // ridged growth rings near the base
        ctx.strokeStyle = shade(C.belly, 0.7 * sh);
        ctx.lineWidth = lineW * 0.5;
        for (let k = 1; k <= 2; k++) {
          const t = k * 0.16;
          const rx = lerp(b.x, mid.x, t), ry = lerp(b.y, mid.y, t);
          ctx.beginPath(); ctx.moveTo(rx - hl * 0.06, ry); ctx.lineTo(rx + hl * 0.06, ry - hh * 0.03); ctx.stroke();
        }
        ctx.strokeStyle = C.line;
        ctx.lineWidth = lineW * 0.9;
      }
      // the modest nose horn under all that headline hardware
      const nh = hPt(0.46, -0.22);
      ctx.fillStyle = shade(C.belly, 0.95);
      ctx.beginPath();
      ctx.moveTo(nh.x - hl * 0.045, nh.y);
      ctx.quadraticCurveTo(nh.x + hl * 0.01, nh.y - hh * 0.34, nh.x + hl * 0.06, nh.y);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // the kosmoceratops extras — a 'plain' frill (proto, centro & co) skips
    // them and wears its own horns from the flags below instead
    if (d.frill !== 'plain' && !d.longHorns) {
      // hooked hornlets curling forward off the frill's crown — placed on
      // the shield's own top margin, so they ride it at every size
      ctx.fillStyle = shade(C.belly, 0.95);
      ctx.strokeStyle = C.line;
      ctx.lineWidth = lineW * 0.7;
      // the hornlets ride the shield, so they take its counter-rotation
      ctx.save();
      { const r0 = hPt(-0.06, -0.3); ctx.translate(r0.x, r0.y); ctx.rotate(-headAng * 0.65); ctx.translate(-r0.x, -r0.y); }
      for (const [fx, fy] of [[-0.3, -1.42], [-0.62, -1.5], [-0.92, -1.32]]) {
        const b = fP(fx, fy);
        const w = hl * 0.045 * fm, h = hh * 0.22 * fm;
        ctx.beginPath();
        ctx.moveTo(b.x - w, b.y + h * 0.15);
        ctx.quadraticCurveTo(b.x + w * 0.3, b.y - h, b.x + w * 2.4, b.y - h * 0.7);   // the hook, curling forward
        ctx.quadraticCurveTo(b.x + w * 0.9, b.y - h * 0.3, b.x + w, b.y + h * 0.15);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
      // long brow horns sweeping forward-down over the eyes
      const bh0 = hPt(0.12, -0.3);
      ctx.fillStyle = shade(C.belly, 0.95);
      ctx.beginPath();
      ctx.moveTo(bh0.x - hl * 0.04, bh0.y);
      ctx.quadraticCurveTo(hPt(0.3, -0.62).x, hPt(0.3, -0.62).y, hPt(0.44, -0.5).x, hPt(0.44, -0.5).y);
      ctx.quadraticCurveTo(hPt(0.28, -0.42).x, hPt(0.28, -0.42).y, bh0.x + hl * 0.06, bh0.y);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // stubby nose horn
      const nh = hPt(0.44, -0.22);
      ctx.beginPath();
      ctx.moveTo(nh.x - hl * 0.04, nh.y);
      ctx.quadraticCurveTo(nh.x, nh.y - hh * 0.24, nh.x + hl * 0.05, nh.y);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  if (d.noseHorn) {
    // one big centrosaur nose horn, curved gently back — sized by the flag
    const m = d.noseHorn;
    const nh = hPt(0.42, -0.2);
    ctx.fillStyle = shade(C.belly, 0.92);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.85;
    ctx.beginPath();
    ctx.moveTo(nh.x - hl * 0.08, nh.y);
    ctx.quadraticCurveTo(nh.x - hl * 0.05, nh.y - hh * 0.52 * m, nh.x + hl * 0.07, nh.y - hh * 0.74 * m);
    ctx.quadraticCurveTo(nh.x + hl * 0.1, nh.y - hh * 0.3 * m, nh.x + hl * 0.1, nh.y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // lit leading edge
    ctx.strokeStyle = 'rgba(255,240,215,0.45)';
    ctx.lineWidth = lineW * 0.7;
    ctx.beginPath();
    ctx.moveTo(nh.x - hl * 0.05, nh.y - hh * 0.08);
    ctx.quadraticCurveTo(nh.x - hl * 0.02, nh.y - hh * 0.45 * m, nh.x + hl * 0.055, nh.y - hh * 0.64 * m);
    ctx.stroke();
  }
  if (d.lokiHorns) {
    // lokiceratops: two great blade horns sweeping out-and-back off the frill
    // crown (far one dim), plus a pair of brow blades — no nose horn at all
    // the blades root on the shield's top corner and sweep up and back —
    // bone, like every horn, so they read against the frill's colour
    const fmL = (d.frillMul || 1) * (0.4 + 0.6 * g);
    const fPL = (fx, fy) => hPt(-0.06 + (fx + 0.06) * fmL, -0.3 + (fy + 0.3) * fmL);
    ctx.save();   // the blades ride the shield: same counter-rotation
    { const r0 = hPt(-0.06, -0.3); ctx.translate(r0.x, r0.y); ctx.rotate(-headAng * 0.65); ctx.translate(-r0.x, -r0.y); }
    for (const [dx, dim] of [[-0.12, true], [0, false]]) {
      const b0 = fPL(-0.5 + dx, -1.35);
      ctx.fillStyle = dim ? shade(C.belly, 0.7) : shade(C.belly, 0.95);
      ctx.strokeStyle = C.line;
      ctx.lineWidth = lineW * 0.85;
      ctx.beginPath();
      ctx.moveTo(b0.x - hl * 0.08 * fmL, b0.y);
      ctx.quadraticCurveTo(fPL(-0.85 + dx, -1.95).x, fPL(-0.85 + dx, -1.95).y, fPL(-1.15 + dx, -2.05).x, fPL(-1.15 + dx, -2.05).y);
      ctx.quadraticCurveTo(fPL(-0.75 + dx, -1.6).x, fPL(-0.75 + dx, -1.6).y, b0.x + hl * 0.08 * fmL, b0.y);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    // brow blades over the eyes
    const bb = hPt(0.14, -0.32);
    ctx.fillStyle = shade(C.belly, 0.92);
    ctx.beginPath();
    ctx.moveTo(bb.x - hl * 0.04, bb.y);
    ctx.quadraticCurveTo(hPt(0.26, -0.6).x, hPt(0.26, -0.6).y, hPt(0.38, -0.56).x, hPt(0.38, -0.56).y);
    ctx.quadraticCurveTo(hPt(0.26, -0.42).x, hPt(0.26, -0.42).y, bb.x + hl * 0.06, bb.y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (d.fanCrest) {
    // lambeosaurine fan crest: a rounded axe-blade plate swept up and back
    // over the neck — olorotitan wears it tall, magnapaulia low
    const m = d.fanCrest;
    const f0 = hPt(0.14, -0.3);
    ctx.fillStyle = C.acc;
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.85;
    ctx.beginPath();
    ctx.moveTo(f0.x, f0.y);
    ctx.quadraticCurveTo(hPt(-0.1, -0.6 - 0.55 * m).x, hPt(-0.1, -0.6 - 0.55 * m).y,
      hPt(-0.5, -0.62 - 0.6 * m).x, hPt(-0.5, -0.62 - 0.6 * m).y);      // crest crown
    ctx.quadraticCurveTo(hPt(-0.78, -0.62 - 0.4 * m).x, hPt(-0.78, -0.62 - 0.4 * m).y,
      hPt(-0.62, -0.36).x, hPt(-0.62, -0.36).y);                        // trailing point
    ctx.quadraticCurveTo(hPt(-0.3, -0.3).x, hPt(-0.3, -0.3).y, hPt(-0.05, -0.34).x, hPt(-0.05, -0.34).y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // darker heart + lit top rim
    ctx.fillStyle = shade(C.acc, 0.72);
    ctx.beginPath();
    ctx.ellipse(hPt(-0.4, -0.55 - 0.4 * m).x, hPt(-0.4, -0.55 - 0.4 * m).y, hl * 0.14, hh * 0.2 * m, -0.4, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,232,205,0.4)';
    ctx.lineWidth = lineW * 0.7;
    ctx.beginPath();
    ctx.moveTo(hPt(0.05, -0.44 - 0.3 * m).x, hPt(0.05, -0.44 - 0.3 * m).y);
    ctx.quadraticCurveTo(hPt(-0.16, -0.62 - 0.5 * m).x, hPt(-0.16, -0.62 - 0.5 * m).y,
      hPt(-0.44, -0.66 - 0.5 * m).x, hPt(-0.44, -0.66 - 0.5 * m).y);
    ctx.stroke();
  }
  if (key === 'spino') {
    // the Sigilmassasaurus skull is its own thing: a small keeled nasal crest just
    // ahead of the eyes, and a bulbous notched rosette at the snout tip
    ctx.fillStyle = C.acc;
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.75;
    const c0 = hPt(0.14, -0.3), c1 = hPt(0.3, -0.62), c2 = hPt(0.44, -0.26);
    ctx.beginPath();
    ctx.moveTo(c0.x, c0.y);
    ctx.quadraticCurveTo(hPt(0.2, -0.58).x, hPt(0.2, -0.58).y, c1.x, c1.y);
    ctx.quadraticCurveTo(hPt(0.4, -0.52).x, hPt(0.4, -0.52).y, c2.x, c2.y);
    ctx.quadraticCurveTo(hPt(0.3, -0.32).x, hPt(0.3, -0.32).y, c0.x, c0.y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,235,205,0.4)';
    ctx.lineWidth = lineW * 0.6;
    ctx.beginPath();
    ctx.moveTo(hPt(0.18, -0.42).x, hPt(0.18, -0.42).y);
    ctx.quadraticCurveTo(hPt(0.28, -0.56).x, hPt(0.28, -0.56).y, hPt(0.38, -0.44).x, hPt(0.38, -0.44).y);
    ctx.stroke();
    // rosette: the swollen tip of the snout, pinched behind by a notch
    ctx.strokeStyle = 'rgba(22,28,38,0.55)';
    ctx.lineWidth = lineW * 0.7;
    ctx.beginPath();
    ctx.moveTo(hPt(0.55, -0.2).x, hPt(0.55, -0.2).y);
    ctx.quadraticCurveTo(hPt(0.53, 0.0).x, hPt(0.53, 0.0).y, hPt(0.56, 0.14).x, hPt(0.56, 0.14).y);
    ctx.stroke();
    // scaly croc texture: a few keeled scute dots along the skull roof
    ctx.fillStyle = 'rgba(20,26,36,0.35)';
    for (const [fx, fy] of [[0.0, -0.32], [-0.1, -0.24], [0.08, -0.2], [0.46, -0.3]]) {
      const sp2 = hPt(fx, fy);
      ctx.beginPath(); ctx.ellipse(sp2.x, sp2.y, hl * 0.018, hh * 0.03, 0.2, 0, TAU); ctx.fill();
    }
  }
  if (d.browRidge) {
    // carcharodontosaurid brow: heavy rugose bone bosses over each eye and a
    // rough low crest running up the snout — the PE-Carchar profile
    ctx.fillStyle = shade(C.acc, 0.85);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.8;
    const b0 = hPt(-0.02, -0.32), b1 = hPt(0.1, -0.52), b2 = hPt(0.26, -0.34);
    ctx.beginPath();
    ctx.moveTo(b0.x, b0.y);
    ctx.quadraticCurveTo(b1.x - hl * 0.05, b1.y, b1.x, b1.y);
    ctx.quadraticCurveTo(b1.x + hl * 0.08, b1.y + hh * 0.04, b2.x, b2.y);
    ctx.quadraticCurveTo(hPt(0.12, -0.36).x, hPt(0.12, -0.36).y, b0.x, b0.y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // the rough snout crest — a chain of low rugged bumps down the muzzle
    for (let k = 0; k < 3; k++) {
      const b = hPt(0.34 + k * 0.11, -0.26 + k * 0.015);
      ctx.beginPath();
      ctx.moveTo(b.x - hl * 0.035, b.y + hh * 0.03);
      ctx.quadraticCurveTo(b.x, b.y - hh * 0.1, b.x + hl * 0.035, b.y + hh * 0.03);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // lit crown of the brow boss
    ctx.fillStyle = 'rgba(255,230,200,0.3)';
    ctx.beginPath();
    ctx.ellipse(hPt(0.09, -0.44).x, hPt(0.09, -0.44).y, hl * 0.05, hh * 0.05, -0.3, 0, TAU);
    ctx.fill();
  }
  if (d.snoutBumps) {
    // the alioramin row of little rugged bumps along the long snout
    ctx.fillStyle = shade(C.acc, 0.9);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.6;
    for (let k = 0; k < 4; k++) {
      const b = hPt(0.24 + k * 0.12, -0.3 - 0.02 * Math.abs(k - 1.5));
      ctx.beginPath();
      ctx.moveTo(b.x - hl * 0.025, b.y + hh * 0.03);
      ctx.quadraticCurveTo(b.x, b.y - hh * 0.09, b.x + hl * 0.025, b.y + hh * 0.03);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  if (d.hookTeeth) {
    // Masiakasaurus' grappling hook: the front teeth point FORWARD out of the
    // snout tip instead of down — procumbent, and unmistakable in profile
    ctx.fillStyle = '#f4ecd6';
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.4;
    for (let k = 0; k < 3; k++) {
      const b = hPt(0.6 - k * 0.075, 0.12 + k * 0.015);
      const tip = hPt(0.78 - k * 0.06, 0.02 - k * 0.02);
      ctx.beginPath();
      ctx.moveTo(b.x, b.y - hh * 0.045);
      ctx.lineTo(tip.x, tip.y);
      ctx.lineTo(b.x, b.y + hh * 0.045);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  if (d.tusks) {
    // heterodontosaurid fangs peeking from an otherwise beaked mouth
    ctx.fillStyle = '#f2ead4';
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.4;
    const t0 = hPt(0.34, 0.22);
    ctx.beginPath();
    ctx.moveTo(t0.x - hl * 0.025, t0.y - hh * 0.06);
    ctx.lineTo(t0.x + hl * 0.025, t0.y - hh * 0.06);
    ctx.lineTo(t0.x, t0.y + hh * 0.12);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (d.hornBoss) {
    // the abelisaurid signature: a rounded horn boss on the forehead
    const b0 = hPt(0.0, -0.42), b1 = hPt(0.14, -0.78), b2 = hPt(0.32, -0.44);
    ctx.fillStyle = C.acc;
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.85;
    ctx.beginPath();
    ctx.moveTo(b0.x, b0.y);
    ctx.quadraticCurveTo(b1.x - hl * 0.1, b1.y, b1.x, b1.y);
    ctx.quadraticCurveTo(b1.x + hl * 0.12, b1.y + hh * 0.02, b2.x, b2.y);
    ctx.quadraticCurveTo(hPt(0.16, -0.4).x, hPt(0.16, -0.4).y, b0.x, b0.y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // lit face of the boss
    ctx.fillStyle = 'rgba(255,220,190,0.28)';
    ctx.beginPath();
    ctx.moveTo(hPt(0.05, -0.5).x, hPt(0.05, -0.5).y);
    ctx.quadraticCurveTo(hPt(0.1, -0.7).x, hPt(0.1, -0.7).y, hPt(0.15, -0.72).x, hPt(0.15, -0.72).y);
    ctx.quadraticCurveTo(hPt(0.1, -0.52).x, hPt(0.1, -0.52).y, hPt(0.05, -0.5).x, hPt(0.05, -0.5).y);
    ctx.closePath(); ctx.fill();
  }
  if (d.ceratoHorns) {
    // the ceratosaurid horn set: small SEMICIRCLE bosses, never blades — one
    // on the nose, one over the eye. (There are three on the skull, but the
    // lacrimal pair runs parallel, so in profile the near one hides its twin
    // and only two are ever drawn.) Bone, so it takes the pale horn color.
    ctx.fillStyle = shade(C.belly, 0.86);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.8;
    // rx/ry are kept in the head's own proportions so each boss stays ROUND
    const dome = (fx, fy, r) => {
      const c = hPt(fx, fy);
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, hl * r, hh * r * (hl / hh), headAng, Math.PI, TAU);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // a lit crown so the dome doesn't read flat
      ctx.save();
      ctx.clip();
      ctx.fillStyle = 'rgba(255,244,222,0.34)';
      const t = hPt(fx - r * 0.35, fy - r * 0.5 * (hl / hh));
      ctx.beginPath();
      ctx.ellipse(t.x, t.y, hl * r * 0.42, hh * r * 0.42 * (hl / hh), headAng, 0, TAU);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = shade(C.belly, 0.86);
    };
    // each sits ON the skull's top edge (the outline runs ~-0.46 over the
    // muzzle and ~-0.60 over the brow), so the flat side is buried and only
    // the rounded half shows
    dome(0.44, -0.46, 0.085);   // the nasal boss, riding the muzzle
    dome(0.05, -0.60, 0.07);    // the lacrimal boss, over the eye
  }
  if (d.shieldSkull) {
    // the SHIELD: a broad low boss of bone rising from the skull roof behind
    // the eyes — flat-topped, rimmed, the thing the shieldcroc is named for
    const c = hPt(-0.02, -0.48);
    ctx.fillStyle = shade(C.mid, 1.08);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.8;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, hl * 0.2, hh * 0.32, headAng, Math.PI, TAU);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,244,222,0.25)';
    ctx.beginPath();
    ctx.ellipse(c.x - hl * 0.03, c.y - hh * 0.14, hl * 0.12, hh * 0.1, headAng, 0, TAU);
    ctx.fill();
  }
  if (key === 'nivalo') {
    // the titanosauriform badge: ONE smooth nasal dome bulging from the
    // crown, nostril riding high on its face — the giraffatitan profile.
    // Fill blends into the head; only the TOP arc gets an outline, so no
    // stray line ever crosses the face.
    const dc = hPt(0.24, -0.42);
    ctx.fillStyle = C.mid;
    ctx.beginPath();
    ctx.ellipse(dc.x, dc.y, hl * 0.32, hh * 0.6, headAng, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.85;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(dc.x, dc.y, hl * 0.32, hh * 0.6, headAng, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    // nostril high on the dome
    ctx.fillStyle = C.line;
    const dn = hPt(0.38, -0.6);
    ctx.beginPath(); ctx.ellipse(dn.x, dn.y, hl * 0.035, hh * 0.05, 0.4 + headAng, 0, TAU); ctx.fill();
    // cold light on the dome's crown
    ctx.strokeStyle = 'rgba(255,250,240,0.4)';
    ctx.lineWidth = lineW * 0.55;
    ctx.beginPath();
    ctx.ellipse(dc.x, dc.y, hl * 0.24, hh * 0.44, headAng, Math.PI * 1.15, Math.PI * 1.6);
    ctx.stroke();
  }
  if (key === 'campto') {
    // subtle cheek ridge on the long ornithopod face
    ctx.strokeStyle = 'rgba(34,46,20,0.5)';
    ctx.lineWidth = lineW * 0.7;
    ctx.beginPath();
    const ch0 = hPt(0.05, 0.08), ch1 = hPt(0.24, 0.14);
    ctx.moveTo(ch0.x, ch0.y);
    ctx.quadraticCurveTo(hPt(0.15, 0.16).x, hPt(0.15, 0.16).y, ch1.x, ch1.y);
    ctx.stroke();
  }
  if (key === 'guanlong') {
    // tall thin midline crest
    const c0 = hPt(-0.15, -0.42), c1 = hPt(0.18, -1.15), c2 = hPt(0.46, -0.3);
    ctx.fillStyle = C.acc;
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.8;
    ctx.beginPath();
    ctx.moveTo(c0.x, c0.y);
    ctx.quadraticCurveTo(c1.x, c1.y, c2.x, c2.y);
    ctx.quadraticCurveTo(hPt(0.1, -0.5).x, hPt(0.1, -0.5).y, c0.x, c0.y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(140,50,10,0.5)';
    ctx.beginPath();
    const cm = hPt(0.14, -0.8);
    ctx.moveTo(c0.x + hl * 0.06, c0.y);
    ctx.quadraticCurveTo(cm.x, cm.y, c2.x - hl * 0.05, c2.y - hh * 0.1);
    ctx.stroke();
  }
  if (d.tubeCrest) {
    // charonosaurus: the long hollow parasaur tube, swept back over the neck
    const t0 = hPt(0.05, -0.3), tm = hPt(-0.55, -0.95), t1 = hPt(-1.15, -1.2);
    ctx.lineCap = 'round';
    ctx.strokeStyle = C.line;
    ctx.lineWidth = hh * 0.34 + lineW * 1.5;
    ctx.beginPath(); ctx.moveTo(t0.x, t0.y); ctx.quadraticCurveTo(tm.x, tm.y, t1.x, t1.y); ctx.stroke();
    ctx.strokeStyle = C.acc;
    ctx.lineWidth = hh * 0.34;
    ctx.beginPath(); ctx.moveTo(t0.x, t0.y); ctx.quadraticCurveTo(tm.x, tm.y, t1.x, t1.y); ctx.stroke();
    // lit top edge
    ctx.strokeStyle = 'rgba(255,232,200,0.35)';
    ctx.lineWidth = hh * 0.1;
    const l0 = hPt(0.0, -0.42), lm = hPt(-0.55, -1.06), l1 = hPt(-1.05, -1.26);
    ctx.beginPath(); ctx.moveTo(l0.x, l0.y); ctx.quadraticCurveTo(lm.x, lm.y, l1.x, l1.y); ctx.stroke();
  }
  if (d.casque) {
    // oviraptor: a round bony casque high on the forehead
    ctx.fillStyle = C.acc;
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.8;
    ctx.beginPath();
    const q0 = hPt(-0.08, -0.38), q1 = hPt(0.12, -1.0), q2 = hPt(0.36, -0.36);
    ctx.moveTo(q0.x, q0.y);
    ctx.quadraticCurveTo(hPt(-0.06, -0.9).x, hPt(-0.06, -0.9).y, q1.x, q1.y);
    ctx.quadraticCurveTo(hPt(0.34, -0.85).x, hPt(0.34, -0.85).y, q2.x, q2.y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,245,225,0.35)';
    ctx.beginPath();
    ctx.ellipse(hPt(0.08, -0.72).x, hPt(0.08, -0.72).y, hl * 0.09, hh * 0.14, -0.3, 0, TAU);
    ctx.fill();
  }
  if (d.flatDome) {
    // homalocephale: a thick FLAT table of bone over the skull roof, its
    // rim ringed with knobs — a battering plate, not a crown
    ctx.fillStyle = C.acc;
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.8;
    const f0 = hPt(-0.2, -0.3), f1 = hPt(0.44, -0.34);
    ctx.beginPath();
    ctx.moveTo(f0.x, f0.y);
    ctx.quadraticCurveTo(hPt(-0.22, -0.66).x, hPt(-0.22, -0.66).y, hPt(-0.04, -0.68).x, hPt(-0.04, -0.68).y);
    ctx.lineTo(hPt(0.3, -0.7).x, hPt(0.3, -0.7).y);
    ctx.quadraticCurveTo(hPt(0.48, -0.66).x, hPt(0.48, -0.66).y, f1.x, f1.y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // the worn top face and a rim of knobs at the back
    ctx.fillStyle = 'rgba(255,248,230,0.35)';
    ctx.beginPath(); ctx.ellipse(hPt(0.13, -0.62).x, hPt(0.13, -0.62).y, hl * 0.16, hh * 0.05, headAng, 0, TAU); ctx.fill();
    ctx.fillStyle = shade(C.acc, 0.78);
    ctx.lineWidth = lineW * 0.55;
    for (let k = 0; k < 4; k++) {
      const q = hPt(-0.22 - k * 0.08, -0.34 + k * 0.03);
      ctx.beginPath(); ctx.arc(q.x, q.y, hl * 0.04, 0, TAU); ctx.fill(); ctx.stroke();
    }
  }
  if (d.dome) {
    // prenocephale: the high bone dome, polished from use, with a ring of
    // knobs trailing behind it where the dome meets the neck
    ctx.fillStyle = C.acc;
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.8;
    const b0 = hPt(-0.14, -0.26), b1 = hPt(0.42, -0.3);
    ctx.beginPath();
    ctx.moveTo(b0.x, b0.y);
    ctx.quadraticCurveTo(hPt(-0.08, -1.3).x, hPt(-0.08, -1.3).y, hPt(0.16, -1.18).x, hPt(0.16, -1.18).y);
    ctx.quadraticCurveTo(hPt(0.42, -0.9).x, hPt(0.42, -0.9).y, b1.x, b1.y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // the polish: one hard highlight where the dome takes the hits
    ctx.fillStyle = 'rgba(255,248,230,0.4)';
    ctx.beginPath();
    ctx.ellipse(hPt(0.12, -0.94).x, hPt(0.12, -0.94).y, hl * 0.1, hh * 0.15, -0.3, 0, TAU);
    ctx.fill();
    // knob ring trailing off the dome's back rim
    ctx.fillStyle = shade(C.acc, 0.78);
    ctx.lineWidth = lineW * 0.55;
    for (let k = 0; k < 3; k++) {
      const q = hPt(-0.17 - k * 0.1, -0.3 - k * 0.03);
      ctx.beginPath(); ctx.arc(q.x, q.y, hl * 0.045, 0, TAU); ctx.fill(); ctx.stroke();
    }
  }
  if (d.duckbill) {
    // hadrosaur spoonbill: a wide flat keratin beak capping the snout.
    // Anchored to the REAL snout point — fixed head-fractions ended mid-nose
    // and left the dino's own snout poking out past its bill
    const b0 = hPt(0.24, -0.14);
    ctx.fillStyle = shade(C.belly, 0.9);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.85;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (d.serratedBill) {
      // tethyshadros: a long NARROW spout of a bill, reaching well past the
      // snout, its lower cutting edge a saw of denticles
      ctx.moveTo(b0.x, b0.y);
      ctx.quadraticCurveTo(hPt(0.6, -0.2).x, hPt(0.6, -0.2).y, snout.x + hl * 0.24, snout.y + hh * 0.02);
      ctx.quadraticCurveTo(snout.x + hl * 0.28, snout.y + hh * 0.13, snout.x + hl * 0.2, snout.y + hh * 0.2);
      ctx.quadraticCurveTo(hPt(0.42, 0.3).x, hPt(0.42, 0.3).y, hPt(0.22, 0.26).x, hPt(0.22, 0.26).y);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // the denticles: little pale teeth of keratin down the beak's edge
      ctx.fillStyle = shade(C.belly, 1.05);
      ctx.lineWidth = lineW * 0.45;
      for (let k = 0; k < 6; k++) {
        const t = k / 5;
        const ex = lerp(hPt(0.3, 0.27).x, snout.x + hl * 0.19, t), ey = lerp(hPt(0.3, 0.27).y, snout.y + hh * 0.2, t);
        ctx.beginPath();
        ctx.moveTo(ex - hl * 0.025, ey - hh * 0.01);
        ctx.lineTo(ex, ey + hh * 0.1);
        ctx.lineTo(ex + hl * 0.025, ey - hh * 0.01);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = shade(C.belly, 0.9);
      ctx.lineWidth = lineW * 0.85;
    } else {
    ctx.moveTo(b0.x, b0.y);
    ctx.quadraticCurveTo(hPt(0.55, -0.26).x, hPt(0.55, -0.26).y, snout.x + hl * 0.08, snout.y - hh * 0.04);          // top edge, out past the snout
    ctx.quadraticCurveTo(snout.x + hl * 0.13, snout.y + hh * 0.2, snout.x + hl * 0.01, snout.y + hh * 0.34);          // rounded bill tip, proud of the outline
    ctx.quadraticCurveTo(hPt(0.4, 0.4).x, hPt(0.4, 0.4).y, hPt(0.22, 0.3).x, hPt(0.22, 0.3).y);                       // lower lip back
    ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // bill nostril + a soft shading line where beak meets face
    ctx.fillStyle = shade(C.mid, 0.55);
    const nb = hPt(0.34, -0.03);
    ctx.beginPath(); ctx.ellipse(nb.x, nb.y, hl * 0.035, hh * 0.05, 0.2, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(30,30,20,0.25)';
    ctx.lineWidth = lineW * 0.7;
    ctx.beginPath();
    ctx.moveTo(b0.x, b0.y);
    ctx.quadraticCurveTo(hPt(0.24, 0.08).x, hPt(0.24, 0.08).y, hPt(0.22, 0.28).x, hPt(0.22, 0.28).y);
    ctx.stroke();
  }

  // cheek: a soft shadow under the jaw muscle behind the eye, and a lit
  // ridge along the top of the muzzle — the skull stops reading as a tube
  ctx.fillStyle = 'rgba(20,12,4,0.13)';
  const ck = hPt(-0.04, 0.12);
  ctx.beginPath();
  ctx.ellipse(ck.x, ck.y, hl * 0.17, hh * 0.2, headAng + 0.25, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,205,0.35)';
  ctx.lineWidth = Math.max(0.6, lineW * 0.7);
  ctx.lineCap = 'round';
  if (!beaked && !d.duckbill) {
    ctx.beginPath();
    const mz0 = hPt(0.2, -0.36), mz1 = hPt(0.6, -0.22);
    ctx.moveTo(mz0.x, mz0.y);
    ctx.quadraticCurveTo(hPt(0.42, -0.34).x, hPt(0.42, -0.34).y, mz1.x, mz1.y);
    ctx.stroke();
  }

  // brow ridge
  ctx.strokeStyle = C.line;
  ctx.lineWidth = lineW * 0.7;
  const br0 = hPt(-0.06, -0.32), br1 = hPt(0.2, -0.36);
  ctx.beginPath(); ctx.moveTo(br0.x, br0.y); ctx.quadraticCurveTo(hPt(0.08, -0.42).x, hPt(0.08, -0.42).y, br1.x, br1.y); ctx.stroke();

  // eye
  const ep = hPt(0.08, -0.12);
  const er = Math.min(hh * 0.5, hh * (g < 0.35 ? 0.22 : 0.17) * eyeMul * (d.bigEye || 1));
  // the socket: a soft hollow the eye sits in, darkest above under the brow
  if (g >= 0.35 && !blink) {
    ctx.fillStyle = 'rgba(20,12,4,0.2)';
    ctx.beginPath(); ctx.ellipse(ep.x - er * 0.1, ep.y - er * 0.12, er * 1.5, er * 1.2, -0.15, 0, TAU); ctx.fill();
  }
  if (blink) {
    // closed eyelid with a soft lash line
    ctx.fillStyle = shade(C.mid, 0.96);
    ctx.beginPath();
    ctx.ellipse(ep.x, ep.y, er * (g < 0.35 ? 1.15 : 0.95), er * (g < 0.35 ? 1.05 : 0.8), 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.75;
    ctx.beginPath();
    ctx.moveTo(ep.x - er * 0.8, ep.y);
    ctx.quadraticCurveTo(ep.x, ep.y + er * 0.42, ep.x + er * 0.8, ep.y);
    ctx.stroke();
  } else if (g < 0.35) {
    // hatchling: huge glossy eye
    ctx.fillStyle = 'rgba(250,245,230,0.9)';
    ctx.beginPath(); ctx.ellipse(ep.x, ep.y, er * 1.15, er * 1.05, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#241a10';
    ctx.beginPath(); ctx.arc(ep.x + er * 0.06, ep.y + er * 0.04, er * 0.88, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.arc(ep.x - er * 0.3, ep.y - er * 0.32, er * 0.24, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.arc(ep.x + er * 0.3, ep.y + er * 0.3, er * 0.1, 0, TAU); ctx.fill();
    // eyelid
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.8;
    ctx.beginPath();
    ctx.arc(ep.x, ep.y, er * 1.1, -Math.PI * 0.85, -Math.PI * 0.25);
    ctx.stroke();
  } else {
    // adult: keen eye with ring, iris and slit pupil
    ctx.fillStyle = shade(C.mid, 1.25);
    ctx.beginPath(); ctx.ellipse(ep.x, ep.y, er * 1.25, er * 1.05, -0.1, 0, TAU); ctx.fill();
    ctx.fillStyle = C.eye;
    ctx.beginPath(); ctx.ellipse(ep.x, ep.y, er * 0.85, er * 0.8, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#140c04';
    ctx.beginPath(); ctx.ellipse(ep.x, ep.y, er * 0.24, er * 0.72, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath(); ctx.arc(ep.x - er * 0.3, ep.y - er * 0.32, er * 0.13, 0, TAU); ctx.fill();
    // the upper lid casts a shadow across the top of the eyeball
    ctx.fillStyle = 'rgba(20,12,4,0.28)';
    ctx.beginPath(); ctx.ellipse(ep.x, ep.y - er * 0.55, er * 1.1, er * 0.42, -0.1, 0, TAU); ctx.fill();
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.6;
    ctx.beginPath(); ctx.ellipse(ep.x, ep.y, er * 1.25, er * 1.05, -0.1, 0, TAU); ctx.stroke();
  }
  // an ELDER's scar: three pale rake lines torn across the eye, brow to
  // cheek, old enough to have healed raised and light — kept short so they
  // stay on the skull even with the head craned up
  if (scar) {
    ctx.lineCap = 'round';
    for (const [k, w] of [[-1, 0.7], [0, 1], [1, 0.7]]) {
      const a0 = hPt(-0.01 + k * 0.08, -0.46), a1 = hPt(0.19 + k * 0.08, 0.3);
      ctx.strokeStyle = C.line; ctx.globalAlpha = 0.5;
      ctx.lineWidth = lineW * 1.3 * w;
      ctx.beginPath(); ctx.moveTo(a0.x, a0.y); ctx.lineTo(a1.x, a1.y); ctx.stroke();
      ctx.strokeStyle = '#f4dcc4'; ctx.globalAlpha = 0.9;
      ctx.lineWidth = lineW * 0.9 * w;
      ctx.beginPath(); ctx.moveTo(a0.x, a0.y); ctx.lineTo(a1.x, a1.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

// small folded arms for bipeds (near side only)
function drawArm(ctx, d, C, a) {
  const { x, y, s, lineW, key, ph, move, atk } = a;
  // the far arm is drawn BEFORE the body, in the far leg's shadow tones —
  // just its forearm and hand peek out under the chest
  if (a.far) C = Object.assign({}, C, { mid: shade(C.mid, 0.62), acc: shade(C.acc, 0.72), line: shade(C.line, 1.35) });
  const swing = Math.sin(ph) * 0.1 * move;
  if (d.bigClaws) {
    // therizinosaurid: a long shaggy arm ending in scythe claws that hang
    // lower than the knees — and for claw-fighters (and arm-swipers like
    // spinosaurus), the whole arm SWIPES on attack (pre-loaded high at the
    // hit frame, slashing down-through, same timing profile as the tail whip)
    const swipePh = atk > 0 && (d.clawWeapon || d.armSwipe) ? 1 - atk : -1;
    const swipeA = swipePh >= 0
      ? -(1 - swipePh) * Math.sin((0.25 + swipePh * 1.1) * TAU) * 1.1
      : 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(swipeA);       // rotate the whole arm about the shoulder
    ctx.translate(-x, -y);
    // armBend species (megaraptorids) hold the arm FLEXED: upper arm down
    // from the shoulder, forearm forward off a visible elbow — the default
    // near-straight reach is the therizinosaur hang
    const bend = d.armBend || 0;
    const el = x + (4.5 - 3.3 * bend) * s, ely = y + (3.5 + 1.8 * bend) * s + swing * 5 * s;   // elbow
    const wx = el + (4 + 2.4 * bend) * s, wy = ely + (4 - 2.2 * bend) * s;   // wrist, reaching down-forward
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const armW = Math.max(1.6, 3.2 * s * (d.armThick || 1));   // armThick: beam-built forearms
    const armPath = () => {
      ctx.beginPath();
      ctx.moveTo(x, y);
      if (bend) { ctx.lineTo(el, ely); ctx.lineTo(wx, wy); }   // crisp kink at the joint
      else ctx.quadraticCurveTo(el, ely, wx, wy);
      ctx.stroke();
    };
    if (d.armThick) {
      // a beam of an arm needs its own outline, or it melts into the chest
      ctx.strokeStyle = C.line;
      ctx.lineWidth = armW + lineW * 1.6;
      armPath();
    }
    ctx.strokeStyle = shade(C.mid, d.armThick ? 0.85 : 0.92);
    ctx.lineWidth = armW;
    armPath();
    if (d.fuzz) {
      // shaggy filo-feather fringe on the upper arm (feathered species only —
      // a scaly spinosaur arm stays bare)
      ctx.strokeStyle = shade(C.mid, 1.05);
      ctx.lineWidth = lineW * 0.7;
      for (let k = 0; k < 4; k++) {
        const t = 0.2 + k * 0.2;
        const px = lerp(x, wx, t), py = lerp(y, wy, t) - 1 * s;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 2 * s, py - 3 * s - k * 0.3 * s); ctx.stroke();
      }
    }
    // three great curved claws, filled and tapered — big, but clearly SHORTER
    // than the legs, tips hanging around mid-shin (never touching the ground).
    // clawLen tunes them per species: the therizinosaur's scythes vs the
    // spinosaur's stout fish-hooks
    const cl = d.clawLen || 11;
    for (let k = 0; k < 3; k++) {
      const spread = (k - 1) * 1.5 * s;
      const bx = wx + spread, by = wy;
      const tipx = wx + spread * 0.4 - 2 * s, tipy = wy + (cl - k * 1.2) * s;
      ctx.fillStyle = k === 1 ? C.acc : shade(C.acc, 0.9);
      ctx.strokeStyle = C.line;
      ctx.lineWidth = lineW * 0.7;
      ctx.beginPath();
      ctx.moveTo(bx - 1.2 * s, by);
      ctx.quadraticCurveTo(bx + 2.8 * s, by + 6 * s, tipx, tipy);           // outer edge
      ctx.quadraticCurveTo(bx + 0.5 * s, by + 6 * s, bx + 1.2 * s, by);     // inner edge back to knuckle
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // lit ridge down the claw
      ctx.strokeStyle = 'rgba(255,250,235,0.4)';
      ctx.lineWidth = lineW * 0.5;
      ctx.beginPath();
      ctx.moveTo(bx, by + 1 * s);
      ctx.quadraticCurveTo(bx + 1.6 * s, by + 6 * s, tipx + 0.6 * s, tipy - 1.2 * s);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }
  // the standard theropod arm: upper arm hanging from the shoulder, a bent
  // elbow, forearm reaching forward, and a three-fingered hand with curved
  // claws — fingers held palm-in, the way theropods actually carried them
  const armW = Math.max(1.1, 2.3 * s * (key === 'ornitho' ? 0.8 : 1));
  const col = shade(C.mid, 0.9), dark = C.line;
  const ex = x - 0.4 * s, ey = y + 4.2 * s + swing * 4 * s;           // elbow
  const wx = ex + 4.2 * s, wy = ey + 1.6 * s + swing * 2 * s;         // wrist
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const armPath = () => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - 0.8 * s, y + 2.2 * s, ex, ey);
    ctx.quadraticCurveTo(ex + 2.2 * s, ey + 1.4 * s, wx, wy);
    ctx.stroke();
  };
  ctx.strokeStyle = dark;
  ctx.lineWidth = armW + lineW * 1.5;
  armPath();
  ctx.strokeStyle = col;
  ctx.lineWidth = armW;
  armPath();
  if (d.plume && key === 'ornitho') {
    // feathered forearm
    ctx.fillStyle = shade(C.mid, 1.1);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = lineW * 0.6;
    ctx.beginPath();
    ctx.ellipse(wx - 1.5 * s, wy + 0.4 * s, 3.4 * s, 1.3 * s, 0.5, 0, TAU);
    ctx.fill(); ctx.stroke();
  }
  // the hand: three fingers fanning forward-down off the wrist, each ending
  // in a hooked claw (the near finger drawn last, over the others)
  const fw = Math.max(0.7, armW * 0.5);
  const fingers = CLADE[key] === 'tyrannosaur' ? [[2.4, 2.6], [3.4, 1.4]] : [[2.4, 2.8], [3.6, 1.2], [3.1, 2.1]];
  for (const [dx, dy] of fingers) {
    const tx = wx + dx * s, ty = wy + dy * s;
    ctx.strokeStyle = dark;
    ctx.lineWidth = fw + lineW * 1.2;
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = col;
    ctx.lineWidth = fw;
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(tx, ty); ctx.stroke();
    // claw: a hooked wedge curling down off the fingertip
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(tx - 0.3 * s, ty - 0.55 * s);
    ctx.quadraticCurveTo(tx + 1.1 * s, ty - 0.2 * s, tx + 0.6 * s, ty + 1.0 * s);
    ctx.quadraticCurveTo(tx + 0.5 * s, ty + 0.2 * s, tx - 0.3 * s, ty + 0.35 * s);
    ctx.closePath(); ctx.fill();
  }
}

// ---------------------------------------------------------------------------
// carcass
// ---------------------------------------------------------------------------
// a protoceratops burrow mouth: kicked-up dirt mound around a dark hole.
// A claimed one flies the pack's little feather marker
function drawBurrow(ctx, b) {
  ctx.save();
  ctx.translate(b.x, b.y);
  drawShadow(ctx, 0, 1, 15);
  ctx.fillStyle = '#6a4e30';
  ctx.strokeStyle = '#33220f';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(0, -3, 16, 7.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7e5e3a';
  ctx.beginPath(); ctx.ellipse(-4, -6.5, 9, 4, -0.15, 0, TAU); ctx.fill();
  // the hole itself
  ctx.fillStyle = '#17100a';
  ctx.beginPath(); ctx.ellipse(3, -4.5, 6.5, 3.6, 0.1, 0, TAU); ctx.fill(); ctx.stroke();
  // claw scratches in the spoil heap
  ctx.strokeStyle = '#4a3418';
  ctx.lineWidth = 0.8;
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    ctx.moveTo(-10 + k * 3, 0.5);
    ctx.lineTo(-13 + k * 3, 3.5);
    ctx.stroke();
  }
  if (b.owned) {
    // the pack's feather, planted in the mound
    ctx.strokeStyle = '#33220f';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-9, -8); ctx.lineTo(-11, -16); ctx.stroke();
    ctx.fillStyle = '#e8c25a';
    ctx.beginPath();
    ctx.ellipse(-11.5, -17.5, 2.2, 4.2, 0.5, 0, TAU);
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

// simosuchus' hand-dug burrow: an earthen dome with a dark mouth. When the
// digger hides, this draws AFTER him (y-sorted +2) so the mound swallows his
// front half and only the armored backside pokes out at the world.
function drawMyBurrow(ctx, b, p) {
  const hiding = p && p.alive && p.hidden;
  const f = hiding ? p.facing : 1;
  const s = hiding ? DINO[p.species].scale * sizeScale(p.growth) : 0.6;
  const r = 16 + 10 * s;
  ctx.save();
  ctx.translate(b.x, b.y);
  // the dome sits over the digger's front half (the hole side faces his nose)
  const dx = hiding ? f * r * 0.55 : 0;
  ctx.fillStyle = '#5a4a38';
  ctx.strokeStyle = '#2e2418';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(dx, -r * 0.28, r, r * 0.62, 0, Math.PI, 0);
  ctx.quadraticCurveTo(dx + r, 2, dx + r * 0.7, 2);
  ctx.lineTo(dx - r * 0.7, 2);
  ctx.quadraticCurveTo(dx - r, 2, dx - r, -r * 0.28);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  // freshly-turned earth speckle
  ctx.fillStyle = 'rgba(30,22,12,0.35)';
  for (let i = 0; i < 6; i++) {
    const h1 = hash2(i * 7 + 1, Math.round(b.x)), h2 = hash2(i * 3, Math.round(b.y));
    ctx.beginPath();
    ctx.ellipse(dx + (h1 - 0.5) * r * 1.5, -h2 * r * 0.4, 1.6, 1, 0, 0, TAU);
    ctx.fill();
  }
  // the dark mouth — empty when he's out, plugged by him when he's in
  if (!hiding) {
    ctx.fillStyle = '#1c1409';
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.16, r * 0.42, r * 0.3, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawCarcass(ctx, c) {
  // carried things ride at the carrier's mouth — lifted for the draw only
  const lift = c.carried ? (c.liftY || 0) + Math.sin(G.time * 9) * 0.8 : (c.fallH || 0);   // (or still falling, dropped from the sky)
  if (c.chunk) {
    // a torn chunk of meat, bone peeking out of one end
    ctx.save();
    ctx.translate(c.x, c.y - lift);
    const r = 3 + c.maxMeat * 0.09;
    ctx.fillStyle = '#a03226'; ctx.strokeStyle = '#4a1410'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.25, r * 0.85, -0.25, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c8503c';
    ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.22, r * 0.6, r * 0.38, -0.3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e8dcc8';
    ctx.beginPath(); ctx.ellipse(r * 0.9, -r * 0.45, r * 0.42, r * 0.2, 0.5, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
    return;
  }
  const d = DINO[c.species], C = d.col;
  const s = d.scale * 0.95 * sizeScale(c.growth != null ? c.growth : 1);
  const bw = d.L.body[0] * s, bh = d.L.body[1] * s;
  const fresh = c.meat / c.maxMeat;
  if (d.fish || d.marine) {
    // a gar floating belly-up
    ctx.save();
    ctx.translate(c.x, c.y - lift);
    ctx.strokeStyle = 'rgba(225,240,238,0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(0, 0, bw * 0.7, bh * 0.8, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = mixHex(C.belly, '#9a8d78', 1 - fresh);
    ctx.strokeStyle = C.line;
    ctx.beginPath(); ctx.ellipse(0, -1, bw * 0.55, bh * 0.42, 0.06, 0, TAU); ctx.fill(); ctx.stroke();
    // snout + limp tail fin
    ctx.fillStyle = mixHex(C.mid, '#8a7a64', 1 - fresh);
    ctx.beginPath();
    ctx.moveTo(bw * 0.5, -1); ctx.lineTo(bw * 0.75, 0.5); ctx.lineTo(bw * 0.5, 1.5);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-bw * 0.52, -1); ctx.lineTo(-bw * 0.72, -bh * 0.4); ctx.lineTo(-bw * 0.68, 1.5);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // X eye
    ctx.strokeStyle = C.line; ctx.lineWidth = 0.8;
    const exx = bw * 0.32, eyy = -bh * 0.14;
    ctx.beginPath(); ctx.moveTo(exx - 1.2, eyy - 1.2); ctx.lineTo(exx + 1.2, eyy + 1.2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(exx + 1.2, eyy - 1.2); ctx.lineTo(exx - 1.2, eyy + 1.2); ctx.stroke();
    ctx.restore();
    return;
  }
  // ---- the real animal, fallen on its side: its own proportions, skinned
  // with the same spine technique as the living dino, signature parts and
  // all — a dead huayango should still look like a huayango.
  const L = d.L;
  const bl = L.body[0] * s, bhh = L.body[1] * s;
  const tl = L.tail[0] * s, hl2 = L.head[0] * s, hh2 = L.head[1] * s, nl = L.neckLen * s;
  const hsh = hash2(Math.round(c.x * 0.7), Math.round(c.y * 0.7));
  const decay = 1 - fresh;
  const deflate = 0.72 + 0.28 * fresh;              // the body sinks as it's eaten
  const tint = (col) => mixHex(col, '#8f7f68', decay * 0.5);

  ctx.save();
  ctx.translate(c.x, c.y - lift);
  if (!c.carried) drawShadow(ctx, 0, 1, bl * 0.6);
  // fading ground stain while the kill is fresh
  if (fresh > 0.4) {
    ctx.fillStyle = 'rgba(96,26,16,' + ((fresh - 0.4) * 0.3).toFixed(3) + ')';
    ctx.beginPath(); ctx.ellipse(bl * 0.1, 1.5, bl * 0.55, bhh * 0.3, 0, 0, TAU); ctx.fill();
  }
  ctx.scale(hsh > 0.5 ? 1 : -1, 1);                 // falls either way
  ctx.rotate((hsh - 0.5) * 0.14);

  // lying spine: tail resting on the ground → slumped torso → neck dropping
  // back down → head flat, snout in the dirt
  const pts = [];
  for (let i = 4; i >= 1; i--) {
    const t = i / 4;
    const pad = d.paddleTail ? bhh * 0.3 * Math.pow(Math.sin(clamp((t - 0.62) / 0.38, 0, 1) * Math.PI * 0.82), 0.75) : 0;
    pts.push({
      x: -bl * 0.42 - tl * t,
      y: -1.5 - Math.sin(t * 2.2) * 1.5 * s,
      w: Math.max(0.8, (bhh * 0.3 * Math.pow(1 - t, 0.9) + 0.6 * s + pad) * deflate),
    });
  }
  pts.push({ x: -bl * 0.38, y: -bhh * 0.3, w: bhh * 0.36 * deflate });
  pts.push({ x: -bl * 0.14, y: -bhh * 0.4, w: bhh * 0.46 * deflate });
  pts.push({ x: bl * 0.12, y: -bhh * 0.38, w: bhh * 0.44 * deflate });
  pts.push({ x: bl * 0.32, y: -bhh * 0.26, w: bhh * 0.34 * deflate });
  const hx = bl * 0.42 + nl * 0.8;
  pts.push({ x: bl * 0.42 + nl * 0.45, y: -bhh * 0.14, w: Math.max(2, bhh * 0.24 * deflate) });
  pts.push({ x: hx, y: -hh2 * 0.42, w: hh2 * 0.52 });
  pts.push({ x: hx + hl2 * 0.42, y: -hh2 * 0.3, w: hh2 * 0.36 });
  pts.push({ x: hx + hl2 * 0.8, y: -hh2 * 0.22, w: hh2 * (d.diet === 'carn' ? 0.2 : 0.16) });

  const skin = skinPath(pts);
  ctx.fillStyle = tint(shade(C.mid, 0.88));
  ctx.fill(skin.path);
  ctx.save();
  ctx.clip(skin.path);
  // pale underside band along the ground line + a little species speckle
  ctx.fillStyle = tint(shade(C.belly, 0.92));
  ctx.beginPath(); ctx.ellipse(0, 2.5, bl * 0.9, bhh * 0.4, 0.03, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(20,12,4,0.10)';
  const rng = speckleRng(Math.round(c.x) * 31 + 7);
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    ctx.ellipse(-bl * 0.4 + rng() * bl * 0.9, -bhh * 0.5 + rng() * bhh * 0.5, (0.7 + rng()) * s, (0.5 + rng() * 0.5) * s, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = C.line;
  ctx.lineWidth = Math.max(0.9, 1.05 * s);
  ctx.stroke(skin.path);

  // the species' signature parts drape along the fallen back — sails, plates,
  // scutes, humps, shoulder blades, tail plumes all still identify the animal
  drawBodyExtras(ctx, c.species, d, C, {
    cy: -bhh * 0.32, bodyL: bl, bodyH: bhh * deflate, s,
    lineW: Math.max(0.8, s), skin, ph: 0,
  });
  if (d.tubeCrest) {
    // charonosaurus' tube, resting over the neck
    ctx.strokeStyle = C.line; ctx.lineCap = 'round';
    ctx.lineWidth = hh2 * 0.34 + 1.6;
    ctx.beginPath(); ctx.moveTo(hx + hl2 * 0.05, -hh2 * 0.72); ctx.quadraticCurveTo(hx - hl2 * 0.55, -hh2 * 0.95, hx - hl2 * 1.05, -hh2 * 0.7); ctx.stroke();
    ctx.strokeStyle = tint(C.acc);
    ctx.lineWidth = hh2 * 0.34;
    ctx.beginPath(); ctx.moveTo(hx + hl2 * 0.05, -hh2 * 0.72); ctx.quadraticCurveTo(hx - hl2 * 0.55, -hh2 * 0.95, hx - hl2 * 1.05, -hh2 * 0.7); ctx.stroke();
  }
  if (d.frill) {
    // kosmoceratops' frill disc behind the fallen head
    const fcx = hx - hl2 * 0.45, fcy = -hh2 * 0.75, frx = hl2 * 0.42, fry = hh2 * 0.58;
    ctx.strokeStyle = C.line; ctx.lineWidth = Math.max(0.8, s);
    if (d.crownFrill) {
      // the crown survives its owner: plates fanned around the disc's rim
      ctx.fillStyle = tint(shade(C.belly, 0.85));
      for (let k = 0; k < 6; k++) {
        const a = -0.35 - 2.6 + k * 0.62;
        const ca = Math.cos(a), sa = Math.sin(a);
        const bx = fcx + ca * frx * 0.9, by = fcy + sa * fry * 0.9, r = hh2 * 0.3;
        ctx.beginPath();
        ctx.moveTo(bx - sa * r * 0.5, by + ca * r * 0.5);
        ctx.lineTo(bx + ca * r * 0.6 - sa * r * 0.45, by + sa * r * 0.6 + ca * r * 0.45);
        ctx.lineTo(bx + ca * r * 1.05, by + sa * r * 1.05);
        ctx.lineTo(bx + ca * r * 0.6 + sa * r * 0.45, by + sa * r * 0.6 - ca * r * 0.45);
        ctx.lineTo(bx + sa * r * 0.5, by - ca * r * 0.5);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    ctx.fillStyle = tint(shade(C.acc, 0.9));
    ctx.beginPath(); ctx.ellipse(fcx, fcy, frx, fry, -0.35, 0, TAU);
    ctx.fill(); ctx.stroke();
  }

  // stiff legs in the air, bent at the knee — the universal sign of an ex-dinosaur
  const legL = L.leg[0] * s * 0.85, lw = Math.max(1.4, L.leg[1] * s * 0.85);
  ctx.strokeStyle = tint(shade(C.mid, 0.68));
  ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const legAnchors = d.biped
    ? [[-bl * 0.16, 1], [-bl * 0.02, 0.85]]
    : [[-bl * 0.2, 1], [-bl * 0.06, 0.85], [bl * 0.18, 0.8], [bl * 0.3, 0.65]];
  legAnchors.forEach(([ox, k], i) => {
    const ay = -bhh * 0.62 * deflate;                   // clear of the fallen flank
    const a1 = -1.75 + i * 0.24 + (hsh - 0.5) * 0.2;    // thigh up
    const a2 = a1 + 1.15;                               // shin folded over
    const kx = ox + Math.cos(a1) * legL * 0.6 * k, ky = ay + Math.sin(a1) * legL * 0.6 * k;
    const fx = kx + Math.cos(a2) * legL * 0.5 * k, fy = ky + Math.sin(a2) * legL * 0.5 * k;
    ctx.beginPath(); ctx.moveTo(ox, ay); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
    // little foot pad
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 2.6 * s * k, fy - 1 * s); ctx.stroke();
  });
  if (d.biped && (d.armScale || 1) > 0.3) {
    // one limp little arm
    ctx.lineWidth = Math.max(1, lw * 0.45);
    ctx.beginPath(); ctx.moveTo(bl * 0.3, -bhh * 0.3); ctx.quadraticCurveTo(bl * 0.34, -bhh * 0.1, bl * 0.3 + 2 * s, 0); ctx.stroke();
  }

  // head detail: X eye and a slack jaw
  ctx.strokeStyle = C.line; ctx.lineWidth = Math.max(0.8, 0.9 * s);
  const exx = hx + hl2 * 0.05, eyy = -hh2 * 0.5;
  const er = Math.max(1.1, hh2 * 0.14);
  ctx.beginPath(); ctx.moveTo(exx - er, eyy - er); ctx.lineTo(exx + er, eyy + er); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(exx + er, eyy - er); ctx.lineTo(exx - er, eyy + er); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(hx + hl2 * 0.3, -hh2 * 0.16);
  ctx.quadraticCurveTo(hx + hl2 * 0.55, -hh2 * 0.08, hx + hl2 * 0.78, -hh2 * 0.14);
  ctx.stroke();
  if (fresh > 0.3) {
    // a tiny lolling tongue
    ctx.fillStyle = '#c96a6a';
    ctx.beginPath(); ctx.ellipse(hx + hl2 * 0.62, -hh2 * 0.04, hl2 * 0.09, hh2 * 0.09, 0.4, 0, TAU); ctx.fill();
  }

  // picked open: ribs emerge over the torso as the meat runs out
  if (fresh < 0.55) {
    ctx.fillStyle = 'rgba(110,28,18,0.45)';
    ctx.beginPath(); ctx.ellipse(-bl * 0.02, -bhh * 0.36, bl * 0.26, bhh * 0.26 * deflate, 0.05, 0, TAU); ctx.fill();
    ctx.strokeStyle = mixHex('#e4dac4', '#cfc4a8', decay);
    ctx.lineWidth = Math.max(0.9, 1.3 * s);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(-bl * 0.2 + i * bl * 0.13, -bhh * 0.34, bhh * 0.3 * deflate, Math.PI * 1.05, Math.PI * 1.98);
      ctx.stroke();
    }
    // spine ridge showing along the back
    if (fresh < 0.25) {
      ctx.beginPath();
      ctx.moveTo(-bl * 0.3, -bhh * (0.3 + 0.36 * deflate));
      ctx.quadraticCurveTo(0, -bhh * (0.4 + 0.4 * deflate), bl * 0.28, -bhh * (0.28 + 0.32 * deflate));
      ctx.stroke();
    }
  }
  ctx.restore();
  // flies
  ctx.fillStyle = 'rgba(30,25,15,0.8)';
  for (let i = 0; i < 3; i++) {
    const t = G.time * (2 + i * 0.7) + i * 2.1;
    ctx.fillRect(c.x + Math.cos(t) * (6 + i * 3), c.y - bh * 0.6 + Math.sin(t * 1.7) * 4, 1, 1);
  }
  // CLAIMED: the broadcaster's pennant, planted over the meat — a warning
  if (c.claim) {
    const px2 = c.x, py2 = c.y - bh * 1.1 - 10 + Math.sin(G.time * 2.2) * 1.2;
    const pulse = 0.7 + 0.3 * Math.sin(G.time * 3.4);
    ctx.strokeStyle = '#5c4620'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(px2, py2 + 12); ctx.lineTo(px2, py2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,210,62,' + (0.55 + 0.35 * pulse).toFixed(2) + ')';
    ctx.beginPath();
    ctx.moveTo(px2, py2); ctx.lineTo(px2 + 9, py2 + 3); ctx.lineTo(px2, py2 + 6);
    ctx.closePath(); ctx.fill();
  }
}

function drawEgg(ctx, x, y, s, broken) {
  ctx.fillStyle = '#ece4d0';
  ctx.strokeStyle = '#8a7a5e';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  if (broken) {
    ctx.moveTo(x - 3 * s, y);
    ctx.quadraticCurveTo(x - 3.4 * s, y - 3 * s, x - 1.5 * s, y - 3.4 * s);
    ctx.lineTo(x - 0.5 * s, y - 2.2 * s); ctx.lineTo(x + 0.5 * s, y - 3.2 * s); ctx.lineTo(x + 1.5 * s, y - 2.2 * s);
    ctx.quadraticCurveTo(x + 3.2 * s, y - 2.4 * s, x + 3 * s, y);
    ctx.closePath();
  } else {
    ctx.ellipse(x, y - 2.4 * s, 2.8 * s, 3.4 * s, 0, 0, TAU);
  }
  ctx.fill(); ctx.stroke();
  // speckles
  ctx.fillStyle = 'rgba(140,120,90,0.55)';
  ctx.fillRect(x - 1.4 * s, y - 3.4 * s, 0.8 * s, 0.8 * s);
  ctx.fillRect(x + 0.6 * s, y - 2.2 * s, 0.8 * s, 0.8 * s);
  ctx.fillRect(x - 0.4 * s, y - 1.4 * s, 0.8 * s, 0.8 * s);
}
