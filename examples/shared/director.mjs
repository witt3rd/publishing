// Cut between views of one experiment. No browser, scene graph or clock dependency.
export function direct({ duration, model, shots }) {
  if (
    !(Number.isFinite(duration) && duration > 0) ||
    typeof model !== "function" ||
    !shots.length
  )
    throw new Error("Expected duration, model and shots");
  const names = new Set();
  const cuts = shots.map(({ id, at, draw, time = (t) => t }, i) => {
    const end = i + 1 < shots.length ? shots[i + 1].at : duration;
    if (
      !id ||
      names.has(id) ||
      !Number.isFinite(at) ||
      (!i && at !== 0) ||
      !(at < end) ||
      typeof draw !== "function" ||
      typeof time !== "function"
    )
      throw new Error(`Invalid shot: ${id}`);
    names.add(id);
    return { id, at, end, draw, time };
  });
  function frame(t) {
    if (!Number.isFinite(t) || t < 0 || t > duration)
      throw new RangeError("Outside film");
    const cut = cuts.findLast((s) => s.at <= t);
    const local = t - cut.at,
      seconds = cut.time(t, local);
    if (!Number.isFinite(seconds))
      throw new Error(`Invalid model time: ${cut.id}`);
    return {
      id: cut.id,
      t,
      local,
      progress: local / (cut.end - cut.at),
      seconds,
      state: model(seconds),
      sample: model,
    };
  }
  const views = new Map(cuts.map((s) => [s.id, s.draw]));
  function paint(ctx, t) {
    const f = frame(t);
    ctx.save();
    try {
      ctx.beginPath();
      views.get(f.id)(ctx, f);
    } finally {
      ctx.restore();
      ctx.beginPath();
    }
  }
  return { duration, frame, paint };
}

// Paint a detail or an entire view into a clipped panel. Repaint vectors at the
// destination resolution. Return the same projection for labels outside the clip.
export function reframe(ctx, [x, y, w, h], [cx, cy, span], draw) {
  if (
    ![x, y, w, h, cx, cy, span].every(Number.isFinite) ||
    Math.min(w, h, span) <= 0
  )
    throw new RangeError("Invalid framing");
  const scale = w / span,
    dx = x + w / 2 - cx * scale,
    dy = y + h / 2 - cy * scale;
  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.translate(dx, dy);
    ctx.scale(scale, scale);
    draw(ctx);
  } finally {
    ctx.restore();
    ctx.beginPath();
  }
  return ([u, v]) => [dx + u * scale, dy + v * scale];
}

// A contact strip, split screen or counterfactual: one camera per model time.
export function sequence(ctx, rect, times, camera, draw, gap = 0) {
  const [x, y, w, h] = rect,
    width = (w - gap * (times.length - 1)) / times.length;
  if (!times.length || gap < 0 || !times.every(Number.isFinite))
    throw new RangeError("Invalid sequence");
  return times.map((t, i) =>
    reframe(ctx, [x + i * (width + gap), y, width, h], camera(t, i), (c) =>
      draw(c, t, i),
    ),
  );
}
