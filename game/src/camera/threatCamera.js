import { CAMERA_CFG, WORLD } from '../config/constants.js';
import { clamp } from '../core/seededRandom.js';

export function updateThreatCamera(state, input, viewW, viewH, dt) {
  const cam = state.camera;
  const p = state.player;

  // 1. Subtle mouse look-ahead in world space
  const mx = clamp((input.mouse.x - viewW * 0.5) / Math.max(1, viewW * 0.5), -1, 1);
  const my = clamp((input.mouse.y - viewH * 0.5) / Math.max(1, viewH * 0.5), -1, 1);
  const mouseLeadX = mx * CAMERA_CFG.mouseLeadMax;
  const mouseLeadY = my * CAMERA_CFG.mouseLeadMax;

  // 2. Dynamic threat-aware bias: pull framing slightly toward nearest approaching predator
  // so danger enters view BEFORE it reaches strike range!
  let pullX = 0;
  let pullY = 0;
  let bestWeight = 0;
  for (const c of state.creatures) {
    const dx = c.x - p.x;
    const dy = c.y - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 60 && dist < CAMERA_CFG.threatDetectRange) {
      const urgency = (1 - dist / CAMERA_CFG.threatDetectRange) * (c.state.includes('TELEGRAPH') ? 1.45 : 1.0);
      if (urgency > bestWeight) {
        bestWeight = urgency;
        pullX = (dx / dist) * CAMERA_CFG.threatPullMax * urgency;
        pullY = (dy / dist) * CAMERA_CFG.threatPullMax * urgency;
      }
    }
  }
  cam.threatLeadX += (pullX - cam.threatLeadX) * Math.min(1, dt * 4.5);
  cam.threatLeadY += (pullY - cam.threatLeadY) * Math.min(1, dt * 4.5);

  const halfW = (viewW * 0.5) / cam.zoom;
  const halfH = (viewH * 0.5) / cam.zoom;
  const targetX = clamp(p.x + mouseLeadX + cam.threatLeadX, halfW, WORLD.width - halfW);
  const targetY = clamp(p.y + mouseLeadY + cam.threatLeadY, halfH, WORLD.height - halfH);

  const smooth = 1 - Math.exp(-CAMERA_CFG.followLerp * dt);
  cam.x += (targetX - cam.x) * smooth;
  cam.y += (targetY - cam.y) * smooth;

  // Damped directional camera kick on hits
  if (cam.shakeMag > 0.1) {
    const angle = state.elapsed * 97;
    cam.shakeX = Math.cos(angle) * cam.shakeMag;
    cam.shakeY = Math.sin(angle * 1.3) * cam.shakeMag;
    cam.shakeMag *= Math.pow(0.001, dt);
  } else {
    cam.shakeX = 0;
    cam.shakeY = 0;
    cam.shakeMag = 0;
  }
}
