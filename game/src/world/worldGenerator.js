import { WORLD } from '../config/constants.js';
import { sampleBiome } from '../config/biomes.js';
import { createResourceNode } from './resourceNodes.js';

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
  state.world.beaconStage = 0;

  // Watchtower Beacon Foundation just NE of camp
  state.world.structures.push({
    id: state.world.nextId++,
    type: 'beacon',
    x: WORLD.beaconX,
    y: WORLD.beaconY,
    hp: 400,
    maxHp: 400,
    radius: 34,
    stage: 0,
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

  // Footpaths radiating from Cinder Clearing into the 3 outer biomes
  state.world.paths = [
    { x1: WORLD.campX, y1: WORLD.campY, x2: WORLD.beaconX, y2: WORLD.beaconY },
    { x1: WORLD.campX, y1: WORLD.campY, x2: 760, y2: 640 },
    { x1: WORLD.campX, y1: WORLD.campY, x2: 2140, y2: 660 },
    { x1: WORLD.campX, y1: WORLD.campY, x2: 1410, y2: 1620 },
  ];

  // Hand-placed starter clearing ring resources so Day 1 gathering is immediate
  const starterNodes = [
    ['pineTree', WORLD.campX - 165, WORLD.campY - 125],
    ['pineTree', WORLD.campX - 210, WORLD.campY + 65],
    ['pineTree', WORLD.campX + 185, WORLD.campY + 115],
    ['resinStump', WORLD.campX - 135, WORLD.campY + 150],
    ['flintVein', WORLD.campX + 205, WORLD.campY - 95],
    ['berryBramble', WORLD.campX - 90, WORLD.campY - 165],
    ['berryBramble', WORLD.campX + 125, WORLD.campY + 175],
    ['reedPatch', WORLD.campX + 40, WORLD.campY + 215],
    ['silverMoss', WORLD.campX - 65, WORLD.campY + 235],
  ];
  for (const [kind, x, y] of starterNodes) {
    state.world.nodes.push(createResourceNode(state, kind, x, y));
  }

  // Procedural biome resource scatter
  for (let i = 0; i < 165; i++) {
    const x = rng.range(130, WORLD.width - 130);
    const y = rng.range(130, WORLD.height - 130);
    if (Math.hypot(x - WORLD.campX, y - WORLD.campY) < 235) continue;
    if (Math.hypot(x - WORLD.beaconX, y - WORLD.beaconY) < 110) continue;
    if (state.world.pools.some((p) => ((x - p.x) / (p.rx + 28)) ** 2 + ((y - p.y) / (p.ry + 28)) ** 2 < 1)) continue;
    if (isTooClose(state.world.nodes, x, y, 76)) continue;

    const biome = sampleBiome(x, y).id;
    const roll = rng.next();
    let kind = 'pineTree';
    if (biome === 'pines') {
      kind = roll < 0.56 ? 'pineTree' : roll < 0.78 ? 'resinStump' : roll < 0.93 ? 'berryBramble' : 'flintVein';
    } else if (biome === 'quarry') {
      kind = roll < 0.45 ? 'flintVein' : roll < 0.70 ? 'saltCluster' : roll < 0.88 ? 'bogIron' : 'pineTree';
    } else if (biome === 'fen') {
      kind = roll < 0.34 ? 'bogIron' : roll < 0.60 ? 'reedPatch' : roll < 0.84 ? 'silverMoss' : 'resinStump';
    } else {
      kind = roll < 0.55 ? 'pineTree' : 'berryBramble';
    }
    state.world.nodes.push(createResourceNode(state, kind, x, y));
  }

  // Ground decor (tufts, pebbles, moss stones, wildflowers)
  for (let i = 0; i < 320; i++) {
    const x = rng.range(60, WORLD.width - 60);
    const y = rng.range(60, WORLD.height - 60);
    const biome = sampleBiome(x, y).id;
    state.world.decor.push({
      x,
      y,
      biome,
      kind: rng.int(0, 3),
      size: rng.range(5, 13),
      swayOffset: rng.range(0, 6.28),
    });
  }
}
