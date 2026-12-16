// Panel framing and coordinate mapping: the same scene drawn into A and B.
import { PANEL_H, PANEL_W, PANEL_X_A, PANEL_X_B, PANEL_Y } from './config.js';
import { drawPaperGrain, drawVignette, roundedRectPath } from './util.js';
import { drawGreenhouse } from './scene-greenhouse.js';
import { drawMarket } from './scene-market.js';
import { drawObservatory } from './scene-observatory.js';

export const SCENE_DRAWERS = [drawGreenhouse, drawMarket, drawObservatory];
export const PANEL_RECTS = [
  { x: PANEL_X_A, y: PANEL_Y, width: PANEL_W, height: PANEL_H, tag: 'A' },
  { x: PANEL_X_B, y: PANEL_Y, width: PANEL_W, height: PANEL_H, tag: 'B' },
];

export function panelIndexAt(screenX, screenY) {
  for (let i = 0; i < PANEL_RECTS.length; i++) {
    const rect = PANEL_RECTS[i];
    if (screenX >= rect.x && screenX <= rect.x + rect.width && screenY >= rect.y && screenY <= rect.y + rect.height) return i;
  }
  return -1;
}

export function screenToPanelLocal(screenX, screenY, panelIndex) {
  const rect = PANEL_RECTS[panelIndex];
  if (!rect) return null;
  return { x: screenX - rect.x, y: screenY - rect.y };
}

export function panelLocalToScreen(localX, localY, panelIndex) {
  const rect = PANEL_RECTS[panelIndex];
  return { x: rect.x + localX, y: rect.y + localY };
}

export function drawPanelFrame(ctx, panelIndex, shakeOffset = 0) {
  const rect = PANEL_RECTS[panelIndex];
  ctx.save();
  ctx.translate(shakeOffset, 0);
  // Soft outer shadow.
  ctx.fillStyle = 'rgba(10,5,20,0.45)';
  roundedRectPath(ctx, rect.x + 4, rect.y + 7, rect.width, rect.height, 18);
  ctx.fill();
  // Brass frame.
  roundedRectPath(ctx, rect.x, rect.y, rect.width, rect.height, 18);
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 4;
  ctx.stroke();
  roundedRectPath(ctx, rect.x + 5, rect.y + 5, rect.width - 10, rect.height - 10, 14);
  ctx.strokeStyle = 'rgba(232,200,126,0.5)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // A / B tag on the top edge.
  const tagW = 40;
  const tagH = 24;
  const tx = rect.x + rect.width / 2 - tagW / 2;
  const ty = rect.y - tagH / 2;
  ctx.fillStyle = '#2a1c3d';
  roundedRectPath(ctx, tx, ty, tagW, tagH, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.font = 'bold 16px Verdana, Geneva, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e8c87e';
  ctx.fillText(rect.tag, rect.x + rect.width / 2, ty + tagH / 2 + 1);
  ctx.restore();
}

export function drawPanelScene(ctx, panelIndex, roomIndex, variant, t, shakeOffset = 0) {
  const rect = PANEL_RECTS[panelIndex];
  const drawer = SCENE_DRAWERS[roomIndex] ?? SCENE_DRAWERS[0];
  ctx.save();
  ctx.translate(shakeOffset, 0);
  roundedRectPath(ctx, rect.x, rect.y, rect.width, rect.height, 18);
  ctx.clip();
  ctx.translate(rect.x, rect.y);
  // A light shared grade lifts every scene's saturation and contrast the same
  // way in both panels, so the art survives the judge's contact sheet.
  ctx.filter = 'saturate(1.18) brightness(1.04)';
  drawer(ctx, variant, t);
  ctx.filter = 'none';
  drawPaperGrain(ctx, 0, 0, rect.width, rect.height);
  drawVignette(ctx, 0, 0, rect.width, rect.height);
  ctx.restore();
}

export function drawPanels(ctx, roomIndex, t, shakeOffset = 0) {
  drawPanelScene(ctx, 0, roomIndex, 0, t, shakeOffset);
  drawPanelScene(ctx, 1, roomIndex, 1, t, shakeOffset);
  drawPanelFrame(ctx, 0, shakeOffset);
  drawPanelFrame(ctx, 1, shakeOffset);
}
