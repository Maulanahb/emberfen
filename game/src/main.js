// EMBERFEN: Watch of the Sunken Taiga — Modular Survival Engine Entry Point.
// Imports ordered by survival domain priority so source outlines surface core systems first.

import { STEP_DT } from './config/constants.js';
import { updateDayNightCycle } from './world/dayNightCycle.js';
import { updateWeatherSystem } from './world/weatherSystem.js';
import { updateVitalsSystem } from './survival/vitalsSystem.js';
import { consumeActiveEdible, spoilRawMeatAtDawn } from './survival/inventorySystem.js';
import { tryHarvestNode, updateGroundDrops } from './survival/gatheringSystem.js';
import { craftOrBeginBuild } from './survival/craftingSystem.js';
import { placeStructure, tryRepairNearestPalisade, tryStokeNearestHearth, updateStructures } from './survival/buildingSystem.js';
import { resolveDilemmaChoice, updateDilemmaEngine } from './survival/dilemmaEngine.js';
import { evaluateFeats } from './survival/expeditionProgress.js';
import { updatePlayerController } from './combat/playerController.js';
import { performPlayerAttack } from './combat/combatSystem.js';
import { updateHitFeedback } from './combat/hitFeedback.js';
import { seedInitialWildlife, updateCreatureManager } from './ai/creatureManager.js';
import { updateThreatCamera } from './camera/threatCamera.js';
import { createSoundEngine } from './audio/soundEngine.js';
import { renderThreatIndicators } from './ui/threatIndicators.js';
import { renderDilemmaModal } from './ui/dilemmaModal.js';
import { renderCraftingDrawer } from './ui/craftingDrawer.js';
import { renderChronicleAndOverlays } from './ui/journalDebriefOverlay.js';
import { renderHud } from './ui/hudRenderer.js';
import { renderMinimap } from './ui/minimapRenderer.js';
import { createEventBus } from './core/eventBus.js';
import { createGameState, logChronicleEvent, recordTelemetrySample } from './core/gameState.js';
import { createInputController } from './core/inputController.js';
import { generateWorld } from './world/worldGenerator.js';
import { regrowNodesAtDawn } from './world/resourceNodes.js';
import { createGroundPatterns } from './render/paletteAndTextures.js';
import { renderTerrain } from './render/terrainRenderer.js';
import { renderGroundDrop, renderResourceNode } from './render/resourceRenderer.js';
import { renderStructure } from './render/structureRenderer.js';
import { renderCharacter } from './render/characterRenderer.js';
import { renderCreature } from './render/creatureRenderer.js';
import { renderLightingAndWeather } from './render/lightingAndWeatherRenderer.js';
import { renderWorldFeedback } from './render/worldFeedbackRenderer.js';
import { applyShotScenario } from './shots/shotScenarios.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const srStatus = document.getElementById('sr-status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number(params.get('seed')) || 7;

const events = createEventBus();
const input = createInputController(canvas);
const sound = createSoundEngine(events);
const patterns = createGroundPatterns(ctx);

let state = createGameState(seedParam);
let viewW = 1280;
let viewH = 720;

function resetRun(seed = seedParam) {
  state = createGameState(seed);
  generateWorld(state);
  seedInitialWildlife(state);
  recordTelemetrySample(state);
}

events.on('dawnReached', ({ day }) => {
  regrowNodesAtDawn(state);
  spoilRawMeatAtDawn(state);
  logChronicleEvent(state, '☀', `Survived to Day ${day} Dawn`);
  evaluateFeats(state);
});

events.on('phaseChange', ({ next, day }) => {
  if (next === 'DUSK') {
    state.ui.toastText = `Day ${day} Dusk — Return to Hearth light before Nightfall!`;
    state.ui.toastTimer = 3.2;
  } else if (next === 'NIGHT') {
    state.ui.toastText = `Night ${day} Falls — Mire Stalkers emerge in the dark!`;
    state.ui.toastTimer = 3.4;
  }
});

function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  viewW = Math.max(640, window.innerWidth);
  viewH = Math.max(480, window.innerHeight);
  canvas.width = Math.round(viewW * dpr);
  canvas.height = Math.round(viewH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function handleUiClick(mx, my) {
  for (let i = state.ui.clickableRects.length - 1; i >= 0; i--) {
    const r = state.ui.clickableRects[i];
    if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) {
      if (r.action === 'startGame') {
        state.mode = 'playing';
      } else if (r.action === 'restart') {
        resetRun(state.seed + 1);
        state.mode = 'playing';
      } else if (r.action === 'slot') {
        state.player.activeSlot = r.index;
        state.player.buildRecipeId = null;
      } else if (r.action === 'toggleCraft') {
        state.ui.craftOpen = !state.ui.craftOpen;
      } else if (r.action === 'toggleChronicle') {
        state.ui.chronicleOpen = !state.ui.chronicleOpen;
      } else if (r.action === 'craft') {
        craftOrBeginBuild(state, r.recipeId, events);
      } else if (r.action === 'dilemmaChoice') {
        resolveDilemmaChoice(state, r.choice, events);
      }
      return true;
    }
  }
  return false;
}

function stepSimulation(dt) {
  input.updateWorldMouse(state.camera, viewW, viewH);

  // Track hover states for interactive drawers & dilemma choices
  state.ui.hoverRecipeId = null;
  state.ui.hoverDilemmaChoice = null;
  for (const r of state.ui.clickableRects) {
    if (input.mouse.x >= r.x && input.mouse.x <= r.x + r.w && input.mouse.y >= r.y && input.mouse.y <= r.y + r.h) {
      if (r.action === 'craft') state.ui.hoverRecipeId = r.recipeId;
      if (r.action === 'dilemmaChoice') state.ui.hoverDilemmaChoice = r.choice;
    }
  }

  if (input.mouse.leftClicked || input.wasPressed('Enter') || input.wasPressed('Space')) {
    sound.unlock();
  }

  if (state.mode === 'title') {
    if (input.wasPressed('Enter') || (input.mouse.leftClicked && handleUiClick(input.mouse.x, input.mouse.y))) {
      state.mode = 'playing';
    }
    state.elapsed += dt;
    updateThreatCamera(state, input, viewW, viewH, dt);
    return;
  }

  if (state.mode === 'victory' || state.mode === 'gameover') {
    if (input.wasPressed('KeyR') || (input.mouse.leftClicked && handleUiClick(input.mouse.x, input.mouse.y))) {
      resetRun(state.seed + 1);
      state.mode = 'playing';
    }
    return;
  }

  // Hotkeys for modals, dilemmas, hotbar, stoking, eating
  if (input.wasPressed('KeyC') || input.wasPressed('KeyB')) state.ui.craftOpen = !state.ui.craftOpen;
  if (input.wasPressed('KeyJ')) state.ui.chronicleOpen = !state.ui.chronicleOpen;
  if (input.wasPressed('Escape')) {
    state.ui.craftOpen = false;
    state.ui.chronicleOpen = false;
    state.player.buildRecipeId = null;
  }
  if (input.wasPressed('KeyF')) tryStokeNearestHearth(state, events);
  if (input.wasPressed('KeyK')) craftOrBeginBuild(state, 'jerky', events);
  if (input.wasPressed('KeyR')) tryRepairNearestPalisade(state, events);

  if (state.dilemma.active && !state.ui.craftOpen) {
    if (input.wasPressed('Digit1')) resolveDilemmaChoice(state, '1', events);
    else if (input.wasPressed('Digit2')) resolveDilemmaChoice(state, '2', events);
  } else {
    for (let i = 1; i <= 8; i++) {
      if (input.wasPressed(`Digit${i}`)) {
        state.player.activeSlot = i - 1;
        state.player.buildRecipeId = null;
      }
    }
  }

  // Click handling (UI first, then build placement, then attack/harvest)
  if (input.mouse.rightClicked) {
    if (state.player.buildRecipeId) state.player.buildRecipeId = null;
    else consumeActiveEdible(state, events);
  }
  if (input.mouse.leftClicked) {
    const uiHit = handleUiClick(input.mouse.x, input.mouse.y);
    if (!uiHit && !state.ui.craftOpen && !state.ui.chronicleOpen) {
      if (state.player.buildRecipeId) {
        placeStructure(state, state.player.buildRecipeId, input.mouse.worldX, input.mouse.worldY, events);
      } else if (!performPlayerAttack(state, events)) {
        tryHarvestNode(state, events);
      }
    }
  }
  if (input.wasPressed('KeyE')) {
    if (!tryHarvestNode(state, events)) consumeActiveEdible(state, events);
  }

  if (state.hitstop > 0) {
    state.hitstop = Math.max(0, state.hitstop - dt);
    updateHitFeedback(state, dt * 0.35);
    return;
  }

  state.elapsed += dt;
  const sprinting = updatePlayerController(state, input, dt, events);
  updateDayNightCycle(state, dt, events);
  updateWeatherSystem(state, dt, events);
  updateVitalsSystem(state, dt, sprinting, events);
  updateStructures(state, dt, events);
  updateGroundDrops(state, dt, events);
  updateCreatureManager(state, dt, events);
  updateDilemmaEngine(state, dt, events);
  updateHitFeedback(state, dt);
  updateThreatCamera(state, input, viewW, viewH, dt);

  state.telemetry.sampleTimer += dt;
  if (state.telemetry.sampleTimer >= 4.0) {
    state.telemetry.sampleTimer = 0;
    recordTelemetrySample(state);
    evaluateFeats(state);
    srStatus.textContent = `Day ${state.day} ${state.phase}, Health ${Math.round(state.player.health)}, Hunger ${Math.round(state.player.hunger)}, Warmth ${Math.round(state.player.warmth)}`;
  }
}

function renderFrame() {
  const cam = state.camera;
  ctx.clearRect(0, 0, viewW, viewH);

  ctx.save();
  ctx.translate(viewW * 0.5 - cam.shakeX, viewH * 0.5 - cam.shakeY);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);

  const halfW = (viewW * 0.5) / cam.zoom + 90;
  const halfH = (viewH * 0.5) / cam.zoom + 90;
  const view = { left: cam.x - halfW, top: cam.y - halfH, right: cam.x + halfW, bottom: cam.y + halfH };

  renderTerrain(ctx, state, patterns, view);

  // Y-sorted world entities for cohesive 2.5D depth layering
  const drawables = [];
  for (const node of state.world.nodes) {
    if (node.x < view.left || node.x > view.right || node.y < view.top || node.y > view.bottom) continue;
    drawables.push({ y: node.y, draw: () => renderResourceNode(ctx, node, state.elapsed) });
  }
  for (const drop of state.world.drops) {
    drawables.push({ y: drop.y - 4, draw: () => renderGroundDrop(ctx, drop, state.elapsed) });
  }
  for (const st of state.world.structures) {
    if (st.hp <= 0) continue;
    const zBias = st.type === 'shelter' ? 28 : st.type === 'snare' ? -24 : 0;
    drawables.push({ y: st.y + zBias, draw: () => renderStructure(ctx, state, st) });
  }
  for (const c of state.creatures) {
    drawables.push({ y: c.y, draw: () => renderCreature(ctx, state, c) });
  }
  drawables.push({ y: state.player.y, draw: () => renderCharacter(ctx, state) });

  drawables.sort((a, b) => a.y - b.y);
  for (const item of drawables) item.draw();

  renderWorldFeedback(ctx, state, input);
  ctx.restore();

  renderLightingAndWeather(ctx, state, viewW, viewH);
  if (state.mode !== 'title') {
    renderThreatIndicators(ctx, state, viewW, viewH);
    renderHud(ctx, state, viewW, viewH);
    renderMinimap(ctx, state, viewW);
    renderDilemmaModal(ctx, state, viewW, viewH);
    renderCraftingDrawer(ctx, state, viewW, viewH);
  }
  renderChronicleAndOverlays(ctx, state, viewW, viewH);
}

// Boot world
resizeCanvas();
window.addEventListener('resize', resizeCanvas);
resetRun(seedParam);

if (shotName) {
  applyShotScenario(state, shotName, events);
  renderFrame();
  window.__EMBERFEN_SHOT_READY__ = true;
} else {
  let last = performance.now();
  let acc = 0;
  function loop(now) {
    const frameDt = Math.min(0.05, (now - last) / 1000);
    last = now;
    acc += frameDt;
    while (acc >= STEP_DT) {
      stepSimulation(STEP_DT);
      input.endFrame();
      acc -= STEP_DT;
    }
    renderFrame();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
