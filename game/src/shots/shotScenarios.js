import { WORLD } from '../config/constants.js';
import { addItem } from '../survival/inventorySystem.js';
import { placeStructure } from '../survival/buildingSystem.js';
import { computeLightNetwork } from '../survival/lightNetwork.js';
import { triggerDilemmaById } from '../survival/dilemmaEngine.js';
import { evaluateFeats } from '../survival/expeditionProgress.js';
import { spawnCreature } from '../ai/creatureManager.js';
import { syncLeviathanSegments } from '../ai/leviathanBossBrain.js';
import { setWeatherImmediate } from '../world/weatherSystem.js';
import { computePhaseInfo } from '../world/dayNightCycle.js';
import { updateTideAndVents } from '../world/tideAndVents.js';
import { spawnGroundDrop } from '../world/resourceNodes.js';
import { spawnFirePool } from '../combat/projectileSystem.js';
import { spawnParticles, spawnPopup, spawnSlashArc } from '../combat/hitFeedback.js';
import { logChronicleEvent, recordTelemetrySample } from '../core/gameState.js';

function populateCampBase(state, events, beaconStage = 1) {
  placeStructure(state, 'hearth', WORLD.campX, WORLD.campY, events, true, true);
  placeStructure(state, 'shelter', WORLD.campX - 50, WORLD.campY - 14, events, true, true);
  placeStructure(state, 'brazier', WORLD.campX + 185, WORLD.campY - 12, events, true, true);
  placeStructure(state, 'brazier', WORLD.campX - 185, WORLD.campY - 22, events, true, true);
  placeStructure(state, 'palisade', WORLD.campX - 102, WORLD.campY - 122, events, true, true);
  placeStructure(state, 'palisade', WORLD.campX - 32, WORLD.campY - 138, events, true, true);
  placeStructure(state, 'palisade', WORLD.campX + 38, WORLD.campY - 128, events, true, true);
  placeStructure(state, 'dryingRack', WORLD.campX + 106, WORLD.campY + 52, events, true, true);
  placeStructure(state, 'snare', WORLD.campX + 132, WORLD.campY - 68, events, true, true);
  const beacon = state.world.structures.find((s) => s.type === 'beacon');
  if (beacon) {
    beacon.stage = beaconStage;
    state.world.beaconStage = beaconStage;
  }
  computeLightNetwork(state);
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
    // COVER SHOT 1: Day 3 Golden-Amber Dusk Camp — Light-Line Tethers, Birch Logs, Baited Wolf, Warded Stalker & Relay Trade-Off!
    state.day = 3;
    state.dayProgress = 0.60;
    const info = computePhaseInfo(state.dayProgress);
    state.phase = info.phase;
    state.darkness = info.darkness;
    updateTideAndVents(state, 5);
    setWeatherImmediate(state, 'FEN_FOG', 'SLEET_SQUALL', 28);
    populateCampBase(state, events, 1);

    const tree = state.world.nodes.find((n) => (n.kind === 'birchTree' || n.kind === 'pineTree') && Math.hypot(n.x - WORLD.campX, n.y - WORLD.campY) < 250);
    if (tree) {
      tree.depleted = true;
      tree.depletedDay = 3;
      spawnGroundDrop(state, 'wood', 3, tree.x + 28, tree.y + 18);
      spawnGroundDrop(state, 'resin', 1, tree.x - 18, tree.y + 24);
    }

    setHotbarLoadout(state, [
      ['recurveBow', 1], ['torch', 1], ['emberFlask', 2], ['wood', 9],
      ['flint', 5], ['sulfur', 2], ['jerky', 2], ['salt', 2],
    ]);
    state.player.activeSlot = 1;
    state.player.hasFurMantle = true;
    state.player.x = WORLD.campX - 66;
    state.player.y = WORLD.campY + 18;
    state.player.facing = -0.52;
    state.player.health = 86;
    state.player.hunger = 68;
    state.player.warmth = 78;
    state.player.nearHearth = true;
    state.player.sheltered = true;
    state.player.statusTag = 'SHELTER · MANTLE';

    // Scented meat bait placed near east snare luring wolf
    state.world.baits.push({ id: 901, x: WORLD.campX + 95, y: WORLD.campY - 76, life: 18, maxLife: 18, scentRadius: 340 });

    const wolf = spawnCreature(state, 'ashWolf', WORLD.campX - 16, WORLD.campY - 196);
    wolf.state = 'TELEGRAPH_LUNGE';
    wolf.stateTimer = 0.42;
    wolf.telegraphAngle = 1.72;
    wolf.facing = 1.72;

    const stalker = spawnCreature(state, 'mireStalker', WORLD.campX - 335, WORLD.campY - 18);
    stalker.state = 'LIGHT_EDGE_PACE';
    stalker.facing = 0.08;

    spawnCreature(state, 'briarBoar', WORLD.campX + 610, WORLD.campY + 25);

    spawnPopup(state, WORLD.campX - 118, WORLD.campY - 68, '+3 PINE WOOD', '#ffe594', 1.15);
    spawnPopup(state, stalker.x - 12, stalker.y - 84, 'LIGHT WARDED!', '#84f6ff', 1.08);
    spawnParticles(state, WORLD.campX, WORLD.campY - 20, '#ffb045', 16, 115);
    triggerDilemmaById(state, 'relayOverload', events);

    state.camera.x = WORLD.campX - 18;
    state.camera.y = WORLD.campY - 24;
    state.camera.zoom = 1.04;
    state.telemetry.stats = { gathered: 58, built: 9, crafted: 5, threatsDefeated: 6, snaresTriggered: 1, turfClashes: 1, dilemmasResolved: 2, nightsSurvived: 2 };
    evaluateFeats(state);
    return;
  }

  if (shotName === 'day-river-forage') {
    // SHOT 2: Lush Golden-Hour Midday at Low-Tide Shatter Creek Bridge — Sulfur Shoals, Recurve Bow & Boar-vs-Wolf TURF CLASH!
    state.day = 2;
    state.dayProgress = 0.31;
    state.phase = 'DAY';
    state.darkness = 0.0;
    updateTideAndVents(state, 5);
    setWeatherImmediate(state, 'CLEAR', 'FEN_FOG', 44);
    populateCampBase(state, events, 0);

    const bx = WORLD.bridgeX;
    const by = 810;
    setHotbarLoadout(state, [
      ['recurveBow', 1], ['hatchet', 1], ['wood', 6], ['sulfur', 3],
      ['flint', 7], ['bogIron', 4], ['berries', 5], ['rawMeat', 2],
    ]);
    state.player.activeSlot = 0; // Recurve Bow aimed across bridge!
    state.player.x = bx - 102;
    state.player.y = by - 28;
    state.player.facing = 0.16;
    state.player.health = 92;
    state.player.hunger = 74;
    state.player.warmth = 88;
    state.player.statusTag = 'SHATTER QUARRY';

    // Active bow arrow mid-flight + Low-Tide sulfur drop
    state.world.projectiles.push({ id: 950, kind: 'arrow', x: bx + 26, y: by - 6, vx: 560, vy: 80, angle: 0.14, damage: 28, life: 0.5 });
    spawnGroundDrop(state, 'sulfur', 2, bx - 72, by + 68);
    spawnGroundDrop(state, 'bogIron', 2, bx + 48, by + 64);
    spawnPopup(state, bx - 72, by + 34, '+2 TIDAL SULFUR', '#ffe866', 1.12);

    // Baited Ash-Wolf & Charging Briar Boar clashing right across Shatter Creek bridge!
    state.world.baits.push({ id: 902, x: bx + 84, y: by + 18, life: 16, maxLife: 16, scentRadius: 340 });
    const wolf = spawnCreature(state, 'ashWolf', bx + 78, by - 4);
    wolf.hp = 26;
    wolf.hurtFlash = 0;
    wolf.facing = 0.25;

    const boar = spawnCreature(state, 'briarBoar', bx + 175, by + 18);
    boar.state = 'TELEGRAPH_CHARGE';
    boar.stateTimer = 0.52;
    boar.telegraphAngle = Math.PI - 0.18;
    boar.facing = Math.PI - 0.18;

    spawnParticles(state, wolf.x + 12, wolf.y - 6, '#ff9c59', 14, 150);
    spawnPopup(state, wolf.x + 16, wolf.y - 44, 'TURF CLASH! -28', '#ffd866', 1.18);

    state.camera.x = bx + 92;
    state.camera.y = by - 22;
    state.camera.zoom = 1.03;
    return;
  }

  if (shotName === 'night-leviathan-siege') {
    // SHOT 3: Night 5 LEVIATHAN TIDE — Flooded Night Siege, Boss HP Bar, Ember Flask Fire-Pool, Snared Boar & Coiled Frost Leviathan!
    state.day = 5;
    state.dayProgress = 0.84;
    state.phase = 'NIGHT';
    state.darkness = 0.86;
    updateTideAndVents(state, 5);
    setWeatherImmediate(state, 'SLEET_SQUALL', 'ASH_GALE', 36);
    populateCampBase(state, events, 2);

    setHotbarLoadout(state, [
      ['spear', 1], ['lantern', 1], ['emberFlask', 3], ['recurveBow', 1],
      ['jerky', 3], ['poultice', 2], ['bogIron', 2], ['salt', 3],
    ]);
    state.player.activeSlot = 1;
    state.player.hasFurMantle = true;
    state.player.x = WORLD.campX + 46;
    state.player.y = WORLD.campY - 12;
    state.player.facing = -0.32;
    state.player.attackTimer = 0.12;
    state.player.health = 74;
    state.player.hunger = 58;
    state.player.warmth = 66;
    state.player.nearHearth = true;
    state.player.sheltered = true;
    state.player.statusTag = 'SHELTER · MANTLE';

    // Original Apex Boss: Rime-Carapace Leviathan coiling from Shatter Creek to freeze eastern Pitch Brazier!
    const boss = spawnCreature(state, 'frostLeviathan', WORLD.campX + 296, WORLD.campY - 12);
    boss.hp = 192;
    boss.hurtFlash = 0;
    boss.carapaceCrackedSec = 6.0;
    boss.facing = 2.86;
    boss.telegraphAngle = 2.86;
    boss.state = 'TELEGRAPH_FROST_CONE';
    boss.segments = Array.from({ length: 6 }, (_, i) => ({
      x: boss.x + i * 24,
      y: boss.y - Math.sin(i * 0.72) * 26 - i * 4,
    }));

    // Crackling Ember Flask fire-pool scorching under the Leviathan's mid-coils!
    spawnFirePool(state, WORLD.campX + 242, WORLD.campY + 12, 8.5);
    spawnPopup(state, boss.x + 26, boss.y - 52, 'CARAPACE CRACKED!', '#ffbe59', 1.16);

    // Briar Boar snapped inside Iron Snare Trap on open southwest clearing flank (unobstructed from Leviathan & trees)
    placeStructure(state, 'snare', WORLD.campX - 108, WORLD.campY + 96, events, true, true);
    const boar = spawnCreature(state, 'briarBoar', WORLD.campX - 108, WORLD.campY + 96);
    boar.snareTimer = 4.6;
    boar.state = 'STUNNED';
    boar.hp = 48;
    boar.facing = 0.25;
    spawnPopup(state, boar.x, boar.y - 44, 'SNARED! CRIT 38!', '#ffe066', 1.14);

    // Mire Stalker halted at western Brazier light rim
    const st1 = spawnCreature(state, 'mireStalker', WORLD.campX - 355, WORLD.campY + 86);
    st1.state = 'LIGHT_EDGE_PACE';
    spawnPopup(state, st1.x, st1.y - 78, 'LIGHT WARDED!', '#84f6ff', 1.08);

    spawnSlashArc(state, state.player.x, state.player.y - 6, -0.35, 98, '#84f6ff');
    state.camera.x = WORLD.campX + 58;
    state.camera.y = WORLD.campY - 34;
    state.camera.zoom = 1.0;
    return;
  }

  if (shotName === 'craft-chronicle') {
    // SHOT 4: Day 6 Golden Dawn Camp + All 15 Threat-Counter Recipes + Multi-Day Chronicle (HARSH · RANK S)
    state.day = 6;
    state.dayProgress = 0.08;
    state.phase = 'DAWN';
    state.darkness = 0.10;
    state.difficulty = 'harsh';
    updateTideAndVents(state, 5);
    setWeatherImmediate(state, 'CLEAR', 'FEN_FOG', 58);
    populateCampBase(state, events, 2);

    setHotbarLoadout(state, [
      ['recurveBow', 1], ['lantern', 1], ['emberFlask', 2], ['wood', 11],
      ['flint', 6], ['sulfur', 3], ['bogIron', 5], ['salt', 3],
    ]);
    addItem(state, 'reeds', 5);
    addItem(state, 'resin', 4);
    addItem(state, 'rawMeat', 2);
    addItem(state, 'berries', 4);
    addItem(state, 'silverMoss', 3);

    state.player.activeSlot = 0;
    state.player.hasFurMantle = true;
    state.player.x = WORLD.campX - 58;
    state.player.y = WORLD.campY + 26;
    state.player.facing = -0.30;
    state.player.health = 88;
    state.player.hunger = 79;
    state.player.warmth = 91;
    state.player.nearHearth = true;
    state.player.sheltered = true;
    state.player.statusTag = 'SHELTER · MANTLE';

    state.telemetry.stats = {
      gathered: 134,
      built: 11,
      crafted: 9,
      threatsDefeated: 14,
      snaresTriggered: 3,
      turfClashes: 2,
      bossesSlain: 1,
      dilemmasResolved: 5,
      nightsSurvived: 5,
    };
    seedTelemetryCurve(state, 5.1);
    recordTelemetrySample(state);
    logChronicleEvent(state, '⛺', 'Linked Pitch Brazier Light-Line Relays');
    logChronicleEvent(state, '🐺', 'Baited Ash-Wolf into Boar Turf Clash');
    logChronicleEvent(state, '❄', 'Cracked & Slew Rime-Carapace Leviathan');
    logChronicleEvent(state, '🔥', 'Beacon Ward 2/3 Forged — 1 Ward to Rescue');
    evaluateFeats(state);

    state.ui.craftOpen = true;
    state.ui.chronicleOpen = true;
    state.camera.x = WORLD.campX + 412;
    state.camera.y = WORLD.campY - 42;
    state.camera.zoom = 1.0;
  }
}
