// config.js — every name and number in Brinewharf: items, rooms, hotspots, score values.
// Pure data, no logic: puzzles.js decides what using a thing does, rooms.js paints it.

export const VIEW = { w: 1280, h: 720, hudH: 40, sceneY: 40, sceneH: 430, sentenceY: 470, panelY: 498 };

export const SCORE = {
  puzzle: 100,        // each of the 9 story puzzles
  moth: 40,           // each of 5 hidden brass moths
  kindness: 50,       // optional good deeds Tam remembers
  examine: 5,         // first careful look at a hotspot
  hintCost: 25,       // each escalating hint Wren writes herself
  ritual: 150,        // calling the bell home the right way
};

export const ITEMS = {
  chart:    { name: 'waxed tide chart', icon: 'chart',
              desc: 'Waxed harbour paper, stiff as a sail. Low water 11:47. On the back, in the old keeper\u2019s hand: "Roll me. I pour true."' },
  key:      { name: 'brass key', icon: 'key',
              desc: 'The cabinet key. It has opened one lock for forty years and complains about it.' },
  cloth:    { name: 'lens cloth', icon: 'cloth',
              desc: 'Soft, grey, faintly smelling of lamp oil and patience.' },
  oilcan:   { name: 'empty oil can', icon: 'oilcan',
              desc: 'Empty enough to echo. The lantern drinks from the boathouse barrel.' },
  oilfull:  { name: 'full oil can', icon: 'oilfull',
              desc: 'Full to the brim, poured through a rolled tide chart. Not a drop spilled.' },
  sardine:  { name: 'silver sardine', icon: 'sardine',
              desc: 'One silver sardine, still shining. Somewhere a cat is making plans.' },
  plums:    { name: 'dried plums', icon: 'plums',
              desc: 'A twist of dried plums from the market stall. Tam\u2019s favourite, though he pretends otherwise.' },
  spectacles: { name: 'Tam\u2019s spectacles', icon: 'spectacles',
              desc: 'Round spectacles, one arm mended with twine. The lenses are clean as harbour glass.' },
  crank:    { name: 'clock crank', icon: 'crank',
              desc: 'The Clock Loft crank. Heavy, honest iron, worn smooth by keepers.' },
  striker:  { name: 'flint striker', icon: 'striker',
              desc: 'Tam\u2019s flint striker. It lights lamps, stoves, and occasionally arguments.' },
  clapper:  { name: 'bell clapper', icon: 'clapper',
              desc: 'The spare clapper for the dawn bell, stored in the Clock Loft since before the gulls moved in.' },
};

export const ROOMS = {
  lantern:  { name: 'The Lantern Room', sub: 'top of the harbour tower', floorY: 392, walkMin: 90, walkMax: 1190 },
  clock:    { name: 'The Clock Loft', sub: 'where the harbour keeps time', floorY: 396, walkMin: 80, walkMax: 1200 },
  netloft:  { name: 'The Net Loft', sub: 'nets, tar and one cat', floorY: 398, walkMin: 80, walkMax: 1200 },
  market:   { name: 'Tide Market', sub: 'shut for the night, mostly', floorY: 400, walkMin: 60, walkMax: 1220 },
  boathouse:{ name: 'The Boathouse', sub: 'oil, rope and sleeping boats', floorY: 398, walkMin: 80, walkMax: 1200 },
  bell:     { name: 'The Bell Chamber', sub: 'across the tide gate', floorY: 402, walkMin: 90, walkMax: 1190 },
};

// Hotspots live in scene coordinates (1280 x 430). walkX is where Wren stands to use one.
// verb is the default sentence verb; puzzles.js may answer differently per item and flag.
export const HOTSPOTS = [
  // --- Lantern Room: the cover scene. Lantern focal, cabinet left, stairs right.
  { id: 'cabinet', room: 'lantern', name: 'locked cabinet', verb: 'Open', rect: [118, 128, 150, 212], walkX: 300 },
  { id: 'lantern', room: 'lantern', name: 'harbour lantern', verb: 'Use', rect: [520, 52, 300, 300], walkX: 470 },
  { id: 'note', room: 'lantern', name: 'keeper\u2019s note', verb: 'Read', rect: [352, 168, 92, 116], walkX: 398 },
  { id: 'window', room: 'lantern', name: 'harbour window', verb: 'Look at', rect: [884, 40, 300, 238], walkX: 960 },
  { id: 'stairs-down', room: 'lantern', name: 'stairs to Clock Loft', verb: 'Go to', rect: [1128, 262, 132, 150], walkX: 1130, exit: 'clock', enterX: 1090 },
  { id: 'moth-lantern', room: 'lantern', name: 'brass moth', verb: 'Take', rect: [452, 96, 44, 40], walkX: 470, moth: true },

  // --- Clock Loft: giant clock, gull nest on the beam, clapper stored beneath it.
  { id: 'clockface', room: 'clock', name: 'harbour clock', verb: 'Use', rect: [430, 18, 420, 330], walkX: 640 },
  { id: 'nest', room: 'clock', name: 'gull\u2019s nest', verb: 'Search', rect: [916, 66, 190, 110], walkX: 980 },
  { id: 'gears', room: 'clock', name: 'clock gears', verb: 'Look at', rect: [120, 150, 240, 210], walkX: 300 },
  { id: 'stairs-up', room: 'clock', name: 'stairs to Lantern Room', verb: 'Go to', rect: [1136, 240, 124, 172], walkX: 1140, exit: 'lantern', enterX: 1100 },
  { id: 'door-market', room: 'clock', name: 'door to Tide Market', verb: 'Go to', rect: [36, 216, 110, 196], walkX: 170, exit: 'market', enterX: 180 },
  { id: 'moth-clock', room: 'clock', name: 'brass moth', verb: 'Take', rect: [356, 84, 44, 40], walkX: 380, moth: true },

  // --- Net Loft: cat Biscuit asleep on the nets, spectacles glinting underneath.
  { id: 'nets', room: 'netloft', name: 'pile of nets', verb: 'Search', rect: [470, 190, 380, 200], walkX: 640 },
  { id: 'cat', room: 'netloft', name: 'Biscuit the cat', verb: 'Talk to', rect: [590, 150, 170, 110], walkX: 560 },
  { id: 'barrels', room: 'netloft', name: 'tar barrels', verb: 'Look at', rect: [110, 230, 220, 160], walkX: 320 },
  { id: 'door-market2', room: 'netloft', name: 'door to Tide Market', verb: 'Go to', rect: [1120, 210, 124, 202], walkX: 1080, exit: 'market', enterX: 760 },
  { id: 'moth-net', room: 'netloft', name: 'brass moth', verb: 'Take', rect: [958, 110, 44, 40], walkX: 950, moth: true },

  // --- Tide Market: Tam, the stalls, the notice board, the tide gate to the bell.
  { id: 'tam', room: 'market', name: 'Old Tam, net-mender', verb: 'Talk to', rect: [300, 150, 190, 250], walkX: 520 },
  { id: 'fishstall', room: 'market', name: 'fish stall', verb: 'Take from', rect: [640, 170, 230, 190], walkX: 700 },
  { id: 'plumbowl', room: 'market', name: 'bowl of dried plums', verb: 'Take from', rect: [890, 236, 120, 90], walkX: 900 },
  { id: 'notice', room: 'market', name: 'harbour notice board', verb: 'Read', rect: [92, 120, 180, 190], walkX: 260 },
  { id: 'gate', room: 'market', name: 'tide gate', verb: 'Go through', rect: [1064, 130, 180, 282], walkX: 1030, exit: 'bell', enterX: 220 },
  { id: 'door-net', room: 'market', name: 'Net Loft door', verb: 'Go to', rect: [560, 120, 96, 170], walkX: 600, exit: 'netloft', enterX: 1060 },
  { id: 'door-boat', room: 'market', name: 'Boathouse door', verb: 'Go to', rect: [36, 300, 120, 112], walkX: 180, exit: 'boathouse', enterX: 200 },
  { id: 'moth-market', room: 'market', name: 'brass moth', verb: 'Take', rect: [1018, 84, 44, 40], walkX: 1000, moth: true },

  // --- Boathouse: oil barrel, sleeping boat, rope coils.
  { id: 'barrel', room: 'boathouse', name: 'lamp-oil barrel', verb: 'Use', rect: [880, 190, 200, 200], walkX: 840 },
  { id: 'boat', room: 'boathouse', name: 'sleeping boat', verb: 'Look at', rect: [300, 170, 470, 220], walkX: 540 },
  { id: 'ropes', room: 'boathouse', name: 'rope coils', verb: 'Look at', rect: [120, 150, 150, 200], walkX: 280 },
  { id: 'door-market3', room: 'boathouse', name: 'door to Tide Market', verb: 'Go to', rect: [1140, 220, 110, 192], walkX: 1100, exit: 'market', enterX: 220 },
  { id: 'moth-boat', room: 'boathouse', name: 'brass moth', verb: 'Take', rect: [790, 96, 44, 40], walkX: 800, moth: true },

  // --- Bell Chamber: the drowned bell itself.
  { id: 'bell', room: 'bell', name: 'the drowned bell', verb: 'Use', rect: [440, 30, 400, 320], walkX: 640 },
  { id: 'rope', room: 'bell', name: 'bell rope', verb: 'Pull', rect: [884, 90, 90, 300], walkX: 880 },
  { id: 'pool', room: 'bell', name: 'tide pool', verb: 'Look at', rect: [120, 320, 360, 92], walkX: 340 },
  { id: 'gate-back', room: 'bell', name: 'tide gate', verb: 'Go through', rect: [36, 180, 110, 232], walkX: 190, exit: 'market', enterX: 1020 },
];

export const hotspotById = (id) => HOTSPOTS.find((h) => h.id === id);
export const hotspotsIn = (room) => HOTSPOTS.filter((h) => h.room === room);

// The nine story puzzles, in the order the story teaches them. The journal and
// the debrief both read this list, so they can never disagree about progress.
export const PUZZLES = [
  { id: 'cabinet', label: 'Open the keeper\u2019s cabinet' },
  { id: 'lens', label: 'Clean the sooty lantern lens' },
  { id: 'spectacles', label: 'Find Tam\u2019s spectacles in the Net Loft' },
  { id: 'crank', label: 'Earn the clock crank from Tam' },
  { id: 'clock', label: 'Wind the harbour clock' },
  { id: 'clapper', label: 'Recover the bell clapper from the nest' },
  { id: 'oil', label: 'Fill the oil can at the boathouse barrel' },
  { id: 'lamp', label: 'Pour the oil and light the lantern' },
  { id: 'bell', label: 'Fit the clapper and call the bell home' },
];
