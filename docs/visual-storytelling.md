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

## Direct the beat before choosing a renderer

Write one line per beat: **spoken cue → viewer's prediction → visible evidence → change or hold → sound and its purpose**. Open on the stakes. Let the viewer decide before showing the counterexample. Follow the solution through to its result, then show where it stops working. Use precise language without a vocabulary lesson. Vary vocal pace with the thought; a faster read cannot rescue a confusing cut.

- **Documentary filmmaking:** inspect an artifact or reconstruct a sequence. Label reconstruction, simulation and measurement distinctly.
- **Scientific visualization:** vary one input, trace the consequence and keep the invariant visible.
- **Editorial illustration:** draw the specific object that makes the stakes tangible, rather than a generic icon for the topic.
- **Motion design:** show the causal transition once. Replaying a transaction for decoration asserts that it happened again.
- **Cinematic 3D:** use perspective when depth, occlusion or parallax reveals structure. Three.js and glass are options, not a house look.
- **Information design:** align quantities, units and scales. Give the eye time to compare them. Four seconds of stillness can be the most useful shot.

### One question, three treatments

The [film](../src/publishing/templates/film/video.html), [table](../src/publishing/templates/video/video.html) and [narrated script](../examples/explainer-template/latency-v1/script.md) use the same invented timings. The film asks whether both runs met the deadline. First show only the means. Then start ten lines on one scale and stop each at completion. Let the lone overrun cross the limit before reporting the counts. The table instead lets the eye compare columns. The narration explains the cancellation: four savings of 10 ms offset one loss of 40 ms. No bouncing marker, perpetual clock or 3D set is needed.

For a paired release, aim for one problem, solution and result in 3–7 minutes (10 maximum). Compose a separate vertical teaser of at most 60 seconds: show the two means and the crossing, then ask which statistic to monitor. Give the viewer a real finding and reserve the deeper mechanism for the full cut. Recompose for the narrow frame; don't crop away the threshold. These are editorial targets, not renderer limits.

### Score the inference

The starters are silent. If adding sound, write the purpose and exit of each cue. A quiet, sustained harmony can establish continuity. Thin it before a prediction. Let a motif recur when an idea returns; change its harmony when the interpretation changes. For the latency example, try silence while the viewer compares the means, then let the last tone outlive the others as the lone request crosses the line. Stop it with the request. Never announce the answer before the evidence or imply a certainty the data cannot support.

Favour warm timbres, natural decays and space around speech. Avoid automatic beats, synthetic plucks on every cut and chiptune loops. Compare scored and dry speech at matched loudness. If the music masks a number or adds no meaning, simplify or remove it. A −16 LUFS master is a useful delivery target, not a listening test.

### Review the actual encode

1. **Mute, captions off.** Can a viewer reconstruct the problem, causal turn and result from the pictures and essential labels? For a teaser, is the open question clear? Repair the image instead of adding commentary.
2. **Listen without picture.** Can you follow the reasoning, hear each quantity and make a prediction? Check diction, fatigue and the effect of silence.
3. **Watch together.** Check cue timing, legibility at delivery size, repeated gestures and both sides of cuts. Verify each aspect ratio independently.

Record what was actually watched, heard and reproduced separately. Mark missing checks pending. Still frames, motion metrics and loudness readings cannot certify a viewing or listening pass.

## Clock and framing tools

[The backward wheel](../examples/wheel/) is a working example. Import `direct`, `reframe` and `sequence` from `examples/shared/director.mjs`. No Three.js or browser dependency. The director works on an existing Canvas 2D context. It does not decode footage or provide 3D depth testing.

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
