# Field studies 03 — Inside a Machine

**Treatment.** How can a shaft turn continuously while a rod reverses? Follow a brass pin through a midnight-blue flywheel and vermilion Scotch yoke. Peel away the cover, pause at an oblique angle and separate the layers along the axle. Bring the camera square on. Trade solid material for drafting ink, keeping the pin in register. Reveal the one coordinate the slot retains. Stop before adjusting the crank, move the pin inward, predict the stroke, then reassemble and run the machine. Score only: the soft impacts mark reversals, not arbitrary edit times.

Ideal kinematics, dimensions in millimetres. The slot constrains the horizontal position to x = r cos θ. Travel is max x − min x = 2r. Schematic housing; no claim about machining tolerances, friction or force.

Run `npm ci && node build.mjs` here for a silent offline `film.html`. With publishing's render extra, Playwright Chromium and ffmpeg, run `python render.py` for key frames and the seek check; `python render.py --film` for the scored MP4. Use an empty output folder for a fresh take. Runtime: `src/publishing/theme/cinema.js`. The same pose function drives mesh positions, the diagram, the sound events and the dimension callouts.
