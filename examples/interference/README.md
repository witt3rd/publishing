# Field studies 01 — interference

An 18-second, 1080p score-only study. For v2, differentiate the radial profile per pixel rather than lighting each triangle as a flat mirror. Cut to the scope during the phase shift, then back to the surface. Follow one wave from grazing incidence up to a plan view. Introduce a second source, rotate its phase by π and show a still line between moving waves. The graphics are a prescribed superposition, not a hydrodynamic simulation. The traces show one slice at the current phase setting. The 220 Hz tone shares that phase; cancellation occurs in the mix, leaving the score audible.

From this directory in a clean checkout (Node, npm, ffmpeg, uv):

```sh
npm ci
node build.mjs
uv run --project ../.. --extra render playwright install chromium
uv run --project ../.. --extra render python render.py        # review.png + backward seek assertion
uv run --project ../.. --extra render python render.py --film
uv run --project ../.. --extra render python score.py         # interference-v2.mp4
```

`film.html` is a looping silent preview. The MP4 renderer seeks the same composition by frame number via Playwright and software WebGL. The direct capture path is independent of HyperFrames and does not run its layout or contrast checks. Inspect the frames before encoding. Use a clean output directory for a new take; ffmpeg will not replace an existing MP4.

Reuse `src/publishing/theme/cinema.js` with your own Three.js namespace, two overlapping canvases and a `setup`/`paint` pair. `paint` receives time in seconds; derive state from time, not from the previous frame. Call `orbit` before projecting labels. Drive `renderAt(t)` directly, or in HyperFrames use `PublishingStage.mount({canvas:null, duration, paint:({t})=>renderAt(t)})` from stage.js. Dispose of your own geometry, textures and materials when discarding a scene. The shader, score, type choices and colors live in the example, not the shared runtime.
