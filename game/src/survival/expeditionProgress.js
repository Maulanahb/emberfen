import { getDifficultySpec } from '../config/cycleForecast.js';

const FEAT_RULES = [
  { id: 'firstEmber', name: 'First Ember', desc: 'Built a Stone Hearth', test: (s) => s.world.structures.some((st) => st.type === 'hearth') },
  { id: 'relayArchitect', name: 'Relay Architect', desc: 'Linked a Pitch Brazier Light-Line', test: (s) => (s.world.activeRelayCount ?? 0) >= 1 },
  { id: 'stormProof', name: 'Storm-Proof', desc: 'Roofed camp with a Lean-To Shelter', test: (s) => s.world.structures.some((st) => st.type === 'shelter') },
  { id: 'fortified', name: 'Ring of Stakes', desc: 'Raised 3+ Spike Palisades', test: (s) => s.world.structures.filter((st) => st.type === 'palisade').length >= 3 },
  { id: 'boarSnarer', name: 'Iron Jaw', desc: 'Caught a predator in a Snare Trap', test: (s) => s.telemetry.stats.snaresTriggered >= 1 },
  { id: 'turfTactician', name: 'Turf Tactician', desc: 'Baited Boar vs Wolf Turf Clash', test: (s) => (s.telemetry.stats.turfClashes ?? 0) >= 1 },
  { id: 'frostMantle', name: 'Taiga Fur', desc: 'Crafted Wolf-Fur Mantle armor', test: (s) => Boolean(s.player.hasFurMantle) },
  { id: 'hardChoices', name: 'Keeper\'s Calculus', desc: 'Resolved a survival trade-off', test: (s) => s.telemetry.stats.dilemmasResolved >= 1 },
  { id: 'leviathanSlayer', name: 'Ice Breaker', desc: 'Cracked or defeated River Leviathan', test: (s) => (s.telemetry.stats.bossesSlain ?? 0) >= 1 || s.day >= 5 },
  { id: 'beaconLit', name: 'Signal Aflame', desc: 'Forged 2+ Signal Beacon Wards', test: (s) => s.world.beaconStage >= 2 },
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
  const diff = getDifficultySpec(state.difficulty);
  const raw = (
    state.day * 220
    + state.world.beaconStage * 450
    + st.built * 95
    + st.crafted * 70
    + st.threatsDefeated * 110
    + st.snaresTriggered * 120
    + (st.turfClashes ?? 0) * 140
    + (st.bossesSlain ?? 0) * 350
    + st.dilemmasResolved * 130
    + state.telemetry.feats.length * 100
  );
  const score = Math.round(raw * diff.scoreMult);
  const grade = score >= 3200 ? 'S' : score >= 2100 ? 'A' : score >= 1200 ? 'B' : 'C';
  return { score, grade };
}
