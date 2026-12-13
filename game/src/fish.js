// Tide & Tackle — the fish of Gullrock Bay.
// Each fish swims its own patrol, watches the bobber, and fights its own way.

import { WATER_TOP, WATER_BOTTOM, SPECIES, pickFromPool, speciesForPhase } from './config.js';

// Seeded RNG (mulberry32) so staged screenshots are reproducible.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Fish {
  constructor(species, rng, x, y) {
    this.species = species;
    this.rng = rng;
    // Weight rolls between the species' min and max; value scales with it.
    const w01 = rng();
    this.weight = species.minW + (species.maxW - species.minW) * w01;
    this.value = Math.max(1, Math.round(species.value * (0.7 + w01 * 0.9)));
    this.x = x;
    this.y = y;
    this.dir = rng() < 0.5 ? -1 : 1;
    this.speed = 14 + rng() * 26 + species.fight * 30;
    this.depth = y;
    this.state = 'swim';       // swim | curious | nibble | hooked | fleeing
    this.stateT = 0;
    this.nibbles = 0;
    this.targetX = x;
    this.targetY = y;
    this.wobble = rng() * Math.PI * 2;
    this.tailPhase = rng() * Math.PI * 2;
    this.runDir = 1;
    this.stamina = 1;          // drains while hooked; at 0 the fish tires
    this.fleeTimer = 0;
    this.biteAt = 0;
  }

  // Pick a new patrol point inside this species' depth band.
  pickPatrol() {
    const [d0, d1] = this.species.depth;
    const depth = d0 + this.rng() * (d1 - d0);
    this.targetY = WATER_TOP + 30 + depth * (WATER_BOTTOM - WATER_TOP - 70);
    this.targetX = 120 + this.rng() * 1040;
  }

  update(dt, bobber, dayT, phase, baitLevel, onBite) {
    this.stateT += dt;
    this.tailPhase += dt * (this.state === 'hooked' ? 22 : 9);
    this.wobble += dt * 2;

    if (this.state === 'swim') {
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 12) this.pickPatrol();
      else {
        const sp = this.speed * (0.7 + 0.3 * Math.sin(this.wobble));
        this.x += (dx / dist) * sp * dt;
        this.y += (dy / dist) * sp * dt * 0.6;
        this.dir = dx >= 0 ? 1 : -1;
      }
      // A bobber in the water draws nearby fish in.
      if (bobber && bobber.inWater) {
        const bd = Math.hypot(bobber.x - this.x, bobber.y - this.y);
        const lureRange = 170 + baitLevel * 40;
        if (bd < lureRange && this.species.active.includes(phase.id)) {
          this.state = 'curious';
          this.stateT = 0;
        }
      }
    } else if (this.state === 'curious') {
      // Circle in, cautious, then commit to a nibble.
      const dx = bobber.x - this.x;
      const dy = bobber.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 26) {
        this.x += (dx / dist) * this.speed * 1.6 * dt;
        this.y += (dy / dist) * this.speed * 1.2 * dt;
        this.dir = dx >= 0 ? 1 : -1;
      } else if (this.stateT > 0.5 + this.rng() * 0.8) {
        this.state = 'nibble';
        this.stateT = 0;
        this.nibbles = 0;
        this.biteAt = 0.7 + this.rng() * 1.4;
      }
      if (!bobber.inWater) { this.state = 'swim'; this.pickPatrol(); }
    } else if (this.state === 'nibble') {
      // Small tugs on the bobber; after a few, the fish commits and bites.
      this.nibbles = Math.floor(this.stateT / this.biteAt * 3) + 1;
      if (this.stateT >= this.biteAt) {
        this.state = 'biting';
        this.stateT = 0;
        if (onBite) onBite(this);
      }
      if (!bobber.inWater) { this.state = 'swim'; this.pickPatrol(); }
    } else if (this.state === 'biting') {
      // A short window: hook it now or it lets go and sulks off.
      if (this.stateT > 1.1) {
        this.state = 'fleeing';
        this.stateT = 0;
        this.fleeTimer = 1.2;
        this.runDir = this.x < 640 ? 1 : -1;
      }
    } else if (this.state === 'fleeing') {
      this.x += this.runDir * this.speed * 3.2 * dt;
      this.y += Math.sin(this.wobble * 2) * 20 * dt;
      if (this.stateT > this.fleeTimer || this.x < 60 || this.x > 1230) {
        this.state = 'swim';
        this.pickPatrol();
      }
    } else if (this.state === 'hooked') {
      // The fight: bursts of running, dives and rests. Stamina drains.
      this.stamina = Math.max(0, this.stamina - dt * 0.045 * (0.5 + this.species.fight));
      const run = this.stateT % 2.4 < 1.3;
      if (run) {
        this.x += this.runDir * (60 + this.species.fight * 150) * dt;
        this.y += Math.sin(this.wobble * 3) * 45 * dt;
      }
      if (this.stateT > 2.4) {
        this.stateT = 0;
        this.runDir = this.rng() < 0.5 ? -1 : 1;
        if (this.rng() < 0.4) this.runDir = this.x < 640 ? 1 : -1;
      }
      this.x = Math.max(70, Math.min(1230, this.x));
      this.y = Math.max(WATER_TOP + 24, Math.min(WATER_BOTTOM - 20, this.y));
    }
  }

  // How hard this fish is pulling right now (0..1): runs pull, rests don't.
  pullStrength() {
    if (this.state !== 'hooked') return 0;
    const running = this.stateT % 2.4 < 1.3;
    return running ? 0.45 + this.species.fight * 0.55 : 0.12;
  }

  // A fish near the surface shows a dark shadow from above; deeper fish fade.
  visibility() {
    const depth01 = (this.y - WATER_TOP) / (WATER_BOTTOM - WATER_TOP);
    return 1 - depth01 * 0.55;
  }
}

// Keep a lively bay: spawn fish up to the population cap, biased to the phase.
export function maintainPopulation(fish, rng, phase, baitLevel, cap) {
  const active = SPECIES.filter((s) => s.active.includes(phase.id));
  while (fish.length < cap) {
    const pool = speciesForPhase(phase.id, baitLevel);
    const species = pickFromPool(pool, rng);
    const [d0, d1] = species.depth;
    const depth = d0 + rng() * (d1 - d0);
    const f = new Fish(species, rng, 120 + rng() * 1040, WATER_TOP + 30 + depth * (WATER_BOTTOM - WATER_TOP - 70));
    f.pickPatrol();
    fish.push(f);
  }
  return fish;
}
