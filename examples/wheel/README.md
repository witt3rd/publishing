# Field studies 02 — The backward wheel

Treatment: start on an extreme detail and pull out to see the machine. Keep the wheel in place but drop the sample rate. Freeze two exposures. Track one physical spoke, then reveal the neighbouring spoke that the eye follows instead. Pull the two candidate motions apart on a ruler. Test the explanation by changing only the camera rate. Carry the tick of the camera through the cut.

This is a score-only demonstration, not a measurement of human perception. An ideal wheel with 12 indistinguishable spokes repeats every 30°. At 100°/s a 4 Hz camera advances 25° per exposure, visually identical to −5°. At 10 Hz it advances 10°. The nearest match is not necessarily the true motion.

From this folder: `npm ci`, then `node film.mjs 2 7 12 16 20 26` for key frames or `bash render.sh` for a 1080p 30 fps film. Needs Node 22+, Python 3, ffmpeg with libx264 and Noto Sans/Serif/Sans Mono. `node --test director.test.mjs` checks seeking, geometry and the numerical argument.
