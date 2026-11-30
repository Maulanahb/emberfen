const FEAT_RULES = [
  { id: 'firstEmber', name: 'First Ember', desc: 'Built a Stone Hearth', test: (s) => s.world.structures.some((st) => st.type === 'hearth') },
  { id: 'stormProof', name: 'Storm-Proof', desc: 'Roofed camp with a Lean-To Shelter', test: (s) => s.world.structures.some((st) => st.type === 'shelter') },
  { id: 'fortified', name: 'Ring of Stakes', desc: 'Raised 3+ Spike Palisades', test: (s) => s.world.structures.filter((st) => st.type === 'palisade').length >= 3 },
  { id: 'boarSnarer', name: 'Iron Jaw', desc: 'Caught a predator in a Snare Trap', test: (s) => s.telemetry.stats.snaresTriggered >= 1 },
  { id: 'lightOverShadow', name: 'Light Bearer', desc: 'Crafted Torch or Ward Lantern', test: (s) => s.inventory.hotbar.some((sl) => sl && (sl.item === 'torch' || sl.item === 'lantern')) },
  { id: 'hardChoices', name: 'Keeper\'s Calculus', desc: 'Resolved a survival trade-off', test: (s) => s.telemetry.stats.dilemmasResolved >= 1 },
  { id: 'nightWatch', name: 'Dawn Seeker', desc: 'Survived through Night 2', test: (s) => s.day >= 3 },
  { id: 'beaconLit', name: 'Signal Aflame', desc: 'Forged 2+ Beacon Wards', test: (s) => s.world.beaconStage >= 2 },
];

export function evaluateFeats(state) {
  for (const rule of FEAT_RULES) {
    if (state.telemetry.feats.some((f) => f.id === rule.id)) continue;
    if (rule.test(state)) {
      state.telemetry.feats.push({ id: rule.id, name: rule.name, desc: rule.desc, day: state.day });
    }
  }
}

export function computeSurvivalRank(state) {
  const st = state.telemetry.stats;
  const score = (
    state.day * 220
    + state.world.beaconStage * 450
    + st.built * 95
    + st.crafted * 70
    + st.threatsDefeated * 110
    + st.snaresTriggered * 120
    + st.dilemmasResolved * 130
    + state.telemetry.feats.length * 100
  );
  const grade = score >= 2400 ? 'S' : score >= 1700 ? 'A' : score >= 1000 ? 'B' : 'C';
  return { score, grade };
}
