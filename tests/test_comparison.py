import pytest

from publishing.explainer import Explainer


def test_fixed_scale_reveal(tmp_path):
    x = Explainer(tmp_path, 'Trial')
    rows = [('A & B', 15, 'First', 'Pause'), ('C', 30, 'Second', 'Compare')]
    x.comparison('Savings', rows, unit='min', src='Model')
    assert len(x.S) == 2
    for page in x.S:
        assert 'A &amp; B' in page and 'width="390.0"' in page
    assert '30 min' not in x.S[0] and '30 min' in x.S[1]
    assert x.NOTES == ['Pause\n\nSource: Model', 'Compare\n\nSource: Model']
    with pytest.raises(ValueError):
        x.comparison('Savings', rows + [('D', -1, 'Invalid', 'Stop')], unit='min', src='Model')
    assert len(x.S) == 2
