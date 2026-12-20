"""Original score. Two pitches distinguish the sampling clocks in the last shot."""
from array import array
from math import exp, sin, tau
import json
import sys
import wave

rate = 48000
data = json.load(sys.stdin)
sound = array('f', [0]) * (data['duration'] * rate)
for i in range(len(sound)):
    t = i / rate
    sound[i] = .045*sin(tau*110*t + sin(t)) + .025*sin(tau*165*t) + .015*sin(tau*220*t + sin(3*t))
notes = iter([220, 330, 440, 293.66, 247, 220])
for start, kind in data['result']:
    cut = kind == 'cut'
    f = next(notes) if cut else (880 if kind == 'slow' else 1320)
    pos = round(start * rate)
    for i in range(min(len(sound)-pos, int(rate*(4 if cut else .09)))):
        t = i/rate
        env = min(1, t*400)*exp(-(1.7 if cut else 77)*t)
        sound[pos+i] += env*(.17*sin(tau*f*t) + .06*sin(tau*f*2.01*t))
with wave.open(sys.argv[1], 'wb') as out:
    out.setparams((1, 2, rate, 0, 'NONE', ''))
    out.writeframes(array('h', (int(30000*x*min(1, (len(sound)-i)/rate)) for i, x in enumerate(sound))).tobytes())
