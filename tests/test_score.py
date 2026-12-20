"""Offline musical cues, without a model download or a speech provider."""
import json
from pathlib import Path
import runpy
import wave

import pytest

np = pytest.importorskip('numpy')
from publishing.score import Note, motif, render


def read(path):
    with wave.open(str(path)) as f:
        assert (f.getframerate(), f.getnchannels(), f.getsampwidth()) == (48000, 2, 2)
        return np.frombuffer(f.readframes(f.getnframes()), dtype='<i2').reshape(-1, 2)


def test_motif_and_exact_silence_across_block_boundary(tmp_path):
    phrase = [Note(0, 57, .25, pan=-.5), Note(.1, 64, .25)]
    notes = motif(phrase, at=.875, transpose=-5)
    assert notes[0].pitch == 52 and phrase[0].pitch == 57
    path = render(tmp_path/'cue.wav', 1.5, notes)
    x = read(path)
    assert len(x) == 72000 and not x[:42000].any() and not x[58800:].any()
    assert x[47900:48100].any() and not np.array_equal(x[:, 0], x[:, 1])
    assert path.read_bytes() == render(tmp_path/'again.wav', 1.5, notes).read_bytes()
    with pytest.raises(FileExistsError):
        render(path, 1.5, [])


def test_only_a_late_request_sounds_after_deadline(tmp_path):
    root = Path(__file__).resolve().parents[1]
    example = runpy.run_path(str(root / 'examples/scoring/latency.py'))
    template = (root / 'src/publishing/templates/film/video.html').read_text()
    model = json.JSONDecoder().raw_decode(template.split('const model = ', 1)[1])[0]
    for value, expected in [(90, True), (80, False)]:
        model['runs'][1]['times'][-1] = value
        notes = example['compose'](model, 11)
        x = read(render(tmp_path / f'{value}.wav', 11, notes))
        assert bool(x[5*48000:round(5.25*48000)].any()) == expected
        assert not x[round(5.25*48000):7*48000].any()


def test_no_clipping_or_truncated_notes(tmp_path):
    out = tmp_path/'stem.wav'
    for bad in (Note(-1, 60, .1), Note(0, 60, 2), Note(0, float('nan'), .5), Note(0, 50, .5, pan=2)):
        with pytest.raises(ValueError):
            render(out, 1, [bad])
        assert not out.exists()
    with pytest.raises(ValueError, match='headroom'):
        render(out, 1, [Note(0, 50, .5, db=0)]*8)
    assert not out.exists()
