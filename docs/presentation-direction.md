# Direct a presentation around a decision

Before opening a slide editor, finish this sentence: **After seeing ___, [one audience] can decide ___ instead of guessing ___.** Write down what would reverse the recommendation. If the evidence is missing, ask for a test, not adoption.

## Math and CS: see it, understand it, formalize it, prove it

The default unit is a **visual argument**, not a slide of notation. For each central result:

1. **See it.** Draw the smallest faithful instance. Give the viewer one thing to follow: a point, witness, message, pointer or stack frame.
2. **Understand it.** Ask for a prediction. Preserve position, scale and identity while changing one assumption or advancing one step. Show the obstruction or counterexample as well as the successful case when it explains a hypothesis.
3. **Formalize it.** Name the marks in the notation. Identify domains, quantifiers, map directions or the state and transition rule. Keep the picture available as the symbols arrive.
4. **Prove it.** Explain why the general result follows, which premise licenses each crucial step and what the instance cannot establish. Preserve the requested depth. For an algorithm, justify the invariant, termination and cost where applicable. Separate measured performance from asymptotic claims.

These are reasoning steps, not a four-slide quota. A geometric illustration is not evidence of continuity, a crossing is not an identification, and one execution is not a proof.

| Concept | Matched visual sequence | What must follow |
|---|---|---|
| Transport | Follow a point forward along a strand, then trace an output backward | Explain why the inverse occurs. A swap is self-inverse; use path induction to justify the general law. |
| Quotient | Merge two differently labeled inputs, then change one label | Identify fiber constancy and exhibit the descended function. |
| Binary search | Draw the live half-open interval, mark the midpoint, then remove exactly the excluded indices | State the sortedness assumption, prove the candidate invariant and show strict shrinkage, including a singleton. |
| Concurrency | Keep two lanes fixed; interleave reads and writes to lose an update, then make the update atomic | Name the memory model and distinguish an exhibited bad schedule from a guarantee over all schedules. |

**Release check:** hide the narration and next slide. Can a reader point to the decisive distinction and predict the next step? Then hide the picture: does the argument stand on its own? Inspect each exported frame at reading size for missing glyphs, false joins, clipping and connector overshoot. Compare across frames for accidental movement. Report any unreviewed format.

## Storyboard the attention shifts

Use the same subject in two modes: [live explainer](../src/publishing/templates/explainer/explainer.py) and [standalone brief](../src/publishing/templates/deck/slides.py). The brief gives away the recommendation immediately. The talk lets the room make a prediction first. Both use fictional inputs.

| Beat | Eyes | Voice | Question earned |
|---|---|---|---|
| Stakes | Noon deadline | Name the truck departure, then stop | Where does the time go? |
| Whole system | Trace the three stages once | Name each duration as you reach it | Would halving label time be enough? |
| Reversal | Compare minutes saved, not percentages | Pause after 15 minutes; contrast 30 | Can packing really get faster? |
| Decision | Batch, time, error threshold | Ask the lead to assign a person on Monday | What result warrants repeating? |

For each new section start with the unresolved question, narrow to one mechanism, show the proof beside the claim or on the next slide, then name the remaining uncertainty. Skip manufactured suspense. Replace “Next: results” with a real consequence. End when the audience can act.

![Dispatch example: question, timeline, two comparison states and pilot decision](dispatch.jpg)

`Explainer.comparison(kicker, rows, unit='min', src='Model')` emits one slide per row. Supply two to five `(short_label, nonnegative_integer, headline, notes)` tuples. The largest value across all rows sets the scale before the first reveal. Use short units and check label fit. Each state survives printing and slide navigation without animation support.

## Direct each frame

- Sketch the first image, headline and first spoken sentence together. Cover any one: the other two should still promise the same thing. Put stakes in the opening minute, not after an agenda.
- Use a map for orientation, a crop for mechanism, a matched pair for change. Keep position, scale, units and names stable. In the shift diagram each minute occupies eight SVG units. Changing a duration means checking boundaries, clock labels, totals and notes together.
- Give the eye one starting point. Label marks directly; make the distinction survive grayscale. Use a new slide for a reveal that needs a pause, not an animation the PDF loses. Keep essential qualifications on screen.
- Write notes as speech. Point, explain, pause, ask. Alternate quick orientation with quiet inspection. If the speaker has moved on while the room is still reading, split the slide or cut the sentence.

## Acceptance rehearsal

Record artifact version, viewer, slide numbers, observed failures and fixes. Mark unperformed checks explicitly.

1. Read only the headlines in sequence. Then shuffle the proof slides: can a reader identify the claim, baseline, source and limits without notes? Check every calculation against its source.
2. Project the PDF at audience size. Ask a fresh reader what they noticed first and what they would do. Record their words before explaining. Revise if the visual competes with the answer.
3. Rehearse aloud in the exported PPTX. Mark the word where each slide advances. Check that no proof arrives after the next topic. Time the opening and leave silence for the hardest comparison.
4. Open both exports side by side. Inspect wraps, fonts, contrast, chart endpoints, source lines and notes. Edit a headline in a copy of the PPTX and reopen it. Do not infer editability from a screenshot.
