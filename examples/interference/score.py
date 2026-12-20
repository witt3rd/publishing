"""Sonify the midpoint at a higher frequency: two tones cancel in the mix, not across speakers."""
from math import sin, exp, pi, tau
from array import array
from pathlib import Path
import wave
import subprocess
from publishing.video import normalize_loudness


def ramp(t, a, b):
    u = max(0, min(1, (t-a)/(b-a)))
    return u**3 * (10 + u*(6*u-15))


def sample(t):
    phase = pi * ramp(t, 9.4, 12.6)
    x = tau * 220 * t
    signal = sin(x) + ramp(t, 4, 5.6)*sin(x + phase)
    bed = .055*sin(x/2) + .025*sin(1.5*x + sin(t))
    for onset, hz in [(0, 440), (4, 660), (9.4, 550), (12.8, 880)]:
        u = t - onset
        if u > 0:
            bed += .14*ramp(u, 0, .025)*exp(-1.5*u)*sin(tau*hz*u)
    return int(30000*(.095*signal+bed)*ramp(t, 0, .7)*(1-ramp(t, 16, 18)))


with wave.open('score.wav', 'wb') as w:
    w.setparams((1, 2, 48000, 0, 'NONE', ''))
    w.writeframes(array('h', (sample(i/48000) for i in range(18*48000))).tobytes())
normalize_loudness(Path('score.wav'), Path('mix.wav'))
subprocess.run(['ffmpeg', '-v', 'error', '-n', '-i', 'interference-silent-v2.mp4', '-i', 'mix.wav',
                '-c:v', 'copy', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart',
                'interference-v2.mp4'], check=True)
