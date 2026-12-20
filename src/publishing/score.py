"""Small offline score writer. Seconds on the film clock, 48 kHz stereo PCM.

Only synthesis needs NumPy (included in the narrate extra). Keep the stem separate
from speech so the editor can audition, attenuate or remove it without resynthesis.
"""
from dataclasses import dataclass, replace
from math import isfinite
from pathlib import Path
from tempfile import TemporaryFile
from typing import Iterable
import shutil
import wave

RATE = 48000


@dataclass(frozen=True)
class Note:
    """Pitch in semitones (69 = A440), nominal gain in dB, pan from -1 to 1.

    Duration includes the release. Attack/release are seconds, shortened for
    brief notes. Gentle attacks blend into a bed; shorter ones mark an event.
    """
    start: float
    pitch: float
    duration: float
    db: float = -32
    pan: float = 0
    attack: float = .12
    release: float = .65


def motif(phrase: Iterable[Note], *, at: float, transpose: float = 0, gain_db: float = 0) -> list[Note]:
    """Place a relative phrase without mutating the original."""
    return [replace(n, start=n.start + at, pitch=n.pitch + transpose, db=n.db + gain_db) for n in phrase]


def _voice(np, n, t, length):
    # Absolute time within this note, never block-local phase. Softly detuned
    # partials, independent motion in the stereo field and a darker release.
    hz = 440 * 2 ** ((n.pitch - 69) / 12)
    rise = np.minimum(t / min(n.attack, length / 2), 1)
    fall = np.minimum((length - t) / min(n.release, length / 2), 1)
    envelope = np.sin(np.pi * rise / 2)**2 * np.sin(np.pi * fall / 2)**2
    stereo = np.zeros((len(t), 2))
    for side in (-1, 0, 1):
        pan = n.pan + side * .45 * (1 - abs(n.pan))
        phase = 2*np.pi*hz*(1 + side*.0016)*t + .14*np.sin(2.3*t + side)
        tone = np.sin(phase) + np.exp(-1.4*t)*(.33*np.sin(2*phase) + .14*np.sin(3*phase))
        stereo += tone[:, None] * np.sqrt([1-pan, 1+pan])
    return stereo * (envelope * 10**(n.db/20) / 3)[:, None]


def render(out: Path, duration: float, notes: Iterable[Note]) -> Path:
    """Write a new stem. Reject out-of-range cues and overload instead of clipping."""
    import numpy as np

    if not isfinite(duration) or not 1 <= round(duration*RATE) <= (2**32-37)//4:
        raise ValueError('duration must fit a stereo PCM WAV')
    frames = round(duration*RATE)
    events = []
    for n in notes:
        if (not all(map(isfinite, vars(n).values())) or not 0 <= n.pitch <= 127
                or not -1 <= n.pan <= 1 or n.db > 0 or min(n.attack, n.release) <= 0):
            raise ValueError(f'invalid note: {n}')
        start, end = round(n.start*RATE), round((n.start+n.duration)*RATE)
        if not 0 <= start < end <= frames:
            raise ValueError(f'note outside the score: {n}')
        events.append((start, end, n))

    # Bound memory independently of episode length. Only publish a complete mix.
    with TemporaryFile() as tmp:
        with wave.open(tmp, 'wb') as wav:
            wav.setparams((2, 2, RATE, frames, 'NONE', ''))
            for offset in range(0, frames, RATE):
                block = np.zeros((min(RATE, frames-offset), 2))
                for start, end, note in events:
                    a, b = max(offset, start), min(offset+len(block), end)
                    if a < b:
                        t = np.arange(a-start, b-start) / RATE
                        block[a-offset:b-offset] += _voice(np, note, t, (end-start)/RATE)
                if np.max(np.abs(block)) > 1:
                    raise ValueError(f'insufficient headroom at {offset//RATE}s; reduce cue gains')
                wav.writeframesraw(np.rint(block*32767).astype('<i2').tobytes())
        tmp.seek(0)
        with Path(out).open('xb') as dest:
            shutil.copyfileobj(tmp, dest)
    return Path(out)
