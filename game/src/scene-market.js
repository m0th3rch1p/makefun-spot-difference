// Room 2 — The Night Market: one scene function draws both panels.
// variant 0 is panel A (original), variant 1 is panel B (Mochi's rearrangement).
import { circle, drawSmugOrangeCat, fillRoundedRect, makeScatter, outlinePath, roundedRectPath } from './util.js';

const SKY_STARS = makeScatter(5201, 40, 16, 544, 14, 150);
const LANTERNS = [
  { x: 58, y: 84 }, { x: 132, y: 100 }, { x: 206, y: 108 }, { x: 280, y: 110 },
  { x: 356, y: 108 }, { x: 430, y: 98 }, { x: 502, y: 82 },
];
const SPECIAL_LANTERN = 3;

function drawRooftops(ctx) {
  ctx.fillStyle = '#3a2340';
  const houses = [[-6, 168, 92], [74, 148, 108], [172, 176, 84], [246, 158, 96], [332, 180, 88], [410, 150, 104], [502, 172, 92]];
  for (const [hx, hy, hw] of houses) {
    ctx.fillRect(hx, hy, hw, 150);
    ctx.beginPath();
    ctx.moveTo(hx - 6, hy);
    ctx.lineTo(hx + hw / 2, hy - 34);
    ctx.lineTo(hx + hw + 6, hy);
    ctx.closePath();
    ctx.fillStyle = '#2c1836';
    ctx.fill();
    ctx.fillStyle = '#3a2340';
    // Lit windows.
    ctx.fillStyle = '#f2b04e';
    ctx.fillRect(hx + 16, hy + 28, 16, 22);
    ctx.fillStyle = 'rgba(242,176,78,0.55)';
    ctx.fillRect(hx + hw - 34, hy + 52, 14, 20);
    ctx.fillStyle = '#3a2340';
  }
  ctx.fillStyle = '#33203e';
  ctx.fillRect(0, 232, 560, 70);
}

function drawLanternString(ctx, variant) {
  ctx.strokeStyle = 'rgba(240,220,170,0.7)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 52);
  ctx.quadraticCurveTo(280, 128, 560, 52);
  ctx.stroke();
  LANTERNS.forEach((lantern, i) => {
    const lit = !(variant === 1 && i === SPECIAL_LANTERN);
    ctx.strokeStyle = '#e8c87e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lantern.x, lantern.y - 20);
    ctx.lineTo(lantern.x, lantern.y - 10);
    ctx.stroke();
    if (lit) {
      const glow = ctx.createRadialGradient(lantern.x, lantern.y, 3, lantern.x, lantern.y, 42);
      glow.addColorStop(0, 'rgba(255,178,80,0.75)');
      glow.addColorStop(1, 'rgba(255,178,80,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lantern.x, lantern.y, 42, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(lantern.x, lantern.y, 17, 21, 0, 0, Math.PI * 2);
    ctx.fillStyle = lit ? (i % 2 ? '#ff8a66' : '#ffc35e') : '#5a4358';
    ctx.fill();
    outlinePath(ctx, lit ? 'rgba(90,35,10,0.55)' : 'rgba(20,10,25,0.65)', 2.2);
    ctx.strokeStyle = lit ? 'rgba(120,50,20,0.55)' : 'rgba(20,10,25,0.5)';
    ctx.lineWidth = 1.8;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(lantern.x + dx, lantern.y - 19);
      ctx.quadraticCurveTo(lantern.x + dx * 1.25, lantern.y, lantern.x + dx, lantern.y + 19);
      ctx.stroke();
    }
    fillRoundedRect(ctx, lantern.x - 8, lantern.y - 24, 16, 6, 3, '#8a5a30');
    ctx.strokeStyle = '#e8c87e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lantern.x, lantern.y + 21);
    ctx.lineTo(lantern.x, lantern.y + 28);
    ctx.stroke();
  });
}

function drawAwning(ctx, variant) {
  const topL = 150, topR = 410, botL = 122, botR = 438, topY = 202, botY = 254;
  const stripeColors = ['#ff6f5c', '#fff3d6', '#ffb84d', '#8a3f6b', '#ff6f5c', '#fff3d6', '#ffb84d', '#8a3f6b'];
  const segments = 8;
  for (let i = 0; i < segments; i++) {
    const t0 = i / segments;
    const t1 = (i + 1) / segments;
    ctx.beginPath();
    ctx.moveTo(topL + (topR - topL) * t0, topY);
    ctx.lineTo(topL + (topR - topL) * t1, topY);
    ctx.lineTo(botL + (botR - botL) * t1, botY);
    ctx.lineTo(botL + (botR - botL) * t0, botY);
    ctx.closePath();
    ctx.fillStyle = i === 4 && variant === 1 ? '#7fe0bd' : stripeColors[i];
    ctx.fill();
    outlinePath(ctx, 'rgba(46,16,28,0.35)', 1.5);
  }
  // Scalloped lower edge.
  ctx.fillStyle = '#7a3b5e';
  for (let i = 0; i < segments; i++) {
    const sx = botL + (botR - botL) * (i / segments);
    ctx.beginPath();
    ctx.arc(sx + 19, botY, 19, 0, Math.PI);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(247,232,200,0.9)';
  for (let i = 0; i < segments; i++) {
    const sx = botL + (botR - botL) * (i / segments);
    circle(ctx, sx + 19, botY + 15, 3, '#f7e8c8');
  }
}

function drawSign(ctx, variant) {
  ctx.strokeStyle = '#8a5a30';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(232, 254);
  ctx.lineTo(232, 272);
  ctx.moveTo(328, 254);
  ctx.lineTo(328, 272);
  ctx.stroke();
  fillRoundedRect(ctx, 202, 268, 156, 42, 8, '#5a2c1a');
  fillRoundedRect(ctx, 202, 268, 156, 42, 8, 'rgba(0,0,0,0)');
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 3;
  roundedRectPath(ctx, 207, 273, 146, 32, 6);
  ctx.stroke();
  ctx.font = 'bold 26px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff6da';
  ctx.fillText(variant === 0 ? 'NOODLES' : 'NOODLE', 280, 290);
}

function drawTeapot(ctx, variant) {
  const cx = 138;
  const cy = 394;
  const side = variant === 0 ? -1 : 1;
  // Spout: left in A, right in B.
  ctx.beginPath();
  ctx.moveTo(cx + side * 22, cy - 10);
  ctx.quadraticCurveTo(cx + side * 46, cy - 26, cx + side * 58, cy - 38);
  ctx.quadraticCurveTo(cx + side * 44, cy - 18, cx + side * 26, cy + 12);
  ctx.closePath();
  ctx.fillStyle = '#9c5330';
  ctx.fill();
  // Handle on the opposite side.
  ctx.beginPath();
  ctx.arc(cx - side * 30, cy, 13, side > 0 ? Math.PI - 1.1 : -1.1, side > 0 ? Math.PI + 1.1 : 1.1, side < 0);
  ctx.strokeStyle = '#b85c38';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy, 30, 24, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#d97a4a';
  ctx.fill();
  outlinePath(ctx, 'rgba(70,25,10,0.55)', 2.2);
  ctx.beginPath();
  ctx.ellipse(cx, cy - 8, 20, 12, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f09660';
  ctx.fill();
  circle(ctx, cx, cy - 26, 6, '#8a5a30');
  ctx.strokeStyle = 'rgba(247,232,200,0.8)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx - 18, cy + 6);
  ctx.quadraticCurveTo(cx, cy + 14, cx + 18, cy + 6);
  ctx.stroke();
}

function drawSteamBowl(ctx, variant, t) {
  const cx = 205;
  // Steam curls above the bowl; the middle curl is missing in B.
  ctx.strokeStyle = 'rgba(255,250,235,0.95)';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  const curls = variant === 0 ? [186, 205, 224] : [186, 224];
  curls.forEach((sx, i) => {
    const wobble = Math.sin(t * 2 + sx) * 2;
    ctx.beginPath();
    ctx.moveTo(sx, 356);
    ctx.bezierCurveTo(sx - 8 + wobble, 344, sx + 9 + wobble, 338, sx + 1 + wobble, 326 - i * 2);
    ctx.stroke();
  });
  // Bowl of noodles.
  ctx.beginPath();
  ctx.moveTo(cx - 30, 372);
  ctx.lineTo(cx + 30, 372);
  ctx.quadraticCurveTo(cx + 26, 402, cx, 404);
  ctx.quadraticCurveTo(cx - 26, 402, cx - 30, 372);
  ctx.closePath();
  ctx.fillStyle = '#2f7f7a';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, 372, 30, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f7d98a';
  ctx.fill();
  ctx.strokeStyle = '#fff3c4';
  ctx.lineWidth = 2.5;
  for (const dx of [-16, -6, 5, 15]) {
    ctx.beginPath();
    ctx.arc(cx + dx, 372, 5, Math.PI, 0);
    ctx.stroke();
  }
  // Chopsticks lifting noodles.
  ctx.strokeStyle = '#8a5a30';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx + 2, 368);
  ctx.lineTo(cx + 26, 338);
  ctx.moveTo(cx + 8, 370);
  ctx.lineTo(cx + 36, 344);
  ctx.stroke();
}

function drawFish(ctx, x, y, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.quadraticCurveTo(-6, -13, 18, -6);
  ctx.quadraticCurveTo(30, 0, 18, 7);
  ctx.quadraticCurveTo(-6, 13, -26, 0);
  ctx.closePath();
  ctx.fillStyle = '#c4e4f4';
  ctx.fill();
  outlinePath(ctx, 'rgba(18,48,66,0.55)', 1.8);
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.lineTo(-38, -10);
  ctx.lineTo(-38, 10);
  ctx.closePath();
  ctx.fillStyle = '#96c2dc';
  ctx.fill();
  outlinePath(ctx, 'rgba(18,48,66,0.55)', 1.8);
  ctx.strokeStyle = '#5d84a0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, -9);
  ctx.quadraticCurveTo(-2, 0, -6, 9);
  ctx.moveTo(6, -8);
  ctx.quadraticCurveTo(10, 0, 6, 8);
  ctx.stroke();
  circle(ctx, 14, -2, 2.6, '#22303c');
  void flip;
  ctx.restore();
}

function drawFishTray(ctx, variant) {
  fillRoundedRect(ctx, 386, 398, 110, 16, 6, '#8a97a3');
  ctx.fillStyle = 'rgba(230,245,255,0.9)';
  for (const [ix, iy] of [[398, 404], [428, 408], [458, 404], [482, 408], [412, 410], [446, 411]]) circle(ctx, ix, iy, 4, '#eaf6ff');
  drawFish(ctx, 448, 384, 1);
  if (variant === 0) drawFish(ctx, 422, 404, -1);
}

function drawOrangesCrate(ctx, variant) {
  const positions = variant === 0
    ? [[112, 520], [146, 526], [180, 520], [128, 496], [164, 500], [146, 470]]
    : [[112, 520], [146, 526], [180, 520], [128, 496], [164, 500]];
  // Crate behind the fruit.
  fillRoundedRect(ctx, 92, 492, 108, 56, 8, '#9c6b3d');
  ctx.strokeStyle = '#6e4525';
  ctx.lineWidth = 3;
  ctx.strokeRect(92, 492, 108, 56);
  for (const [ox, oy] of positions) {
    circle(ctx, ox, oy, 19, '#ff9a2e');
    ctx.beginPath();
    ctx.arc(ox, oy, 19, 0, Math.PI * 2);
    outlinePath(ctx, 'rgba(110,45,0,0.5)', 1.8);
    circle(ctx, ox - 5, oy - 6, 5, 'rgba(255,235,180,0.9)');
    ctx.beginPath();
    ctx.moveTo(ox, oy - 16);
    ctx.quadraticCurveTo(ox + 6, oy - 24, ox + 11, oy - 22);
    ctx.strokeStyle = '#4d7c4a';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(92, 516);
  ctx.lineTo(200, 516);
  ctx.moveTo(92, 533);
  ctx.lineTo(200, 533);
  ctx.strokeStyle = '#6e4525';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawCoinTable(ctx, variant) {
  // Small foreground table on the right.
  fillRoundedRect(ctx, 440, 492, 96, 12, 5, '#8a5a30');
  ctx.strokeStyle = '#6e4525';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(454, 504);
  ctx.lineTo(452, 548);
  ctx.moveTo(522, 504);
  ctx.lineTo(524, 548);
  ctx.stroke();
  const coinCount = variant === 0 ? 6 : 4;
  for (let i = 0; i < coinCount; i++) {
    const cy = 484 - i * 7;
    ctx.beginPath();
    ctx.ellipse(482, cy, 19, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? '#ffce54' : '#ffe093';
    ctx.fill();
    ctx.strokeStyle = '#6e4f12';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
  // A flat coin beside the stack.
  ctx.beginPath();
  ctx.ellipse(512, 488, 13, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e8c87e';
  ctx.fill();
  ctx.stroke();
}

function drawPuddle(ctx, variant) {
  ctx.beginPath();
  ctx.ellipse(280, 550, 104, 26, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#3b4a75';
  ctx.fill();
  ctx.strokeStyle = '#7d94c4';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  if (variant === 0) {
    // Moon reflection: a pale disc with wobbly ripple breaks.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(280, 550, 104, 26, 0, 0, Math.PI * 2);
    ctx.clip();
    // Shimmering moonlight column: short pale dashes, widest in the middle.
    ctx.strokeStyle = 'rgba(255,240,190,0.98)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    const shimmerRows = [[540, 13], [547, 22], [554, 15], [561, 8]];
    for (const [ry, halfWidth] of shimmerRows) {
      ctx.beginPath();
      ctx.moveTo(280 - halfWidth, ry);
      ctx.quadraticCurveTo(280, ry - 2, 280 + halfWidth, ry);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    ctx.strokeStyle = 'rgba(180,200,240,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(220, 548);
    ctx.quadraticCurveTo(280, 540, 344, 548);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(220,235,255,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(228, 542, 9, 0.4, 2.4);
  ctx.stroke();
}

export function drawMarket(ctx, variant, t = 0) {
  const sky = ctx.createLinearGradient(0, 0, 0, 600);
  sky.addColorStop(0, '#211a44');
  sky.addColorStop(0.45, '#38285f');
  sky.addColorStop(1, '#2a1a42');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 560, 600);
  for (const star of SKY_STARS) {
    ctx.fillStyle = 'rgba(255,246,200,0.85)';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.s * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Crescent moon, top-left, the same in both panels.
  circle(ctx, 52, 52, 22, '#f7e7ac');
  circle(ctx, 62, 46, 19, '#33265a');

  drawRooftops(ctx);
  drawLanternString(ctx, variant);

  // Noodle stall posts and counter.
  ctx.fillStyle = '#6e3b26';
  ctx.fillRect(122, 250, 14, 190);
  ctx.fillRect(424, 250, 14, 190);
  ctx.fillStyle = '#7a3b5e';
  fillRoundedRect(ctx, 104, 410, 352, 34, 8, '#7a3b5e');
  ctx.fillStyle = '#8f4a6b';
  fillRoundedRect(ctx, 104, 410, 352, 10, 5, '#9c5a7d');
  ctx.strokeStyle = 'rgba(247,232,200,0.65)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(128 + i * 56, 428);
    ctx.lineTo(128 + i * 56, 440);
    ctx.stroke();
  }
  // Barrels flanking the stall.
  for (const bx of [52, 478]) {
    fillRoundedRect(ctx, bx, 392, 44, 58, 10, '#8a5a30');
    ctx.strokeStyle = '#5d3a1e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx + 2, 408);
    ctx.lineTo(bx + 42, 408);
    ctx.moveTo(bx + 2, 432);
    ctx.lineTo(bx + 42, 432);
    ctx.stroke();
  }

  drawAwning(ctx, variant);
  drawSign(ctx, variant);
  drawTeapot(ctx, variant);
  drawSteamBowl(ctx, variant, t);
  drawFishTray(ctx, variant);

  // Mochi sits on the counter, centre stage.
  drawSmugOrangeCat(ctx, 280, 380, { tail: 'curl', bell: variant === 0, scale: 0.88 });

  // Cobblestone street.
  ctx.fillStyle = '#4a3560';
  ctx.fillRect(0, 444, 560, 156);
  ctx.fillStyle = '#55406b';
  ctx.fillRect(0, 444, 560, 10);
  ctx.strokeStyle = 'rgba(20,10,35,0.5)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    ctx.moveTo(0, 470 + row * 34);
    ctx.lineTo(560, 470 + row * 34);
    ctx.stroke();
    for (let col = 0; col < 8; col++) {
      const ox = (row % 2) * 36;
      ctx.beginPath();
      ctx.moveTo(ox + col * 72, 470 + row * 34);
      ctx.lineTo(ox + col * 72 - 14, 504 + row * 34);
      ctx.stroke();
    }
  }

  drawOrangesCrate(ctx, variant);
  drawCoinTable(ctx, variant);
  drawPuddle(ctx, variant);

  // Hanging garlic / chillies for market clutter, far left.
  ctx.strokeStyle = '#e8c87e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(28, 250);
  ctx.lineTo(28, 300);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(28 + (i % 2 ? 7 : -7), 272 + i * 12, 6, 9, i % 2 ? 0.4 : -0.4, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? '#d94f3d' : '#f2f0e0';
    ctx.fill();
  }
}
