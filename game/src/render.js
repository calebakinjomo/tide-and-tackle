// Tide & Tackle — everything the player sees: the dock, the angler, the rod,
// the line, the fish under the water, and every panel of the interface.

import { VIEW, WATER_TOP, WATER_BOTTOM, ANGLER, RARITY_STYLE, formatWeight, clockLabel, phaseAt } from './config.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align, weight) {
  ctx.font = `${weight || 600} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// --- the dock and the angler -----------------------------------------------

export function drawDock(ctx, time) {
  // Wooden planks running out from the left bank, with posts and rope.
  ctx.fillStyle = '#8a6a48';
  ctx.fillRect(0, 252, 420, 16);
  ctx.fillStyle = '#a07d55';
  for (let i = 0; i < 7; i++) {
    ctx.fillRect(8 + i * 60, 252, 52, 16);
    ctx.strokeStyle = 'rgba(60, 40, 20, 0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(8 + i * 60, 252, 52, 16);
  }
  ctx.fillStyle = '#6b4e33';
  ctx.fillRect(30, 268, 12, 34);
  ctx.fillRect(390, 268, 12, 34);
  // A coiled rope and a bait bucket, for harbour flavour.
  ctx.strokeStyle = '#c9b18a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(96, 258, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(96, 258, 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#7a7f85';
  ctx.fillRect(150, 240, 26, 22);
  ctx.fillStyle = '#5d6166';
  ctx.fillRect(150, 240, 26, 5);
  // A little flag on the dock post, fluttering.
  const wave = Math.sin(time * 3) * 3;
  ctx.fillStyle = '#d97a52';
  ctx.beginPath();
  ctx.moveTo(396, 236);
  ctx.lineTo(424, 241 + wave);
  ctx.lineTo(396, 248);
  ctx.closePath();
  ctx.fill();
}

export function drawAngler(ctx, aimAngle, reeling, time) {
  const { x, y } = ANGLER;
  const bob = reeling ? Math.sin(time * 14) * 1.5 : Math.sin(time * 1.6) * 1;
  // Legs and boots on the dock.
  ctx.strokeStyle = '#3d4450';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 18);
  ctx.lineTo(x - 8, y + 44);
  ctx.moveTo(x + 8, y + 18);
  ctx.lineTo(x + 12, y + 44);
  ctx.stroke();
  // Body: a warm ochre jacket.
  ctx.fillStyle = '#c98f3d';
  roundRect(ctx, x - 16, y - 6 + bob, 34, 34, 9);
  ctx.fill();
  ctx.fillStyle = '#8a5a20';
  ctx.fillRect(x - 16, y + 12 + bob, 34, 5);
  // Head, cap and a contented face turned toward the water.
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(x + 2, y - 16 + bob, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a6b3a';
  ctx.beginPath();
  ctx.arc(x + 2, y - 19 + bob, 12, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 10, y - 20 + bob, 26, 5);
  ctx.fillStyle = '#2d2d2d';
  ctx.beginPath();
  ctx.arc(x + 8, y - 17 + bob, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // The rod: a long taper from the hands toward the aim point.
  const tipX = x + 26 + Math.cos(aimAngle) * 150;
  const tipY = y - 2 + bob + Math.sin(aimAngle) * 150;
  ctx.strokeStyle = '#5a3d24';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 4 + bob);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 4 + bob);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();
  // Reel on the rod.
  ctx.fillStyle = '#c0c0c0';
  ctx.beginPath();
  ctx.arc(x + 22, y + 10 + bob, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#888';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  return { x: tipX, y: tipY };
}

// --- the line, the bobber and the fish -------------------------------------

export function drawLine(ctx, tip, end, slack, tension01) {
  // A taut line is straight; a slack one sags in a curve.
  const midX = (tip.x + end.x) / 2;
  const midY = (tip.y + end.y) / 2 + slack * 60;
  ctx.strokeStyle = tension01 > 0.8 ? '#ff5a4a' : 'rgba(240, 240, 230, 0.9)';
  ctx.lineWidth = tension01 > 0.8 ? 2.5 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(midX, midY, end.x, end.y);
  ctx.stroke();
}

export function drawBobber(ctx, x, y, dipping, time) {
  const dip = dipping ? 5 + Math.sin(time * 18) * 2 : 0;
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.arc(x, y + dip, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d94040';
  ctx.beginPath();
  ctx.arc(x, y - 3 + dip, 7, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y + dip, 7, 0, Math.PI * 2);
  ctx.stroke();
}

// Darken (negative amt) or lighten a #rrggbb colour, for dorsal shading.
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amt));
  return `rgb(${r},${g},${b})`;
}

export function drawFish(ctx, fish, time) {
  const s = fish.species;
  const eel = s.id === 'eel';
  const size = s.size * (0.8 + (fish.weight / s.maxW) * 0.5);
  // The eel is a long thin ribbon, not a perch-shaped body.
  const w = size * (eel ? 3.4 : 2.2);
  const h = size * (eel ? 0.5 : 1);
  const vis = fish.visibility ? fish.visibility() : 1;
  ctx.save();
  ctx.globalAlpha = 0.45 + 0.55 * vis;
  ctx.translate(fish.x, fish.y);
  ctx.scale(fish.dir, 1);
  // The shadow the fish throws on the water above it.
  ctx.fillStyle = 'rgba(10, 30, 45, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, -fish.y + WATER_TOP + 8, w * 0.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tail, wagging: forked for most fish, long and flowing for the koi,
  // a thin rippling ribbon for the eel.
  const wag = Math.sin(fish.tailPhase) * 0.35;
  ctx.fillStyle = s.color;
  ctx.beginPath();
  if (s.id === 'koi') {
    ctx.moveTo(-w * 0.38, 0);
    ctx.quadraticCurveTo(-w * 0.72, -h * 0.75 + wag * h, -w * 0.98, -h * 0.5 + wag * h);
    ctx.quadraticCurveTo(-w * 0.82, 0, -w * 0.98, h * 0.5 + wag * h);
    ctx.quadraticCurveTo(-w * 0.72, h * 0.75 + wag * h, -w * 0.38, 0);
  } else if (eel) {
    ctx.moveTo(-w * 0.42, 0);
    ctx.quadraticCurveTo(-w * 0.55, -h * 1.1 + wag * h * 2, -w * 0.5, h * 0.4 + wag * h);
    ctx.quadraticCurveTo(-w * 0.58, h * 0.3, -w * 0.42, 0);
  } else {
    ctx.moveTo(-w * 0.40, 0);
    ctx.lineTo(-w * 0.72, -h * 0.62 + wag * h);
    ctx.lineTo(-w * 0.60, 0);
    ctx.lineTo(-w * 0.72, h * 0.62 + wag * h);
  }
  ctx.closePath();
  ctx.fill();
  // Body: a vertical gradient, dark back on top fading to the pale belly,
  // so the fish reads as round instead of flat.
  const bodyGrad = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.5);
  bodyGrad.addColorStop(0, shade(s.color, -38));
  bodyGrad.addColorStop(0.55, s.color);
  bodyGrad.addColorStop(1, s.belly);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly highlight (not on the eel, whose whole body is the gradient).
  if (!eel) {
    ctx.fillStyle = s.belly;
    ctx.globalAlpha = (0.45 + 0.55 * vis) * 0.55;
    ctx.beginPath();
    ctx.ellipse(2, h * 0.18, w * 0.38, h * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.45 + 0.55 * vis;
  }
  // Species markings: stripes for perch and trout, whiskers for the catfish.
  if (s.id === 'perch' || s.id === 'trout') {
    ctx.strokeStyle = 'rgba(40, 40, 30, 0.45)';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * w * 0.16 - 4, -h * 0.32);
      ctx.lineTo(i * w * 0.16 + 2, h * 0.28);
      ctx.stroke();
    }
  }
  if (s.id === 'trout') {
    ctx.strokeStyle = 'rgba(230, 110, 140, 0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-w * 0.4, 0);
    ctx.lineTo(w * 0.38, 0);
    ctx.stroke();
  }
  if (s.id === 'catfish') {
    ctx.strokeStyle = 'rgba(230, 230, 220, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.42, -2);
    ctx.quadraticCurveTo(w * 0.62, -8, w * 0.72, -4);
    ctx.moveTo(w * 0.42, 2);
    ctx.quadraticCurveTo(w * 0.62, 8, w * 0.72, 4);
    ctx.stroke();
  }
  if (s.id === 'koi') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.ellipse(-w * 0.1, -h * 0.15, w * 0.16, h * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (s.id === 'boot') {
    ctx.fillStyle = '#3d2f22';
    ctx.fillRect(-w * 0.3, -h * 0.5, w * 0.2, h * 0.7);
  }
  // Dorsal fin: tall and swept for most fish, a low ridge along the eel's back.
  ctx.fillStyle = shade(s.color, -22);
  ctx.beginPath();
  if (eel) {
    ctx.moveTo(-w * 0.35, -h * 0.42);
    ctx.quadraticCurveTo(0, -h * 0.85, w * 0.4, -h * 0.42);
    ctx.quadraticCurveTo(0, -h * 0.55, -w * 0.35, -h * 0.42);
  } else {
    ctx.moveTo(-w * 0.05, -h * 0.42);
    ctx.quadraticCurveTo(w * 0.1, -h * 0.85, w * 0.22, -h * 0.4);
  }
  ctx.closePath();
  ctx.fill();
  // Pectoral fin, tucked under the gill (not on the eel).
  if (!eel) {
    ctx.fillStyle = shade(s.color, -30);
    ctx.beginPath();
    ctx.moveTo(w * 0.02, h * 0.28);
    ctx.quadraticCurveTo(w * 0.2, h * 0.78, w * 0.34, h * 0.52);
    ctx.quadraticCurveTo(w * 0.18, h * 0.38, w * 0.02, h * 0.28);
    ctx.closePath();
    ctx.fill();
  }
  // Gill curve behind the eye, and scale arcs on the bigger fish.
  ctx.strokeStyle = 'rgba(20, 30, 40, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(w * 0.16, 0, h * 0.3, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.stroke();
  if (size >= 24 && !eel) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.20)';
    ctx.lineWidth = 1;
    for (let r = -1; r <= 0; r++) {
      for (let i = -2; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(i * w * 0.16, r * h * 0.18, 4.5, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
    }
  }
  // Eye.
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(w * 0.32, -h * 0.1, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(w * 0.33, -h * 0.14, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// --- interface: HUD, log, shop, cards --------------------------------------

export function drawHUD(ctx, state) {
  // Top bar: coins, clock, day, catches.
  ctx.fillStyle = 'rgba(16, 28, 40, 0.55)';
  roundRect(ctx, 12, 10, 420, 46, 10);
  ctx.fill();
  text(ctx, '🪙', 30, 34, 22, '#f7c873', 'left');
  text(ctx, `${state.coins} coins`, 58, 34, 20, '#fff');
  text(ctx, '🕐 ' + clockLabel(state.dayT), 190, 34, 18, '#dceaf2');
  text(ctx, '🐟 ' + state.caughtToday + ' caught', 300, 34, 18, '#dceaf2');
  // Day progress bar under the top bar.
  ctx.fillStyle = 'rgba(16, 28, 40, 0.45)';
  roundRect(ctx, 12, 62, 420, 8, 4);
  ctx.fill();
  const phase = phaseAt(state.dayT);
  ctx.fillStyle = '#f7c873';
  roundRect(ctx, 12, 62, 420 * state.dayT, 8, 4);
  ctx.fill();
  text(ctx, phase.label + '  ·  ' + phase.clock + ' — 18:00', 446, 66, 13, 'rgba(255,255,255,0.85)');

  // Hint line, bottom-left.
  const hint = state.mode === 'title' ? 'Click anywhere to start fishing'
    : state.mode === 'idle' ? 'Move the mouse to aim, click to cast  ·  B opens the shop'
    : state.mode === 'waiting' ? 'Watch the bobber… a fish is coming. Click when it bites!'
    : state.mode === 'fight' ? 'HOLD mouse or SPACE to reel — ease off when the line glows red!'
    : state.mode === 'shop' ? 'Buy gear with your coins — it changes how you fish. Esc to close'
    : '';
  if (hint) {
    ctx.fillStyle = 'rgba(16, 28, 40, 0.5)';
    const w = ctx.measureText(hint).width;
    roundRect(ctx, 12, VIEW.height - 38, w + 220, 26, 8);
    ctx.fill();
    text(ctx, hint, 24, VIEW.height - 25, 14, '#eaf2f7');
  }

  // Shop button, top-right.
  ctx.fillStyle = 'rgba(16, 28, 40, 0.55)';
  roundRect(ctx, VIEW.width - 190, 10, 178, 46, 10);
  ctx.fill();
  text(ctx, '🛒 Dock Shop  [B]', VIEW.width - 100, 34, 18, '#fff', 'center');
  state.shopButton = { x: VIEW.width - 190, y: 10, w: 178, h: 46 };

  // Sound toggle, bottom-right.
  ctx.fillStyle = 'rgba(16, 28, 40, 0.5)';
  roundRect(ctx, VIEW.width - 52, VIEW.height - 42, 40, 30, 8);
  ctx.fill();
  text(ctx, state.muted ? '🔇' : '🔊', VIEW.width - 32, VIEW.height - 26, 16, '#fff', 'center');
  state.muteButton = { x: VIEW.width - 52, y: VIEW.height - 42, w: 40, h: 30 };
}

export function drawTension(ctx, state) {
  if (state.mode !== 'fight' || !state.hookedFish) return;
  const cap = state.tensionCap;
  const frac = Math.min(1, state.tension / cap);
  const x = VIEW.width / 2 - 160;
  const y = 84;
  ctx.fillStyle = 'rgba(16, 28, 40, 0.6)';
  roundRect(ctx, x - 8, y - 8, 336, 58, 10);
  ctx.fill();
  text(ctx, 'LINE TENSION', x + 160, y + 2, 13, '#dceaf2', 'center', 700);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, x, y + 12, 320, 10, 5);
  ctx.fill();
  const col = frac < 0.55 ? '#8fd694' : frac < 0.8 ? '#f7c873' : '#ff5a4a';
  ctx.fillStyle = col;
  roundRect(ctx, x, y + 12, 320 * frac, 10, 5);
  ctx.fill();
  // The fish's stamina, draining as it tires.
  const st = state.hookedFish.stamina;
  text(ctx, `🐟 ${state.hookedFish.species.name}  ·  stamina `, x, y + 34, 12, '#dceaf2');
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, x + 150, y + 29, 170, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#7fb8f2';
  roundRect(ctx, x + 150, y + 29, 170 * st, 8, 4);
  ctx.fill();
  if (frac > 0.8) {
    text(ctx, '⚠ EASE OFF — THE LINE WILL SNAP!', VIEW.width / 2, y + 68, 16, '#ff8a7a', 'center', 800);
  }
}

export function drawLog(ctx, state) {
  // The day's catch log: right side, every fish and what it was worth.
  const x = VIEW.width - 288;
  const y = 66;
  const h = 250;
  ctx.fillStyle = 'rgba(16, 28, 40, 0.62)';
  roundRect(ctx, x, y, 276, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, 276, h, 12);
  ctx.stroke();
  text(ctx, '📋 TODAY’S CATCH LOG', x + 16, y + 22, 15, '#f7c873', 'left', 700);
  text(ctx, `${state.log.length} fish  ·  ${state.dayValue} coins`, x + 16, y + 44, 13, '#dceaf2');
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 58);
  ctx.lineTo(x + 264, y + 58);
  ctx.stroke();
  if (state.log.length === 0) {
    text(ctx, 'Nothing yet —', x + 16, y + 84, 14, '#9fb4c0');
    text(ctx, 'the bay is waiting.', x + 16, y + 104, 14, '#9fb4c0');
  } else {
    const rows = state.log.slice(-7);
    rows.forEach((entry, i) => {
      const ry = y + 80 + i * 24;
      const style = RARITY_STYLE[entry.species.rarity];
      ctx.fillStyle = style.color;
      ctx.beginPath();
      ctx.arc(x + 22, ry, 4, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, entry.species.name, x + 34, ry, 14, '#fff');
      text(ctx, formatWeight(entry.weight), x + 170, ry, 13, '#b8c8d2');
      text(ctx, `+${entry.value} 🪙`, x + 264, ry, 13, '#f7c873', 'right');
    });
  }
  text(ctx, `Day total: ${state.dayValue} coins`, x + 16, y + h - 16, 14, '#f7c873', 'left', 700);
}

export function drawCatchCard(ctx, state) {
  const c = state.lastCatch;
  if (!c) return;
  const x = VIEW.width / 2 - 220;
  const y = 150;
  ctx.fillStyle = 'rgba(16, 28, 40, 0.82)';
  roundRect(ctx, x, y, 440, 210, 16);
  ctx.fill();
  ctx.strokeStyle = '#f7c873';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, 440, 210, 16);
  ctx.stroke();
  text(ctx, '🎣 CAUGHT!', x + 220, y + 34, 26, '#f7c873', 'center', 800);
  const style = RARITY_STYLE[c.species.rarity];
  text(ctx, c.species.name, x + 220, y + 72, 24, '#fff', 'center', 700);
  text(ctx, style.label + '  ·  ' + formatWeight(c.weight), x + 220, y + 100, 16, style.color, 'center');
  text(ctx, '“' + c.species.blurb + '”', x + 220, y + 126, 14, '#b8c8d2', 'center');
  text(ctx, `Worth ${c.value} coins`, x + 220, y + 158, 20, '#f7c873', 'center', 700);
  text(ctx, 'Click to keep fishing', x + 220, y + 188, 13, '#9fb4c0', 'center');
}

export function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(10, 22, 34, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'TIDE & TACKLE', VIEW.width / 2, 190, 64, '#fff', 'center', 800);
  text(ctx, '— dawn on Gullrock Bay —', VIEW.width / 2, 240, 22, '#f7c873', 'center');
  text(ctx, 'Cast your line. Read the bite. Bring them in before the line snaps.', VIEW.width / 2, 292, 18, '#eaf2f7', 'center');
  text(ctx, 'Eight species swim the bay — the Golden Koi only feeds at dawn and dusk.', VIEW.width / 2, 320, 15, '#c8d8e2', 'center');
  ctx.fillStyle = '#f7c873';
  roundRect(ctx, VIEW.width / 2 - 150, 360, 300, 56, 12);
  ctx.fill();
  text(ctx, 'START FISHING', VIEW.width / 2, 389, 22, '#2d2110', 'center', 800);
  text(ctx, 'Mouse to aim · Click to cast · Hold to reel · B for the shop · M to mute', VIEW.width / 2, 452, 14, '#dceaf2', 'center');
  if (state.bestDay > 0) {
    text(ctx, `Best day so far: ${state.bestDay} coins`, VIEW.width / 2, 486, 15, '#f7c873', 'center', 700);
  }
}

export function drawDayEnd(ctx, state) {
  ctx.fillStyle = 'rgba(10, 22, 34, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const x = VIEW.width / 2 - 260;
  const y = 170;
  ctx.fillStyle = 'rgba(16, 28, 40, 0.88)';
  roundRect(ctx, x, y, 520, 300, 16);
  ctx.fill();
  ctx.strokeStyle = '#f7c873';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, 520, 300, 16);
  ctx.stroke();
  text(ctx, '🌅 THE DAY IS DONE', x + 260, y + 40, 26, '#f7c873', 'center', 800);
  text(ctx, `You caught ${state.caughtToday} fish.`, x + 260, y + 84, 18, '#fff', 'center');
  text(ctx, `The day was worth ${state.dayValue} coins.`, x + 260, y + 116, 22, '#f7c873', 'center', 700);
  const best = state.log.slice().sort((a, b) => b.value - a.value)[0];
  if (best) {
    text(ctx, `Best catch: ${best.species.name} — ${formatWeight(best.weight)}, ${best.value} coins.`, x + 260, y + 152, 15, '#dceaf2', 'center');
  }
  text(ctx, state.dayValue > state.bestDay ? 'A new best day on Gullrock Bay!' : `Best day: ${state.bestDay} coins.`, x + 260, y + 184, 15, '#c8d8e2', 'center');
  ctx.fillStyle = '#f7c873';
  roundRect(ctx, x + 110, y + 214, 300, 52, 12);
  ctx.fill();
  text(ctx, 'FISH ANOTHER DAY', x + 260, y + 241, 20, '#2d2110', 'center', 800);
}

