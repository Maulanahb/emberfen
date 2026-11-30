export function triggerHitstop(state, seconds = 0.04, shakeMag = 5) {
  state.hitstop = Math.max(state.hitstop, seconds);
  state.camera.shakeMag = Math.max(state.camera.shakeMag, shakeMag);
}

export function spawnPopup(state, x, y, text, color = '#f8e6bd', scale = 1) {
  state.fx.popups.push({
    x,
    y,
    vy: -42,
    text,
    color,
    scale,
    age: 0,
    life: 1.35,
  });
  if (state.fx.popups.length > 26) state.fx.popups.shift();
}

export function spawnParticles(state, x, y, color, count = 8, speed = 130) {
  for (let i = 0; i < count; i++) {
    const a = state.rng.range(0, Math.PI * 2);
    const sp = state.rng.range(speed * 0.35, speed);
    state.fx.particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 18,
      size: state.rng.range(2.4, 5.4),
      color,
      age: 0,
      life: state.rng.range(0.32, 0.72),
    });
  }
  if (state.fx.particles.length > 260) {
    state.fx.particles.splice(0, state.fx.particles.length - 260);
  }
}

export function spawnSlashArc(state, x, y, angle, reach, color = '#f6e7c5') {
  state.fx.slashes.push({
    x,
    y,
    angle,
    reach,
    color,
    age: 0,
    life: 0.22,
  });
}

export function updateHitFeedback(state, dt) {
  for (let i = state.fx.particles.length - 1; i >= 0; i--) {
    const pt = state.fx.particles[i];
    pt.age += dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= Math.pow(0.14, dt);
    pt.vy *= Math.pow(0.14, dt);
    if (pt.age >= pt.life) state.fx.particles.splice(i, 1);
  }
  for (let i = state.fx.popups.length - 1; i >= 0; i--) {
    const pop = state.fx.popups[i];
    pop.age += dt;
    pop.y += pop.vy * dt;
    pop.vy *= Math.pow(0.28, dt);
    if (pop.age >= pop.life) state.fx.popups.splice(i, 1);
  }
  for (let i = state.fx.slashes.length - 1; i >= 0; i--) {
    state.fx.slashes[i].age += dt;
    if (state.fx.slashes[i].age >= state.fx.slashes[i].life) state.fx.slashes.splice(i, 1);
  }
  for (const node of state.world.nodes) {
    if (node.shake > 0) node.shake = Math.max(0, node.shake - dt);
  }
  if (state.ui.toastTimer > 0) state.ui.toastTimer = Math.max(0, state.ui.toastTimer - dt);
}
