import { WORLD } from '../config/constants.js';
import { addItem } from '../survival/inventorySystem.js';
import { placeStructure } from '../survival/buildingSystem.js';
import { triggerDilemmaById } from '../survival/dilemmaEngine.js';
import { evaluateFeats } from '../survival/expeditionProgress.js';
import { spawnCreature } from '../ai/creatureManager.js';
import { setWeatherImmediate } from '../world/weatherSystem.js';
import { computePhaseInfo } from '../world/dayNightCycle.js';
import { spawnGroundDrop } from '../world/resourceNodes.js';
import { spawnParticles, spawnPopup, spawnSlashArc } from '../combat/hitFeedback.js';
import { logChronicleEvent, recordTelemetrySample } from '../core/gameState.js';

function populateCampBase(state, events, beaconStage = 1) {
  placeStructure(state, 'hearth', WORLD.campX, WORLD.campY, events, true, true);
  placeStructure(state, 'shelter', WORLD.campX - 48, WORLD.campY - 14, events, true, true);
  placeStructure(state, 'palisade', WORLD.campX - 102, WORLD.campY - 122, events, true, true);
  placeStructure(state, 'palisade', WORLD.campX - 32, WORLD.campY - 138, events, true, true);
  placeStructure(state, 'palisade', WORLD.campX + 38, WORLD.campY - 128, events, true, true);
  placeStructure(state, 'dryingRack', WORLD.campX + 114, WORLD.campY + 38, events, true, true);
  placeStructure(state, 'snare', WORLD.campX + 124, WORLD.campY - 72, events, true, true);
  const beacon = state.world.structures.find((s) => s.type === 'beacon');
  if (beacon) {
    beacon.stage = beaconStage;
    state.world.beaconStage = beaconStage;
  }
}

function seedTelemetryCurve(state, days) {
  state.telemetry.samples = [];
  const totalPts = Math.round(days * 16);
  for (let i = 0; i <= totalPts; i++) {
    const df = (i / totalPts) * days;
    const cyc = df % 1;
    const isNight = cyc > 0.68;
    state.telemetry.samples.push({
      dayFloat: df,
      phase: isNight ? 'NIGHT' : 'DAY',
      health: Math.round(95 - (i * 0.42) + Math.sin(df * 4.2) * 8 + (isNight ? -6 : 4)),
      hunger: Math.round(84 - (cyc * 36) + (cyc < 0.2 ? 16 : 0)),
      warmth: Math.round(isNight ? 48 + Math.sin(df * 9) * 14 : 85 - cyc * 14),
      fuel: Math.round(isNight ? 58 : 82),
      threats: isNight ? 4 : 1,
    });
  }
}

function setHotbarLoadout(state, items) {
  state.inventory.hotbar = [null, null, null, null, null, null, null, null];
  items.forEach(([item, count], idx) => {
    state.inventory.hotbar[idx] = { item, count };
  });
}

export function applyShotScenario(state, shotName, events) {
  state.mode = 'playing';
  state.creatures = [];
  state.fx.particles = [];
  state.fx.popups = [];
  state.fx.slashes = [];

  if (shotName === 'dusk-camp') {
    // COVER SHOT 1: Day 3 Dusk at Fortified Camp — Zero popup clutter, unobstructed hero/threats/dilemma!
    state.day = 3;
    state.dayProgress = 0.61;
    const info = computePhaseInfo(state.dayProgress);
    state.phase = info.phase;
    state.darkness = info.darkness;
    setWeatherImmediate(state, 'FEN_FOG', 'SLEET_SQUALL', 28);
    populateCampBase(state, events, 1);

    const tree = state.world.nodes.find((n) => n.kind === 'pineTree' && Math.hypot(n.x - WORLD.campX, n.y - WORLD.campY) < 240);
    if (tree) {
      tree.depleted = true;
      tree.depletedDay = 3;
      spawnGroundDrop(state, 'wood', 3, tree.x + 28, tree.y + 18);
      spawnGroundDrop(state, 'resin', 1, tree.x - 18, tree.y + 24);
    }

    setHotbarLoadout(state, [
      ['spear', 1], ['torch', 1], ['wood', 9], ['flint', 5],
      ['berries', 4], ['jerky', 2], ['bogIron', 3], ['salt', 2],
    ]);
    state.player.activeSlot = 1;
    state.player.x = WORLD.campX - 66;
    state.player.y = WORLD.campY + 18;
    state.player.facing = -0.52;
    state.player.health = 84;
    state.player.hunger = 64;
    state.player.warmth = 76;
    state.player.nearHearth = true;
    state.player.sheltered = true;
    state.player.statusTag = 'SHELTERED';

    // Ash-Wolf clearly unobstructed in north-west opening telegraphing lunge toward palisades!
    const wolf = spawnCreature(state, 'ashWolf', WORLD.campX - 18, WORLD.campY - 196);
    wolf.state = 'TELEGRAPH_LUNGE';
    wolf.stateTimer = 0.42;
    wolf.telegraphAngle = 1.72;
    wolf.facing = 1.72;

    // Mire Stalker silhouetted along western firelight boundary
    const stalker = spawnCreature(state, 'mireStalker', WORLD.campX - 288, WORLD.campY - 6);
    stalker.state = 'LIGHT_EDGE_PACE';
    stalker.facing = 0.08;

    spawnCreature(state, 'briarBoar', WORLD.campX + 610, WORLD.campY + 25);

    spawnPopup(state, WORLD.campX - 118, WORLD.campY - 66, '+3 PINE WOOD', '#ffe594', 1.15);
    spawnPopup(state, stalker.x - 10, stalker.y - 88, 'LIGHT WARDED!', '#84f6ff', 1.08);
    spawnParticles(state, WORLD.campX, WORLD.campY - 20, '#ffb045', 16, 115);
    triggerDilemmaById(state, 'sleetSquall', events);

    state.camera.x = WORLD.campX - 18;
    state.camera.y = WORLD.campY - 24;
    state.camera.zoom = 1.04;
    state.telemetry.stats = { gathered: 54, built: 7, crafted: 4, threatsDefeated: 5, snaresTriggered: 1, dilemmasResolved: 2, nightsSurvived: 2 };
    evaluateFeats(state);
    return;
  }

  if (shotName === 'day-forage') {
    // SHOT 2: Bright Sunlit Day 2 Expedition deep in Shatter Quarry — Crisp Day Contrast & Boar Charge!
    state.day = 2;
    state.dayProgress = 0.31;
    state.phase = 'DAY';
    state.darkness = 0.0;
    setWeatherImmediate(state, 'CLEAR', 'FEN_FOG', 44);
    populateCampBase(state, events, 0);

    const quarryX = WORLD.campX + 720;
    const quarryY = WORLD.campY - 310;
    setHotbarLoadout(state, [
      ['hatchet', 1], ['spear', 1], ['wood', 6], ['flint', 7],
      ['bogIron', 4], ['salt', 2], ['berries', 5], ['rawMeat', 2],
    ]);
    state.player.activeSlot = 0;
    state.player.x = quarryX - 44;
    state.player.y = quarryY + 12;
    state.player.facing = -0.22;
    state.player.attackTimer = 0.14;
    state.player.health = 92;
    state.player.hunger = 71;
    state.player.warmth = 86;
    state.player.statusTag = 'SHATTER QUARRY';

    const vein = state.world.nodes.find((n) => n.kind === 'flintVein' && Math.hypot(n.x - quarryX, n.y - quarryY) < 340);
    if (vein) {
      vein.x = quarryX + 18;
      vein.y = quarryY - 12;
      vein.hp = 16;
      vein.shake = 0.18;
    }
    spawnGroundDrop(state, 'flint', 2, quarryX - 78, quarryY + 52);
    spawnGroundDrop(state, 'bogIron', 2, quarryX + 42, quarryY + 48);
    spawnSlashArc(state, state.player.x, state.player.y - 6, -0.22, 86, '#fff2c9');
    spawnParticles(state, quarryX + 18, quarryY - 18, '#e1f0fc', 16, 155);
    spawnPopup(state, quarryX + 18, quarryY - 52, '+2 FLINT SHARD', '#ffe594', 1.18);

    const boar = spawnCreature(state, 'briarBoar', quarryX + 235, quarryY + 26);
    boar.state = 'TELEGRAPH_CHARGE';
    boar.stateTimer = 0.52;
    boar.telegraphAngle = Math.PI - 0.08;
    boar.facing = Math.PI - 0.08;

    spawnCreature(state, 'ashWolf', quarryX - 490, quarryY - 120);
    state.camera.x = quarryX + 54;
    state.camera.y = quarryY + 2;
    state.camera.zoom = 1.06;
    return;
  }

  if (shotName === 'night-siege') {
    // SHOT 3: Pitch-Black Night 4 Sleet Squall Siege — Hearthlight + Ward Lantern + Snared Boar + Stalkers!
    state.day = 4;
    state.dayProgress = 0.84;
    state.phase = 'NIGHT';
    state.darkness = 0.86;
    setWeatherImmediate(state, 'SLEET_SQUALL', 'ASH_GALE', 36);
    populateCampBase(state, events, 2);

    setHotbarLoadout(state, [
      ['spear', 1], ['lantern', 1], ['wood', 5], ['flint', 3],
      ['jerky', 3], ['poultice', 2], ['bogIron', 2], ['salt', 3],
    ]);
    state.player.activeSlot = 1;
    state.player.x = WORLD.campX + 52;
    state.player.y = WORLD.campY - 12;
    state.player.facing = -0.32;
    state.player.attackTimer = 0.12;
    state.player.health = 68;
    state.player.hunger = 52;
    state.player.warmth = 61;
    state.player.nearHearth = true;
    state.player.sheltered = true;
    state.player.statusTag = 'SHELTERED';

    // Briar Boar caught inside snapped Iron Snare Trap cleanly below Signal Beacon label
    const boar = spawnCreature(state, 'briarBoar', WORLD.campX + 162, WORLD.campY - 38);
    boar.snareTimer = 4.6;
    boar.state = 'STUNNED';
    boar.hp = 48;
    boar.facing = 2.6;

    // Ash-Wolf prowling & telegraphing lunge at north palisade
    const wolf = spawnCreature(state, 'ashWolf', WORLD.campX - 48, WORLD.campY - 192);
    wolf.hp = 26;
    wolf.state = 'TELEGRAPH_LUNGE';
    wolf.telegraphAngle = 1.52;
    wolf.facing = 1.52;

    // Two Mire Stalkers halted at east & west light rims + Cinder Moth diving for hearth
    const st1 = spawnCreature(state, 'mireStalker', WORLD.campX - 275, WORLD.campY + 86);
    st1.state = 'LIGHT_EDGE_PACE';
    const st2 = spawnCreature(state, 'mireStalker', WORLD.campX + 305, WORLD.campY + 95);
    st2.state = 'LIGHT_EDGE_PACE';
    spawnCreature(state, 'cinderMoth', WORLD.campX - 96, WORLD.campY - 58);

    spawnSlashArc(state, state.player.x, state.player.y - 6, -0.35, 98, '#84f6ff');
    spawnParticles(state, boar.x, boar.y - 6, '#ffe066', 16, 160);
    spawnPopup(state, boar.x + 8, boar.y - 46, 'SNARED! CRIT 38!', '#ffe066', 1.18);
    spawnPopup(state, st1.x, st1.y - 84, 'LIGHT WARDED!', '#84f6ff', 1.08);

    state.camera.x = WORLD.campX + 18;
    state.camera.y = WORLD.campY - 22;
    state.camera.zoom = 1.0;
    return;
  }

  if (shotName === 'craft-chronicle') {
    // SHOT 4: Day 5 Golden Dawn Camp + Clean Threat-Counter Craft Sheet + Field Chronicle Telemetry!
    state.day = 5;
    state.dayProgress = 0.08;
    state.phase = 'DAWN';
    state.darkness = 0.10;
    setWeatherImmediate(state, 'CLEAR', 'FEN_FOG', 58);
    populateCampBase(state, events, 2);

    setHotbarLoadout(state, [
      ['spear', 1], ['lantern', 1], ['wood', 11], ['flint', 6],
      ['bogIron', 5], ['salt', 3], ['jerky', 4], ['silverMoss', 3],
    ]);
    addItem(state, 'reeds', 5);
    addItem(state, 'resin', 4);
    addItem(state, 'rawMeat', 2);
    addItem(state, 'berries', 4);

    state.player.activeSlot = 0;
    state.player.x = WORLD.campX - 64;
    state.player.y = WORLD.campY + 26;
    state.player.facing = -0.30;
    state.player.health = 88;
    state.player.hunger = 79;
    state.player.warmth = 91;
    state.player.nearHearth = true;
    state.player.sheltered = true;
    state.player.statusTag = 'SHELTERED';

    state.telemetry.stats = {
      gathered: 118,
      built: 9,
      crafted: 7,
      threatsDefeated: 11,
      snaresTriggered: 3,
      dilemmasResolved: 4,
      nightsSurvived: 4,
    };
    seedTelemetryCurve(state, 4.1);
    recordTelemetrySample(state);
    logChronicleEvent(state, '⛺', 'Built Stone Hearth & Lean-To Roof');
    logChronicleEvent(state, '⚖', 'Chill Squall: Stoked Hearth (-3 Wood)');
    logChronicleEvent(state, '⚒', 'Snared Briar Boar & Forged Ward Lantern');
    logChronicleEvent(state, '🔥', 'Beacon Ward 2/3 Forged — 1 Ward to Rescue');
    evaluateFeats(state);

    state.ui.craftOpen = true;
    state.ui.chronicleOpen = true;
    // Frame camp hearth, shelter, palisades & full Signal Beacon 2/3 cleanly in left open viewport!
    state.camera.x = WORLD.campX + 412;
    state.camera.y = WORLD.campY - 42;
    state.camera.zoom = 1.0;
  }
}
