"""Score a generated latency film. Read the literal cue sheet; never run the HTML."""
import argparse
import json
from pathlib import Path
import re

from publishing.score import Note, motif, render


def compose(model, duration):
    cues = {w['word']: w['start'] for w in model['words']}
    start, answer = cues['requests'], cues['late']
    # Ask, leave room for prediction, then recall the phrase with a new bass.
    question = [Note(0, 50, 2.35, -31, -.16, .18, 1.3),
                Note(.16, 57, 2.1, -35, .18, .22, 1.2),
                Note(.54, 64, 1.55, -39, .25, .09, 1.1)]
    notes = motif(question, at=0)
    # One voice per distinct finish, not ten simultaneous impacts. The last
    # voice already exists before the deadline. No spoiler or new alarm at 80.
    finishes = sorted({v for run in model['runs'] for v in run['times']})
    for i, ms in enumerate(finishes):
        late = ms > model['deadline']
        pitch = 64 if late else (50, 57)[i % 2]
        notes.append(Note(start, pitch, ms/model['msPerSecond'], -32 if late else -30,
                          .27 if late else -.22, .075, .12))
    notes += motif(question, at=answer, transpose=-5, gain_db=-1)
    notes.append(Note(answer, 38, duration-answer, -33, 0, .18, 2.5))
    notes.append(Note(answer+.22, 54, duration-answer-.22, -36, -.14, .4, 2.7))
    return notes


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('film', type=Path, help='generated film folder')
    parser.add_argument('stem', type=Path, help='new WAV outside the source folder')
    args = parser.parse_args()
    source = (args.film / 'video.html').read_text(encoding='utf-8')
    model = json.JSONDecoder().raw_decode(source.split('const model = ', 1)[1])[0]
    duration = float(re.search(r'data-duration="([\d.]+)"', source)[1])
    render(args.stem, duration, compose(model, duration))
