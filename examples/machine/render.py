"""Capture offline frames. The pose model also supplies the clock for the soundtrack."""
import json
import math
import subprocess
import sys
import tempfile
import wave
from array import array
from pathlib import Path
from playwright.sync_api import sync_playwright
from publishing.video import contact_sheet

clock = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', '''
import {duration,fps,pose} from './model.mjs';
const impacts=[];
for(let i=1;i<duration*fps;i++){
  const a=pose((i-1)/fps), b=pose(i/fps);
  if(Math.floor(2*a.turns+.5)!==Math.floor(2*b.turns+.5)) impacts.push([i/fps,b.stroke]);
}
console.log(JSON.stringify({duration,fps,impacts}));''']))


def score(dest):
    rate = 48000
    samples = array('f', [0]) * (clock['duration']*rate)
    # Modal metal hits, bell accents at the edits, a low motor bed.
    def strike(t, hz, decay, level):
        start = round(t*rate)
        for j in range(min(len(samples)-start, int(rate*7/decay))):
            u = j/rate
            samples[start+j] += level*min(1, 500*u)*math.exp(-decay*u)*math.sin(math.tau*hz*u)
    for t, stroke in clock['impacts']:
        for hz, decay, gain in [(165, 13, .29), (712, 60, .14), (2170, 93, .055)]:
            strike(t, hz, decay, gain*stroke/48)
    for t, f in [(0,220), (3,330), (8,440), (10.5,660), (13,330), (16,220), (24,440), (27,880), (30,330), (32,220)]:
        strike(t, f, 1.7, .105)
        strike(t, f*1.505, 2, .055)
    for i in range(len(samples)):
        t = i/rate
        samples[i] += .034*math.sin(math.tau*110*t+math.sin(t*math.pi)) + .021*math.sin(math.tau*55*t)
    with wave.open(str(dest),'wb') as w:
        w.setparams((1,2,rate,0,'NONE',''))
        w.writeframes(array('h',(int(30000*x*min(1,i/500,(len(samples)-i)/rate)) for i,x in enumerate(samples))).tobytes())


with sync_playwright() as pw, tempfile.TemporaryDirectory() as temp:
    browser = pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':1920,'height':1080})
    errors = []
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    page.goto(Path('film.html').resolve().as_uri()+'?capture')
    page.evaluate('window.ready')

    def frame(t):
        page.evaluate('t=>window.seekFilm(t)',t)
        image = page.screenshot(type='png')
        if errors:
            raise RuntimeError(errors)
        return image

    if '--film' in sys.argv:
        audio = Path(temp)/'clock.wav'
        score(audio)
        with subprocess.Popen(['ffmpeg','-v','error','-n','-framerate',str(clock['fps']),'-f','image2pipe','-i','-',
                               '-i',str(audio),'-af','loudnorm=I=-16:TP=-1.5:LRA=11','-ar','48000','-c:a','aac','-b:a','192k',
                               '-vf','scale=out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
                               '-c:v','libx264','-threads','5','-crf','16','-movflags','+faststart','inside-a-machine-v1.mp4'],stdin=subprocess.PIPE) as enc:
            for i in range(clock['fps']*clock['duration']):
                enc.stdin.write(frame(i/clock['fps']))
        if enc.returncode:
            raise SystemExit(enc.returncode)
    else:
        stills=[]
        for t in [0,4,6,9,11,14,16,21,26,28,31,35]:
            path=Path(temp)/f'{t}.png'
            path.write_bytes(frame(t))
            stills.append(path)
        if frame(11)!=stills[4].read_bytes():
            raise RuntimeError('Seek mismatch at exploded view')
        contact_sheet(stills,Path('review.png'),cols=3,tile_width=430)
    browser.close()
