// Room 3 — The Clockwork Observatory: one scene function draws both panels.
// variant 0 is panel A (original), variant 1 is panel B (Mochi's rearrangement).
import { circle, drawSmugOrangeCat, fillRoundedRect, makeScatter, outlinePath, roundedRectPath } from './util.js';

const DOME_STARS = makeScatter(7301, 34, 70, 495, 18, 150);
const CONSTELLATION = [
  { x: 352, y: 74 }, { x: 384, y: 100 }, { x: 416, y: 112 }, { x: 448, y: 134 }, { x: 478, y: 118 }, { x: 504, y: 142 },
];
const MISSING_STAR = 2;

function drawGear(ctx, cx, cy, radius, teeth, skipTooth, color, hubColor) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  for (let i = 0; i < teeth; i++) {
    if (i === skipTooth) continue;
    const angle = (i / teeth) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.rotate(angle);
    roundedRectPath(ctx, -radius * 0.14, -radius - radius * 0.22, radius * 0.28, radius * 0.3, 3);
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  outlinePath(ctx, 'rgba(28,18,4,0.55)', 2);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.68, 0, Math.PI * 2);
  ctx.fillStyle = hubColor;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = radius * 0.16;
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * radius * 0.66, Math.sin(angle) * radius * 0.66);
    ctx.stroke();
  }
  circle(ctx, 0, 0, radius * 0.22, '#2a2f4a');
  ctx.restore();
}

function drawClock(ctx, variant) {
  const cx = 112;
  const cy = 132;
  circle(ctx, cx, cy, 42, '#8a5a30');
  circle(ctx, cx, cy, 36, '#fff6dc');
  ctx.strokeStyle = '#4a2e12';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 36, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#3a2818';
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(angle) * 29, cy + Math.sin(angle) * 29, i % 3 === 0 ? 3.2 : 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  const minute = variant === 0 ? 55 : 50;
  const hourAngle = (((11 + minute / 60) % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  const minuteAngle = (minute / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1e2434';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourAngle) * 19, cy + Math.sin(hourAngle) * 19);
  ctx.stroke();
  ctx.strokeStyle = '#e04a32';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minuteAngle) * 28, cy + Math.sin(minuteAngle) * 28);
  ctx.stroke();
  circle(ctx, cx, cy, 4, '#8a5a30');
  // Little pendulum case below the clock.
  fillRoundedRect(ctx, 92, 178, 40, 54, 8, '#7a4a28');
  fillRoundedRect(ctx, 99, 185, 26, 40, 6, '#3d2c46');
  ctx.strokeStyle = '#e8c87e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(112, 188);
  ctx.lineTo(112, 212);
  ctx.stroke();
  circle(ctx, 112, 218, 6, '#e8c87e');
}

function drawConstellation(ctx, variant, t) {
  // Star-map panel, top right.
  fillRoundedRect(ctx, 330, 44, 202, 122, 12, '#22304f');
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 3;
  roundedRectPath(ctx, 330, 44, 202, 122, 12);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232,200,126,0.95)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  CONSTELLATION.forEach((star, i) => {
    if (i === 0) ctx.moveTo(star.x, star.y);
    else ctx.lineTo(star.x, star.y);
  });
  ctx.stroke();
  CONSTELLATION.forEach((star, i) => {
    if (variant === 1 && i === MISSING_STAR) return;
    const twinkle = 0.8 + 0.2 * Math.sin(t * 2 + i * 1.9);
    ctx.save();
    ctx.translate(star.x, star.y);
    ctx.scale(twinkle, twinkle);
    ctx.fillStyle = '#fff0a0';
    ctx.beginPath();
    const r = i === MISSING_STAR ? 13 : 9;
    for (let spike = 0; spike < 8; spike++) {
      const angle = (spike / 8) * Math.PI * 2;
      const rad = spike % 2 === 0 ? r : r * 0.35;
      const px = Math.cos(angle) * rad;
      const py = Math.sin(angle) * rad;
      if (spike === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    circle(ctx, star.x, star.y, 3, '#fffbe8');
  });
}

function drawOrrery(ctx, variant, t) {
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(252, 0);
  ctx.lineTo(252, 62);
  ctx.moveTo(178, 62);
  ctx.lineTo(328, 62);
  ctx.stroke();
  void t;
  // Small planets on strings either side.
  for (const [px, py, color] of [[182, 102, '#c96f43'], [322, 96, '#7fd1b0']]) {
    ctx.strokeStyle = 'rgba(201,164,92,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px === 182 ? 196 : 312, 62);
    ctx.lineTo(px, py - 14);
    ctx.stroke();
    circle(ctx, px, py, 14, color);
    ctx.beginPath();
    ctx.ellipse(px - 4, py - 4, 6, 4, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fill();
  }
  // Saturn centre stage, ring present in A, missing in B.
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(252, 62);
  ctx.lineTo(252, 108);
  ctx.stroke();
  if (variant === 0) {
    ctx.save();
    ctx.translate(252, 130);
    ctx.rotate(-0.28);
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 11, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 11, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#f7e8c8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
  circle(ctx, 252, 128, 21, '#f5e8bc');
  ctx.beginPath();
  ctx.arc(252, 128, 21, 0, Math.PI * 2);
  outlinePath(ctx, 'rgba(50,30,5,0.55)', 2);
  ctx.save();
  ctx.beginPath();
  ctx.arc(252, 128, 21, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(228, 118, 48, 6);
  ctx.fillStyle = '#2f7f7a';
  ctx.fillRect(228, 132, 48, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(232, 110, 40, 5);
  ctx.restore();
  if (variant === 0) {
    // Ring front edge redrawn over the planet's lower half.
    ctx.save();
    ctx.translate(252, 130);
    ctx.rotate(-0.28);
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 11, 0, Math.PI * 0.12, Math.PI * 0.88);
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.restore();
  }
}

function drawTelescope(ctx, variant) {
  const tilt = variant === 0 ? -0.66 : -0.52;
  // Tripod.
  ctx.strokeStyle = '#6e4525';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(272, 372);
  ctx.lineTo(212, 502);
  ctx.moveTo(272, 372);
  ctx.lineTo(332, 502);
  ctx.moveTo(272, 372);
  ctx.lineTo(272, 508);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a30';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(232, 452);
  ctx.lineTo(314, 452);
  ctx.stroke();
  // Mount hub.
  circle(ctx, 272, 368, 13, '#c9a45c');
  circle(ctx, 272, 368, 6, '#8a6a25');
  // Tube, pivoting at the hub.
  ctx.save();
  ctx.translate(272, 368);
  ctx.rotate(tilt);
  const tubeGrad = ctx.createLinearGradient(0, -20, 0, 20);
  tubeGrad.addColorStop(0, '#ffe6a6');
  tubeGrad.addColorStop(0.5, '#d4a14e');
  tubeGrad.addColorStop(1, '#9c7a2c');
  ctx.fillStyle = tubeGrad;
  roundedRectPath(ctx, -58, -19, 176, 38, 14);
  ctx.fill();
  outlinePath(ctx, 'rgba(40,24,4,0.6)', 2.4);
  ctx.fillStyle = '#7a4a28';
  ctx.fillRect(88, -23, 12, 46);
  ctx.fillStyle = '#3fae9f';
  ctx.fillRect(104, -24, 14, 48);
  ctx.fillStyle = '#22304f';
  ctx.beginPath();
  ctx.ellipse(120, 0, 7, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9fc3d8';
  ctx.beginPath();
  ctx.ellipse(120, 0, 3.5, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eyepiece end.
  ctx.fillStyle = '#5d3a1e';
  roundedRectPath(ctx, -78, -8, 24, 16, 6);
  ctx.fill();
  circle(ctx, -78, 0, 5, '#b98a3e');
  // Decorative bands.
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(-30, -21, 8, 42);
  ctx.fillRect(30, -21, 8, 42);
  ctx.restore();
}

function drawOwl(ctx, variant) {
  const cx = 474;
  const cy = 330;
  // Body.
  ctx.beginPath();
  ctx.ellipse(cx, cy + 6, 26, 32, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#a07c52';
  ctx.fill();
  outlinePath(ctx, 'rgba(40,22,8,0.55)', 2.2);
  ctx.beginPath();
  ctx.ellipse(cx, cy + 14, 17, 22, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f0dcb8';
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(cx - 10 + (i % 3) * 10, cy + 8 + Math.floor(i / 3) * 12 + (i % 2) * 4, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(122,90,55,0.7)';
    ctx.fill();
  }
  // Ear tufts and head.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + side * 16, cy - 26);
    ctx.lineTo(cx + side * 24, cy - 44);
    ctx.lineTo(cx + side * 7, cy - 32);
    ctx.closePath();
    ctx.fillStyle = '#7a5a3e';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(cx, cy - 14, 24, 21, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#bb9668';
  ctx.fill();
  outlinePath(ctx, 'rgba(40,22,8,0.5)', 2);
  // Face discs.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + side * 10, cy - 14, 9, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fff4da';
    ctx.fill();
  }
  // Eyes: both open in A, right one winking in B.
  for (const side of [-1, 1]) {
    const ex = cx + side * 10;
    if (variant === 1 && side > 0) {
      ctx.beginPath();
      ctx.moveTo(ex - 7, cy - 14);
      ctx.quadraticCurveTo(ex, cy - 9, ex + 7, cy - 14);
      ctx.strokeStyle = '#2e2013';
      ctx.lineWidth = 3.2;
      ctx.stroke();
    } else {
      circle(ctx, ex, cy - 14, 6.2, '#ffb52e');
      circle(ctx, ex, cy - 14, 3.2, '#1d1208');
      circle(ctx, ex + 1.6, cy - 16.4, 1.5, '#ffffff');
    }
  }
  // Beak.
  ctx.beginPath();
  ctx.moveTo(cx - 4, cy - 7);
  ctx.lineTo(cx + 4, cy - 7);
  ctx.lineTo(cx, cy - 1);
  ctx.closePath();
  ctx.fillStyle = '#e08a3d';
  ctx.fill();
  // Feet gripping the shelf top.
  ctx.strokeStyle = '#b98a3e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy + 36);
  ctx.lineTo(cx - 10, cy + 42);
  ctx.moveTo(cx + 10, cy + 36);
  ctx.lineTo(cx + 10, cy + 42);
  ctx.stroke();
}

function drawBookshelf(ctx, variant) {
  fillRoundedRect(ctx, 414, 362, 132, 168, 10, '#6e4525');
  fillRoundedRect(ctx, 422, 370, 116, 152, 7, '#4a2f1c');
  // Top row of books. The spine at x=488 is teal in A, green in B... recoloured in B.
  const topBooks = [
    [428, '#b33446'], [444, '#3fae9f'], [460, '#e8c87e'], [476, variant === 0 ? '#e04558' : '#4fd396'], [492, '#4a7bb5'], [508, '#a04f7e'],
  ];
  for (const [bx, color] of topBooks) {
    fillRoundedRect(ctx, bx, 382, 14, 58, 3, color);
    ctx.fillStyle = 'rgba(255,244,214,0.75)';
    ctx.fillRect(bx + 3, 392, 8, 3);
    ctx.fillRect(bx + 3, 422, 8, 3);
  }
  fillRoundedRect(ctx, 422, 442, 116, 9, 4, '#6e4525');
  // Bottom row: scrolls and bottles.
  for (let i = 0; i < 4; i++) {
    const bx = 432 + i * 26;
    ctx.beginPath();
    ctx.moveTo(bx, 508);
    ctx.lineTo(bx + 8, 458);
    ctx.lineTo(bx + 20, 458);
    ctx.lineTo(bx + 16, 508);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? '#35567f' : '#7a3b5e';
    ctx.fill();
    circle(ctx, bx + 12, 466, 4, '#e8c87e');
  }
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(422, 508, 116, 10);
}

function drawDesk(ctx, variant) {
  // Desk spans the left and centre; Mochi and the ink pot sit on it.
  fillRoundedRect(ctx, 36, 502, 390, 16, 7, '#8a5a30');
  fillRoundedRect(ctx, 36, 502, 390, 6, 3, '#a8743e');
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(52, 518, 14, 44);
  ctx.fillRect(396, 518, 14, 44);
  // Star charts spread on the desk.
  ctx.save();
  ctx.translate(230, 496);
  ctx.rotate(-0.06);
  fillRoundedRect(ctx, -52, -9, 104, 20, 3, '#efe3c2');
  ctx.fillStyle = '#35567f';
  for (const [sx, sy] of [[-38, 0], [-16, -3], [8, 2], [30, -2], [44, 3]]) circle(ctx, sx, sy, 2, '#35567f');
  ctx.strokeStyle = '#8a7a55';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-38, 0);
  ctx.lineTo(-16, -3);
  ctx.lineTo(8, 2);
  ctx.lineTo(30, -2);
  ctx.stroke();
  ctx.restore();
  // Ink pot: upright in A; tipped with a spill in B.
  if (variant === 0) {
    roundedRectPath(ctx, 380, 470, 24, 32, 6);
    ctx.fillStyle = '#2e4470';
    ctx.fill();
    outlinePath(ctx, 'rgba(10,14,26,0.6)', 2);
    ctx.beginPath();
    ctx.ellipse(392, 470, 12, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#1b2540';
    ctx.fill();
    circle(ctx, 414, 488, 7, '#b3c1cd');
    ctx.strokeStyle = '#b3c1cd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(414, 488, 7, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.save();
    ctx.translate(388, 490);
    ctx.rotate(1.85);
    roundedRectPath(ctx, -16, -4, 24, 20, 6);
    ctx.fillStyle = '#2e4470';
    ctx.fill();
    outlinePath(ctx, 'rgba(10,14,26,0.6)', 2);
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(384, 498, 30, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#1b2540';
    ctx.fill();
    circle(ctx, 404, 496, 9, '#1b2540');
    circle(ctx, 366, 500, 6, '#1b2540');
  }
  // Quill resting by the charts.
  ctx.strokeStyle = '#f5ead0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(316, 496);
  ctx.quadraticCurveTo(340, 478, 362, 476);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(348, 482, 16, 6, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(245,234,208,0.9)';
  ctx.fill();
}

function drawObservatoryRug(ctx, variant) {
  fillRoundedRect(ctx, 168, 512, 224, 62, 12, '#9c3247');
  fillRoundedRect(ctx, 178, 520, 204, 46, 9, '#b84253');
  ctx.strokeStyle = '#e8c87e';
  ctx.lineWidth = 3;
  roundedRectPath(ctx, 186, 527, 188, 32, 7);
  ctx.stroke();
  for (const dx of [214, 252, 290, 328]) {
    ctx.beginPath();
    ctx.moveTo(dx, 533);
    ctx.lineTo(dx + 12, 543);
    ctx.lineTo(dx, 553);
    ctx.lineTo(dx - 12, 543);
    ctx.closePath();
    ctx.fillStyle = '#3fae9f';
    ctx.fill();
    ctx.strokeStyle = '#ffe7b0';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
  // Fringe along the bottom edge: longer count in A.
  const fringeCount = variant === 0 ? 13 : 9;
  ctx.strokeStyle = '#fdf0d0';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < fringeCount; i++) {
    const fx = 182 + i * (196 / Math.max(1, fringeCount - 1));
    ctx.beginPath();
    ctx.moveTo(fx, 574);
    ctx.lineTo(fx + (i % 2 ? 3 : -2), 588);
    ctx.stroke();
  }
}

export function drawObservatory(ctx, variant, t = 0) {
  const wall = ctx.createLinearGradient(0, 0, 0, 600);
  wall.addColorStop(0, '#172139');
  wall.addColorStop(0.6, '#1f2c4e');
  wall.addColorStop(1, '#151c30');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 560, 600);
  for (const star of DOME_STARS) {
    ctx.fillStyle = 'rgba(255,246,200,0.7)';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.s * 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Domed ceiling arc and telescope slit.
  ctx.beginPath();
  ctx.arc(280, 240, 250, Math.PI, 0);
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(280, 240, 236, Math.PI, 0);
  ctx.strokeStyle = 'rgba(201,164,92,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  fillRoundedRect(ctx, 336, 2, 18, 52, 8, '#0e1626');
  ctx.fillStyle = 'rgba(180,210,255,0.85)';
  ctx.fillRect(342, 4, 6, 46);

  // Floorboards.
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(0, 500, 560, 100);
  ctx.fillStyle = '#55402c';
  ctx.fillRect(0, 500, 560, 9);
  ctx.strokeStyle = 'rgba(25,15,8,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 532 + i * 24);
    ctx.lineTo(560, 532 + i * 24);
    ctx.stroke();
  }

  drawConstellation(ctx, variant, t);
  drawOrrery(ctx, variant, t);
  drawClock(ctx, variant);

  // Gear wall, left-centre. The big gear loses its top tooth in B.
  fillRoundedRect(ctx, 58, 196, 210, 196, 14, 'rgba(20,28,52,0.55)');
  ctx.strokeStyle = 'rgba(201,164,92,0.5)';
  ctx.lineWidth = 2.5;
  roundedRectPath(ctx, 58, 196, 210, 196, 14);
  ctx.stroke();
  drawGear(ctx, 185, 268, 46, 12, variant === 1 ? 0 : -1, '#e0b054', '#8a6420');
  drawGear(ctx, 105, 350, 27, 10, -1, '#b3c1cd', '#5a6678');
  drawGear(ctx, 242, 358, 24, 10, -1, '#3fc4b2', '#225e58');

  drawTelescope(ctx, variant);
  drawBookshelf(ctx, variant);
  drawOwl(ctx, variant);
  drawObservatoryRug(ctx, variant);
  drawDesk(ctx, variant);

  // Mochi on the desk, left. Eye colour differs between panels.
  drawSmugOrangeCat(ctx, 138, 466, {
    tail: 'side',
    bell: false,
    eyeColor: variant === 0 ? '#2ee0a8' : '#ffb52e',
    scale: 0.9,
  });
}
