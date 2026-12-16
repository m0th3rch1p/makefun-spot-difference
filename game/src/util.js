// Small drawing helpers: seeded scatter, rounded shapes, paper grain and the museum cat.
export function seededRng(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeScatter(seed, count, minX, maxX, minY, maxY) {
  const rng = seededRng(seed);
  const points = [];
  for (let i = 0; i < count; i++) {
    points.push({ x: minX + rng() * (maxX - minX), y: minY + rng() * (maxY - minY), s: 0.6 + rng() * 0.9, p: rng() * Math.PI * 2 });
  }
  return points;
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function roundedRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.arcTo(x + width, y, x + width, y + r, r);
  ctx.lineTo(x + width, y + height - r);
  ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
  ctx.lineTo(x + r, y + height);
  ctx.arcTo(x, y + height, x, y + height - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

export function fillRoundedRect(ctx, x, y, width, height, radius, color) {
  roundedRectPath(ctx, x, y, width, height, radius);
  ctx.fillStyle = color;
  ctx.fill();
}

// Strokes the current path as a bold silhouette, so difference-bearing objects
// keep their shape at thumbnail size.
export function outlinePath(ctx, color = 'rgba(18,10,8,0.55)', width = 2.4) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function circle(ctx, x, y, radius, color) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function ellipseStroke(ctx, x, y, rx, ry, color, width) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function drawSoftShadow(ctx, x, y, width, height, alpha = 0.18) {
  ctx.save();
  ctx.fillStyle = `rgba(20,10,30,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, width / 2, height / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

let cachedGrainCanvas = null;
export function makeGrainCanvas(width = 560, height = 600) {
  if (cachedGrainCanvas && cachedGrainCanvas.width === width && cachedGrainCanvas.height === height) return cachedGrainCanvas;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext('2d');
  const rng = seededRng(20261216);
  for (let i = 0; i < 5200; i++) {
    const x = rng() * width;
    const y = rng() * height;
    const light = rng() > 0.5;
    g.fillStyle = light ? 'rgba(255,244,214,0.10)' : 'rgba(18,8,28,0.10)';
    g.fillRect(x, y, 1.4, 1.4);
  }
  for (let i = 0; i < 260; i++) {
    const x = rng() * width;
    const y = rng() * height;
    g.fillStyle = 'rgba(255,250,230,0.05)';
    g.fillRect(x, y, 7 + rng() * 16, 1);
  }
  cachedGrainCanvas = canvas;
  return canvas;
}

export function drawPaperGrain(ctx, x, y, width, height) {
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.drawImage(makeGrainCanvas(Math.round(width), Math.round(height)), x, y, width, height);
  ctx.restore();
}

export function drawVignette(ctx, x, y, width, height) {
  const grad = ctx.createRadialGradient(x + width / 2, y + height / 2, Math.min(width, height) * 0.32, x + width / 2, y + height / 2, Math.max(width, height) * 0.72);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(16,6,26,0.30)');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, width, height);
}

export function drawLeaf(ctx, x, y, length, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.55, -length * 0.34, length, 0);
  ctx.quadraticCurveTo(length * 0.55, length * 0.34, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  outlinePath(ctx, 'rgba(8,32,18,0.5)', 1.8);
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.lineTo(length - 5, 0);
  ctx.strokeStyle = 'rgba(10,40,25,0.35)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

// Mochi: a smug orange museum cat, drawn the same way in every room.
// opts: {tail:'curl'|'up'|'side', bell:boolean, eyeColor:string, wink:boolean, scale:number}
export function drawSmugOrangeCat(ctx, cx, cy, opts = {}) {
  const scale = opts.scale ?? 1;
  const tail = opts.tail ?? 'curl';
  const eyeColor = opts.eyeColor ?? '#2e7d5b';
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  // Tail first, behind the body.
  ctx.lineCap = 'round';
  if (tail === 'curl') {
    ctx.beginPath();
    ctx.moveTo(34, 28);
    ctx.bezierCurveTo(58, 26, 62, 4, 48, -2);
    ctx.bezierCurveTo(38, -6, 32, 4, 42, 8);
    ctx.strokeStyle = '#e07b2a';
    ctx.lineWidth = 11;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(34, 28);
    ctx.bezierCurveTo(58, 26, 62, 4, 48, -2);
    ctx.strokeStyle = '#f59a3d';
    ctx.lineWidth = 6;
    ctx.stroke();
  } else if (tail === 'up') {
    ctx.beginPath();
    ctx.moveTo(36, 26);
    ctx.bezierCurveTo(52, 14, 56, -16, 50, -34);
    ctx.strokeStyle = '#e07b2a';
    ctx.lineWidth = 11;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(36, 26);
    ctx.bezierCurveTo(52, 14, 56, -16, 50, -34);
    ctx.strokeStyle = '#f59a3d';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(50, -36, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#fdf3d8';
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(34, 30);
    ctx.quadraticCurveTo(62, 34, 66, 18);
    ctx.strokeStyle = '#e07b2a';
    ctx.lineWidth = 11;
    ctx.stroke();
  }
  // Body: a pear-shaped loaf, sitting.
  ctx.beginPath();
  ctx.moveTo(-34, 36);
  ctx.bezierCurveTo(-38, 2, -22, -18, 0, -20);
  ctx.bezierCurveTo(24, -18, 38, 4, 34, 36);
  ctx.closePath();
  ctx.fillStyle = '#f4932f';
  ctx.fill();
  outlinePath(ctx, 'rgba(88,36,4,0.55)', 2.2);
  // Cream chest bib.
  ctx.beginPath();
  ctx.ellipse(2, 18, 15, 20, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#fff3d6';
  ctx.fill();
  // Front paws.
  ctx.beginPath();
  ctx.ellipse(-12, 36, 11, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(14, 36, 11, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#d96f1f';
  ctx.fill();
  // Stripes on the back.
  ctx.strokeStyle = 'rgba(160,74,14,0.55)';
  ctx.lineWidth = 3;
  for (const sx of [-26, -17, -8]) {
    ctx.beginPath();
    ctx.moveTo(sx, -12);
    ctx.quadraticCurveTo(sx - 4, 0, sx - 2, 12);
    ctx.stroke();
  }
  // Head.
  ctx.beginPath();
  ctx.arc(0, -34, 27, 0, Math.PI * 2);
  ctx.fillStyle = '#ffa844';
  ctx.fill();
  outlinePath(ctx, 'rgba(88,36,4,0.55)', 2.2);
  // Ears.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 20, -52);
    ctx.lineTo(side * 26, -74);
    ctx.lineTo(side * 8, -62);
    ctx.closePath();
    ctx.fillStyle = '#e07b2a';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(side * 19, -54);
    ctx.lineTo(side * 23, -68);
    ctx.lineTo(side * 12, -61);
    ctx.closePath();
    ctx.fillStyle = '#ffb7a5';
    ctx.fill();
  }
  // Head stripes.
  ctx.strokeStyle = 'rgba(160,74,14,0.6)';
  ctx.lineWidth = 2.6;
  for (const sx of [-10, 0, 10]) {
    ctx.beginPath();
    ctx.moveTo(sx, -58);
    ctx.lineTo(sx * 1.15, -48);
    ctx.stroke();
  }
  // Eyes: smug half-lidded.
  for (const side of [-1, 1]) {
    const ex = side * 11;
    if (opts.wink && side > 0) {
      ctx.beginPath();
      ctx.moveTo(ex - 6, -36);
      ctx.quadraticCurveTo(ex, -32, ex + 6, -36);
      ctx.strokeStyle = '#3a2110';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(ex, -37, 5.4, 6.4, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#fff8e6';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(ex, -37, 3.1, 4.6, 0, 0, Math.PI * 2);
      ctx.fillStyle = eyeColor;
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(ex, -37, 1.1, 3.4, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#1d1208';
      ctx.fill();
      circle(ctx, ex + 1.2, -39.5, 1.1, '#ffffff');
    }
    // Heavy smug lid.
    ctx.beginPath();
    ctx.moveTo(side * 11 - 7, -43);
    ctx.quadraticCurveTo(side * 11, -39, side * 11 + 7, -43);
    ctx.strokeStyle = '#8a4410';
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  // Nose and smug smile.
  ctx.beginPath();
  ctx.moveTo(-3.5, -27);
  ctx.lineTo(3.5, -27);
  ctx.lineTo(0, -23);
  ctx.closePath();
  ctx.fillStyle = '#c24b4b';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -23);
  ctx.quadraticCurveTo(1, -18, 8, -19);
  ctx.moveTo(0, -23);
  ctx.quadraticCurveTo(-1, -18, -8, -20);
  ctx.strokeStyle = '#6e3410';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Whiskers.
  ctx.strokeStyle = 'rgba(255,248,225,0.85)';
  ctx.lineWidth = 1.4;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(side * 13, -27 + i * 3);
      ctx.lineTo(side * 30, -30 + i * 5);
      ctx.stroke();
    }
  }
  // Collar and (sometimes) bell.
  ctx.beginPath();
  ctx.arc(0, -16, 19, 0.25 * Math.PI, 0.75 * Math.PI);
  ctx.strokeStyle = '#7a2e3f';
  ctx.lineWidth = 5;
  ctx.stroke();
  if (opts.bell) {
    circle(ctx, 0, -8, 7.5, '#ffd35e');
    ctx.beginPath();
    ctx.arc(0, -8, 7.5, 0, Math.PI * 2);
    outlinePath(ctx, 'rgba(90,60,5,0.8)', 1.8);
    ctx.beginPath();
    ctx.moveTo(-5.5, -8);
    ctx.lineTo(5.5, -8);
    ctx.strokeStyle = '#8a6a25';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    circle(ctx, 0, -4.8, 1.7, '#8a6a25');
    circle(ctx, -2, -10, 1.6, '#fff3c0');
  }
  ctx.restore();
}
