export const RECIPES = [
  { id: 'hearth', name: 'Stone Hearth', category: 'build', buildType: 'hearth', inputs: { wood: 4, flint: 3 }, counters: 'Night Cold, Snow Melt & Stew' },
  { id: 'brazier', name: 'Pitch Brazier', category: 'build', buildType: 'brazier', inputs: { wood: 3, bogIron: 2, resin: 1 }, counters: 'Light-Line Relay & Snow Thaw' },
  { id: 'tidalWeir', name: 'Tidal Fish-Weir', category: 'build', buildType: 'tidalWeir', inputs: { wood: 3, reeds: 2, bogIron: 1 }, counters: 'Flood Timing & Dawn Trout Catch' },
  { id: 'shelter', name: 'Lean-To Shelter', category: 'build', buildType: 'shelter', inputs: { wood: 6, reeds: 3 }, counters: 'Sleet Squall Fire Drain (-75%)' },
  { id: 'palisade', name: 'Spike Palisade', category: 'build', buildType: 'palisade', inputs: { wood: 4, flint: 1 }, counters: 'Ash-Wolf & Boar Perimeter Rush' },
  { id: 'snare', name: 'Iron Snare Trap', category: 'build', buildType: 'snare', inputs: { wood: 2, bogIron: 2, rawMeat: 1 }, counters: 'Briar Boar Charge & Baited Wolves' },
  { id: 'dryingRack', name: 'Drying Rack', category: 'build', buildType: 'dryingRack', inputs: { wood: 4, reeds: 2 }, counters: 'Raw Meat Spoilage & Wolf Scent' },
  { id: 'torch', name: 'Pitch Torch', category: 'gear', output: { item: 'torch', count: 1 }, inputs: { wood: 2, resin: 1 }, counters: 'Darkness & Prowling Wolves' },
  { id: 'spear', name: 'Flint Spear', category: 'gear', output: { item: 'spear', count: 1 }, inputs: { wood: 2, flint: 2 }, counters: 'Armored Boars & Night Raiders' },
  { id: 'recurveBow', name: 'Recurve Bow', category: 'gear', output: { item: 'recurveBow', count: 1 }, inputs: { wood: 3, reeds: 2, flint: 2 }, counters: 'Boar Charge & Leviathan Cone' },
  { id: 'lantern', name: 'Ward Lantern', category: 'gear', output: { item: 'lantern', count: 1 }, inputs: { bogIron: 2, resin: 2, salt: 1 }, counters: 'Fen Fog & Mire Stalker Ambush' },
  { id: 'furMantle', name: 'Wolf-Fur Mantle', category: 'gear', equipMantle: true, inputs: { rawMeat: 2, reeds: 3, resin: 1 }, counters: 'Frost Whiteout (-45% Chill)' },
  { id: 'emberFlask', name: 'Ember Flask', category: 'gear', output: { item: 'emberFlask', count: 2 }, inputs: { sulfur: 1, resin: 1, flint: 1 }, counters: 'Leviathan Ice Carapace & Packs' },
  { id: 'jerky', name: 'Smoked Jerky', category: 'food', needsHearth: true, output: { item: 'jerky', count: 2 }, inputs: { rawMeat: 1, wood: 1 }, counters: 'Starvation & Raw-Meat Scent' },
  { id: 'poultice', name: 'Moss Poultice', category: 'food', output: { item: 'poultice', count: 1 }, inputs: { silverMoss: 2, berries: 1 }, counters: 'Bleeding & Frostbite Trauma' },
  { id: 'beaconStage', name: 'Beacon Ward', category: 'victory', buildType: 'beaconUpgrade', inputs: { wood: 5, bogIron: 3, salt: 2 }, counters: 'Dawn Rescue Longship (3 Wards)' },
];

export function getRecipeById(recipeId) {
  return RECIPES.find((r) => r.id === recipeId) ?? null;
}
