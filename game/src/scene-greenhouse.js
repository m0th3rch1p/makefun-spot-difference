// Room 1 — The Moonlit Greenhouse: one scene function draws both panels.
// variant 0 is panel A (original), variant 1 is panel B (Mochi's rearrangement).
import { circle, drawLeaf, drawSmugOrangeCat, ellipseStroke, fillRoundedRect, makeScatter, outlinePath, roundedRectPath } from './util.js';

const WINDOW_STARS = makeScatter(4101, 26, 205, 360, 55, 255);
const WALL_SPECKS = makeScatter(4102, 30, 20, 540, 20, 450);
const FIREFLIES = [
  { x: 118, y: 252 }, { x: 238, y: 332 }, { x: 334, y: 232 }, { x: 468, y: 278 },
  { x: 152, y: 382 }, { x: 522, y: 352 }, { x: 302, y: 424 }, { x: 62, y: 332 },
];
const SPECIAL_FIREFLY = { x: 446, y: 332 };

function drawArchedWindow(ctx, variant) {
  const cx = 281;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(185, 275);
  ctx.lineTo(185, 96);
  ctx.arc(cx, 96, 96, Math.PI, 0);
  ctx.lineTo(377, 275);
  ctx.closePath();
  const sky = ctx.createLinearGradient(0, 30, 0, 275);
  sky.addColorStop(0, '#1b2f57');
  sky.addColorStop(1, '#35567f');
  ctx.fillStyle = sky;
  ctx.fill();
  ctx.clip();
  for (const star of WINDOW_STARS) {
    ctx.fillStyle = 'rgba(255,246,200,0.9)';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.s * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Distant rooftops and hills along the sill.
  ctx.fillStyle = '#20385c';
  ctx.beginPath();
  ctx.moveTo(185, 275);
  ctx.lineTo(185, 238);
  ctx.quadraticCurveTo(240, 214, 300, 236);
  ctx.quadraticCurveTo(340, 250, 377, 232);
  ctx.lineTo(377, 275);
  ctx.closePath();
  ctx.fill();
  // Moon: crescent in A, full in B. A warm rim keeps it readable small.
  const glow = ctx.createRadialGradient(cx, 101, 8, cx, 101, 64);
  glow.addColorStop(0, 'rgba(255,243,190,0.75)');
  glow.addColorStop(1, 'rgba(255,243,190,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 66, 35, 132, 132);
  circle(ctx, cx, 101, 30, '#fdf1ba');
  ctx.beginPath();
  ctx.arc(cx, 101, 30, 0, Math.PI * 2);
  outlinePath(ctx, 'rgba(255,248,210,0.95)', 2.5);
  if (variant === 0) {
    circle(ctx, cx + 14, 94, 26, '#253f66');
  } else {
    circle(ctx, cx - 9, 94, 5, 'rgba(190,160,90,0.55)');
    circle(ctx, cx + 10, 108, 4, 'rgba(190,160,90,0.5)');
    circle(ctx, cx + 4, 88, 3, 'rgba(190,160,90,0.45)');
  }
  ctx.restore();
  // Frame, mullions and sill.
  ctx.beginPath();
  ctx.moveTo(185, 275);
  ctx.lineTo(185, 96);
  ctx.arc(cx, 96, 96, Math.PI, 0);
  ctx.lineTo(377, 275);
  ctx.strokeStyle = '#7a4a28';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, 8);
  ctx.lineTo(cx, 275);
  ctx.moveTo(185, 160);
  ctx.lineTo(377, 160);
  ctx.strokeStyle = 'rgba(122,74,40,0.85)';
  ctx.stroke();
  fillRoundedRect(ctx, 172, 272, 218, 16, 6, '#8a5a30');
  fillRoundedRect(ctx, 172, 272, 218, 6, 3, '#a8743e');
}

function drawHangingPlant(ctx, variant) {
  ctx.strokeStyle = '#c8a165';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(79, 0);
  ctx.lineTo(62, 58);
  ctx.moveTo(79, 0);
  ctx.lineTo(96, 58);
  ctx.stroke();
  // Pot.
  ctx.beginPath();
  ctx.moveTo(50, 58);
  ctx.lineTo(108, 58);
  ctx.lineTo(99, 92);
  ctx.lineTo(59, 92);
  ctx.closePath();
  ctx.fillStyle = '#b85c38';
  ctx.fill();
  fillRoundedRect(ctx, 47, 52, 64, 12, 5, '#8f4526');
  // Vines.
  ctx.strokeStyle = '#4d7c4a';
  ctx.lineWidth = 3;
  for (const [vx, sway] of [[58, -8], [79, 4], [100, 9]]) {
    ctx.beginPath();
    ctx.moveTo(vx, 88);
    ctx.quadraticCurveTo(vx + sway, 150, vx + sway * 1.6, 205);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const ly = 104 + i * 26;
      const lx = vx + sway + Math.sin(i * 1.7 + vx) * 7;
      if (variant === 1 && Math.abs(lx - 79) < 14 && Math.abs(ly - 156) < 22) continue;
      drawLeaf(ctx, lx, ly, 20, (i % 2 === 0 ? -0.7 : 2.4), i % 2 ? '#5d9455' : '#43784a');
    }
  }
  // The famous leaf cluster at (79,156): present in A, gone in B.
  if (variant === 0) {
    for (const [lx, ly, ang, len] of [[62, 150, -2.6, 26], [96, 148, -0.5, 26], [79, 168, 1.2, 24], [70, 138, -1.7, 22], [90, 166, 0.4, 22]]) {
      drawLeaf(ctx, lx, ly, len, ang, '#6fae5f');
    }
    circle(ctx, 79, 156, 6, '#8fd07a');
  }
}

function drawShelfWithJars(ctx, variant) {
  const jarX = [402, 432, 462, 492, 522];
  const jarColors = ['#9db98a', '#d9a441', '#7fb069', '#c97b4a', '#8ecae6'];
  const lidColors = ['#7a4a28', '#37505a', variant === 0 ? '#2f7f7a' : '#e39a2d', '#7a2e3f', '#37505a'];
  jarX.forEach((jx, i) => {
    ctx.fillStyle = 'rgba(255,252,230,0.28)';
    roundedRectPath(ctx, jx - 13, 162, 26, 46, 5);
    ctx.fill();
    ctx.fillStyle = jarColors[i];
    roundedRectPath(ctx, jx - 10, 172, 20, 34, 4);
    ctx.fill();
    outlinePath(ctx, 'rgba(18,26,20,0.6)', 2);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(jx - 7, 168, 4, 34);
    roundedRectPath(ctx, jx - 15, 150, 30, 13, 5);
    ctx.fillStyle = lidColors[i];
    ctx.fill();
    outlinePath(ctx, 'rgba(20,22,18,0.65)', 2);
    circle(ctx, jx, 156, 3, 'rgba(0,0,0,0.25)');
  });
  fillRoundedRect(ctx, 378, 208, 166, 12, 4, '#8a5a30');
  fillRoundedRect(ctx, 378, 208, 166, 4, 2, '#a8743e');
  ctx.beginPath();
  ctx.moveTo(396, 220);
  ctx.lineTo(396, 238);
  ctx.moveTo(526, 220);
  ctx.lineTo(526, 238);
  ctx.strokeStyle = '#6e4525';
  ctx.lineWidth = 6;
  ctx.stroke();
}

function drawMonstera(ctx, variant) {
  const potX = 88;
  // Stems and big leaves.
  const leaves = [[58, 330, -2.4, 74], [96, 318, -0.8, 80], [76, 362, -1.9, 66], [112, 368, -0.4, 62], [60, 398, -2.7, 56], [104, 410, -0.2, 54]];
  ctx.strokeStyle = '#3f6b3a';
  ctx.lineWidth = 5;
  for (const [lx, ly] of leaves) {
    ctx.beginPath();
    ctx.moveTo(potX, 482);
    ctx.quadraticCurveTo(potX + (lx - potX) * 0.4, (482 + ly) / 2, lx, ly + 14);
    ctx.stroke();
  }
  for (const [lx, ly, ang, len] of leaves) drawLeaf(ctx, lx, ly, len, ang, '#4d8a4a');
  // Pot with stripes (A) or dots (B).
  ctx.beginPath();
  ctx.moveTo(52, 482);
  ctx.lineTo(124, 482);
  ctx.lineTo(116, 544);
  ctx.lineTo(60, 544);
  ctx.closePath();
  ctx.fillStyle = '#b85c38';
  ctx.fill();
  fillRoundedRect(ctx, 48, 472, 80, 16, 6, '#8f4526');
  ctx.save();
  ctx.beginPath();
  ctx.rect(54, 490, 68, 50);
  ctx.clip();
  if (variant === 0) {
    ctx.strokeStyle = '#f5d9a8';
    ctx.lineWidth = 6;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(58 + i * 16, 492);
      ctx.lineTo(54 + i * 16, 540);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#f5d9a8';
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) circle(ctx, 66 + col * 17 + (row % 2) * 8, 498 + row * 15, 3.6, '#f5d9a8');
    }
  }
  ctx.restore();
}

function drawCactus(ctx) {
  ctx.fillStyle = '#5d9455';
  roundedRectPath(ctx, 497, 306, 34, 150, 16);
  ctx.fill();
  roundedRectPath(ctx, 472, 340, 26, 44, 12);
  ctx.fill();
  roundedRectPath(ctx, 528, 322, 24, 40, 11);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,240,0.75)';
  for (let i = 0; i < 7; i++) circle(ctx, 514, 322 + i * 19, 2, 'rgba(255,255,240,0.8)');
  for (let i = 0; i < 4; i++) circle(ctx, 485, 352 + i * 10, 1.8, 'rgba(255,255,240,0.8)');
  ctx.beginPath();
  ctx.moveTo(502, 456);
  ctx.lineTo(538, 456);
  ctx.lineTo(532, 498);
  ctx.lineTo(508, 498);
  ctx.closePath();
  ctx.fillStyle = '#c96f43';
  ctx.fill();
  fillRoundedRect(ctx, 498, 448, 44, 12, 5, '#9c5330');
  circle(ctx, 514, 298, 7, '#e88ca0');
}

function drawWateringCan(ctx, variant) {
  // Spout (A only), pointing down-left.
  if (variant === 0) {
    ctx.beginPath();
    ctx.moveTo(132, 492);
    ctx.lineTo(100, 522);
    ctx.lineTo(112, 536);
    ctx.lineTo(138, 512);
    ctx.closePath();
    ctx.fillStyle = '#93bf9b';
    ctx.fill();
    outlinePath(ctx, 'rgba(16,38,24,0.6)', 2);
    circle(ctx, 104, 530, 9, '#6d9b77');
    ctx.strokeStyle = '#4d7057';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(104, 530, 9, 0, Math.PI * 2);
    ctx.stroke();
  }
  fillRoundedRect(ctx, 128, 476, 64, 52, 10, '#a3cbac');
  fillRoundedRect(ctx, 128, 476, 64, 12, 6, '#bfe0c2');
  roundedRectPath(ctx, 128, 476, 64, 52, 10);
  outlinePath(ctx, 'rgba(16,38,24,0.6)', 2.2);
  ctx.beginPath();
  ctx.arc(160, 476, 24, Math.PI, 0);
  ctx.strokeStyle = '#6d8f74';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(192, 500, 15, -1.2, 1.4);
  ctx.stroke();
  circle(ctx, 150, 500, 4, '#dfeeda');
}

function drawStoolWithTeacup(ctx, variant) {
  // Stool.
  fillRoundedRect(ctx, 184, 422, 62, 12, 6, '#8a5a30');
  ctx.strokeStyle = '#6e4525';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(194, 432);
  ctx.lineTo(190, 488);
  ctx.moveTo(236, 432);
  ctx.lineTo(240, 488);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(192, 462);
  ctx.lineTo(238, 462);
  ctx.strokeStyle = '#7a4a28';
  ctx.lineWidth = 5;
  ctx.stroke();
  const cx = 214;
  // Saucer.
  ctx.beginPath();
  ctx.ellipse(cx, 420, 30, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e8dcc0';
  ctx.fill();
  // Cup.
  ctx.beginPath();
  ctx.moveTo(cx - 20, 392);
  ctx.lineTo(cx + 20, 392);
  ctx.lineTo(cx + 16, 418);
  ctx.lineTo(cx - 16, 418);
  ctx.closePath();
  ctx.fillStyle = '#fffaf0';
  ctx.fill();
  outlinePath(ctx, 'rgba(96,54,22,0.5)', 2);
  ctx.beginPath();
  ctx.ellipse(cx, 392, 20, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#b06a35';
  ctx.fill();
  // Handle: left in A, right in B.
  const side = variant === 0 ? -1 : 1;
  ctx.beginPath();
  ctx.arc(cx + side * 22, 405, 9, side > 0 ? -1.2 : Math.PI - 1.2, side > 0 ? 1.2 : Math.PI + 1.2, side < 0);
  ctx.strokeStyle = '#fdf6e3';
  ctx.lineWidth = 5;
  ctx.stroke();
  // Steam.
  ctx.strokeStyle = 'rgba(255,250,235,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 7, 384);
  ctx.quadraticCurveTo(cx - 12, 372, cx - 6, 362);
  ctx.moveTo(cx + 7, 384);
  ctx.quadraticCurveTo(cx + 12, 374, cx + 6, 364);
  ctx.stroke();
}

function drawRug(ctx, variant, t) {
  fillRoundedRect(ctx, 176, 516, 210, 58, 12, '#a3313f');
  fillRoundedRect(ctx, 186, 524, 190, 42, 9, '#c04450');
  ctx.strokeStyle = '#f2d38a';
  ctx.lineWidth = 3;
  roundedRectPath(ctx, 192, 530, 178, 30, 7);
  ctx.stroke();
  const diamondX = variant === 0 ? [210, 243, 281, 319, 352] : [218, 255, 310, 345];
  for (const dx of diamondX) {
    ctx.beginPath();
    ctx.moveTo(dx, 534);
    ctx.lineTo(dx + 13, 545);
    ctx.lineTo(dx, 556);
    ctx.lineTo(dx - 13, 545);
    ctx.closePath();
    ctx.fillStyle = '#39a99c';
    ctx.fill();
    ctx.strokeStyle = '#ffe7b0';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  void t;
}

function drawButterfly(ctx, x, y, t) {
  const flap = 0.75 + Math.sin(t * 3.2) * 0.18;
  ctx.save();
  ctx.translate(x, y);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side * flap, 1);
    ctx.beginPath();
    ctx.ellipse(10, -5, 12, 8, -0.6, 0, Math.PI * 2);
    ctx.fillStyle = '#ff9fb4';
    ctx.fill();
    outlinePath(ctx, 'rgba(60,20,30,0.5)', 1.6);
    ctx.beginPath();
    ctx.ellipse(9, 6, 10, 7, 0.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffc04f';
    ctx.fill();
    outlinePath(ctx, 'rgba(60,20,30,0.5)', 1.6);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, 3, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#5a3a52';
  ctx.fill();
  ctx.strokeStyle = '#5a3a52';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.quadraticCurveTo(-7, -16, -11, -17);
  ctx.moveTo(0, -8);
  ctx.quadraticCurveTo(7, -16, 11, -17);
  ctx.stroke();
  ctx.restore();
}

function drawFireflies(ctx, variant, t) {
  const all = variant === 0 ? [...FIREFLIES, SPECIAL_FIREFLY] : FIREFLIES;
  for (let i = 0; i < all.length; i++) {
    const f = all[i];
    const glow = 0.55 + 0.45 * Math.sin(t * 2.4 + i * 1.7);
    const grad = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, 16);
    grad.addColorStop(0, `rgba(255,236,150,${0.95 * glow})`);
    grad.addColorStop(1, 'rgba(255,236,150,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 16, 0, Math.PI * 2);
    ctx.fill();
    circle(ctx, f.x, f.y, 3.6, '#fff2a0');
  }
}

export function drawGreenhouse(ctx, variant, t = 0) {
  // Wall and floor.
  const wall = ctx.createLinearGradient(0, 0, 0, 600);
  wall.addColorStop(0, '#24564c');
  wall.addColorStop(0.62, '#1b463e');
  wall.addColorStop(1, '#2e2317');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 560, 600);
  for (const speck of WALL_SPECKS) {
    ctx.fillStyle = 'rgba(220,255,230,0.05)';
    ctx.beginPath();
    ctx.arc(speck.x, speck.y, speck.s * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Floorboards.
  ctx.fillStyle = '#6b4630';
  ctx.fillRect(0, 472, 560, 128);
  ctx.fillStyle = '#7a5236';
  ctx.fillRect(0, 472, 560, 10);
  ctx.strokeStyle = 'rgba(40,22,12,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 500 + i * 26);
    ctx.lineTo(560, 500 + i * 26);
    ctx.stroke();
  }
  for (const seamX of [90, 210, 330, 450]) {
    ctx.beginPath();
    ctx.moveTo(seamX, 482);
    ctx.lineTo(seamX - 12, 600);
    ctx.stroke();
  }
  // Botanical frame, top-left wall.
  fillRoundedRect(ctx, 112, 36, 58, 74, 6, '#7a4a28');
  fillRoundedRect(ctx, 119, 43, 44, 60, 4, '#e9dfc4');
  drawLeaf(ctx, 141, 92, 34, -1.9, '#5d9455');
  drawLeaf(ctx, 141, 92, 28, -1.1, '#43784a');

  drawArchedWindow(ctx, variant);
  drawHangingPlant(ctx, variant);
  drawShelfWithJars(ctx, variant);

  // Hanging lantern, top right.
  ctx.strokeStyle = '#c8a165';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(528, 0);
  ctx.lineTo(528, 44);
  ctx.stroke();
  const lanternGlow = ctx.createRadialGradient(528, 66, 4, 528, 66, 50);
  lanternGlow.addColorStop(0, 'rgba(255,196,96,0.7)');
  lanternGlow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = lanternGlow;
  ctx.fillRect(474, 12, 108, 108);
  fillRoundedRect(ctx, 514, 46, 28, 38, 10, variant === 0 ? '#ffc35e' : '#f2a843');
  fillRoundedRect(ctx, 514, 46, 28, 10, 5, '#8a5a30');
  circle(ctx, 528, 68, 8, '#fff0bc');

  drawRug(ctx, variant, t);
  drawMonstera(ctx, variant);
  drawCactus(ctx);
  drawStoolWithTeacup(ctx, variant);

  // Crate with Mochi sitting smugly on top.
  fillRoundedRect(ctx, 330, 452, 96, 58, 6, '#9c6b3d');
  ctx.strokeStyle = '#6e4525';
  ctx.lineWidth = 3;
  ctx.strokeRect(330, 452, 96, 58);
  ctx.beginPath();
  ctx.moveTo(330, 471);
  ctx.lineTo(426, 471);
  ctx.moveTo(330, 490);
  ctx.lineTo(426, 490);
  ctx.moveTo((330 + 426) / 2, 452);
  ctx.lineTo((330 + 426) / 2, 510);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(330, 452);
  ctx.lineTo(426, 510);
  ctx.moveTo(426, 452);
  ctx.lineTo(330, 510);
  ctx.lineWidth = 2;
  ctx.stroke();
  drawSmugOrangeCat(ctx, 378, 418, { tail: variant === 0 ? 'curl' : 'up', bell: true, scale: 0.92 });

  drawWateringCan(ctx, variant);
  if (variant === 0) drawButterfly(ctx, 356, 292, t);
  drawFireflies(ctx, variant, t);
  // A few grass tufts by the pots.
  ctx.strokeStyle = '#4d7c4a';
  ctx.lineWidth = 2.5;
  for (const [gx, gy] of [[36, 544], [150, 552], [470, 540], [240, 578]]) {
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 6, gy - 14);
    ctx.moveTo(gx + 4, gy);
    ctx.lineTo(gx + 5, gy - 16);
    ctx.moveTo(gx + 9, gy);
    ctx.lineTo(gx + 13, gy - 12);
    ctx.stroke();
  }
  ellipseStroke(ctx, 281, 300, 4, 4, 'rgba(0,0,0,0)', 0);
}
