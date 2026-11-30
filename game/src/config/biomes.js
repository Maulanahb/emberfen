import { WORLD } from './constants.js';

export const BIOMES = {
  clearing: {
    id: 'clearing',
    name: 'Cinder Clearing',
    groundA: '#5f6b47',
    groundB: '#535f3e',
    accent: '#788459',
    tempOffset: 2,
    dangerNote: 'Safe camp ring · build Hearth & Shelter',
  },
  pines: {
    id: 'pines',
    name: 'Whispering Pines',
    groundA: '#435840',
    groundB: '#384b36',
    accent: '#597151',
    tempOffset: -3,
    dangerNote: 'Pine Wood & Resin · Ash-Wolf territory',
  },
  quarry: {
    id: 'quarry',
    name: 'Shatter Quarry',
    groundA: '#64625a',
    groundB: '#54524c',
    accent: '#7e796e',
    tempOffset: -5,
    dangerNote: 'Flint & Salt Crystal · Briar Boar ridges',
  },
  fen: {
    id: 'fen',
    name: 'Sunken Fen',
    groundA: '#354844',
    groundB: '#2b3b39',
    accent: '#486058',
    tempOffset: -8,
    dangerNote: 'Bog Iron & Silver Moss · Mire Stalker mist',
  },
};

export function sampleBiome(x, y) {
  const dx = x - WORLD.campX;
  const dy = y - WORLD.campY;
  const distCamp = Math.hypot(dx, dy);
  if (distCamp < WORLD.campRadius + 40) return BIOMES.clearing;
  if (y > WORLD.campY + 190) return BIOMES.fen;
  if (x > WORLD.campX + 95) return BIOMES.quarry;
  return BIOMES.pines;
}

export function getBiomeAmbientWarmth(biome, phase, weatherId) {
  let base = 18 + biome.tempOffset;
  if (phase === 'DAWN') base -= 4;
  if (phase === 'DUSK') base -= 9;
  if (phase === 'NIGHT') base -= 20;
  if (weatherId === 'FEN_FOG') base -= 4;
  if (weatherId === 'SLEET_SQUALL') base -= 11;
  if (weatherId === 'ASH_GALE') base -= 15;
  return base;
}
