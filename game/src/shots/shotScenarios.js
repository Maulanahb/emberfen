import { WORLD } from '../config/constants.js';
import { addItem } from '../survival/inventorySystem.js';
import { placeStructure } from '../survival/buildingSystem.js';
import { computeLightNetwork } from '../survival/lightNetwork.js';
import { triggerDilemmaById } from '../survival/dilemmaEngine.js';
import { evaluateFeats } from '../survival/expeditionProgress.js';
import { emitNoiseRipple } from '../survival/scentAndNoise.js';
import { spawnCreature } from '../ai/creatureManager.js';
import { setWeatherImmediate } from '../world/weatherSystem.js';
import { computePhaseInfo } from '../world/dayNightCycle.js';
import { sampleRiverCenterY, updateTideAndVents } from '../world/tideAndVents.js';
import { ensureRescueShip } from '../world/rescueShip.js';
import { spawnGroundDrop } from '../world/resourceNodes.js';
import { spawnFirePool } from '../combat/projectileSystem.js';
import { spawnParticles, spawnPopup, spawnSlashArc } from '../combat/hitFeedback.js';
import { logChronicleEvent, recordTelemetrySample } from '../core/gameState.js';

function populateCampBase(state, events, beaconStage = 1, weirX = WORLD.bridgeX - 115) {
  placeStructure(state, 'hearth', WORLD.campX, WORLD.campY, events, true, true);
  placeStructure(state, 'shelter', WORLD.campX - 96, WORLD.campY - 34, events, true, true);
  placeStructure(state, 'brazier', WORLD.campX + 185, WORLD.campY - 12, events, true, true);
  placeStructure(state, 'brazier', WORLD.campX - 196, WORLD.campY - 10, events, true, true);
  placeStructure(state, 'palisade', WORLD.campX - 102, WORLD.campY - 122, events, true, true);
  placeStructure(state, 'palisade', WORLD.campX - 32, WORLD.campY - 138, events, true, true);
  placeStructure(state, 'palisade', WORLD.campX + 38, WORLD.campY - 128, events, true, true);
  placeStructure(state, 'dryingRack', WORLD.campX + 106, WORLD.campY + 52, events, true, true);
  placeStructure(state, 'snare', WORLD.campX + 132, WORLD.campY - 68, events, true, true);
  const weir = placeStructure(state, 'tidalWeir', weirX, sampleRiverCenterY(weirX) + 8, events, true, true);
  if (weir) weir.catchReady = true;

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
      health: Math.round(96 - (i * 0.28) + Math.sin(df * 4.2) * 8 + (isNight ? -7 : 5)),
      hunger: Math.round(85 - (cyc * 36) + (cyc < 0.2 ? 16 : 0)),
      warmth: Math.round(isNight ? 46 + Math.sin(df * 8.5) * 14 : 86 - cyc * 14),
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
  state.fx.ripples = [];

  if (shotName === 'dusk-camp') {
    // COVER SHOT 1: Painterly Dusk Camp — Flagstones, Light-Line Relays, Soot Early-Bark, Ash-Wolf, Mire Stalker & Relay Dilemma
    state.day = 3;
    state.dayProgress = 0.60;
    const info = computePhaseInfo(state.dayProgress);
    state.phase = info.phase;
    state.darkness = info.darkness;
    updateTideAndVents(state, 5);
    setWeatherImmediate(state, 'FEN_FOG', 'SLEET_SQUALL', 28);
    populateCampBase(state, events, 1, WORLD.bridgeX + 95);

    const tree = state.world.nodes.find((n) => (n.kind === 'birchTree' || n.kind === 'pineTree') && Math.hypot(n.x - WORLD.campX, n.y - WORLD.campY) < 250);
    if (tree) {
      tree.depleted = true;
      spawnGroundDrop(state, 'wood', 3, tree.x + 28, tree.y + 18);
      spawnGroundDrop(state, 'resin', 1, tree.x - 18, tree.y + 24);
    }

    setHotbarLoadout(state, [
      ['recurveBow', 1], ['torch', 1], ['emberFlask', 2], ['wood', 9],
      ['flint', 5], ['sulfur', 2], ['jerky', 2], ['salt', 2],
    ]);
    state.player.activeSlot = 1;
    state.player.hasFurMantle = true;
    state.player.x = WORLD.campX - 56;
    state.player.y = WORLD.campY + 22;
    state.player.facing = -0.52;
    state.player.health = 86;
    state.player.hunger = 68;
    state.player.warmth = 78;
    state.player.stamina = 84;
    state.player.nearHearth = true;
    state.player.sheltered = true;
    state.player.statusTag = 'SHELTER · MANTLE';

    // Soot the Camp Hound alert beside Maren & Hearth (clean silhouette, zero text clutter on wolf cone!)
    state.companion.x = WORLD.campX + 54;
    state.companion.y = WORLD.campY - 42;
    state.companion.facing = -1.65;
    state.companion.hunger = 84;

    state.world.baits.push({ id: 901, x: WORLD.campX + 95, y: WORLD.campY - 76, life: 18, maxLife: 18, scentRadius: 340 });

    const wolf = spawnCreature(state, 'ashWolf', WORLD.campX - 16, WORLD.campY - 196);
    wolf.state = 'TELEGRAPH_LUNGE';
    wolf.stateTimer = 0.42;
    wolf.telegraphAngle = 1.72;
    wolf.facing = 1.72;

    const stalker = spawnCreature(state, 'mireStalker', WORLD.campX - 332, WORLD.campY + 54);
    stalker.state = 'LIGHT_EDGE_PACE';
    stalker.facing = 0.08;

    spawnCreature(state, 'briarBoar', WORLD.campX + 760, WORLD.campY + 18);

    spawnPopup(state, WORLD.campX - 162, WORLD.campY - 104, '+3 PINE WOOD', '#ffe594', 1.15);
    spawnPopup(state, stalker.x - 4, stalker.y - 82, 'LIGHT WARDED!', '#84f6ff', 1.08);
    spawnParticles(state, WORLD.campX, WORLD.campY - 20, '#ffb045', 16, 115);
    triggerDilemmaById(state, 'relayOverload', events);

    state.camera.x = WORLD.campX - 18;
    state.camera.y = WORLD.campY - 24;
    state.camera.zoom = 1.04;
    state.telemetry.stats = { gathered: 58, built: 10, crafted: 5, threatsDefeated: 6, snaresTriggered: 1, turfClashes: 1, weirCatches: 1, dilemmasResolved: 2, nightsSurvived: 2 };
    evaluateFeats(state);
    return;
  }

  if (shotName === 'day-river-forage') {
    // SHOT 2: Clean Split — Left 56% Low-Tide Shatter Creek Bridge, Fish-Weir, Recurve Bow & Boar-vs-Wolf TURF CLASH; Right 42% 16-Recipe Craft Drawer!
    state.day = 2;
    state.dayProgress = 0.31;
    state.phase = 'DAY';
    state.darkness = 0.0;
    updateTideAndVents(state, 5);
    setWeatherImmediate(state, 'CLEAR', 'FEN_FOG', 44);
    const weirX = WORLD.bridgeX - 118;
    const weirY = sampleRiverCenterY(weirX);
    populateCampBase(state, events, 1, weirX);
    // Keep clear open river shoreline around the Tidal Fish-Weir so no tree covers the weir or trout
    state.world.nodes = state.world.nodes.filter((n) => Math.hypot(n.x - weirX, n.y - weirY) > 95);

    const bx = WORLD.bridgeX;
    const by = sampleRiverCenterY(bx);
    setHotbarLoadout(state, [
      ['recurveBow', 1], ['hatchet', 1], ['wood', 11], ['sulfur', 3],
      ['flint', 7], ['bogIron', 5], ['reeds', 5], ['rawMeat', 2],
    ]);
    addItem(state, 'resin', 4);
    addItem(state, 'salt', 3);
    addItem(state, 'berries', 4);
    addItem(state, 'silverMoss', 3);

    state.player.activeSlot = 0;
    state.player.hasFurMantle = false;
    state.player.nearHearth = true;
    state.player.x = bx - 144;
    state.player.y = by + 32;
    state.player.facing = -0.18;
    state.player.health = 92;
    state.player.hunger = 74;
    state.player.warmth = 88;
    state.player.stamina = 76;
    state.player.statusTag = 'SHATTER QUARRY';

    state.companion.x = bx - 202;
    state.companion.y = by + 44;
    state.companion.facing = -0.15;

    state.world.projectiles.push({ id: 950, kind: 'arrow', x: bx + 8, y: by + 12, vx: 560, vy: -115, angle: -0.20, damage: 28, life: 0.5 });
    spawnGroundDrop(state, 'sulfur', 2, bx - 138, by + 98);
    spawnPopup(state, bx - 138, by + 74, '+2 TIDAL SULFUR', '#ffe866', 1.08);

    state.world.baits.push({ id: 902, x: bx + 88, y: by + 26, life: 16, maxLife: 16, scentRadius: 340 });
    const wolf = spawnCreature(state, 'ashWolf', bx + 86, by - 12);
    wolf.hp = 26;
    wolf.hurtFlash = 0;
    wolf.facing = 0.25;

    const boar = spawnCreature(state, 'briarBoar', bx + 194, by + 20);
    boar.state = 'TELEGRAPH_CHARGE';
    boar.stateTimer = 0.52;
    boar.telegraphAngle = Math.PI - 0.18;
    boar.facing = Math.PI - 0.18;

    // Keep clean basalt quarry backdrop behind Ash-Wolf & Briar Boar silhouettes during Turf Clash!
    state.world.nodes = state.world.nodes.filter((n) => (
      Math.hypot(n.x - wolf.x, n.y - wolf.y) > 74
      && Math.hypot(n.x - boar.x, n.y - boar.y) > 76
    ));

    spawnSlashArc(state, wolf.x + 18, wolf.y + 2, Math.PI, 44, '#ffd978');
    spawnParticles(state, wolf.x + 18, wolf.y - 4, '#ffab52', 16, 150);
    spawnPopup(state, wolf.x + 14, wolf.y - 46, 'TURF CLASH! -28', '#ffd866', 1.15);

    state.ui.craftOpen = false;
    state.ui.chronicleOpen = false;
    // 100% OPEN FULL-SCREEN Day River Crossing: Arched Bridge, Weir, Basalt Cliffs, Maren+Soot, Sulfur & Wolf-vs-Boar Turf Clash!
    state.camera.x = bx + 36;
    state.camera.y = by - 42;
    state.camera.zoom = 0.94;
    return;
  }

  if (shotName === 'night-leviathan-siege') {
    // SHOT 3: NIGHT 5 GLACIER WHITEOUT & RIVERFRONT BREACH — Camp & Beacon 2/3 Light-Line extending to Flooded Shatter Creek + Arched Bridge + 8-Segment Leviathan!
    state.day = 5;
    state.dayProgress = 0.84;
    state.phase = 'NIGHT';
    state.darkness = 0.84;
    state.world.snowCover = 0.95;
    updateTideAndVents(state, 5);
    state.world.snowCover = 0.95;
    setWeatherImmediate(state, 'SLEET_SQUALL', 'ASH_GALE', 36);
    populateCampBase(state, events, 2, WORLD.bridgeX - 115);
    // Forward riverbank Pitch Brazier on north flank chaining the golden Light-Line to Shatter Creek (clear of Maren's spear arc!)
    placeStructure(state, 'brazier', WORLD.campX + 348, WORLD.campY - 148, events, true, true);
    computeLightNetwork(state);

    setHotbarLoadout(state, [
      ['spear', 1], ['lantern', 1], ['emberFlask', 3], ['recurveBow', 1],
      ['jerky', 3], ['poultice', 2], ['bogIron', 2], ['salt', 3],
    ]);
    state.player.activeSlot = 1;
    state.player.hasFurMantle = true;
    state.player.x = WORLD.campX + 354;
    state.player.y = WORLD.campY - 34;
    state.player.facing = -0.04;
    state.player.attackTimer = 0.12;
    state.player.health = 74;
    state.player.hunger = 58;
    state.player.warmth = 66;
    state.player.stamina = 62;
    state.player.nearHearth = true;
    state.player.sheltered = true;
    state.player.statusTag = 'SHELTER · MANTLE';

    // Coiled 8-segment Rime-Carapace Leviathan bursting directly out of open flooded Shatter Creek well clear of the Arched Bridge!
    const boss = spawnCreature(state, 'frostLeviathan', WORLD.campX + 546, WORLD.campY - 38);
    boss.hp = 192;
    boss.hurtFlash = 0;
    boss.carapaceCrackedSec = 6.0;
    boss.facing = 3.06;
    boss.telegraphAngle = 3.06;
    boss.state = 'TELEGRAPH_FROST_CONE';
    boss.segments = Array.from({ length: 8 }, (_, i) => ({
      x: boss.x + i * 21,
      y: boss.y - Math.sin(i * 0.72) * 24 - i * 5,
    }));

    spawnFirePool(state, WORLD.campX + 480, WORLD.campY - 26, 8.5);
    spawnPopup(state, boss.x + 28, boss.y - 60, 'CARAPACE CRACKED!', '#ffbe59', 1.16);

    // Snared Briar Boar + Soot the Hound guarding the open thawed southern flank (100% clear of Drying Rack & trees!)
    placeStructure(state, 'snare', WORLD.campX + 158, WORLD.campY + 116, events, true, true);
    const boar = spawnCreature(state, 'briarBoar', WORLD.campX + 158, WORLD.campY + 116);
    boar.snareTimer = 4.6;
    boar.state = 'STUNNED';
    boar.hp = 48;
    boar.facing = 0.12;
    spawnPopup(state, boar.x, boar.y - 44, 'SNARED! CRIT 38!', '#ffe066', 1.14);

    // Keep clear sightlines around Leviathan breach, Maren, Forward Brazier, and Snared Boar
    state.world.nodes = state.world.nodes.filter((n) => (
      Math.hypot(n.x - boss.x, n.y - boss.y) > 135
      && Math.hypot(n.x - (WORLD.campX + 348), n.y - (WORLD.campY - 148)) > 95
      && Math.hypot(n.x - state.player.x, n.y - state.player.y) > 95
      && Math.hypot(n.x - boar.x, n.y - boar.y) > 125
    ));

    state.companion.x = WORLD.campX + 230;
    state.companion.y = WORLD.campY + 96;
    state.companion.facing = 2.95;
    state.companion.hunger = 76;

    const st1 = spawnCreature(state, 'mireStalker', WORLD.campX - 180, WORLD.campY + 118);
    st1.state = 'LIGHT_EDGE_PACE';
    spawnPopup(state, st1.x, st1.y - 78, 'LIGHT WARDED!', '#84f6ff', 1.08);

    spawnSlashArc(state, state.player.x + 12, state.player.y - 4, -0.04, 92, '#84f6ff');
    // Distinct panoramic Night riverfront breach framing: Camp+Hearth left, Beacon 2/3 & Light-Line center, Leviathan+Flooded Bridge right!
    state.camera.x = WORLD.campX + 292;
    state.camera.y = WORLD.campY - 98;
    state.camera.zoom = 0.92;
    return;
  }

  if (shotName === 'dawn-rescue-chronicle') {
    // SHOT 4: DAY 7 DAWN RESCUE CLIMAX — Beacon 3/3 Golden Rays + Rescue Longship Dawnbreaker on Shatter Creek + Victory Chronicle (HARSH · RANK S)!
    state.day = 7;
    state.dayProgress = 0.08;
    state.phase = 'DAWN';
    state.darkness = 0.06;
    state.difficulty = 'harsh';
    state.mode = 'victory';
    updateTideAndVents(state, 5);
    // Lingering melting frost in far outer cold corners while Beacon 3/3 + Hearth warm a golden dawn sanctuary!
    state.world.snowCover = 0.56;
    setWeatherImmediate(state, 'CLEAR', 'CLEAR', 99);
    populateCampBase(state, events, 3, WORLD.bridgeX + 280);

    const ship = ensureRescueShip(state, 0.72);
    ship.x = WORLD.bridgeX - 125;
    ship.y = sampleRiverCenterY(ship.x);
    ship.angle = -2.52;
    // Ensure wide unobstructed sightlines around Rescue Longship Dawnbreaker, Maren & Soot beside Beacon 3/3!
    state.world.nodes = state.world.nodes.filter((n) => (
      Math.hypot(n.x - ship.x, n.y - ship.y) > 125
      && Math.hypot(n.x - (WORLD.beaconX - 10), n.y - (WORLD.beaconY + 62)) > 88
      && Math.hypot(n.x - (WORLD.beaconX - 104), n.y - (WORLD.beaconY + 52)) > 82
    ));

    setHotbarLoadout(state, [
      ['recurveBow', 1], ['lantern', 1], ['emberFlask', 2], ['wood', 12],
      ['flint', 6], ['sulfur', 3], ['bogIron', 5], ['salt', 3],
    ]);
    state.player.activeSlot = 0;
    state.player.hasFurMantle = true;
    state.player.x = WORLD.beaconX - 104;
    state.player.y = WORLD.beaconY + 52;
    state.player.facing = -0.35;
    state.player.health = 91;
    state.player.hunger = 82;
    state.player.warmth = 94;
    state.player.stamina = 96;
    state.player.nearHearth = true;
    state.player.sheltered = true;
    state.player.statusTag = 'DAWN WATCH KEPT';

    state.companion.x = WORLD.beaconX - 10;
    state.companion.y = WORLD.beaconY + 62;
    state.companion.facing = -0.45;
    state.companion.loyalty = 100;

    state.telemetry.stats = {
      gathered: 168,
      built: 14,
      crafted: 11,
      threatsDefeated: 19,
      snaresTriggered: 4,
      turfClashes: 3,
      weirCatches: 4,
      shrinesSalvaged: 2,
      bossesSlain: 2,
      dilemmasResolved: 6,
      nightsSurvived: 6,
    };
    seedTelemetryCurve(state, 6.2);
    recordTelemetrySample(state);
    logChronicleEvent(state, '🐟', 'Built Tidal Fish-Weir (+4 Dawn Catches)');
    logChronicleEvent(state, '🐺', 'Baited Wolf Packs into Boar Turf Clashes');
    logChronicleEvent(state, '❄', 'Cracked & Slew High-Tide River Leviathan');
    logChronicleEvent(state, '🔥', 'Beacon 3/3 Lit — Rescue Longship Arrived');
    evaluateFeats(state);

    state.ui.craftOpen = false;
    state.ui.chronicleOpen = true;
    // Frame Watchtower Beacon 3/3 + Rescue Longship Dawnbreaker cleanly in the open left 56%!
    state.camera.x = WORLD.beaconX + 355;
    state.camera.y = WORLD.beaconY - 12;
    state.camera.zoom = 0.96;
  }
}
