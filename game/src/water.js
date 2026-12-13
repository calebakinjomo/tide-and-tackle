// Tide & Tackle — the world behind the game: sky, sun, headland, water.
// The palette follows the time of day, so dawn, noon and dusk each feel distinct.

import { VIEW, WATER_TOP, WATER_BOTTOM, phaseAt } from './config.js';

export class Sky {
  constructor(rng) {
    this.clouds = [];
    for (let i = 0; i < 7; i++) {
      this.clouds.push({
        x: rng() * VIEW.width,
        y: 30 + rng() * 150,
        scale: 0.6 + rng() * 1.1,
        speed: 6 + rng() * 10,
      });
    }
    this.gulls = [];
    for (let i = 0; i < 4; i++) {
      this.gulls.push({ x: rng() * VIEW.width, y: 60 + rng() * 120, phase: rng() * 6, speed: 18 + rng() * 14 });
    }
  }

  update(dt) {
    for (const c of this.clouds) {
      c.x += c.speed * dt;
      if (c.x > VIEW.width + 140) { c.x = -140; c.y = 30 + Math.random() * 150; }
    }
    for (const g of this.gulls) {
      g.x += g.speed * dt;
      g.phase += dt * 5;
      if (g.x > VIEW.width + 40) { g.x = -40; g.y = 60 + Math.random() * 120; }
    }
  }

  draw(ctx, dayT, time) {
    const phase = phaseAt(dayT);
    const grad = ctx.createLinearGradient(0, 0, 0, WATER_TOP + 20);
    grad.addColorStop(0, phase.sky[0]);
    grad.addColorStop(0.6, phase.sky[1]);
    grad.addColorStop(1, phase.sky[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW.width, WATER_TOP + 20);

    // The sun arcs across the sky through the day; at dusk it sits low and fat.
    const sunX = 120 + dayT * (VIEW.width - 240);
    const sunY = 210 - Math.sin(dayT * Math.PI) * 130;
    const sunR = phase.id === 'dusk' ? 46 : 36;
    const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, sunR * 3.2);
    glow.addColorStop(0, 'rgba(255, 236, 180, 0.85)');
    glow.addColorStop(0.35, 'rgba(255, 214, 130, 0.35)');
    glow.addColorStop(1, 'rgba(255, 214, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - sunR * 3.2, sunY - sunR * 3.2, sunR * 6.4, sunR * 6.4);
    ctx.fillStyle = '#ffedb0';
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();

    // Clouds drift; gulls flap across.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    for (const c of this.clouds) {
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 52 * c.scale, 15 * c.scale, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x - 28 * c.scale, c.y + 6, 30 * c.scale, 11 * c.scale, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + 30 * c.scale, c.y + 5, 32 * c.scale, 12 * c.scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(60, 60, 70, 0.7)';
    ctx.lineWidth = 2;
    for (const g of this.gulls) {
      const flap = Math.sin(g.phase) * 5;
      ctx.beginPath();
      ctx.moveTo(g.x - 10, g.y + flap);
      ctx.quadraticCurveTo(g.x, g.y - 4, g.x + 10, g.y + flap);
      ctx.stroke();
    }

    // Gullrock headland on the far shore, with its little lighthouse.
    ctx.fillStyle = 'rgba(74, 74, 84, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, WATER_TOP);
    ctx.lineTo(0, 238);
    ctx.quadraticCurveTo(180, 196, 330, 236);
    ctx.quadraticCurveTo(430, 258, 520, WATER_TOP);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(245, 240, 225, 0.8)';
    ctx.fillRect(96, 196, 16, 44);
    ctx.fillStyle = 'rgba(200, 60, 60, 0.8)';
    ctx.fillRect(92, 188, 24, 10);
    const beam = (Math.sin(time * 0.7) + 1) / 2;
    ctx.fillStyle = `rgba(255, 240, 170, ${0.10 + beam * 0.12})`;
    ctx.beginPath();
    ctx.moveTo(104, 192);
    ctx.lineTo(240, 150);
    ctx.lineTo(240, 210);
    ctx.closePath();
    ctx.fill();
  }
}

export class Water {
  constructor() {
    this.time = 0;
  }

  update(dt) {
    this.time += dt;
  }

  // Three layered sine swells, so the surface never repeats exactly.
  surfaceY(x, time) {
    return WATER_TOP
      + Math.sin(x * 0.012 + time * 1.4) * 3.2
      + Math.sin(x * 0.031 - time * 2.1) * 1.8
      + Math.sin(x * 0.057 + time * 0.9) * 0.9;
  }

  draw(ctx, dayT) {
    const phase = phaseAt(dayT);
    const grad = ctx.createLinearGradient(0, WATER_TOP, 0, VIEW.height);
    grad.addColorStop(0, phase.water[0]);
    grad.addColorStop(1, phase.water[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, WATER_TOP, VIEW.width, VIEW.height - WATER_TOP);

    // Sun glitter: short bright dashes that shimmer on the swell.
    // At dusk the sun sits low, so the glitter runs brighter and longer.
    const sunX = 120 + dayT * (VIEW.width - 240);
    const glitterBase = phase.id === 'dusk' ? 0.55 : 0.35;
    const glitterAmp = phase.id === 'dusk' ? 0.32 : 0.22;
    ctx.fillStyle = 'rgba(255, 236, 180, 0.35)';
    for (let i = 0; i < 26; i++) {
      const gx = sunX + (Math.sin(i * 12.9898) * 43758.5453 % 1) * 260 - 130;
      const gy = WATER_TOP + 12 + ((i * 37) % 90);
      const w = 14 + ((i * 13) % 26);
      const flicker = 0.5 + 0.5 * Math.sin(this.time * 2.4 + i * 1.7);
      ctx.globalAlpha = glitterBase * 0.4 + flicker * glitterAmp;
      ctx.fillRect(gx, gy, w, 2.4);
    }
    ctx.globalAlpha = 1;

    // Long slow swells deeper down, darker, for depth.
    ctx.strokeStyle = 'rgba(20, 50, 70, 0.18)';
    ctx.lineWidth = 5;
    for (let row = 0; row < 4; row++) {
      const y = WATER_TOP + 90 + row * 90;
      ctx.beginPath();
      for (let x = 0; x <= VIEW.width; x += 16) {
        const yy = y + Math.sin(x * 0.014 + this.time * 0.8 + row * 1.9) * 7;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }

    // The surface line itself, bright where the sun catches it.
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 8) {
      const y = this.surfaceY(x, this.time);
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Seabed: rocks and swaying weed anchor the bottom of the bay, so the
    // deep water is a place, not an empty gradient. Fixed spots, so the
    // scene stays identical for a given moment; only the sway moves.
    ctx.fillStyle = 'rgba(36, 52, 62, 0.6)';
    const rocks = [[150, 16], [430, 22], [860, 17], [1060, 24], [620, 13]];
    for (const [rx, rr] of rocks) {
      ctx.beginPath();
      ctx.ellipse(rx, VIEW.height - 2, rr, rr * 0.55, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(46, 110, 78, 0.55)';
    ctx.lineCap = 'round';
    const weedX = [90, 210, 520, 700, 900, 1120];
    for (let i = 0; i < weedX.length; i++) {
      const x = weedX[i];
      const sway = Math.sin(this.time * 1.1 + i * 1.7) * 10;
      const hh = 46 + (i % 3) * 18;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x, VIEW.height);
      ctx.quadraticCurveTo(x + sway * 0.4, VIEW.height - hh * 0.6, x + sway, VIEW.height - hh);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';

    // A faint reflection of the headland, wobbling with the swell.
    ctx.fillStyle = 'rgba(74, 74, 84, 0.14)';
    ctx.beginPath();
    for (let x = 0; x <= 520; x += 16) {
      const y = WATER_TOP + 6 + Math.sin(x * 0.03 + this.time * 1.6) * 4 + (520 - x) * 0.02;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let x = 520; x >= 0; x -= 16) {
      ctx.lineTo(x, WATER_TOP + 46);
    }
    ctx.closePath();
    ctx.fill();
  }
}
