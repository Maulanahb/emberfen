import { getDifficultySpec } from '../config/cycleForecast.js';

const FEAT_RULES = [
  { id: 'firstEmber', name: 'First Ember', desc: 'Built a Stone Hearth', test: (s) => s.world.structures.some((st) => st.type === 'hearth') },
  { id: 'relayArchitect', name: 'Relay Architect', desc: 'Linked a Pitch Brazier Light-Line', test: (s) => (s.world.activeRelayCount ?? 0) >= 1 },
  { id: 'tidalEngineer', name: 'Tidal Engineer', desc: 'Built a Shatter Creek Fish-Weir', test: (s) => s.world.structures.some((st) => st.type === 'tidalWeir') },
  { id: 'loyalPack', name: 'Loyal Pack', desc: 'Kept Soot fed for early warnings', test: (s) => (s.companion?.loyalty ?? 0) >= 85 },
  { id: 'stormProof', name: 'Storm-Proof', desc: 'Roofed camp with a Lean-To Shelter', test: (s) => s.world.structures.some((st) => st.type === 'shelter') },
  { id: 'fortified', name: 'Ring of Stakes', desc: 'Raised 3+ Spike Palisades', test: (s) => s.world.structures.filter((st) => st.type === 'palisade').length >= 3 },
  { id: 'boarSnarer', name: 'Iron Jaw', desc: 'Caught a predator in a Snare Trap', test: (s) => s.telemetry.stats.snaresTriggered >= 1 },
  { id: 'turfTactician', name: 'Turf Tactician', desc: 'Baited Boar vs Wolf Turf Clash', test: (s) => (s.telemetry.stats.turfClashes ?? 0) >= 1 },
  { id: 'frostMantle', name: 'Taiga Fur', desc: 'Crafted Wolf-Fur Mantle armor', test: (s) => Boolean(s.player.hasFurMantle) },
  { id: 'hardChoices', name: 'Keeper\'s Calculus', desc: 'Resolved a survival trade-off', test: (s) => s.telemetry.stats.dilemmasResolved >= 1 },
  { id: 'leviathanSlayer', name: 'Ice Breaker', desc: 'Cracked or defeated River Leviathan', test: (s) => (s.telemetry.stats.bossesSlain ?? 0) >= 1 || s.day >= 5 },
  { id: 'beaconLit', name: 'Dawnbreaker', desc: 'Lit Beacon 3/3 for Rescue Ship', test: (s) => s.world.beaconStage >= 3 },
];

export function getCurrentObjective(state) {
  if (state.world.beaconStage >= 3) return 'MEET DAWNBREAKER · Rescue Arriving';
  if (state.creatures.some((c) => c.kind === 'frostLeviathan')) return 'CRACK LEVIATHAN · [Q] Ember Flask';
  if (!state.world.structures.some((s) => s.type === 'hearth')) return 'BUILD HEARTH · Gather Wood & Flint';
  if ((state.world.activeRelayCount ?? 0) < 1) return 'LINK BRAZIER · Extend Snow Melt';
  if (state.world.tideLevel < 0.30) return 'HARVEST SULFUR · Build Fish-Weir';
  return `BEACON WARD ${state.world.beaconStage}/3 · Guard Relays`;
}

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
  const diff = getDifficultySpec(state.difficulty);
  const raw = (
    state.day * 220
    + state.world.beaconStage * 450
    + st.built * 95
    + st.crafted * 70
    + st.threatsDefeated * 110
    + st.snaresTriggered * 120
    + (st.turfClashes ?? 0) * 140
    + (st.weirCatches ?? 0) * 130
    + (st.shrinesSalvaged ?? 0) * 120
    + (st.bossesSlain ?? 0) * 350
    + st.dilemmasResolved * 130
    + state.telemetry.feats.length * 100
  );
  const score = Math.round(raw * diff.scoreMult);
  const grade = score >= 3400 ? 'S' : score >= 2200 ? 'A' : score >= 1200 ? 'B' : 'C';
  return { score, grade };
}
