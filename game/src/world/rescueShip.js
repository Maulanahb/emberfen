import { sampleRiverCenterY } from './tideAndVents.js';

/** Spawns and glides the Northern Rescue Longship ("Dawnbreaker") along Shatter Creek once Beacon 3/3 is lit. */
export function ensureRescueShip(state, initialProgress = 0.25) {
  if (state.world.rescueShip) return state.world.rescueShip;
  const rx = 2240 - initialProgress * 560;
  state.world.rescueShip = {
    name: 'Dawnbreaker',
    progress: initialProgress,
    x: rx,
    y: sampleRiverCenterY(rx),
    angle: -2.55,
  };
  return state.world.rescueShip;
}

export function updateRescueShip(state, dt) {
  if (state.world.beaconStage < 3) return;
  const ship = ensureRescueShip(state, 0.15);
  ship.progress = Math.min(1, ship.progress + dt * 0.085);
  const rx = 2240 - ship.progress * 490;
  const ry = sampleRiverCenterY(rx);
  const nextX = rx - 24;
  const nextY = sampleRiverCenterY(nextX);
  ship.x = rx;
  ship.y = ry;
  ship.angle = Math.atan2(nextY - ry, nextX - rx);
}
