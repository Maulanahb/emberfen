export const NODE_SPECS = {
  pineTree: {
    kind: 'pineTree',
    name: 'Alpine Spruce',
    maxHp: 36,
    radius: 24,
    solid: true,
    yields: [{ item: 'wood', min: 3, max: 4 }],
    bonusYield: { item: 'resin', chance: 0.35, count: 1 },
    regrowDays: 2,
  },
  birchTree: {
    kind: 'birchTree',
    name: 'Golden Birch',
    maxHp: 32,
    radius: 22,
    solid: true,
    yields: [{ item: 'wood', min: 3, max: 4 }, { item: 'resin', min: 1, max: 1 }],
    regrowDays: 2,
  },
  resinStump: {
    kind: 'resinStump',
    name: 'Resin Trunk',
    maxHp: 28,
    radius: 20,
    solid: true,
    yields: [{ item: 'wood', min: 2, max: 3 }, { item: 'resin', min: 1, max: 2 }],
    regrowDays: 2,
  },
  flintVein: {
    kind: 'flintVein',
    name: 'Flint Outcrop',
    maxHp: 40,
    radius: 22,
    solid: true,
    yields: [{ item: 'flint', min: 2, max: 3 }],
    bonusYield: { item: 'salt', chance: 0.25, count: 1 },
    regrowDays: 3,
  },
  sulfurDeposit: {
    kind: 'sulfurDeposit',
    name: 'Tidal Sulfur Shoal',
    maxHp: 34,
    radius: 20,
    solid: false,
    tidalOnly: true,
    yields: [{ item: 'sulfur', min: 2, max: 3 }, { item: 'bogIron', min: 1, max: 1 }],
    regrowDays: 1,
  },
  bogIron: {
    kind: 'bogIron',
    name: 'Bog-Iron Seam',
    maxHp: 46,
    radius: 23,
    solid: true,
    yields: [{ item: 'bogIron', min: 2, max: 3 }, { item: 'flint', min: 1, max: 1 }],
    regrowDays: 3,
  },
  saltCluster: {
    kind: 'saltCluster',
    name: 'Salt Crystal',
    maxHp: 32,
    radius: 19,
    solid: true,
    yields: [{ item: 'salt', min: 2, max: 3 }],
    regrowDays: 3,
  },
  berryBramble: {
    kind: 'berryBramble',
    name: 'Bog Bramble',
    maxHp: 18,
    radius: 18,
    solid: false,
    yields: [{ item: 'berries', min: 2, max: 3 }],
    regrowDays: 1,
  },
  reedPatch: {
    kind: 'reedPatch',
    name: 'Fen Reeds',
    maxHp: 16,
    radius: 18,
    solid: false,
    yields: [{ item: 'reeds', min: 2, max: 4 }],
    regrowDays: 1,
  },
  silverMoss: {
    kind: 'silverMoss',
    name: 'Silver Moss',
    maxHp: 16,
    radius: 16,
    solid: false,
    yields: [{ item: 'silverMoss', min: 2, max: 3 }],
    regrowDays: 2,
  },
};

export function createResourceNode(state, kind, x, y) {
  const spec = NODE_SPECS[kind];
  return {
    id: state.world.nextId++,
    kind,
    x,
    y,
    hp: spec.maxHp,
    maxHp: spec.maxHp,
    radius: spec.radius,
    solid: spec.solid,
    tidalOnly: Boolean(spec.tidalOnly),
    submerged: false,
    depleted: false,
    depletedDay: 0,
    shake: 0,
    scale: 0.92 + state.rng.next() * 0.24,
    variant: state.rng.int(0, 3),
  };
}

export function spawnGroundDrop(state, item, count, x, y) {
  const angle = state.rng.range(0, Math.PI * 2);
  const speed = state.rng.range(48, 110);
  state.world.drops.push({
    id: state.world.nextId++,
    item,
    count,
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    age: 0,
  });
}

export function regrowNodesAtDawn(state) {
  for (const node of state.world.nodes) {
    if (!node.depleted) continue;
    const spec = NODE_SPECS[node.kind];
    if (state.day - node.depletedDay >= spec.regrowDays) {
      node.depleted = false;
      node.hp = spec.maxHp;
    }
  }
}
