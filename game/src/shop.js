// Tide & Tackle — the dockside shop.
// Gear you buy here changes how the game plays: longer casts, stronger line,
// faster reels, better bait, luckier catches. Coins come only from fish.

import { VIEW, SHOP, shopCost } from './config.js';
import { roundRect } from './render.js';

export function shopLevel(state, id) {
  return state.upgrades[id] || 0;
}

export function canAfford(state, item) {
  const level = shopLevel(state, item.id);
  if (level >= item.max) return false;
  return state.coins >= shopCost(item, level);
}

export function buyItem(state, item, sounds) {
  const level = shopLevel(state, item.id);
  if (level >= item.max) return { ok: false, reason: 'maxed' };
  const cost = shopCost(item, level);
  if (state.coins < cost) return { ok: false, reason: 'broke' };
  state.coins -= cost;
  state.upgrades[item.id] = level + 1;
  if (sounds) sounds.buy();
  return { ok: true, cost, level: level + 1 };
}

// Effective stats, after upgrades. game.js reads these every frame.
export function effectiveStats(state) {
  const rod = shopLevel(state, 'rod');
  const line = shopLevel(state, 'line');
  const reel = shopLevel(state, 'reel');
  const bait = shopLevel(state, 'bait');
  const charm = shopLevel(state, 'charm');
  return {
    castMax: 620 * (1 + rod * 0.25),
    tensionCap: 100 + line * 30,
    reelSpeed: 95 * (1 + reel * 0.25),
    baitLevel: bait,
    valueBonus: 1 + charm * 0.15,
  };
}

export function drawShop(ctx, state) {
  // Dim the bay behind the shop, then lay out the five items as cards.
  ctx.fillStyle = 'rgba(8, 18, 30, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const panel = { x: 190, y: 70, w: 900, h: 560 };
  ctx.fillStyle = 'rgba(20, 34, 48, 0.94)';
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 18);
  ctx.fill();
  ctx.strokeStyle = '#f7c873';
  ctx.lineWidth = 2;
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 18);
  ctx.stroke();

  ctx.font = '800 30px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#f7c873';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🛒  Dock Shop', panel.x + 28, panel.y + 38);
  ctx.font = '600 18px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'right';
  ctx.fillText(`🪙 ${state.coins} coins`, panel.x + panel.w - 58, panel.y + 38);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#b8c8d2';
  ctx.font = '400 15px "Trebuchet MS", sans-serif';
  ctx.fillText('Old Marla sells honest gear. What you buy changes how you fish.', panel.x + 28, panel.y + 68);

  state.shopButtons = [];
  SHOP.forEach((item, i) => {
    const level = shopLevel(state, item.id);
    const maxed = level >= item.max;
    const cost = maxed ? 0 : shopCost(item, level);
    const afford = !maxed && state.coins >= cost;
    const y = panel.y + 96 + i * 88;
    const card = { x: panel.x + 24, y, w: panel.w - 48, h: 76 };
    ctx.fillStyle = afford ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.04)';
    roundRect(ctx, card.x, card.y, card.w, card.h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    roundRect(ctx, card.x, card.y, card.w, card.h, 10);
    ctx.stroke();

    // A gold badge with the item's initials (renders the same everywhere,
    // unlike emoji, which headless renderers draw as faint outlines).
    ctx.fillStyle = '#f7c873';
    ctx.beginPath();
    ctx.arc(card.x + 32, card.y + 38, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '700 13px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#2d2110';
    ctx.textAlign = 'center';
    ctx.fillText(item.badge, card.x + 32, card.y + 39);
    ctx.textAlign = 'left';
    ctx.font = '700 19px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(item.name, card.x + 62, card.y + 26);
    ctx.font = '400 14px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#b8c8d2';
    ctx.fillText(item.desc, card.x + 62, card.y + 50);
    // Level pips.
    for (let p = 0; p < item.max; p++) {
      ctx.fillStyle = p < level ? '#f7c873' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(card.x + 70 + p * 20, card.y + 66, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Buy button on the right of the card.
    const btn = { x: card.x + card.w - 150, y: card.y + 18, w: 130, h: 40 };
    ctx.fillStyle = maxed ? 'rgba(255,255,255,0.15)' : afford ? '#f7c873' : 'rgba(255,255,255,0.12)';
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 8);
    ctx.fill();
    ctx.font = '700 15px "Trebuchet MS", sans-serif';
    ctx.fillStyle = maxed ? '#9fb4c0' : afford ? '#2d2110' : '#c8d8e2';
    ctx.textAlign = 'center';
    ctx.fillText(maxed ? 'MAXED OUT' : `BUY · ${cost} 🪙`, btn.x + btn.w / 2, btn.y + 21);
    ctx.textAlign = 'left';
    state.shopButtons.push({ ...btn, item });
  });

  ctx.font = '400 14px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#9fb4c0';
  ctx.fillText('Click a BUY button or press 1–5.  Esc or B closes the shop.', panel.x + 28, panel.y + panel.h - 18);
  state.shopClose = { x: panel.x + panel.w - 46, y: panel.y + 12, w: 30, h: 30 };
  ctx.font = '700 18px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.fillText('✕', state.shopClose.x + 15, state.shopClose.y + 16);
  ctx.textAlign = 'left';
}

// Click handling for the shop: returns true when a click landed on the shop.
export function shopClick(state, mx, my, sounds) {
  if (state.shopClose && mx >= state.shopClose.x && mx <= state.shopClose.x + state.shopClose.w
    && my >= state.shopClose.y && my <= state.shopClose.y + state.shopClose.h) {
    return 'close';
  }
  for (const btn of state.shopButtons || []) {
    if (mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h) {
      const result = buyItem(state, btn.item, sounds);
      return result.ok ? 'bought' : result.reason;
    }
  }
  return null;
}
