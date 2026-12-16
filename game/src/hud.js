// Header, countdown clock, counter pill, pips, hint button and footer line.
import {
  BRASS, COUNTER_PILL_RECT, CREAM, HINT_BUTTON_RECT, PIPS_CENTER, ROOMS, VIEW_W,
  formatClock,
} from './config.js';
import { circle, fillRoundedRect, roundedRectPath } from './util.js';

export function drawClockGlyph(ctx, x, y, radius, color) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.lineCap = 'round';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - radius * 0.55);
  ctx.moveTo(x, y);
  ctx.lineTo(x + radius * 0.42, y + radius * 0.25);
  ctx.stroke();
  ctx.restore();
}

export function clockColorForTime(timeLeft, phase) {
  if (timeLeft < 10) return Math.sin(phase * 7) > 0 ? '#ff5a4e' : '#e03a2e';
  if (timeLeft < 20) return '#f2a81c';
  return CREAM;
}

export function drawHeader(ctx, state) {
  const room = ROOMS[state.roomIndex] ?? ROOMS[0];
  const grad = ctx.createLinearGradient(0, 0, 0, 84);
  grad.addColorStop(0, '#2e1f49');
  grad.addColorStop(1, '#1d1332');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, 84);
  ctx.fillStyle = BRASS;
  ctx.fillRect(0, 82, VIEW_W, 2);

  // Left: title and the plainly-worded subtitle.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 24px Georgia, "Times New Roman", serif';
  ctx.fillText("MOCHI'S MIDNIGHT MUSEUM", 34, 35);
  ctx.fillStyle = BRASS;
  ctx.font = 'bold 12px Verdana, Geneva, sans-serif';
  ctx.fillText('SPOT THE DIFFERENCE · FIND 10 CHANGES BETWEEN THE PANELS', 36, 63);

  // Centre: current room label in a brass pill.
  ctx.font = 'bold 15.5px Verdana, Geneva, sans-serif';
  const label = room.label;
  const labelW = ctx.measureText(label).width + 44;
  const lx = VIEW_W / 2 - labelW / 2;
  fillRoundedRect(ctx, lx, 24, labelW, 36, 18, 'rgba(201,164,92,0.16)');
  ctx.strokeStyle = 'rgba(201,164,92,0.65)';
  ctx.lineWidth = 1.6;
  roundedRectPath(ctx, lx, 24, labelW, 36, 18);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8c87e';
  ctx.fillText(label, VIEW_W / 2, 48);

  // Right: big countdown clock.
  const color = clockColorForTime(state.timeLeft, state.animTime);
  drawClockGlyph(ctx, 1042, 42, 19, color);
  ctx.textAlign = 'right';
  ctx.font = 'bold 38px "Courier New", monospace';
  ctx.fillStyle = color;
  ctx.fillText(formatClock(state.timeLeft), 1246, 55);
}

export function drawCounterPill(ctx, state) {
  const found = state.foundIds.size;
  const perRoom = 10;
  const rect = COUNTER_PILL_RECT;
  fillRoundedRect(ctx, rect.x, rect.y, rect.width, rect.height, 26, '#2a1c3d');
  ctx.strokeStyle = 'rgba(201,164,92,0.7)';
  ctx.lineWidth = 2;
  roundedRectPath(ctx, rect.x, rect.y, rect.width, rect.height, 26);
  ctx.stroke();
  ctx.font = 'bold 24px Verdana, Geneva, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = CREAM;
  ctx.fillText(`${found} / ${perRoom} found · ${perRoom - found} to find`, rect.x + rect.width / 2, rect.y + rect.height / 2 + 1);
}

export function drawPips(ctx, state) {
  const spacing = 27;
  const startX = PIPS_CENTER.x - (9 * spacing) / 2;
  for (let i = 0; i < 10; i++) {
    const x = startX + i * spacing;
    const y = PIPS_CENTER.y;
    if (state.foundIds.has(i)) {
      circle(ctx, x, y, 10, '#e8a81c');
      ctx.strokeStyle = '#fff3c4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#5d3a08';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 4, y + 1);
      ctx.lineTo(x - 1, y + 4);
      ctx.lineTo(x + 5, y - 4);
      ctx.stroke();
    } else {
      circle(ctx, x, y, 10, 'rgba(253,243,216,0.16)');
      ctx.strokeStyle = 'rgba(201,164,92,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

export function drawHintButton(ctx, state) {
  const rect = HINT_BUTTON_RECT;
  const cooldownLeft = Math.max(0, state.hintCooldownUntil - state.animTime);
  const disabled = state.hintsLeft <= 0 || cooldownLeft > 0 || state.mode !== 'playing';
  fillRoundedRect(ctx, rect.x, rect.y, rect.width, rect.height, 14, disabled ? '#3a2c4a' : '#7a2e3f');
  fillRoundedRect(ctx, rect.x, rect.y, rect.width, 16, 8, disabled ? '#4a3a5c' : '#9c4256');
  ctx.strokeStyle = disabled ? 'rgba(160,140,180,0.4)' : '#e88ca0';
  ctx.lineWidth = 2;
  roundedRectPath(ctx, rect.x, rect.y, rect.width, rect.height, 14);
  ctx.stroke();
  ctx.font = 'bold 24px Verdana, Geneva, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = disabled ? 'rgba(230,220,245,0.55)' : '#fdf3d8';
  const label = cooldownLeft > 0 ? `HINT (H) · ${state.hintsLeft} · ${Math.ceil(cooldownLeft)}s` : `HINT (H) · ${state.hintsLeft}`;
  ctx.fillText(label, rect.x + rect.width / 2, rect.y + rect.height / 2 + 1);
}

export function drawComboPill(ctx, state) {
  const combo = Math.min(state.combo ?? 1, 3);
  if (combo < 2) return;
  const width = 126;
  const height = 36;
  const x = 436;
  const y = 718;
  const pulse = state.frozen ? 1 : 1 + 0.16 * Math.max(0, Math.min(1, ((state.comboPulseUntil ?? 0) - state.animTime) / 0.25));
  const [fill, edge, text] = combo >= 3 ? ['#8e2f3c', '#ffd23d', '#fff3c4'] : ['#b3541e', '#f2b04e', '#fff3c4'];
  ctx.save();
  ctx.translate(x + width / 2, y + height / 2);
  ctx.scale(pulse, pulse);
  fillRoundedRect(ctx, -width / 2, -height / 2, width, height, 18, fill);
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2.5;
  roundedRectPath(ctx, -width / 2, -height / 2, width, height, 18);
  ctx.stroke();
  ctx.font = 'bold 19px Verdana, Geneva, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = text;
  ctx.fillText(`COMBO x${combo}`, 0, 1);
  ctx.restore();
}

export function drawFooter(ctx, state) {
  drawCounterPill(ctx, state);
  drawComboPill(ctx, state);
  drawPips(ctx, state);
  drawHintButton(ctx, state);
  ctx.font = '19px Verdana, Geneva, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(230,220,200,0.78)';
  ctx.fillText('Click a difference on either panel · Arrows move · Enter marks', VIEW_W / 2, 784);
}

export function isHintButtonHit(x, y) {
  const r = HINT_BUTTON_RECT;
  return x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height;
}
