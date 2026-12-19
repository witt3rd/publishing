"""Package a finished film with its narration timings and optional editorial notes."""
import json
import math
import re
import shutil
import subprocess
import sys
import tempfile
from importlib import resources
from pathlib import Path


def _tokens(text):
    return re.findall(r"\w+", text.casefold())


def chapters(meta, notes):
    duration = float(meta['duration'])
    if not math.isfinite(duration) or duration <= 0 or not meta['scenes']:
        raise ValueError('expected a positive duration and at least one scene')
    result = []
    remaining = dict(notes)
    seen = set()
    for scene in meta['scenes']:
        key, start = scene['id'], float(scene['start'])
        if not key or key in seen or not 0 <= start < duration or (result and start <= result[-1]['start']):
            raise ValueError(f'invalid chapter id or start: {key}')
        seen.add(key)
        info = remaining.pop(key, {})
        words = scene['words']
        if not words:
            raise ValueError(f'{key}: missing word timings')
        tokens, times, lines, phrase = [], [], [], []
        previous = start
        for word in words:
            t, end = float(word['start']), float(word['end'])
            if not previous <= t <= end <= duration:
                raise ValueError(f'{key}: invalid word times')
            previous = end
            parts = _tokens(word['word'])
            tokens.extend(parts)
            times.extend([t] * len(parts))
            if not phrase:
                first = t
            phrase.append(word['word'])
            if len(phrase) >= 9 or re.search(r'[.!?;:]$', phrase[-1]) or word is words[-1]:
                lines.append([first, end, ' '.join(phrase)])
                phrase = []
        terms = []
        for term in info.get('terms', []):
            target = _tokens(term['phrase'])
            hits = [times[i] for i in range(len(tokens)) if tokens[i:i+len(target)] == target]
            k = term.get('occurrence', 1)
            if not target or not 1 <= k <= len(hits):
                raise ValueError(f"{key}: missing cue {term['phrase']!r} occurrence {k}")
            terms.append([hits[k-1], term['title'], term['body']])
        result.append(dict(id=key, start=start, title=info.get('title', key), lines=lines,
                           status=info.get('statusLabel', ''), evidence=info.get('ledgerText', ''),
                           source=info.get('source', ''), terms=terms))
    if remaining:
        raise ValueError(f'unknown chapters: {list(remaining)}')
    return result


def build(movie, timings, out, notes=None, title=None):
    from .video import probe
    meta = json.loads(timings.read_text(encoding='utf-8'))
    data = chapters(meta, json.loads(notes.read_text(encoding='utf-8')) if notes else {})
    media = probe(movie)
    if abs(media['seconds'] - float(meta['duration'])) > 0.15:
        raise ValueError('movie and narration duration differ by more than 150 ms')
    # Seeking to a fractional frame shows the preceding chapter until playback starts.
    from fractions import Fraction
    fps = Fraction(media['fps'])
    for chapter in data:
        chapter['start'] = float(math.ceil(Fraction(str(chapter['start'])) * fps) / fps)
    template = resources.files('publishing').joinpath('player.html').read_text(encoding='utf-8')
    payload = json.dumps(dict(title=title or movie.stem, chapters=data)).replace('<', r'\u003c')
    out.parent.mkdir(parents=True, exist_ok=True)
    if out.exists():
        raise FileExistsError(f'{out} exists; choose a new output directory')
    with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
        folder = Path(tmp) / 'player'
        folder.mkdir()
        shutil.copyfile(movie, folder / 'film.mp4')
        (folder / 'index.html').write_text(template.replace('/*DATA*/null', payload), encoding='utf-8')
        folder.rename(out)
    return out / 'index.html'


def run(a):
    try:
        print(build(a.movie, a.timings, a.output, a.notes, a.title))
    except (ValueError, KeyError, TypeError, AttributeError, IndexError, OSError, RuntimeError, subprocess.SubprocessError) as e:
        print(f'publishing: player: {e}', file=sys.stderr)
        return 1
    return 0
