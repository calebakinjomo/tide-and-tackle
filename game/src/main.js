// Tide & Tackle — entry point. Boots the canvas, wires mouse and keyboard,
// runs the loop, and draws the whole scene every frame.

import { VIEW, WATER_TOP, SHOP } from './config.js';
import { SoundBank } from './audio.js';
import { Sky, Water } from './water.js';
import {
  newGameState, startDay, castLine, hookFish, update, endDay,
} from './game.js';
import {
  drawDock, drawAngler, drawLine, drawBobber, drawFish,
  drawHUD, drawTension, drawLog, drawCatchCard, drawTitle, drawDayEnd, roundRect,
} from './render.js';
import { drawShop, shopClick, buyItem } from './shop.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '20261213', 10) || 20261213;
const shot = params.get('shot');

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const sounds = new SoundBank();
const state = newGameState(seed);
const sky = new Sky(state.rng);
const water = new Water();

if (shot) {
  applyShot(state, shot, seed);
} else {
  startDay(state);
  state.mode = 'title';
}

// --- input -----------------------------------------------------------------

function canvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (VIEW.width / rect.width),
    y: (e.clientY - rect.top) * (VIEW.height / rect.height),
  };
}

function inside(b, p) {
  return b && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
}

canvas.addEventListener('mousemove', (e) => {
  const p = canvasPos(e);
  state.aim.x = p.x;
  state.aim.y = p.y;
});

canvas.addEventListener('mousedown', (e) => {
  sounds.ensure();
  const p = canvasPos(e);
  if (inside(state.muteButton, p)) {
    state.muted = !state.muted;
    sounds.setMuted(state.muted);
    return;
  }
  if (state.mode === 'title') {
    startDay(state);
    return;
  }
  if (state.mode === 'dayend') {
    startDay(state);
    return;
  }
  if (state.mode === 'shop') {
    const result = shopClick(state, p.x, p.y, sounds);
    if (result === 'close') state.mode = state.prevMode;
    else if (result === 'broke') { state.toast = 'Not enough coins — catch more fish first.'; state.toastT = 2; }
    return;
  }
  if (inside(state.shopButton, p)) {
    state.prevMode = state.mode;
    state.mode = 'shop';
    return;
  }
  if (state.mode === 'caught') {
    state.mode = 'idle';
    state.lastCatch = null;
    return;
  }
  if (state.mode === 'idle') {
    state.reeling = false;
    castLine(state, sounds);
    return;
  }
  if (state.mode === 'waiting' || state.mode === 'bite') {
    hookFish(state, sounds);
    return;
  }
  if (state.mode === 'fight') {
    state.reeling = true;
  }
});

window.addEventListener('mouseup', () => {
  if (state.mode === 'fight') state.reeling = false;
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    sounds.ensure();
    if (state.mode === 'title' || state.mode === 'dayend') { startDay(state); return; }
    if (state.mode === 'idle') { castLine(state, sounds); return; }
    if (state.mode === 'waiting' || state.mode === 'bite') { hookFish(state, sounds); return; }
    if (state.mode === 'fight') { state.reeling = true; return; }
    if (state.mode === 'caught') { state.mode = 'idle'; state.lastCatch = null; }
  }
  if (e.code === 'KeyB') {
    if (state.mode === 'shop') state.mode = state.prevMode;
    else if (state.mode !== 'title' && state.mode !== 'dayend') {
      state.prevMode = state.mode;
      state.mode = 'shop';
    }
  }
  if (e.code === 'Escape' && state.mode === 'shop') state.mode = state.prevMode;
  if (e.code === 'KeyM') {
    state.muted = !state.muted;
    sounds.setMuted(state.muted);
  }
  if (state.mode === 'shop' && /^Digit[1-5]$/.test(e.code)) {
    const item = SHOP[parseInt(e.code.slice(5), 10) - 1];
    if (item) {
      const result = buyItem(state, item, sounds);
      if (!result.ok && result.reason === 'broke') {
        state.toast = 'Not enough coins — catch more fish first.';
        state.toastT = 2;
      }
    }
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'Space' && state.mode === 'fight') state.reeling = false;
});

// --- drawing ---------------------------------------------------------------

function drawParticles() {
  for (const r of state.ripples) {
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 * (1 - r.t / r.life)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const b of state.bubbles) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (const p of state.splash) {
    ctx.fillRect(p.x, p.y, 2.5, 2.5);
  }
}

function drawToast() {
  if (state.toastT <= 0 || !state.toast) return;
  ctx.font = '600 16px "Trebuchet MS", sans-serif';
  const w = ctx.measureText(state.toast).width;
  ctx.fillStyle = 'rgba(16, 28, 40, 0.7)';
  roundRect(ctx, VIEW.width / 2 - w / 2 - 16, VIEW.height - 78, w + 32, 32, 8);
  ctx.fill();
  ctx.fillStyle = '#f7c873';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.toast, VIEW.width / 2, VIEW.height - 61);
  ctx.textAlign = 'left';
}

function draw() {
  sky.draw(ctx, state.dayT, state.time);
  water.draw(ctx, state.dayT);
  drawDock(ctx, state.time);

  // Fish swim under the water; deeper ones are dimmer, drawn first.
  const sorted = state.fish.slice().sort((a, b) => a.y - b.y);
  for (const f of sorted) drawFish(ctx, f, state.time);

  // The angler stands on the dock; the rod tip anchors the line.
  const rodTip = drawAngler(ctx, state.aimAngle, state.reeling, state.time);
  if (state.mode === 'casting') {
    // The line flies: interpolate from rod tip to the landing spot.
    const k = state.castT;
    const bx = rodTip.x + (state.castTarget.x - rodTip.x) * k;
    const by = rodTip.y + (state.castTarget.y - rodTip.y) * k - Math.sin(k * Math.PI) * 90;
    drawLine(ctx, rodTip, { x: bx, y: by }, 0.2, 0);
    drawBobber(ctx, bx, by, false, state.time);
  } else if (state.mode === 'waiting' || state.mode === 'bite') {
    drawLine(ctx, rodTip, state.bobber, 0.25, 0);
    drawBobber(ctx, state.bobber.x, state.bobber.y + state.bobber.dip * 4, state.bobber.dip > 0, state.time);
    if (state.mode === 'bite') {
      ctx.font = '800 34px "Trebuchet MS", sans-serif';
      ctx.fillStyle = '#ffd94a';
      ctx.textAlign = 'center';
      ctx.fillText('!  BITE — CLICK NOW  !', VIEW.width / 2, 150);
      ctx.textAlign = 'left';
    }
  } else if (state.mode === 'fight' && state.hookedFish) {
    const f = state.hookedFish;
    drawLine(ctx, rodTip, { x: f.x, y: f.y }, 0.08, state.tension / state.tensionCap);
  }

  drawParticles();
  drawHUD(ctx, state);
  if (state.mode !== 'title' && state.mode !== 'dayend' && state.mode !== 'shop') {
    drawLog(ctx, state);
  }
  drawTension(ctx, state);
  if (state.mode === 'caught') drawCatchCard(ctx, state);
  if (state.mode === 'shop') drawShop(ctx, state);
  if (state.mode === 'title') drawTitle(ctx, state);
  if (state.mode === 'dayend') drawDayEnd(ctx, state);
  drawToast();
}

// --- loop ------------------------------------------------------------------

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  sky.update(dt);
  water.update(dt);
  if (state.mode !== 'shop') update(state, dt, sounds);
  else update(state, 0, sounds);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
