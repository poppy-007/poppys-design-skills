// Optional original geometry helpers. Points are { x, y } in logical units.
export function progressInRange(value, start, end) {
  if (![value, start, end].every(Number.isFinite) || end <= start) {
    throw new RangeError('Progress needs a finite, increasing range');
  }
  return Math.max(0, Math.min(1, (value - start) / (end - start)));
}

export function polarRing({ x = 0, y = 0, radius = 1, amplitude = 0, lobes = 3, phase = 0, count = 48 } = {}) {
  if (!Number.isInteger(count) || count < 3 || radius <= 0 || Math.abs(amplitude) >= radius) {
    throw new RangeError('Use at least three samples and a positive radius greater than the amplitude');
  }
  return Array.from({ length: count }, (_, index) => {
    const angle = index * Math.PI * 2 / count;
    const distance = radius + amplitude * Math.cos(lobes * angle + phase);
    return { x: x + distance * Math.cos(angle), y: y + distance * Math.sin(angle) };
  });
}

export function closedSmoothPath(points, tension = 1) {
  if (points.length < 3) throw new RangeError('A closed path needs at least three points');
  const n = points.length;
  const factor = Math.max(0, Math.min(1, tension)) / 6;
  const commands = [`M ${points[0].x} ${points[0].y}`];
  for (let i = 0; i < n; i++) {
    const before = points[(i + n - 1) % n];
    const start = points[i];
    const end = points[(i + 1) % n];
    const after = points[(i + 2) % n];
    const c1 = { x: start.x + (end.x - before.x) * factor, y: start.y + (end.y - before.y) * factor };
    const c2 = { x: end.x - (after.x - start.x) * factor, y: end.y - (after.y - start.y) * factor };
    commands.push(`C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${end.x} ${end.y}`);
  }
  commands.push('Z');
  return commands.join(' ');
}

export function resampleClosedRing(points, count) {
  if (points.length < 3 || !Number.isInteger(count) || count < 3) throw new RangeError('Invalid ring samples');
  const segments = [];
  let perimeter = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    if (length > 1e-10) {
      segments.push({ a, b, length, start: perimeter });
      perimeter += length;
    }
  }
  if (!segments.length) throw new RangeError('Cannot resample a zero-length contour');
  let segmentIndex = 0;
  return Array.from({ length: count }, (_, i) => {
    const distance = perimeter * i / count;
    while (segmentIndex < segments.length - 1 && distance >= segments[segmentIndex].start + segments[segmentIndex].length) {
      segmentIndex++;
    }
    const { a, b, length, start } = segments[segmentIndex];
    const t = (distance - start) / length;
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  });
}

// Precompute the best cyclic alignment once before animating a single closed contour.
export function alignClosedRing(from, to) {
  if (from.length !== to.length || from.length < 3) throw new RangeError('Ring sample counts must match');
  const n = from.length;
  let bestError = Infinity;
  let bestOffset = 0;
  let bestDirection = 1;
  for (const direction of [1, -1]) {
    for (let offset = 0; offset < n; offset++) {
      let error = 0;
      for (let i = 0; i < n; i++) {
        const other = to[(offset + direction * i + n) % n];
        error += (from[i].x - other.x) ** 2 + (from[i].y - other.y) ** 2;
      }
      if (error < bestError) {
        bestError = error;
        bestOffset = offset;
        bestDirection = direction;
      }
    }
  }
  return from.map((_, i) => ({ ...to[(bestOffset + bestDirection * i + n) % n] }));
}

export function interpolateRing(from, to, t) {
  if (from.length !== to.length) throw new RangeError('Ring sample counts must match');
  const p = Math.max(0, Math.min(1, t));
  return from.map((point, i) => ({ x: point.x + (to[i].x - point.x) * p, y: point.y + (to[i].y - point.y) * p }));
}
