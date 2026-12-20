# Field studies: choose a way to explain

Start with the part the audience cannot see. These are frames from the encoded films, read left to right, top to bottom. The three numbered studies are original, score-only demonstrations with rebuildable source. The atlas is a worked excerpt from a longer narrated production. The aim is continuity of reasoning, not uniform art direction.

## 01 · Interference — reveal an invisible quantity

![Two ripples overlap, their traces cancel and a stationary line emerges.](interference.jpg)

**Use when** a field or simulation hides a local mechanism. Move from a grazing view to a plan view. Isolate one measurement, then return to the physical consequence. In this example a phase shift changes the surface, the sum of two traces and a tone in the soundtrack. The analytic surface normal matters: a denser mesh alone did not remove triangular reflections. Inspect the brightest part of the encoded wave at 1:1.

[Build the study](../../examples/interference/) · [Wave shader and cutaway](../../examples/interference/film.js) · [Sonification](../../examples/interference/score.py)

## 02 · The backward wheel — test a wrong prediction

![A wheel, three exposures, a two-spoke close-up and a split-screen comparison.](wheel.jpg)

**Use when** sampling or viewpoint changes the conclusion. Let the viewer experience the ambiguity first. Mark a single physical spoke, replay the interval slowly, then change only the sampling rate. The stepwise motion is evidence; smoothing it away would change the argument. This needs a flat vector drawing, not a 3D engine.

[Build the study](../../examples/wheel/) · [Shot director](../../examples/shared/director.mjs) · [Clock and projection tests](../../examples/wheel/director.test.mjs)

## 03 · Inside a machine — expose a constraint

![A pin in a sliding yoke, exploded assembly, full stroke and half stroke.](machine.jpg)

**Use when** a mechanism has too many moving parts to read in one view. Remove the cover, pause motion and separate components along one axis. Keep the guides with the rod. Return to the front before dissolving from material to geometry. The brass pin stays registered in both views. Hold the period fixed; change the radius and show the stroke change. Then run the assembled machine again. The exploded view explains roles, not physical disassembly steps.

[Build the study](../../examples/machine/) · [Pose and dimensions](../../examples/machine/model.mjs) · [Camera and rendering](../../examples/machine/film.js) · [Score and capture](../../examples/machine/render.py)

## A moving atlas — make an abstraction concrete

![A map, two transparent resolution planes, two questions and three levels of detail.](atlas.jpg)

**Use when** a mathematical claim depends on what information survives. Name individual inputs before showing the mapping. Here Pine and Elm both map to Cove. The city query still works; the street query cannot. Return to the same places after introducing the general principle. This excerpt illustrates the [SPRH project](https://github.com/witt3rd/platonic-hott); its long-form narration and project-specific sources are not bundled here.

**Depth is evidence.** Project the marker and line endpoint from the same world position. Interpolate the moving dot in world space before projecting. For two parallel translucent planes viewed from above with every link between them, paint lower sheet → links → lower ports → upper sheet → upper ports. For intersecting meshes or a camera crossing the planes, use real depth testing and appropriate transparency sorting instead. Check more than the hero angle.

## Before delivering

1. **Story:** Does each cut answer a new question? Give a result time to register. If narration is present, use its word timings, listen to the take, and ensure the voice stays intelligible. Mark illustrative data and distinguish an analogy from a proof.
2. **Motion:** Re-seek a frame after a later shot and compare. Sample both sides of cuts and the fastest motion. Check that pointers track the visible surface, counters match the geometry, and no titles collide during transitions.
3. **Finish:** Inspect final frames at delivery resolution, including text and specular edges. Use `publishing.video.stills`, `contact_sheet`, `loudness` and `publishing.motion.audit_motion` at delivery fps. Investigate jumps, pops, long holds and flash flags. A coarse motion scan is not a safety certification or a visual verdict. Target −16 LUFS with true-peak headroom. Report actual measurements and what was not reviewed.
