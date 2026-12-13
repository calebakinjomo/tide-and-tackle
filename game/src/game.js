// Tide & Tackle — the game itself: casting, biting, the fight, the catch,
// and the day that ticks from dawn to dusk while you fish.

import {
  VIEW, WATER_TOP, WATER_BOTTOM, ANGLER, CAST, REEL, DAY_SECONDS,
  START_COINS, phaseAt, SHOP,
} from './config.js';
import { Fish, makeRng, maintainPopulation } from './fish.js';
import { effectiveStats, buyItem } from './shop.js';

export function newGameState(seed) {
  const rng = makeRng(seed || 20261213);
  let bestDay = 0;
  try { bestDay = parseInt(localStorage.getItem('tide-tackle-best') || '0', 10) || 0; } catch (e) { /* storage unavailable */ }
  return {
    rng,
    mode: 'title',           // title | idle | casting | waiting | fight | caught | shop | dayend
    prevMode: 'idle',
    dayT: 0,                 // 0 = 06:00, 1 = 18:00
    time: 0,
    coins: START_COINS,
    dayValue: 0,
    caughtToday: 0,
    log: [],
    fish: [],
    upgrades: {},
    bobber: { x: 0, y: 0, inWater: false, dip: 0 },
    castTarget: { x: 600, y: 420 },
    castT: 0,
    aim: { x: 700, y: 380 },
    aimAngle: 0.5,
    biteT: 0,
    hookedFish: null,
    tension: 0,
    tensionCap: 100,
    reeling: false,
    slackT: 0,
    lastCatch: null,
    catchT: 0,
    splash: [],
    bubbles: [],
    ripples: [],
    bestDay,
    muted: false,
    toast: '',
    toastT: 0,
    shopButtons: [],
    shopButton: null,
    muteButton: null,
    shopClose: null,
  };
}

function addSplash(state, x, y, n) {
  for (let i = 0; i < n; i++) {
    state.splash.push({
      x, y,
      vx: (state.rng() - 0.5) * 160,
      vy: -40 - state.rng() * 140,
      life: 0.5 + state.rng() * 0.3,
      t: 0,
    });
  }
  state.ripples.push({ x, y, r: 4, maxR: 46, t: 0, life: 0.9 });
}

function addBubbles(state, x, y, n) {
  for (let i = 0; i < n; i++) {
    state.bubbles.push({
      x: x + (state.rng() - 0.5) * 30,
      y: y + state.rng() * 10,
      r: 1.5 + state.rng() * 3,
      t: 0,
      life: 0.8 + state.rng() * 0.7,
    });
  }
}

export function startDay(state) {
  state.mode = 'idle';
  state.dayT = 0;
  state.dayValue = 0;
  state.caughtToday = 0;
  state.log = [];
  state.lastCatch = null;
  state.bobber.inWater = false;
  state.hookedFish = null;
  state.tension = 0;
  state.fish = [];
  maintainPopulation(state.fish, state.rng, phaseAt(0), 0, 9);
}

export function castLine(state, sounds) {
  if (state.mode !== 'idle') return;
  const stats = effectiveStats(state);
  const dx = state.aim.x - ANGLER.x;
  const dy = state.aim.y - ANGLER.y;
  const dist = Math.hypot(dx, dy);
  const clamped = Math.max(CAST.min, Math.min(stats.castMax, dist));
  const k = clamped / Math.max(1, dist);
  state.castTarget.x = ANGLER.x + dx * k;
  state.castTarget.y = Math.max(WATER_TOP + 24, Math.min(WATER_BOTTOM - 30, ANGLER.y + dy * k));
  // A cast must land in the water; short casts off the dock just splash the shallows.
  if (state.castTarget.y < WATER_TOP + 10) state.castTarget.y = WATER_TOP + 24;
  state.mode = 'casting';
  state.castT = 0;
  if (sounds) sounds.cast();
}

function landBobber(state, sounds) {
  state.mode = 'waiting';
  state.bobber.x = state.castTarget.x;
  state.bobber.y = state.castTarget.y;
  state.bobber.inWater = true;
  state.bobber.dip = 0;
  addSplash(state, state.bobber.x, state.bobber.y, 10);
  if (sounds) sounds.splash(0.7);
}

function onBite(state, fish, sounds) {
  state.mode = 'bite';
  state.biteT = 0;
  state.bobber.dip = 1;
  addSplash(state, state.bobber.x, state.bobber.y, 6);
  if (sounds) sounds.bite();
}

export function hookFish(state, sounds) {
  // Only a biting fish can be hooked; anything else just reels the line in.
  const biting = state.fish.find((f) => f.state === 'biting');
  if (state.mode === 'bite' && biting) {
    biting.state = 'hooked';
    biting.stateT = 0;
    biting.stamina = 1;
    state.hookedFish = biting;
    state.mode = 'fight';
    state.tension = 12;
    state.slackT = 0;
    state.bobber.inWater = false;
    addSplash(state, biting.x, biting.y, 14);
    if (sounds) sounds.splash(1);
    return true;
  }
  if (state.mode === 'waiting' || state.mode === 'bite') {
    state.mode = 'idle';
    state.bobber.inWater = false;
    for (const f of state.fish) if (f.state === 'curious' || f.state === 'nibble') { f.state = 'swim'; f.pickPatrol(); }
  }
  return false;
}

function landCatch(state, sounds) {
  const fish = state.hookedFish;
  const stats = effectiveStats(state);
  const value = Math.max(1, Math.round(fish.value * stats.valueBonus));
  const entry = { species: fish.species, weight: fish.weight, value, time: state.dayT };
  state.log.push(entry);
  state.coins += value;
  state.dayValue += value;
  state.caughtToday += 1;
  state.lastCatch = entry;
  state.catchT = 0;
  state.mode = 'caught';
  state.hookedFish = null;
  state.tension = 0;
  state.fish = state.fish.filter((f) => f !== fish);
  maintainPopulation(state.fish, state.rng, phaseAt(state.dayT), stats.baitLevel, 9);
  addSplash(state, state.castTarget.x, state.castTarget.y, 8);
  if (sounds) sounds.catchFanfare(fish.species.rarity === 'rare' || fish.species.rarity === 'legendary');
  if (sounds) sounds.coin();
  if (state.dayValue > state.bestDay) {
    state.bestDay = state.dayValue;
    try { localStorage.setItem('tide-tackle-best', String(state.bestDay)); } catch (e) { /* storage unavailable */ }
  }
}

function loseFish(state, sounds, reason) {
  const fish = state.hookedFish;
  if (fish) {
    fish.state = 'fleeing';
    fish.stateT = 0;
    fish.fleeTimer = 1.5;
    fish.runDir = fish.x < 640 ? 1 : -1;
  }
  state.hookedFish = null;
  state.tension = 0;
  state.mode = 'idle';
  state.bobber.inWater = false;
  state.toast = reason === 'snap' ? 'The line snapped! The big one got away…' : 'Slack line — the fish slipped off the hook.';
  state.toastT = 2.5;
  if (sounds) {
    if (reason === 'snap') sounds.lineSnap();
    else sounds.escape();
  }
}

export function endDay(state) {
  state.mode = 'dayend';
  state.bobber.inWater = false;
  state.hookedFish = null;
}

export function update(state, dt, sounds) {
  state.time += dt;
  const stats = effectiveStats(state);
  state.tensionCap = stats.tensionCap;

  // The day ticks on whenever the player is fishing (not on the title screen).
  if (state.mode !== 'title' && state.mode !== 'dayend') {
    state.dayT += dt / DAY_SECONDS;
    if (state.dayT >= 1) {
      state.dayT = 1;
      endDay(state);
      return;
    }
  }
  const phase = phaseAt(state.dayT);
  maintainPopulation(state.fish, state.rng, phase, stats.baitLevel, 9);

  // Aim angle follows the mouse, for the rod.
  const dx = state.aim.x - ANGLER.x;
  const dy = state.aim.y - ANGLER.y;
  state.aimAngle = Math.atan2(dy, dx);

  if (state.mode === 'casting') {
    state.castT += dt / 0.45;
    if (state.castT >= 1) landBobber(state, sounds);
  }

  // Fish AI runs in every fishing mode.
  for (const f of state.fish) {
    f.update(dt, state.bobber, state.dayT, phase, stats.baitLevel, (bitten) => onBite(state, bitten, sounds));
  }

  if (state.mode === 'bite') {
    state.biteT += dt;
    if (state.biteT > 1.1) {
      // Too slow: the fish lets go.
      const biting = state.fish.find((f) => f.state === 'biting');
      if (biting) { biting.state = 'fleeing'; biting.stateT = 0; biting.fleeTimer = 1.2; }
      state.mode = 'waiting';
      state.bobber.dip = 0;
    }
  }

  if (state.mode === 'waiting') {
    // A nibbling fish tugs the bobber down a little.
    const nibbler = state.fish.find((f) => f.state === 'nibble');
    state.bobber.dip = nibbler ? 0.4 + 0.3 * Math.sin(state.time * 9) : 0;
    if (state.rng() < dt * 0.5) addBubbles(state, state.bobber.x, state.bobber.y, 1);
  }

  if (state.mode === 'fight' && state.hookedFish) {
    const fish = state.hookedFish;
    const pull = fish.pullStrength();
    if (state.reeling) {
      // Reeling against a running fish builds tension fast; against a resting one, less.
      state.tension += (REEL.tensionPerSecond * (0.35 + pull) - REEL.tensionRelief * (1 - pull) * 0.4) * dt;
      const reelIn = stats.reelSpeed * (1 - pull * 0.55) * dt;
      // The fish is drawn toward the angler as the line shortens.
      const fx = fish.x - ANGLER.x;
      const fy = fish.y - ANGLER.y;
      const fd = Math.hypot(fx, fy);
      if (fd > 30) {
        fish.x -= (fx / fd) * reelIn;
        fish.y -= (fy / fd) * reelIn * 0.7;
      }
      state.slackT = 0;
      if (state.rng() < dt * 8 && sounds) sounds.reelClick();
    } else {
      state.tension -= REEL.tensionRelief * dt;
      state.slackT += dt;
    }
    state.tension = Math.max(0, state.tension);
    if (state.tension >= state.tensionCap) { loseFish(state, sounds, 'snap'); return; }
    if (state.slackT > REEL.slackEscapeSeconds) { loseFish(state, sounds, 'slack'); return; }
    // Caught: the fish is at the dock.
    const fd = Math.hypot(fish.x - ANGLER.x, fish.y - ANGLER.y);
    if (fd < 90 || fish.stamina <= 0.02 && fd < 200) {
      landCatch(state, sounds);
      return;
    }
    if (state.rng() < dt * 2) addBubbles(state, fish.x, fish.y, 1);
  }

  if (state.mode === 'caught') {
    state.catchT += dt;
  }

  // Particles.
  for (const p of state.splash) {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 420 * dt;
  }
  state.splash = state.splash.filter((p) => p.t < p.life && p.y < WATER_BOTTOM);
  for (const b of state.bubbles) {
    b.t += dt;
    b.y -= 26 * dt;
  }
  state.bubbles = state.bubbles.filter((b) => b.t < b.life);
  for (const r of state.ripples) {
    r.t += dt;
    r.r = 4 + (r.maxR - 4) * (r.t / r.life);
  }
  state.ripples = state.ripples.filter((r) => r.t < r.life);
  if (state.toastT > 0) state.toastT -= dt;
}
