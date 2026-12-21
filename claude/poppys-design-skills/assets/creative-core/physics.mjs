// Independent simulation primitives; positions use world units and time uses seconds.
export function createFixedStepper(step, { hz = 120, maxSubsteps = 8 } = {}) {
  if (!(hz > 0) || !Number.isFinite(hz) || !Number.isInteger(maxSubsteps) || maxSubsteps < 1) {
    throw new RangeError('Invalid fixed-step configuration');
  }
  const dt = 1 / hz;
  let accumulated = 0;
  return {
    dt,
    advance(elapsed) {
      accumulated += Math.min(Math.max(Number.isFinite(elapsed) ? elapsed : 0, 0), dt * maxSubsteps);
      let count = 0;
      while (accumulated + 1e-12 >= dt && count < maxSubsteps) {
        step(dt);
        accumulated = Math.max(0, accumulated - dt);
        count++;
      }
      if (accumulated >= dt) accumulated %= dt;
      return { alpha: accumulated / dt, steps: count };
    },
    reset() { accumulated = 0; },
  };
}

// Semi-implicit integration of a scalar damped spring. State is { x, v }.
export function stepSpring(state, target, dt, { mass = 1, stiffness = 180, damping = 24 } = {}) {
  if (!Number.isFinite(mass) || mass <= 0 || !Number.isFinite(stiffness) || stiffness < 0 || !Number.isFinite(damping) || damping < 0 || !Number.isFinite(dt) || dt < 0) {
    throw new RangeError('Spring requires positive mass and finite nonnegative coefficients/time');
  }
  const acceleration = (stiffness * (target - state.x) - damping * state.v) / mass;
  state.v += acceleration * dt;
  state.x += state.v * dt;
  return state;
}

// Particle positions are { x, y, invMass }. invMass=0 is fixed.
export function projectDistance(a, b, restLength, stiffness = 1) {
  if (!(restLength >= 0)) throw new RangeError('Invalid rest length');
  const totalWeight = a.invMass + b.invMass;
  if (totalWeight <= 0) return;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  const nx = length > 1e-10 ? dx / length : 1;
  const ny = length > 1e-10 ? dy / length : 0;
  const correction = (length - restLength) * Math.max(0, Math.min(1, stiffness)) / totalWeight;
  a.x += nx * correction * a.invMass;
  a.y += ny * correction * a.invMass;
  b.x -= nx * correction * b.invMass;
  b.y -= ny * correction * b.invMass;
}

export function signedArea(points) {
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    area += a.x * b.y - a.y * b.x;
  }
  return area / 2;
}

// PBD projection of a 2D polygon's signed area. Keep ring winding consistent.
export function projectArea(points, restArea, stiffness = 0.5) {
  if (points.length < 3) throw new RangeError('Area constraint needs a polygon');
  const gradients = points.map((_, i) => {
    const previous = points[(i + points.length - 1) % points.length];
    const next = points[(i + 1) % points.length];
    return { x: (next.y - previous.y) / 2, y: (previous.x - next.x) / 2 };
  });
  const denominator = points.reduce((sum, point, i) => sum + point.invMass * (gradients[i].x ** 2 + gradients[i].y ** 2), 0);
  if (denominator <= 1e-12) return;
  const multiplier = -(signedArea(points) - restArea) * Math.max(0, Math.min(1, stiffness)) / denominator;
  points.forEach((point, i) => {
    point.x += point.invMass * multiplier * gradients[i].x;
    point.y += point.invMass * multiplier * gradients[i].y;
  });
}
