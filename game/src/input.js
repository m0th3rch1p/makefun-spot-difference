// Mouse and keyboard input: clicks, the reticle, Tab panel switch, H for hint.
import { ensureAudioContext } from './audio.js';
import { isHintButtonHit } from './hud.js';
import { panelIndexAt, screenToPanelLocal } from './panels.js';

export function bindGameInput(canvas, state, toLogical, callbacks) {
  canvas.addEventListener('pointerdown', (event) => {
    ensureAudioContext();
    canvas.focus();
    const point = toLogical(event.clientX, event.clientY);
    if (state.mode === 'playing' && isHintButtonHit(point.x, point.y)) {
      callbacks.onHint();
      return;
    }
    const panel = panelIndexAt(point.x, point.y);
    if (panel >= 0) {
      const local = screenToPanelLocal(point.x, point.y, panel);
      state.reticle.panel = panel;
      state.reticle.x = local.x;
      state.reticle.y = local.y;
      state.reticle.visible = true;
      callbacks.onMarkAt(panel, local.x, local.y, point.x, point.y);
      return;
    }
    callbacks.onPointerElsewhere(point.x, point.y);
  });

  canvas.addEventListener('pointermove', (event) => {
    const point = toLogical(event.clientX, event.clientY);
    state.hover = point;
    canvas.style.cursor = isHintButtonHit(point.x, point.y) || panelIndexAt(point.x, point.y) >= 0 ? 'pointer' : 'default';
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat && !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    ensureAudioContext();
    const step = event.shiftKey ? 3 : 13;
    state.reticle.visible = true;
    switch (event.key) {
      case 'ArrowLeft':
        state.reticle.x = Math.max(6, state.reticle.x - step);
        event.preventDefault();
        break;
      case 'ArrowRight':
        state.reticle.x = Math.min(554, state.reticle.x + step);
        event.preventDefault();
        break;
      case 'ArrowUp':
        state.reticle.y = Math.max(6, state.reticle.y - step);
        event.preventDefault();
        break;
      case 'ArrowDown':
        state.reticle.y = Math.min(594, state.reticle.y + step);
        event.preventDefault();
        break;
      case 'Tab':
        state.reticle.panel = state.reticle.panel === 0 ? 1 : 0;
        event.preventDefault();
        break;
      case 'Enter':
      case ' ':
        callbacks.onMarkAtReticle();
        event.preventDefault();
        break;
      case 'h':
      case 'H':
        callbacks.onHint();
        break;
      default:
        break;
    }
  });
}
