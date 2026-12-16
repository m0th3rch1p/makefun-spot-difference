// Sparkles, wrong-click ripples, floating +4s / -3s text and finale confetti.
export function createEffectsState() {
  return { sparkles: [], ripples: [], floaters: [], confetti: [] };
}

export function burstSparkles(effects, x, y, nowSec) {
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2 + (i % 3) * 0.12;
    const speed = 55 + (i % 4) * 22;
    effects.sparkles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 26,
      born: nowSec,
      life: 0.65,
      size: 2.4 + (i % 3),
      hue: i % 3 === 0 ? '#fff3c4' : '#e8c87e',
    });
  }
}

export function addFloatingText(effects, x, y, text, color, nowSec) {
  effects.floaters.push({ x, y, text, color, born: nowSec, life: 1.05 });
}

export function addWrongRipple(effects, x, y, nowSec) {
  effects.ripples.push({ x, y, born: nowSec, life: 0.55 });
}

export function spawnConfetti(effects, nowSec, count = 90) {
  const colors = ['#e8c87e', '#f27d5c', '#7fd1b0', '#9fc3d8', '#f2b04e', '#e88ca0'];
  for (let i = 0; i < count; i++) {
    effects.confetti.push({
      x: 180 + ((i * 137) % 920),
      y: -20 - (i % 12) * 18,
      vx: ((i * 53) % 50) - 25,
      vy: 55 + (i % 5) * 16,
      rot: (i * 0.7) % Math.PI,
      spin: 1 + (i % 4) * 0.5,
      born: nowSec,
      life: 3.4,
      color: colors[i % colors.length],
      w: 7 + (i % 3) * 3,
    });
  }
}

export function updateEffects(effects, dt, nowSec) {
  for (const s of effects.sparkles) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += 130 * dt;
    s.vx *= 0.985;
  }
  effects.sparkles = effects.sparkles.filter((s) => nowSec - s.born < s.life);
  for (const f of effects.floaters) f.y -= dt * 42;
  effects.floaters = effects.floaters.filter((f) => nowSec - f.born < f.life);
  effects.ripples = effects.ripples.filter((r) => nowSec - r.born < r.life);
  for (const c of effects.confetti) {
    c.x += c.vx * dt + Math.sin(nowSec * 3 + c.rot * 4) * dt * 14;
    c.y += c.vy * dt;
    c.rot += c.spin * dt;
  }
  effects.confetti = effects.confetti.filter((c) => nowSec - c.born < c.life && c.y < 820);
}

export function drawEffects(ctx, effects, nowSec, frozen = false) {
  const t = frozen ? 0.32 : nowSec;
  // Ripples (red X rings for wrong clicks).
  for (const ripple of effects.ripples) {
    const age = frozen ? 0.2 : nowSec - ripple.born;
    const progress = Math.min(1, age / ripple.life);
    ctx.save();
    ctx.translate(ripple.x, ripple.y);
    ctx.strokeStyle = `rgba(224,84,84,${1 - progress})`;
    ctx.lineWidth = 4 * (1 - progress) + 1;
    ctx.beginPath();
    ctx.arc(0, 0, 8 + progress * 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-9, -9);
    ctx.lineTo(9, 9);
    ctx.moveTo(9, -9);
    ctx.lineTo(-9, 9);
    ctx.strokeStyle = `rgba(224,84,84,${1 - progress * 0.7})`;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
    void t;
  }
  // Sparkles.
  for (const s of effects.sparkles) {
    const age = frozen ? 0.22 : nowSec - s.born;
    const progress = Math.min(1, age / s.life);
    const alpha = 1 - progress;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(progress * 2.2);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = s.hue;
    const r = s.size * (1.2 - progress * 0.5);
    ctx.beginPath();
    ctx.moveTo(0, -r * 2.2);
    ctx.lineTo(r * 0.7, -r * 0.7);
    ctx.lineTo(r * 2.2, 0);
    ctx.lineTo(r * 0.7, r * 0.7);
    ctx.lineTo(0, r * 2.2);
    ctx.lineTo(-r * 0.7, r * 0.7);
    ctx.lineTo(-r * 2.2, 0);
    ctx.lineTo(-r * 0.7, -r * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  // Floating score text.
  for (const f of effects.floaters) {
    const age = frozen ? 0.35 : nowSec - f.born;
    const progress = Math.min(1, age / f.life);
    ctx.save();
    ctx.globalAlpha = 1 - progress * progress;
    ctx.font = 'bold 28px Verdana, Geneva, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(24,12,36,0.85)';
    const yy = f.y - (frozen ? 8 : 0);
    ctx.strokeText(f.text, f.x, yy);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, yy);
    ctx.restore();
  }
  // Confetti (finale).
  for (const c of effects.confetti) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.w / 2, -c.w / 3, c.w, c.w * 0.62);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
