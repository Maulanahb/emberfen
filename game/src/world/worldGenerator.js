import { WORLD } from '../config/constants.js';
import { sampleBiome } from '../config/biomes.js';
import { createResourceNode } from './resourceNodes.js';
import { createThermalVents, isOnTimberBridge, sampleRiverCenterY } from './tideAndVents.js';
import { createWaystoneShrines } from './tidalWeirAndShrines.js';

function isTooClose(list, x, y, minDist) {
  for (const item of list) {
    if (Math.hypot(item.x - x, item.y - y) < minDist) return true;
  }
  return false;
}

export function generateWorld(state) {
  const rng = state.rng;
  state.world.nodes = [];
  state.world.drops = [];
  state.world.structures = [];
  state.world.pools = [];
  state.world.decor = [];
  state.world.vents = createThermalVents();
  state.world.shrines = createWaystoneShrines();
  state.world.rescueShip = null;
  state.world.beaconStage = 0;

  // Watchtower Beacon Foundation NE of camp
  state.world.structures.push({
    id: state.world.nextId++,
    type: 'beacon',
    x: WORLD.beaconX,
    y: WORLD.beaconY,
    hp: 420,
    maxHp: 420,
    radius: 34,
    stage: 0,
    relayLit: false,
  });

  // Sunken Fen peat pools (southern basin)
  const poolCoords = [
    [1020, 1540, 130, 72],
    [1460, 1620, 165, 84],
    [1860, 1520, 125, 68],
    [1220, 1840, 150, 74],
    [1720, 1820, 140, 70],
  ];
  for (const [x, y, rx, ry] of poolCoords) {
    state.world.pools.push({ x, y, rx, ry, phase: rng.range(0, 6.28) });
  }

  // Footpaths radiating from camp to Beacon, Bridge, Pines & Fen
  const bridgeY = sampleRiverCenterY(WORLD.bridgeX);
  state.world.paths = [
    { x1: WORLD.campX, y1: WORLD.campY, x2: WORLD.beaconX, y2: WORLD.beaconY },
    { x1: WORLD.beaconX, y1: WORLD.beaconY, x2: WORLD.bridgeX, y2: bridgeY },
    { x1: WORLD.bridgeX, y1: bridgeY, x2: WORLD.bridgeX + 340, y2: bridgeY - 120 },
    { x1: WORLD.campX, y1: WORLD.campY, x2: 760, y2: 640 },
    { x1: WORLD.campX, y1: WORLD.campY, x2: 1410, y2: 1620 },
  ];

  // Hand-placed starter clearing ring + golden autumn birches!
  const starterNodes = [
    ['birchTree', WORLD.campX - 185, WORLD.campY - 115],
    ['pineTree', WORLD.campX - 220, WORLD.campY + 75],
    ['birchTree', WORLD.campX + 185, WORLD.campY + 185],
    ['resinStump', WORLD.campX - 135, WORLD.campY + 150],
    ['flintVein', WORLD.campX + 215, WORLD.campY - 95],
    ['berryBramble', WORLD.campX - 95, WORLD.campY - 165],
    ['berryBramble', WORLD.campX + 135, WORLD.campY + 185],
    ['reedPatch', WORLD.campX + 40, WORLD.campY + 215],
    ['silverMoss', WORLD.campX - 65, WORLD.campY + 235],
    // Scenic birch & pine frame safely outside Shatter Creek's wide navigable channel
    ['birchTree', WORLD.bridgeX - 75, sampleRiverCenterY(WORLD.bridgeX - 75) - 148],
    ['birchTree', WORLD.bridgeX + 145, sampleRiverCenterY(WORLD.bridgeX + 145) - 142],
    ['pineTree', WORLD.bridgeX - 195, sampleRiverCenterY(WORLD.bridgeX - 195) + 146],
    ['pineTree', WORLD.bridgeX + 210, sampleRiverCenterY(WORLD.bridgeX + 210) + 142],
    ['flintVein', WORLD.bridgeX + 95, sampleRiverCenterY(WORLD.bridgeX + 95) - 112],
    ['saltCluster', WORLD.bridgeX + 185, sampleRiverCenterY(WORLD.bridgeX + 185) - 96],
  ];
  for (const [kind, x, y] of starterNodes) {
    state.world.nodes.push(createResourceNode(state, kind, x, y));
  }

  // Low-Tide Sulfur Shoal deposits along Shatter Creek's banks (safely clear of bridge abutments!)
  for (const rx of [1690, 1805, 2095, 2205, 2320, 2430]) {
    const cy = sampleRiverCenterY(rx);
    const side = rx % 20 === 0 ? -1 : 1;
    state.world.nodes.push(createResourceNode(state, 'sulfurDeposit', rx, cy + side * 68));
  }

  // Procedural multi-biome scatter
  for (let i = 0; i < 180; i++) {
    const x = rng.range(130, WORLD.width - 130);
    const y = rng.range(130, WORLD.height - 130);
    if (Math.hypot(x - WORLD.campX, y - WORLD.campY) < 245) continue;
    if (Math.hypot(x - WORLD.beaconX, y - WORLD.beaconY) < 115) continue;
    if (isOnTimberBridge(x, y)) continue;
    if (x > 1380 && Math.abs(y - sampleRiverCenterY(x)) < 138) continue;
    if (state.world.pools.some((p) => ((x - p.x) / (p.rx + 28)) ** 2 + ((y - p.y) / (p.ry + 28)) ** 2 < 1)) continue;
    if (isTooClose(state.world.nodes, x, y, 76)) continue;

    const biome = sampleBiome(x, y).id;
    const roll = rng.next();
    let kind = 'pineTree';
    if (biome === 'pines') {
      kind = roll < 0.36 ? 'pineTree' : roll < 0.66 ? 'birchTree' : roll < 0.84 ? 'resinStump' : 'berryBramble';
    } else if (biome === 'quarry') {
      kind = roll < 0.36 ? 'flintVein' : roll < 0.58 ? 'saltCluster' : roll < 0.76 ? 'bogIron' : roll < 0.90 ? 'birchTree' : 'pineTree';
    } else if (biome === 'fen') {
      kind = roll < 0.34 ? 'bogIron' : roll < 0.60 ? 'reedPatch' : roll < 0.84 ? 'silverMoss' : 'resinStump';
    } else {
      kind = roll < 0.50 ? 'birchTree' : 'pineTree';
    }
    state.world.nodes.push(createResourceNode(state, kind, x, y));
  }

  // Ground decor (tufts, fallen autumn leaves, pebbles, wildflowers — never on bridge or deep river!)
  for (let i = 0; i < 360; i++) {
    const x = rng.range(60, WORLD.width - 60);
    const y = rng.range(60, WORLD.height - 60);
    if (isOnTimberBridge(x, y)) continue;
    if (x > 1380 && Math.abs(y - sampleRiverCenterY(x)) < 104) continue;
    const biome = sampleBiome(x, y).id;
    state.world.decor.push({
      x,
      y,
      biome,
      kind: rng.int(0, 4),
      size: rng.range(5, 13),
      swayOffset: rng.range(0, 6.28),
    });
  }
}
