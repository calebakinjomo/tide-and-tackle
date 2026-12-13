// Tide & Tackle — staged scenes for screenshots.
// ?shot=start|cast|catch|shop&seed=N puts the game into a fixed, lively
// moment so the screenshots are real renders of the game's own code.

import { Fish, makeRng } from './fish.js';
import { SPECIES, phaseAt } from './config.js';
import { startDay } from './game.js';

function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}

function makeLogFish(state, speciesId, weight, value) {
  const s = speciesById(speciesId);
  return { species: s, weight, value, time: state.dayT };
}

// Build a day already in progress: a log, coins, upgrades, fish in the bay.
function seedDay(state, seed) {
  startDay(state);
  state.rng = makeRng(seed);
  state.dayT = 0.32;
  state.log = [
    makeLogFish(state, 'minnow', 0.3, 3),
    makeLogFish(state, 'bluegill', 0.9, 9),
    makeLogFish(state, 'perch', 1.4, 15),
    makeLogFish(state, 'catfish', 3.8, 28),
    makeLogFish(state, 'bass', 2.6, 34),
  ];
  state.caughtToday = 5;
  state.dayValue = 89;
  state.coins = 137;
  state.upgrades = { rod: 1, line: 1 };
}

export function applyShot(state, shot, seed) {
  const rng = makeRng(seed);
  if (shot === 'start') {
    // Title screen over a dawn bay, fish already swimming below.
    startDay(state);
    state.dayT = 0.06;
    state.mode = 'title';
    state.bestDay = 214;
    return;
  }
  if (shot === 'waiting') {
    // Bobber on the water, a curious Bluegill closing in — the quiet before the bite.
    seedDay(state, seed);
    const gill = new Fish(speciesById('bluegill'), rng, 640, 430);
    gill.state = 'curious';
    gill.stateT = 0.4;
    state.fish = state.fish.filter((f) => f.species.id !== 'bluegill');
    state.fish.push(gill);
    state.bobber = { x: 700, y: 430, inWater: true, dip: 0 };
    state.mode = 'waiting';
    return;
  }
  if (shot === 'cast') {
    // Mid-fight: a Rock Bass on the line, tension in the yellow, rod bent.
    seedDay(state, seed);
    state.dayT = 0.32;
    const bass = new Fish(speciesById('bass'), rng, 760, 470);
    bass.state = 'hooked';
    bass.stateT = 0.9;
    bass.stamina = 0.62;
    bass.runDir = 1;
    state.fish = state.fish.filter((f) => f.species.id !== 'bass');
    state.fish.push(bass);
    state.hookedFish = bass;
    state.mode = 'fight';
    state.tension = 62;
    state.reeling = true;
    state.aim = { x: 760, y: 470 };
    return;
  }
  if (shot === 'catch') {
    // The Golden Koi just landed: catch card up, log full behind it.
    seedDay(state, seed);
    state.dayT = 0.86;
    const koi = makeLogFish(state, 'koi', 4.2, 268);
    state.log.push(koi);
    state.caughtToday = 6;
    state.dayValue = 357;
    state.coins = 405;
    state.lastCatch = koi;
    state.mode = 'caught';
    state.catchT = 0.4;
    return;
  }
  if (shot === 'shop') {
    // The dock shop open at dusk, coins in hand, log on the side.
    seedDay(state, seed);
    state.dayT = 0.9;
    state.coins = 240;
    state.prevMode = 'idle';
    state.mode = 'shop';
    return;
  }
  // Unknown shot: just start the day.
  startDay(state);
}
