# Directing an explanation

Before drawing, write down the viewer’s likely wrong prediction. What could they observe that would change their mind? Start there. The techniques below are choices, not a prescribed order or house palette.

| Viewer’s question | Technique | What to carry across the edit |
|---|---|---|
| Where am I? | Establishing shot: pull out from a detail to reveal its setting. | Keep a landmark visible throughout the move. |
| Did that really happen? | Demonstration: show an actual recording, or a clearly identified simulation. | Keep the original clock and distinguish a replay from live action. |
| What did I miss? | Exposure strip: lay separate instants alongside each other. | Identical framing, one tracked feature, real timestamps. |
| Which part matters? | Macro replay: crop and slow the event, project labels from the moving object. | Same geometry and units. Show the old position as a reference. |
| Why does it happen? | Schematic: unwrap a displacement onto a ruler, trace an edge or isolate a signal. | The same values drive the diagram, its labels and the calculation. |
| What would change the result? | Controlled comparison: replay the experiment with one variable changed. | Match scale and starting state. Let viewers predict before revealing the result. |

## Clock and framing tools

[The backward wheel](../examples/wheel/) is a working example. Import `direct`, `reframe` and `sequence` from `src/publishing/theme/director.mjs`. No Three.js or browser dependency. The director works on an existing Canvas 2D context. It does not decode footage or provide 3D depth testing.

```js
const cut = direct({ duration: 12, model: physicalStateAt, shots: [
  {id: 'live', at: 0, draw: overview},
  {id: 'detail', at: 6, time: (_, local) => 4 + local / 3, draw: macro}
]});
cut.paint(ctx, seconds);
```

`at` is a global second (use `cue(...)` from `PublishingStage.makeCues` for narration). Each draw receives `(ctx, {t, local, progress, seconds, state, sample, id})`. `t` is film time. `seconds` is experiment time after retiming. `state` is the model there; `sample(s)` evaluates that same model at another experiment time. The example above replays seconds 4–6 over six seconds. Each shot paints a complete frame; derive everything from its inputs so scrubbing works.

`reframe(ctx, [left, top, width, height], [centerX, centerY, visibleWidth], draw)` clips and scales a vector view and returns a point projector into the parent coordinates. `sequence(ctx, rect, times, camera, draw, gap)` repeats it with `camera(time,index)` and `draw(ctx,time,index)` and returns the projectors. Use `drawImage` with already decoded stills for real application cutaways. Use the actual camera projection for spatial objects before framing, then respect occlusion: a connector behind a surface must not read like a foreground overlay.

Inspect the encoded cut at delivery scale. Check frames either side of a handoff, the fastest motion, and an arbitrary seek after playback. In a sampling demonstration, stepped motion and held exposures are intentional. Do not add drift just to beat a motion threshold.
