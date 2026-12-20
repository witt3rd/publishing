"""Run after node build.mjs. Default: review sheet. --film: silent 24 fps MP4."""
from pathlib import Path
import subprocess
import sys
from playwright.sync_api import sync_playwright
from publishing.video import contact_sheet

with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1920, 'height': 1080})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.goto(Path('film.html').resolve().as_uri() + '?capture')
    page.evaluate('window.ready')

    def frame(t):
        if errors:
            raise RuntimeError(errors)
        page.evaluate('t => window.seekFilm(t)', t)
        image = page.screenshot(type='png')
        if errors:
            raise RuntimeError(errors)
        return image

    if '--film' in sys.argv:
        with subprocess.Popen(['ffmpeg', '-v', 'error', '-n', '-f', 'image2pipe', '-framerate', '24',
                               '-i', '-', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p',
                               '-movflags', '+faststart', 'interference-silent-v2.mp4'], stdin=subprocess.PIPE) as enc:
            for i in range(18 * 24):
                enc.stdin.write(frame(i / 24))
        if enc.returncode:
            raise SystemExit(enc.returncode)
    else:
        paths = []
        for t in [2, 7, 11, 16]:
            paths.append(Path(f'frame-{t}.png'))
            paths[-1].write_bytes(frame(t))
        if frame(7) != paths[1].read_bytes():
            raise RuntimeError('Frame changed on backwards seek')
        contact_sheet(paths, Path('review.png'), cols=2, tile_width=490)
    browser.close()
