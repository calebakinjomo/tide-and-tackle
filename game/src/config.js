// Tide & Tackle — configuration: the world, its fish, and the dockside shop.
// Everything tunable lives here so the rest of the game reads like a rulebook.

export const VIEW = { width: 1280, height: 720 };
export const WATER_TOP = 300;          // y where the waterline sits
export const WATER_BOTTOM = 700;
export const DOCK_Y = 268;             // top of the wooden dock
export const DAY_SECONDS = 210;        // one full fishing day, in real seconds
export const START_COINS = 0;

// The angler stands on the dock at this spot; the rod tip is computed from it.
export const ANGLER = { x: 300, y: 250, rodLength: 150 };

// Casting: how far a cast can fly, in pixels, before upgrades stretch it.
export const CAST = { min: 140, max: 620, power: 1.6 };

// Reeling and tension: the heart of the fight.
export const REEL = {
  baseSpeed: 95,          // px per second reeled in while holding
  slackEscapeSeconds: 4,  // a hooked fish left slack this long gets away
  snapTension: 100,       // line snaps at this tension (before upgrades)
  tensionPerSecond: 34,   // tension gained while reeling against a running fish
  tensionRelief: 46,      // tension lost per second while the fish rests
};

// Phases of the day. Light, fish behaviour and the sky all key off these.
export const PHASES = [
  { id: 'dawn',    from: 0.00, to: 0.18, sky: ['#f7c873', '#f2a35e', '#c96f4a'], water: ['#5d8a8a', '#3f6d78'], sun: 0.12, label: 'Dawn',  clock: '06:00' },
  { id: 'morning', from: 0.18, to: 0.42, sky: ['#a8d3e8', '#7fb6d9', '#5d94bd'], water: ['#4f8fa8', '#2f6b8c'], sun: 0.38, label: 'Morning', clock: '09:00' },
  { id: 'noon',    from: 0.42, to: 0.62, sky: ['#8ec8ee', '#5ea9dd', '#3f8cc9'], water: ['#3f8fb0', '#26708f'], sun: 0.62, label: 'Midday', clock: '12:00' },
  { id: 'afternoon', from: 0.62, to: 0.84, sky: ['#a9cbe4', '#7ba8cf', '#5d84ad'], water: ['#4a86a3', '#2f6484'], sun: 0.82, label: 'Afternoon', clock: '15:00' },
  { id: 'dusk',    from: 0.84, to: 1.00, sky: ['#f2a35e', '#d97a52', '#7a4a6b'], water: ['#8a86b2', '#585d8c'], sun: 0.95, label: 'Dusk', clock: '16:00' },
];

export function phaseAt(dayT) {
  for (const p of PHASES) if (dayT >= p.from && dayT < p.to) return p;
  return PHASES[PHASES.length - 1];
}

export function clockLabel(dayT) {
  // 06:00 at dayT 0, 18:00 at dayT 1.
  const minutes = Math.round(360 + dayT * 720);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

// The fish of Gullrock Bay. depth is a fraction of the water column (0 = surface).
// active lists the phases a species feeds in; fight is how hard it pulls (0..1).
export const SPECIES = [
  { id: 'minnow',   name: 'Silver Minnow',   rarity: 'common',    minW: 0.1, maxW: 0.5, value: 3,  depth: [0.05, 0.30], color: '#c8ccd4', belly: '#eef1f4', size: 15, fight: 0.25, active: ['dawn', 'morning', 'noon', 'afternoon', 'dusk'], blurb: 'Quick, shiny, everywhere.' },
  { id: 'bluegill', name: 'Bluegill',        rarity: 'common',    minW: 0.3, maxW: 1.1, value: 8,  depth: [0.15, 0.45], color: '#5d8a6a', belly: '#d8c98a', size: 20, fight: 0.35, active: ['morning', 'noon', 'afternoon'], blurb: 'A sunny little fighter.' },
  { id: 'perch',    name: 'Golden Perch',    rarity: 'common',    minW: 0.5, maxW: 2.0, value: 14, depth: [0.25, 0.55], color: '#c9a227', belly: '#f2df9a', size: 24, fight: 0.45, active: ['morning', 'noon', 'afternoon', 'dusk'], blurb: 'Stripes like a sunset.' },
  { id: 'catfish',  name: 'Whisker Catfish', rarity: 'uncommon',  minW: 1.5, maxW: 6.0, value: 26, depth: [0.60, 0.95], color: '#6b6f75', belly: '#b9bec4', size: 34, fight: 0.60, active: ['dawn', 'dusk', 'afternoon'], blurb: 'Lives in the deep dark.' },
  { id: 'bass',     name: 'Rock Bass',       rarity: 'uncommon',  minW: 1.0, maxW: 4.5, value: 32, depth: [0.35, 0.65], color: '#4a7a4f', belly: '#d8e4c8', size: 30, fight: 0.65, active: ['morning', 'noon', 'afternoon'], blurb: 'Hits the bait like a hammer.' },
  { id: 'trout',    name: 'Rainbow Trout',   rarity: 'rare',      minW: 0.8, maxW: 3.5, value: 55, depth: [0.20, 0.50], color: '#7a9ab8', belly: '#f2b8c8', size: 28, fight: 0.75, active: ['dawn', 'morning', 'dusk'], blurb: 'A pink stripe, a wild run.' },
  { id: 'eel',      name: 'Glass Eel',       rarity: 'rare',      minW: 0.4, maxW: 1.8, value: 70, depth: [0.50, 0.90], color: '#3f5a4a', belly: '#9ab89a', size: 26, fight: 0.85, active: ['dusk', 'dawn'], blurb: 'Slippery as a rumour.' },
  { id: 'koi',      name: 'Golden Koi',      rarity: 'legendary', minW: 3.0, maxW: 9.0, value: 250, depth: [0.30, 0.60], color: '#e8a020', belly: '#f7d774', size: 40, fight: 0.95, active: ['dawn', 'dusk'], blurb: 'The bay keeps one legend.' },
  { id: 'boot',     name: 'Old Boot',        rarity: 'junk',      minW: 0.5, maxW: 0.5, value: 1,  depth: [0.70, 0.95], color: '#5a4632', belly: '#6b5844', size: 18, fight: 0.10, active: ['dawn', 'morning', 'noon', 'afternoon', 'dusk'], blurb: 'Not a fish. Still counts.' },
];

export const RARITY_STYLE = {
  common:    { label: 'Common',    color: '#cfd8dc' },
  uncommon:  { label: 'Uncommon',  color: '#8fd694' },
  rare:      { label: 'Rare',      color: '#7fb8f2' },
  legendary: { label: 'Legendary', color: '#f7c873' },
  junk:      { label: 'Junk',      color: '#b0a090' },
};

// The dockside shop. Each item has 3 levels; cost grows with level.
// effect: what the level changes in the game (read by game.js).
export const SHOP = [
  { id: 'rod',   name: 'Longer Rod',    badge: 'RD', base: 40,  desc: 'Cast 25% farther per level. Reach the deep water where the big ones hide.', max: 3 },
  { id: 'line',  name: 'Stronger Line', badge: 'LN', base: 50,  desc: 'Line snaps at +30 tension per level. Fight the big ones without fear.', max: 3 },
  { id: 'reel',  name: 'Sturdy Reel',   badge: 'RL', base: 45,  desc: 'Reel 25% faster per level. Bring them in before they wise up.', max: 3 },
  { id: 'bait',  name: 'Silver Bait',   badge: 'BT', base: 60,  desc: 'Rare and legendary fish bite sooner and more often, per level.', max: 3 },
  { id: 'charm', name: 'Lucky Charm',   badge: 'LC', base: 35,  desc: 'Every catch pays +15% more per level. The bay smiles on you.', max: 3 },
];

export function shopCost(item, level) {
  return Math.round(item.base * (level + 1) * (1 + level * 0.5));
}

// Species feeding in a given phase, weighted so commons show up most often.
export function speciesForPhase(phaseId, baitLevel) {
  const pool = [];
  for (const s of SPECIES) {
    if (!s.active.includes(phaseId)) continue;
    let weight = s.rarity === 'common' ? 30 : s.rarity === 'uncommon' ? 16 : s.rarity === 'rare' ? 7 : s.rarity === 'legendary' ? 2 : 4;
    if (s.rarity === 'rare' || s.rarity === 'legendary') weight += baitLevel * 3;
    if (s.rarity === 'junk') weight = 4;
    pool.push({ species: s, weight });
  }
  return pool;
}

export function pickFromPool(pool, rng) {
  let total = 0;
  for (const p of pool) total += p.weight;
  let roll = rng() * total;
  for (const p of pool) {
    roll -= p.weight;
    if (roll <= 0) return p.species;
  }
  return pool[pool.length - 1].species;
}

export function formatWeight(kg) {
  return kg < 1 ? Math.round(kg * 1000) + ' g' : kg.toFixed(1) + ' kg';
}
