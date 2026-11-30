const WEATHER_TYPES = {
  CLEAR: { id: 'CLEAR', label: 'Clear Sky', windX: 14, windY: 5, rainDrain: 1.0, fogAlpha: 0.0 },
  FEN_FOG: { id: 'FEN_FOG', label: 'Fen Fog', windX: 24, windY: 10, rainDrain: 1.15, fogAlpha: 0.34 },
  SLEET_SQUALL: { id: 'SLEET_SQUALL', label: 'Sleet Squall', windX: -85, windY: 135, rainDrain: 2.35, fogAlpha: 0.24 },
  ASH_GALE: { id: 'ASH_GALE', label: 'Ash Gale', windX: -120, windY: 75, rainDrain: 1.9, fogAlpha: 0.32 },
};

function chooseNextWeather(state) {
  const roll = state.rng.next();
  if (state.day >= 4 && state.phase === 'NIGHT') {
    return roll < 0.55 ? 'SLEET_SQUALL' : 'ASH_GALE';
  }
  if (state.phase === 'DUSK' || state.phase === 'NIGHT') {
    if (roll < 0.42) return 'SLEET_SQUALL';
    if (roll < 0.78) return 'FEN_FOG';
    return 'ASH_GALE';
  }
  if (roll < 0.52) return 'CLEAR';
  if (roll < 0.82) return 'FEN_FOG';
  return 'SLEET_SQUALL';
}

export function setWeatherImmediate(state, weatherId, nextId = 'SLEET_SQUALL', secondsToChange = 42) {
  const spec = WEATHER_TYPES[weatherId] ?? WEATHER_TYPES.CLEAR;
  const nextSpec = WEATHER_TYPES[nextId] ?? WEATHER_TYPES.FEN_FOG;
  state.weather.id = spec.id;
  state.weather.label = spec.label;
  state.weather.windX = spec.windX;
  state.weather.windY = spec.windY;
  state.weather.intensity = spec.id === 'CLEAR' ? 0 : 1;
  state.weather.nextId = nextSpec.id;
  state.weather.nextLabel = nextSpec.label;
  state.weather.secondsToChange = secondsToChange;
}

export function updateWeatherSystem(state, dt, events) {
  const w = state.weather;
  const targetIntensity = w.id === 'CLEAR' ? 0 : 1;
  w.intensity += (targetIntensity - w.intensity) * Math.min(1, dt * 1.4);

  w.secondsToChange -= dt;
  if (w.secondsToChange <= 0) {
    const incoming = w.nextId;
    const future = chooseNextWeather(state);
    setWeatherImmediate(state, incoming, future, state.rng.range(46, 74));
    events.emit('weatherChange', { weatherId: incoming, label: state.weather.label });
  }
}

export function getWeatherSpec(weatherId) {
  return WEATHER_TYPES[weatherId] ?? WEATHER_TYPES.CLEAR;
}
