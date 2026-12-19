import json

import pytest

from publishing import player


def test_player(tmp_path, monkeypatch):
    from publishing import video
    monkeypatch.setattr(video, 'probe', lambda _: {'seconds': 3, 'fps': '30/1'})
    src, meta, notes, out = [tmp_path / p for p in ('film.mp4', 'script.json', 'notes.json', 'watch')]
    src.write_bytes(b'fixture')
    words = [{'word': 'A-B.', 'start': t, 'end': t + .4} for t in (1.2, 2.2)]
    meta.write_text(json.dumps({'duration': 3, 'scenes': [{'id': 'demo', 'start': 1.99/2, 'words': words}]}))
    term = dict(title='</script>', body='definition', phrase='a b', occurrence=2)
    notes.write_text(json.dumps({'demo': {'terms': [term]}}))
    html = player.build(src, meta, out, notes).read_text()
    assert html.count('</script>') == 1
    assert '"terms": [[2.2,' in html and '"start": 1.0' in html
    assert (out / 'film.mp4').read_bytes() == src.read_bytes()
    with pytest.raises(FileExistsError):
        player.build(src, meta, out)
    term['occurrence'] = 3
    with pytest.raises(ValueError, match='missing cue'):
        player.chapters(json.loads(meta.read_text()), {'demo': {'terms': [term]}})
