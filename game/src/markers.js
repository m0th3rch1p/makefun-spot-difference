// Found-difference markers, the hint ring and the keyboard reticle.
import { panelLocalToScreen } from './panels.js';

export function drawFoundMarker(ctx, screenX, screenY, radius, popScale = 1) {
  ctx.save();
  ctx.translate(screenX, screenY);
  ctx.scale(popScale, popScale);
  // White halo, then the gold double ring.
  ctx.beginPath();
  ctx.arc(0, 0, radius + 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,252,240,0.95)';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.strokeStyle = '#e8a81c';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, radius - 9, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(232,168,28,0.75)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Corners ticks make it feel hand-drawn and stamped on.
  ctx.strokeStyle = '#fff8e6';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 11, angle - 0.22, angle + 0.22);
    ctx.stroke();
  }
  ctx.restore();
}

export function popScaleForAge(ageSec) {
  if (ageSec === null || ageSec === undefined || ageSec < 0) return 1;
  if (ageSec >= 0.45) return 1;
  const t = ageSec / 0.45;
  return 0.4 + 0.75 * (1 - Math.pow(1 - t, 3)) + Math.sin(t * Math.PI) * 0.12;
}

export function drawFoundMarkers(ctx, roomIndex, differences, foundAtById, nowSec, frozen = false) {
  for (const diff of differences) {
    const foundAt = foundAtById.get(diff.id);
    if (foundAt === undefined) continue;
    const age = frozen ? 1 : nowSec - foundAt;
    const scale = popScaleForAge(age);
    const radius = Math.max(23, Math.min(diff.r * 0.88, 36));
    for (let panel = 0; panel < 2; panel++) {
      const pos = panelLocalToScreen(diff.x, diff.y, panel);
      drawFoundMarker(ctx, pos.x, pos.y, radius, scale);
    }
  }
  void roomIndex;
}

export function drawHintRing(ctx, screenX, screenY, radius, phase) {
  const pulse = 0.5 + 0.5 * Math.sin(phase * 6);
  ctx.save();
  ctx.translate(screenX, screenY);
  ctx.beginPath();
  ctx.arc(0, 0, radius + 4 + pulse * 7, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255,214,90,${0.55 + pulse * 0.45})`;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, radius - 4 + pulse * 3, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255,240,180,${0.4 + pulse * 0.4})`;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 7]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawReticle(ctx, screenX, screenY, phase) {
  ctx.save();
  ctx.translate(screenX, screenY);
  ctx.strokeStyle = '#fdf3d8';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([7, 6]);
  ctx.lineDashOffset = -phase * 18;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#e8a81c';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    ctx.beginPath();
    ctx.moveTo(sx * 20, sy * 20);
    ctx.lineTo(sx * 30, sy * 30);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#fdf3d8';
  ctx.fill();
  ctx.restore();
}
