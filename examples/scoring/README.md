# Hear the late request

Make a prediction from the two averages. As the requests run, listen for what *remains* when the others finish. This is a score for the [film starter](../../src/publishing/templates/film/video.html), not a chart of pitch against latency.

From the checkout with Publishing's `video` and `narrate` extras, the video toolchain and ffmpeg installed, use fresh paths:

```sh
publishing new docs/video/latency-v1 --format film
publishing build docs/video/latency-v1
python examples/scoring/latency.py docs/video/latency-v1 score.wav
ffmpeg -n -i docs/video/latency-v1.mp4 -i score.wav -map 0:v:0 -map 1:a:0 \
  -c:v copy -af volume=14dB -c:a aac -b:a 192k audition.mp4
```

The gain is **only for auditioning this quiet stem alone**. For speech, start with the unboosted stem, listen against dry narration at matched loudness, then normalize the *combined* programme. Keep the WAV outside the composition folder. For example, with a narration of the same duration:

```sh
ffmpeg -n -i narration.wav -i score.wav -filter_complex \
  '[0:a]aformat=channel_layouts=stereo[v];[v][1:a]amix=inputs=2:normalize=0:duration=first' \
  -ar 48000 -c:a pcm_f32le mix.wav
```

## What to listen for

- The opening phrase leaves a gap for the prediction. It returns lower at the answer. No fixed pulse or automatic sting at every cut.
- At 3 seconds, each distinct completion time gets a voice. Equal completions share one voice so repetitions don't increase the gain. The picture advances 40 simulated milliseconds per second. The voices stop at 4, 4.25 and 5.25 seconds, including their releases.
- At the 80 ms deadline (5 seconds) one note is still sounding. No alarm announces the result. Change the 90 to 80 in the film model and regenerate the WAV: the last quarter-second disappears. The original film's question and concluding copy are written for the original data; revise them if making another cut.

## Write a different score

`Note(start, pitch, duration, db=-32, pan=0, attack=.12, release=.65)` uses global seconds, semitones (69 = 440 Hz), nominal gain, and pan from −1 to +1. A note's duration includes its release. Slide the attack towards zero for a precise onset or lengthen it for a soft entrance. Both envelope times are positive and capped at half the note. Detuned voices and decaying upper partials give the stereo sound motion without looping a sample.

Place a relative phrase with `motif(phrase, at=seconds, transpose=semitones, gain_db=decibels)`. Use actual narration scene or word starts, not estimated speech rates. Leave space where the listener needs to compare evidence. `render(path, seconds, notes)` writes a new 48 kHz stereo PCM16 WAV in an existing directory. It refuses overruns, overload and overwrites. The renderer works in one-second blocks with a temporary file; identical inputs on the same stack repeat without random state. No API call, model download or sample library.
