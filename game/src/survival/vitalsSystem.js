import { ITEMS, PLAYER_CFG, VITALS_CFG } from '../config/constants.js';
import { getBiomeAmbientWarmth, sampleBiome } from '../config/biomes.js';
import { clamp } from '../core/seededRandom.js';
import { getActiveLightSources, getNearestHearth, isPointSheltered } from '../world/lightingField.js';
import { getWeatherSpec } from '../world/weatherSystem.js';

export function updateVitalsSystem(state, dt, isSprinting, events) {
  const p = state.player;
  const biome = sampleBiome(p.x, p.y);
  const weather = getWeatherSpec(state.weather.id);

  // Stamina drain & regen
  if (isSprinting && (Math.abs(p.vx) > 20 || Math.abs(p.vy) > 20)) {
    p.stamina = clamp(p.stamina - VITALS_CFG.sprintStaminaDrain * dt, 0, PLAYER_CFG.maxStamina);
  } else {
    const hungerFactor = p.hunger > 20 ? 1.0 : 0.55;
    p.stamina = clamp(p.stamina + VITALS_CFG.staminaRegenPerSec * hungerFactor * dt, 0, PLAYER_CFG.maxStamina);
  }

  // Hunger decay (faster when sprinting or freezing)
  const coldMult = p.warmth < 25 ? 1.35 : 1.0;
  const hungerLoss = (VITALS_CFG.hungerDrainPerSec + (isSprinting ? VITALS_CFG.sprintHungerBonus : 0)) * coldMult;
  p.hunger = clamp(p.hunger - hungerLoss * dt, 0, PLAYER_CFG.maxHunger);

  // Shelter & wetness physics
  p.sheltered = isPointSheltered(state, p.x, p.y);
  const nearH = getNearestHearth(state, p.x, p.y);
  p.nearHearth = Boolean(nearH && nearH.dist < 145 && nearH.hearth.fuel > 0);
  if (state.weather.id === 'SLEET_SQUALL' && !p.sheltered) {
    p.wetness = clamp(p.wetness + dt * 9.5, 0, 100);
  } else {
    const dryRate = p.nearHearth ? 24 : 7;
    p.wetness = clamp(p.wetness - dt * dryRate, 0, 100);
  }

  // Warmth calculation from biome, time of day, weather, hearth, and held light
  let warmthDelta = (getBiomeAmbientWarmth(biome, state.phase, state.weather.id) - 10) * 0.22;
  if (p.wetness > 35) warmthDelta -= 2.6;
  if (p.sheltered) warmthDelta += 2.2;

  let lit = state.darkness < 0.35;
  for (const src of getActiveLightSources(state)) {
    const dist = Math.hypot(p.x - src.x, p.y - src.y);
    if (dist < src.radius) {
      lit = true;
      const proximity = 1 - dist / src.radius;
      warmthDelta += src.warmth * proximity * 0.62;
    }
  }
  p.inLight = lit;

  const equipped = state.inventory.hotbar[p.activeSlot];
  if (equipped?.item === 'torch') warmthDelta += VITALS_CFG.torchWarmBonus;
  if (equipped?.item === 'lantern') warmthDelta += VITALS_CFG.lanternWarmBonus;

  p.warmth = clamp(p.warmth + warmthDelta * dt, 0, PLAYER_CFG.maxWarmth);

  // Update hearth fuel & drying racks
  for (const s of state.world.structures) {
    if (s.hp <= 0) continue;
    if (s.type === 'hearth' && s.fuel > 0) {
      const roofed = isPointSheltered(state, s.x, s.y);
      const weatherMult = state.weather.id === 'SLEET_SQUALL'
        ? (roofed ? VITALS_CFG.shelteredRainMult : weather.rainDrain)
        : weather.rainDrain;
      s.fuel = clamp(s.fuel - VITALS_CFG.hearthFuelBurnBase * weatherMult * dt, 0, 100);
    }
  }

  // Timers & damage from starvation / hypothermia / bleeding
  p.speedBoostSec = Math.max(0, p.speedBoostSec - dt);
  p.critBoostSec = Math.max(0, p.critBoostSec - dt);
  p.wardPulseSec = Math.max(0, p.wardPulseSec - dt);
  p.hurtFlash = Math.max(0, p.hurtFlash - dt);

  let hpDrain = 0;
  let deathCause = '';
  if (p.hunger <= 0.1) { hpDrain += VITALS_CFG.starveHealthDrain; deathCause = 'Starved in the Emberfen'; }
  if (p.warmth <= 0.1) { hpDrain += VITALS_CFG.hypothermiaHealthDrain; deathCause = 'Froze in the Night Cold'; }
  if (p.bleedSec > 0) {
    p.bleedSec = Math.max(0, p.bleedSec - dt);
    hpDrain += VITALS_CFG.bleedHealthDrain;
    deathCause = 'Bled out from predator wounds';
  }
  if (hpDrain > 0) {
    p.health = clamp(p.health - hpDrain * dt, 0, PLAYER_CFG.maxHealth);
    if (p.health <= 0 && state.mode === 'playing') {
      state.mode = 'gameover';
      state.telemetry.causeOfDeath = deathCause;
      events.emit('gameOver', { cause: deathCause });
    }
  }

  // Concise diegetic status badge
  if (p.bleedSec > 0) p.statusTag = 'BLEEDING';
  else if (p.warmth < 22) p.statusTag = 'FREEZING';
  else if (p.hunger < 20) p.statusTag = 'STARVING';
  else if (p.wetness > 45) p.statusTag = 'WET · CHILL';
  else if (p.sheltered && p.nearHearth) p.statusTag = 'SHELTERED';
  else if (p.nearHearth) p.statusTag = 'WARM HEARTH';
  else if (!p.inLight && state.darkness > 0.55) p.statusTag = 'IN DARKNESS';
  else p.statusTag = biome.name.toUpperCase();
}
