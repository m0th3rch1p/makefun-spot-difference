// Boot, game state machine and the animation loop for Mochi's Midnight Museum.
import {
  COMBO_MAX, COMBO_WINDOW_SEC, FIND_BONUS_SEC, HEADER_H, HINT_COOLDOWN_SEC, HINT_COST_SEC, HINTS_PER_ROOM,
  PANEL_H, PANEL_W, ROOM_TIME_SEC, ROOMS, VIEW_H, VIEW_W, WRONG_PENALTY_SEC, formatClock, starsForRoom, starsForTimeLeft,
} from './config.js';
import { differenceById, getDifferences, hitTestDifferences, unfoundDifferences } from './differences.js';
import {
  addFloatingText, addWrongRipple, burstSparkles, createEffectsState,
  drawEffects, spawnConfetti, updateEffects,
} from './effects.js';
import { drawFooter, drawHeader } from './hud.js';
import { bindGameInput } from './input.js';
import { drawHintRing, drawFoundMarkers, drawReticle } from './markers.js';
import { drawPanels, panelLocalToScreen } from './panels.js';
import { applyShotState, getShotMode } from './shots.js';
import { drawSmugOrangeCat, fillRoundedRect, roundedRectPath } from './util.js';
import {
  ensureAudioContext, playFinaleSound, playFindChime, playHintSound,
  playRoomClearSound, playStarChime, playTick, playWrongBuzz,
} from './audio.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

const state = {
  mode: 'playing',
  roomIndex: 0,
  foundIds: new Set(),
  foundAtById: new Map(),
  timeLeft: ROOM_TIME_SEC,
  roomElapsedSec: 0,
  totalElapsedSec: 0,
  roomStars: [],
  hintsLeft: HINTS_PER_ROOM,
  hintCooldownUntil: 0,
  hintTargetId: null,
  hintUntil: 0,
  animTime: 0,
  reticle: { panel: 0, x: 280, y: 300, visible: false },
  effects: createEffectsState(),
  shakeUntil: 0,
  lastTickSecond: -1,
  frozen: false,
  shotMode: null,
  finalePlayed: false,
  hover: null,
  combo: 1,
  comboExpiresAt: 0,
  comboPulseUntil: 0,
  bestCombo: 1,
  bestComboOverall: 1,
  roomClearAt: 0,
  starChimesPlayed: 0,
};

let viewScaleX = 1;
let viewScaleY = 1;
let viewOffsetX = 0;
let viewOffsetY = 0;
let pixelRatio = 1;

function resizeCanvas() {
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * pixelRatio);
  canvas.height = Math.round(window.innerHeight * pixelRatio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  const scaleX = window.innerWidth / VIEW_W;
  const scaleY = window.innerHeight / VIEW_H;
  // Near the game's own 1280x800 aspect, stretch to fill; on very different
  // window shapes, letterbox instead of distorting the panels.
  const aspectRatio = scaleX / scaleY;
  if (aspectRatio > 0.94 && aspectRatio < 1.06) {
    viewScaleX = scaleX;
    viewScaleY = scaleY;
    viewOffsetX = 0;
    viewOffsetY = 0;
  } else {
    const uniform = Math.min(scaleX, scaleY);
    viewScaleX = uniform;
    viewScaleY = uniform;
    viewOffsetX = (window.innerWidth - VIEW_W * uniform) / 2;
    viewOffsetY = (window.innerHeight - VIEW_H * uniform) / 2;
  }
}

function toLogical(clientX, clientY) {
  return { x: (clientX - viewOffsetX) / viewScaleX, y: (clientY - viewOffsetY) / viewScaleY };
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function resetRoom(roomIndex) {
  state.roomIndex = roomIndex;
  state.foundIds = new Set();
  state.foundAtById = new Map();
  state.timeLeft = ROOM_TIME_SEC;
  state.roomElapsedSec = 0;
  state.hintsLeft = HINTS_PER_ROOM;
  state.hintCooldownUntil = 0;
  state.hintTargetId = null;
  state.hintUntil = 0;
  state.reticle = { panel: 0, x: 280, y: 300, visible: false };
  state.lastTickSecond = -1;
  state.mode = 'playing';
  state.combo = 1;
  state.comboExpiresAt = 0;
  state.comboPulseUntil = 0;
  state.bestCombo = 1;
  state.starChimesPlayed = 0;
}

function startNextRoom() {
  const next = state.roomIndex + 1;
  if (next >= ROOMS.length) {
    state.mode = 'finale';
    if (!state.frozen) {
      spawnConfetti(state.effects, state.animTime, 110);
      playFinaleSound();
    }
    announce('Museum complete. All three rooms cleared.');
    return;
  }
  resetRoom(next);
  announce(`Room ${next + 1}: ${ROOMS[next].shortName}. Find 10 differences.`);
}

function restartGame() {
  state.totalElapsedSec = 0;
  state.roomStars = [];
  state.bestComboOverall = 1;
  state.effects = createEffectsState();
  resetRoom(0);
  announce('Room 1: The Moonlit Greenhouse. Find 10 differences.');
}

function completeRoomIfDone() {
  if (state.foundIds.size < 10) return;
  const stars = starsForRoom(state.timeLeft, state.bestCombo);
  state.roomStars[state.roomIndex] = stars;
  state.mode = 'roomClear';
  state.roomClearAt = state.animTime;
  state.starChimesPlayed = 0;
  state.bestComboOverall = Math.max(state.bestComboOverall, state.bestCombo);
  state.hintTargetId = null;
  playRoomClearSound();
  announce(`Room clear with ${stars} ${stars === 1 ? 'star' : 'stars'}.`);
}

export function markDifferenceAt(panelIndex, localX, localY, screenX, screenY) {
  if (state.mode !== 'playing') return;
  const hit = hitTestDifferences(state.roomIndex, localX, localY, state.foundIds);
  if (hit) {
    // Find streak: a find within COMBO_WINDOW_SEC of the previous one raises the
    // multiplier x1 -> x2 -> x3 (capped); the gap or a wrong click resets it.
    const chained = state.animTime <= state.comboExpiresAt;
    state.combo = chained ? Math.min(state.combo + 1, COMBO_MAX) : 1;
    state.comboExpiresAt = state.animTime + COMBO_WINDOW_SEC;
    state.comboPulseUntil = state.animTime + 0.25;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const bonus = FIND_BONUS_SEC * state.combo;
    state.foundIds.add(hit.id);
    state.foundAtById.set(hit.id, state.animTime);
    state.timeLeft += bonus;
    if (state.hintTargetId === hit.id) state.hintTargetId = null;
    const screenPos = panelLocalToScreen(hit.x, hit.y, panelIndex);
    burstSparkles(state.effects, screenPos.x, screenPos.y, state.animTime);
    const otherPanelPos = panelLocalToScreen(hit.x, hit.y, panelIndex === 0 ? 1 : 0);
    burstSparkles(state.effects, otherPanelPos.x, otherPanelPos.y, state.animTime);
    const bonusColor = state.combo >= 3 ? '#ffd23d' : state.combo === 2 ? '#ffe98a' : '#a9ffbe';
    addFloatingText(state.effects, screenX, screenY - 14, `+${bonus}s`, bonusColor, state.animTime);
    if (state.combo >= 2) addFloatingText(state.effects, screenX, screenY - 44, `COMBO x${state.combo}`, bonusColor, state.animTime);
    playFindChime(state.combo);
    const remaining = 10 - state.foundIds.size;
    announce(`Found ${hit.label}. ${remaining} to find.`);
    completeRoomIfDone();
  } else {
    state.combo = 1;
    state.comboExpiresAt = 0;
    state.timeLeft = Math.max(0, state.timeLeft - WRONG_PENALTY_SEC);
    addWrongRipple(state.effects, screenX, screenY, state.animTime);
    addFloatingText(state.effects, screenX, screenY - 16, `-${WRONG_PENALTY_SEC}s`, '#ff9a8a', state.animTime);
    state.shakeUntil = state.animTime + 0.35;
    playWrongBuzz();
    announce('Not quite. Minus 3 seconds.');
    if (state.timeLeft <= 0) state.mode = 'timeout';
  }
}

export function markDifferenceAtReticle() {
  ensureAudioContext();
  if (state.mode === 'roomClear') {
    startNextRoom();
    return;
  }
  if (state.mode === 'timeout') {
    resetRoom(state.roomIndex);
    announce('Room restarted. Good luck.');
    return;
  }
  if (state.mode === 'finale') {
    restartGame();
    return;
  }
  const pos = panelLocalToScreen(state.reticle.x, state.reticle.y, state.reticle.panel);
  markDifferenceAt(state.reticle.panel, state.reticle.x, state.reticle.y, pos.x, pos.y);
}

export function useHint() {
  if (state.mode !== 'playing' || state.frozen) return;
  if (state.hintsLeft <= 0 || state.animTime < state.hintCooldownUntil) return;
  const unfound = unfoundDifferences(state.roomIndex, state.foundIds);
  if (unfound.length === 0) return;
  const target = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.timeLeft = Math.max(0, state.timeLeft - HINT_COST_SEC);
  state.hintCooldownUntil = state.animTime + HINT_COOLDOWN_SEC;
  state.hintTargetId = target.id;
  state.hintUntil = state.animTime + 2;
  playHintSound();
  addFloatingText(state.effects, 1098, 700, `-${HINT_COST_SEC}s`, '#e8c87e', state.animTime);
  announce('Hint: watch the pulsing gold ring.');
  if (state.timeLeft <= 0) {
    state.hintTargetId = null;
    state.mode = 'timeout';
  }
}

function handlePointerElsewhere() {
  if (state.mode === 'roomClear') startNextRoom();
  else if (state.mode === 'timeout') {
    resetRoom(state.roomIndex);
    announce('Room restarted. Good luck.');
  } else if (state.mode === 'finale') restartGame();
}

function roomClearElapsed() {
  return state.frozen ? 10 : state.animTime - state.roomClearAt;
}

// How many of the earned stars have grown in so far (shared by update and draw).
function revealedStars(stars) {
  const elapsed = roomClearElapsed();
  if (elapsed < 0.15) return 0;
  return Math.min(stars, Math.floor((elapsed - 0.15) / 0.25) + 1);
}

function drawDrawnStar(ctx2, x, y, radius, filled) {
  ctx2.save();
  ctx2.translate(x, y);
  ctx2.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? radius : radius * 0.45;
    const px = Math.cos(angle) * rad;
    const py = Math.sin(angle) * rad;
    if (i === 0) ctx2.moveTo(px, py);
    else ctx2.lineTo(px, py);
  }
  ctx2.closePath();
  ctx2.fillStyle = filled ? '#e8a81c' : 'rgba(120,100,140,0.35)';
  ctx2.fill();
  ctx2.strokeStyle = filled ? '#8a5a08' : 'rgba(120,100,140,0.5)';
  ctx2.lineWidth = 2;
  ctx2.stroke();
  ctx2.restore();
}

function drawOverlayCard(ctx2, title, accent) {
  ctx2.fillStyle = 'rgba(14,7,26,0.62)';
  ctx2.fillRect(0, 0, VIEW_W, VIEW_H);
  fillRoundedRect(ctx2, 340, 252, 600, 296, 24, '#f7ecd2');
  ctx2.strokeStyle = accent;
  ctx2.lineWidth = 5;
  roundedRectPath(ctx2, 340, 252, 600, 296, 24);
  ctx2.stroke();
  ctx2.textAlign = 'center';
  ctx2.fillStyle = '#3a2440';
  ctx2.font = 'bold 44px Georgia, "Times New Roman", serif';
  ctx2.fillText(title, VIEW_W / 2, 322);
}

function drawRoomClearOverlay() {
  drawOverlayCard(ctx, 'ROOM CLEAR!', '#c9a45c');
  const stars = state.roomStars[state.roomIndex] ?? starsForTimeLeft(state.timeLeft);
  const revealed = revealedStars(stars);
  const elapsed = roomClearElapsed();
  for (let i = 0; i < 3; i++) {
    const x = VIEW_W / 2 + (i - 1) * 78;
    if (i < stars && i < revealed) {
      const local = Math.max(0, Math.min(1, (elapsed - (0.15 + i * 0.25)) / 0.22));
      const scale = 0.4 + 0.6 * (1 - Math.pow(1 - local, 3));
      drawDrawnStar(ctx, x, 368, 27 * scale, true);
    } else {
      drawDrawnStar(ctx, x, 368, 27, false);
    }
  }
  drawSmugOrangeCat(ctx, 432, 416, { tail: 'curl', bell: true, scale: 0.78 });
  const textX = 664;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5d3a4a';
  ctx.font = '24px Verdana, Geneva, sans-serif';
  ctx.fillText(`${ROOMS[state.roomIndex].shortName} solved`, textX, 404);
  ctx.fillStyle = '#7a4a28';
  ctx.font = 'bold 23px Verdana, Geneva, sans-serif';
  ctx.fillText(`10 / 10 found · best combo x${state.bestCombo}`, textX, 438);
  ctx.fillStyle = '#5d3a4a';
  ctx.font = '22px Verdana, Geneva, sans-serif';
  ctx.fillText(`Time left ${formatClock(state.timeLeft)}`, textX, 468);
  // Pulsing NEXT ROOM button; clicking anywhere still advances.
  const pulse = state.frozen ? 0.5 : 0.5 + 0.5 * Math.sin(state.animTime * 6);
  const buttonX = 548;
  const buttonY = 490;
  const buttonW = 264;
  const buttonH = 44;
  fillRoundedRect(ctx, buttonX, buttonY, buttonW, buttonH, 14, `rgba(122,46,63,${0.82 + pulse * 0.18})`);
  ctx.strokeStyle = `rgba(232,140,160,${0.6 + pulse * 0.4})`;
  ctx.lineWidth = 2.5 + pulse;
  roundedRectPath(ctx, buttonX, buttonY, buttonW, buttonH, 14);
  ctx.stroke();
  ctx.fillStyle = '#fdf3d8';
  ctx.font = 'bold 23px Verdana, Geneva, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.roomIndex >= ROOMS.length - 1 ? 'SEE FINALE' : 'NEXT ROOM', buttonX + buttonW / 2, buttonY + buttonH / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

function drawTimeoutOverlay() {
  drawOverlayCard(ctx, "TIME'S UP!", '#b03a3a');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5d3a4a';
  ctx.font = '24px Verdana, Geneva, sans-serif';
  ctx.fillText('The museum clock wins this round.', VIEW_W / 2, 386);
  ctx.fillText(`${state.foundIds.size} of 10 found in ${ROOMS[state.roomIndex].shortName}.`, VIEW_W / 2, 426);
  drawSmugOrangeCat(ctx, VIEW_W / 2, 478, { tail: 'side', bell: false, eyeColor: '#e39a2d', scale: 0.62 });
  ctx.fillStyle = '#3a2440';
  ctx.font = '20px Verdana, Geneva, sans-serif';
  ctx.fillText('Click or press Enter to try the room again', VIEW_W / 2, 522);
}

const FINALE_ROOM_MOTIFS = [
  { bg: '#1d4a43', label: 'GREENHOUSE' },
  { bg: '#43306b', label: 'NIGHT MARKET' },
  { bg: '#243257', label: 'OBSERVATORY' },
];

function drawFinale() {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#2e1f49');
  grad.addColorStop(1, '#150b24');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Deterministic confetti for the frozen screenshot state.
  if (state.frozen) {
    const colors = ['#e8c87e', '#f27d5c', '#7fd1b0', '#9fc3d8', '#f2b04e'];
    for (let i = 0; i < 70; i++) {
      const x = 60 + ((i * 173) % 1160);
      const y = 40 + ((i * 97) % 680);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(i * 0.83);
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(-6, -3, 12, 6);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fdf3d8';
  ctx.font = 'bold 54px Georgia, "Times New Roman", serif';
  ctx.fillText('MUSEUM COMPLETE!', VIEW_W / 2, 108);
  ctx.fillStyle = '#e8c87e';
  ctx.font = '23px Verdana, Geneva, sans-serif';
  ctx.fillText('Mochi rearranged three rooms. You found all 30 changes.', VIEW_W / 2, 146);

  FINALE_ROOM_MOTIFS.forEach((motif, i) => {
    const cardX = 128 + i * 360;
    const cardY = 196;
    fillRoundedRect(ctx, cardX, cardY, 320, 300, 22, motif.bg);
    ctx.strokeStyle = '#c9a45c';
    ctx.lineWidth = 3.5;
    roundedRectPath(ctx, cardX, cardY, 320, 300, 22);
    ctx.stroke();
    // Round stamp in the corner.
    ctx.save();
    ctx.translate(cardX + 283, cardY + 36);
    ctx.rotate(-0.18);
    ctx.beginPath();
    ctx.arc(0, 0, 31, 0, Math.PI * 2);
    ctx.strokeStyle = '#e8c87e';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(232,200,126,0.6)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.font = 'bold 10px Verdana, Geneva, sans-serif';
    ctx.fillStyle = '#e8c87e';
    ctx.fillText('CLEARED', 0, 4);
    ctx.restore();

    ctx.fillStyle = '#fdf3d8';
    ctx.font = 'bold 24px Georgia, "Times New Roman", serif';
    ctx.fillText(motif.label, cardX + 156, cardY + 64);
    ctx.font = '15px Verdana, Geneva, sans-serif';
    ctx.fillStyle = 'rgba(253,243,216,0.75)';
    ctx.fillText(ROOMS[i].shortName, cardX + 156, cardY + 90);
    drawSmugOrangeCat(ctx, cardX + 160, cardY + 178, {
      tail: i === 1 ? 'up' : 'curl',
      bell: i !== 2,
      eyeColor: i === 2 ? '#1fa37a' : '#2e7d5b',
      scale: 0.95,
    });
    const stars = state.roomStars[i] ?? 0;
    for (let s = 0; s < 3; s++) drawDrawnStar(ctx, cardX + 160 + (s - 1) * 52, cardY + 258, 20, s < stars);
  });

  ctx.fillStyle = '#fdf3d8';
  ctx.font = 'bold 34px Verdana, Geneva, sans-serif';
  ctx.fillText(`TOTAL TIME  ${formatClock(state.totalElapsedSec)}`, VIEW_W / 2, 568);
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 22px Verdana, Geneva, sans-serif';
  ctx.fillText(`BEST COMBO x${state.bestComboOverall}`, VIEW_W / 2, 600);
  ctx.font = '19px Verdana, Geneva, sans-serif';
  ctx.fillStyle = 'rgba(230,220,200,0.8)';
  ctx.fillText('30 differences · 3 rooms · one very smug cat', VIEW_W / 2, 630);

  fillRoundedRect(ctx, VIEW_W / 2 - 150, 646, 300, 58, 16, '#7a2e3f');
  ctx.strokeStyle = '#e88ca0';
  ctx.lineWidth = 2.5;
  roundedRectPath(ctx, VIEW_W / 2 - 150, 646, 300, 58, 16);
  ctx.stroke();
  ctx.fillStyle = '#fdf3d8';
  ctx.font = 'bold 26px Verdana, Geneva, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('PLAY AGAIN', VIEW_W / 2, 677);
  ctx.textBaseline = 'alphabetic';
  ctx.font = '17px Verdana, Geneva, sans-serif';
  ctx.fillStyle = 'rgba(230,220,200,0.7)';
  ctx.fillText('or press Enter', VIEW_W / 2, 736);
}

function drawGame(timestampSec) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#150b24';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(pixelRatio * viewScaleX, 0, 0, pixelRatio * viewScaleY, pixelRatio * viewOffsetX, pixelRatio * viewOffsetY);

  if (state.mode === 'finale') {
    drawFinale();
    drawEffects(ctx, state.effects, timestampSec, state.frozen);
    return;
  }

  const pageGrad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  pageGrad.addColorStop(0, '#2a1c42');
  pageGrad.addColorStop(1, '#221533');
  ctx.fillStyle = pageGrad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  let shakeOffset = 0;
  if (!state.frozen && state.animTime < state.shakeUntil) {
    const remaining = (state.shakeUntil - state.animTime) / 0.35;
    shakeOffset = Math.sin(state.animTime * 72) * 5 * remaining;
  }

  drawHeader(ctx, state);
  drawPanels(ctx, state.roomIndex, state.animTime, shakeOffset);

  ctx.save();
  ctx.translate(shakeOffset, 0);
  const differences = getDifferences(state.roomIndex);
  drawFoundMarkers(ctx, state.roomIndex, differences, state.foundAtById, state.animTime, state.frozen);
  if (state.mode === 'playing' && state.hintTargetId !== null && state.animTime <= state.hintUntil) {
    const target = differenceById(state.roomIndex, state.hintTargetId);
    if (target) {
      for (let panel = 0; panel < 2; panel++) {
        const pos = panelLocalToScreen(target.x, target.y, panel);
        drawHintRing(ctx, pos.x, pos.y, Math.max(26, Math.min(target.r, 40)), state.animTime);
      }
    }
  }
  if (state.mode === 'playing' && state.reticle.visible) {
    const pos = panelLocalToScreen(state.reticle.x, state.reticle.y, state.reticle.panel);
    drawReticle(ctx, pos.x, pos.y, state.animTime);
  }
  drawEffects(ctx, state.effects, state.animTime, state.frozen);
  ctx.restore();

  drawFooter(ctx, state);

  if (state.mode === 'roomClear') drawRoomClearOverlay();
  if (state.mode === 'timeout') drawTimeoutOverlay();
}

function update(dt) {
  if (state.frozen) return;
  state.animTime += dt;
  if (state.animTime > state.hintUntil && state.hintTargetId !== null) state.hintTargetId = null;
  if (state.combo > 1 && state.animTime > state.comboExpiresAt) state.combo = 1;
  if (state.mode === 'playing') {
    state.timeLeft -= dt;
    state.roomElapsedSec += dt;
    state.totalElapsedSec += dt;
    const whole = Math.ceil(state.timeLeft);
    if (state.timeLeft < 10 && state.timeLeft > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.hintTargetId = null;
      state.mode = 'timeout';
      announce("Time's up. Click or press Enter to retry the room.");
    }
  }
  if (state.mode === 'roomClear') {
    // Stars grow in one at a time, each with its own chime.
    const stars = state.roomStars[state.roomIndex] ?? 0;
    const revealed = revealedStars(stars);
    while (state.starChimesPlayed < revealed) {
      playStarChime(state.starChimesPlayed);
      state.starChimesPlayed += 1;
    }
  }
  updateEffects(state.effects, dt, state.animTime);
}

let lastTimestamp = -1;
function animationLoop(timestampMs) {
  const timestampSec = timestampMs / 1000;
  if (lastTimestamp < 0) lastTimestamp = timestampSec;
  const dt = Math.min(0.05, Math.max(0, timestampSec - lastTimestamp));
  lastTimestamp = timestampSec;
  update(dt);
  drawGame(state.animTime);
  requestAnimationFrame(animationLoop);
}

// ?selftest=1: run every difference's hit circle through markDifferenceAt (the same
// function a click uses) on BOTH panels, verify each hit circle sits inside its
// panel, and print SELFTEST passed/30 (or the failures) into the DOM for --dump-dom.
export function runSelfTest() {
  const failures = [];
  let passed = 0;
  for (let roomIndex = 0; roomIndex < ROOMS.length; roomIndex++) {
    for (const diff of getDifferences(roomIndex)) {
      const hitRadius = Math.max(diff.r, 30);
      const insidePanel = diff.x - hitRadius >= 0 && diff.x + hitRadius <= PANEL_W
        && diff.y - hitRadius >= 0 && diff.y + hitRadius <= PANEL_H;
      if (!insidePanel) failures.push(`room${roomIndex + 1} diff${diff.id} hit circle leaves the panel`);
      let markedOnBothPanels = true;
      for (let panel = 0; panel < 2; panel++) {
        resetRoom(roomIndex);
        const screenPos = panelLocalToScreen(diff.x, diff.y, panel);
        markDifferenceAt(panel, diff.x, diff.y, screenPos.x, screenPos.y);
        if (!state.foundIds.has(diff.id)) {
          markedOnBothPanels = false;
          failures.push(`room${roomIndex + 1} diff${diff.id} did not mark on panel ${panel === 0 ? 'A' : 'B'}`);
        }
      }
      if (markedOnBothPanels && insidePanel) passed += 1;
    }
  }
  const total = ROOMS.length * 10;
  const verdict = passed === total ? `SELFTEST ${passed}/${total}` : `SELFTEST ${passed}/${total} FAILURES: ${failures.join('; ')}`;
  const el = document.createElement('div');
  el.id = 'selftest';
  el.textContent = verdict;
  el.style.cssText = 'position:fixed;left:12px;top:96px;z-index:99;background:#fdf3d8;color:#241a2e;font:bold 22px monospace;padding:10px 14px;border:3px solid #b03a3a;';
  document.body.appendChild(el);
  console.log(verdict);
  resetRoom(0);
  return verdict;
}

function boot() {
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  bindGameInput(canvas, state, toLogical, {
    onMarkAt: markDifferenceAt,
    onMarkAtReticle: markDifferenceAtReticle,
    onHint: useHint,
    onPointerElsewhere: handlePointerElsewhere,
  });
  const searchParams = new URLSearchParams(window.location.search);
  const shot = getShotMode(searchParams);
  if (shot) {
    applyShotState(state, shot);
    if (state.mode === 'finale' && !state.frozen) spawnConfetti(state.effects, state.animTime, 110);
  }
  if (searchParams.get('selftest') === '1') runSelfTest();
  announce('Room 1: The Moonlit Greenhouse. Find 10 differences between the panels.');
  canvas.focus();
  requestAnimationFrame(animationLoop);
}

boot();
