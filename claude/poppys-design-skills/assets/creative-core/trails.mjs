// Persistent samples belong to the caller's simulation timeline. Time is in seconds.
export function lightTrail({
  lifetime = 1.15,
  strands = 9,
  gap = 9,
  colors = ["#b4adff", "#91f4d1"],
} = {}) {
  if (!(
    lifetime > 0 &&
    Number.isFinite(lifetime) &&
    Number.isInteger(strands) &&
    strands > 0 &&
    colors.length
  ))
    throw RangeError("Invalid trail configuration");
  const history = [];
  let t = 0;
  return {
    history,
    step(dt, point) {
      t += dt;
      if (point) history.push([point.x, point.y, t]);
      while (history.length && t - history[0][2] > lifetime) history.shift();
    },
    clear() {
      history.length = 0;
      t = 0;
    },
    draw(c) {
      c.save();
      c.globalCompositeOperation = "lighter";
      c.lineCap = "round";
      for (let i = 1; i < history.length; i++) {
        const [a, b, time] = history[i],
          f = 1 - (t - time) / lifetime;
        const [x, y, prev] = history[i - 1];
        if (time - prev > 0.05) continue;
        for (let j = 0; j < strands; j++) {
          const offset = (j - (strands - 1) / 2) * gap;
          c.globalAlpha = f * f * 0.69;
          c.strokeStyle = colors[Math.floor((j * colors.length) / strands)];
          c.lineWidth = 1 + 3 * f;
          c.beginPath();
          c.moveTo(x, y + offset * Math.sin(prev * 5));
          c.lineTo(a, b + offset * Math.sin(time * 5));
          c.stroke();
        }
      }
      c.restore();
    },
  };
}
