export const CYCLES = [
  { day: 1, name: 'First Frost', threatNote: 'Low-tide shoals open; Ash-Wolves prowl dusk', weatherBias: 'CLEAR', boss: false },
  { day: 2, name: 'Pack Moon', threatNote: 'Scent-tracking wolf packs & quarry boars active', weatherBias: 'FEN_FOG', boss: false },
  { day: 3, name: 'Sleet Surge', threatNote: 'Heavy sleet tests Lean-To Roof & Brazier fuel', weatherBias: 'SLEET_SQUALL', boss: false },
  { day: 4, name: 'Fen Breach', threatNote: 'Mire Stalkers & Cinder Moths swarm outer relays', weatherBias: 'FEN_FOG', boss: false },
  { day: 5, name: 'Leviathan Tide', threatNote: 'High Flood-Tide — Rime-Carapace Leviathan rises!', weatherBias: 'SLEET_SQUALL', boss: true },
  { day: 6, name: 'Ash Squall', threatNote: 'Ember gales drain relays; mixed raiders close in', weatherBias: 'ASH_GALE', boss: false },
  { day: 7, name: 'Glacier Whiteout', threatNote: 'Final whiteout siege — light Beacon 3/3 or endure!', weatherBias: 'SLEET_SQUALL', boss: true },
];

export const DIFFICULTIES = {
  warden: { id: 'warden', label: 'WARDEN', coldMult: 1.0, hungerMult: 1.0, enemyDmgMult: 1.0, scoreMult: 1.0, endless: false },
  harsh: { id: 'harsh', label: 'HARSH', coldMult: 1.25, hungerMult: 1.2, enemyDmgMult: 1.25, scoreMult: 1.35, endless: false },
  endless: { id: 'endless', label: 'ENDLESS', coldMult: 1.15, hungerMult: 1.12, enemyDmgMult: 1.15, scoreMult: 1.25, endless: true },
};

export function getCycleInfo(day) {
  const idx = ((Math.max(1, day) - 1) % CYCLES.length);
  return CYCLES[idx];
}

export function getDifficultySpec(diffId) {
  return DIFFICULTIES[diffId] ?? DIFFICULTIES.warden;
}
