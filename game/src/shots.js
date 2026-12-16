// Deterministic ?shot= states so screenshots are real renders at a fixed phase.
import { differenceById } from './differences.js';

export function getShotMode(searchParams) {
  return searchParams.get('shot') ?? null;
}

function markFound(state, ids, atSec) {
  for (const id of ids) {
    state.foundIds.add(id);
    state.foundAtById.set(id, atSec);
  }
}

export function applyShotState(state, shot) {
  state.shotMode = shot;
  state.frozen = true;
  state.animTime = 1.35;
  state.combo = 1;
  state.comboExpiresAt = 0;
  state.comboPulseUntil = 0;
  state.bestCombo = 1;
  state.bestComboOverall = 1;
  state.effects.sparkles.length = 0;
  state.effects.floaters.length = 0;
  state.effects.ripples.length = 0;
  state.effects.confetti.length = 0;

  if (shot === 'cover') {
    state.mode = 'playing';
    state.roomIndex = 0;
    state.foundIds = new Set();
    state.foundAtById = new Map();
    markFound(state, [0, 1, 2], state.animTime - 5);
    state.timeLeft = 72;
    state.hintsLeft = 3;
    state.hintTargetId = null;
    state.reticle.visible = false;
  } else if (shot === 'set2') {
    state.mode = 'playing';
    state.roomIndex = 1;
    state.foundIds = new Set();
    state.foundAtById = new Map();
    markFound(state, [0, 2, 4, 6], state.animTime - 5);
    state.timeLeft = 47;
    state.hintsLeft = 2;
    state.hintTargetId = 8;
    state.hintUntil = state.animTime + 2;
    state.reticle.visible = false;
    state.combo = 2;
    state.comboExpiresAt = state.animTime + 6;
    state.bestCombo = 2;
    state.bestComboOverall = 2;
  } else if (shot === 'set3') {
    state.mode = 'playing';
    state.roomIndex = 2;
    state.foundIds = new Set();
    state.foundAtById = new Map();
    markFound(state, [0, 1, 2, 3, 4, 5, 6], state.animTime - 5);
    state.timeLeft = 9;
    state.hintsLeft = 1;
    state.hintTargetId = null;
    const saturn = differenceById(2, 7);
    state.reticle.panel = 1;
    state.reticle.x = saturn.x + 18;
    state.reticle.y = saturn.y + 14;
    state.reticle.visible = true;
    state.combo = 3;
    state.comboExpiresAt = state.animTime + 6;
    state.bestCombo = 3;
    state.bestComboOverall = 3;
  } else if (shot === 'finale') {
    state.mode = 'finale';
    state.roomIndex = 2;
    state.roomStars = [3, 2, 3];
    state.totalElapsedSec = 221;
    state.finalePlayed = true;
    state.bestComboOverall = 3;
  }
}
