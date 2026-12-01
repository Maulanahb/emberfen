import { INK } from './paletteAndTextures.js';

/** Renders the Northern Rescue Longship ("Dawnbreaker") sailing up Shatter Creek once Beacon 3/3 is ignited! */
export function renderRescueShip(ctx, state) {
  const ship = state.world.rescueShip;
  if (!ship) return;
  const bob = Math.sin(state.elapsed * 3.2) * 3.0;

  ctx.save();
  ctx.translate(ship.x, ship.y + bob);
  ctx.rotate(ship.angle);
  ctx.scale(1.30, 1.30);

  // Foaming turquoise-and-white water V-wake trailing behind the stern
  ctx.strokeStyle = 'rgba(225, 250, 255, 0.78)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-40, -7); ctx.lineTo(-116, -32);
  ctx.moveTo(-40, 7); ctx.lineTo(-116, 32);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(148, 232, 255, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-36, 0); ctx.lineTo(-96, 0);
  ctx.stroke();

  // Rowing oars sweeping cleanly on port and starboard
  ctx.strokeStyle = '#5c381c'; ctx.lineWidth = 2.6;
  for (const ox of [-22, -4, 14]) {
    ctx.beginPath();
    ctx.moveTo(ox, -14); ctx.lineTo(ox - 8, -32);
    ctx.moveTo(ox, 14); ctx.lineTo(ox - 8, 32);
    ctx.stroke();
  }

  // Hull water shadow
  ctx.fillStyle = 'rgba(8, 18, 28, 0.48)';
  ctx.beginPath(); ctx.ellipse(0, 7, 58, 22, 0, 0, Math.PI * 2); ctx.fill();

  // Clinker-built Nordic wooden hull with proud dragon-prow bow
  ctx.fillStyle = '#6e4222'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(62, 0);
  ctx.quadraticCurveTo(34, -22, -48, -16);
  ctx.lineTo(-58, 0);
  ctx.lineTo(-48, 16);
  ctx.quadraticCurveTo(34, 22, 62, 0);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Deck planking, rowing benches & round painted Nordic shields along gunwales
  ctx.fillStyle = '#9e6d40';
  ctx.beginPath();
  ctx.moveTo(44, 0); ctx.quadraticCurveTo(22, -14, -38, -11); ctx.lineTo(-38, 11); ctx.quadraticCurveTo(22, 14, 44, 0);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#472a15'; ctx.lineWidth = 1.9;
  for (const rx of [-24, -8, 8, 24]) {
    ctx.beginPath(); ctx.moveTo(rx, -11); ctx.lineTo(rx, 11); ctx.stroke();
  }
  for (const sx of [-24, -8, 8, 24]) {
    for (const sy of [-16, 16]) {
      ctx.fillStyle = sx % 16 === 0 ? '#c44236' : '#e6b850';
      ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(sx, sy, 4.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  // Striped crimson-and-parchment square sail billowing full
  ctx.fillStyle = '#f7ebd0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(10, -34); ctx.quadraticCurveTo(28, 0, 10, 34);
  ctx.lineTo(-7, 29); ctx.quadraticCurveTo(9, 0, -7, -29);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c43b31';
  ctx.fillRect(0, -22, 11, 10);
  ctx.fillRect(2, -5, 11, 10);
  ctx.fillRect(0, 12, 11, 10);

  // Glowing golden bow rescue lantern
  ctx.fillStyle = 'rgba(255, 224, 118, 0.50)';
  ctx.beginPath(); ctx.arc(58, 0, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff39e'; ctx.strokeStyle = INK; ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.arc(58, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.restore();
}

/** Drawn above trees/foliage so the Rescue Longship callout is always razor-legible. */
export function renderRescueShipBanner(ctx, state) {
  const ship = state.world.rescueShip;
  if (!ship) return;
  const tag = 'RESCUE LONGSHIP · DAWNBREAKER';
  ctx.save();
  ctx.font = '800 11.5px Georgia, serif';
  ctx.textAlign = 'center';
  const tw = ctx.measureText(tag).width + 18;
  const bx = ship.x - tw * 0.5;
  const by = ship.y - 72;
  ctx.fillStyle = 'rgba(22, 16, 11, 0.86)';
  ctx.strokeStyle = '#e5b85a';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(bx, by, tw, 21, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe99e';
  ctx.fillText(tag, ship.x, by + 14.5);
  ctx.restore();
}
