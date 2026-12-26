#!/usr/bin/env python3
"""Frame renderer. Usage:
  render.py shots OUTDIR t1,t2,...        -> PNG stills at given times (seconds)
  render.py range OUTDIR START END [STEP] -> JPEG frames [START,END) by frame index
  render.py info
"""
import sys, os, time, json
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.abspath(__file__))
def open_page(p, html='index.html'):
    b = p.chromium.launch(args=['--allow-file-access-from-files','--disable-web-security','--font-render-hinting=none','--disable-lcd-text','--force-color-profile=srgb'])
    pg = b.new_page(viewport={'width':1920,'height':1080}, device_scale_factor=1)
    logs=[]
    pg.on('console', lambda m: logs.append(m.text))
    pg.on('pageerror', lambda e: logs.append('PAGEERROR '+str(e)))
    pg.goto('file://'+os.path.join(ROOT, html))
    try:
        pg.wait_for_function('window.V && (window.V.ready===true || window.V.error)', timeout=180000)
    except Exception as e:
        print('\n'.join(logs)); raise
    err = pg.evaluate('window.V.error||null')
    if err or logs: print('LOGS:', err, '\n'.join(logs[:20]))
    if err: sys.exit(1)
    return b, pg, logs
def main():
    mode = sys.argv[1]
    with sync_playwright() as p:
        b, pg, logs = open_page(p)
        if mode == 'info':
            print(json.dumps(pg.evaluate('({duration:V.duration,total:V.total,scenes:V.scenes.map(s=>({id:s.id,start:+s.start.toFixed(2),end:+s.end.toFixed(2),cues:s.cues.map(c=>+c.toFixed(2))}))})'), indent=0))
        elif mode == 'shots':
            out = sys.argv[2]; os.makedirs(out, exist_ok=True)
            for ts in sys.argv[3].split(','):
                t = float(ts); f = round(t*30)
                t0=time.time(); pg.evaluate(f'V.render({f})'); t1=time.time()
                pg.screenshot(path=os.path.join(out, f't{t:07.2f}.png'))
                if logs: print('LOG', logs[:5]); logs.clear()
        elif mode == 'range':
            out = sys.argv[2]; os.makedirs(out, exist_ok=True)
            a, e = int(sys.argv[3]), int(sys.argv[4]); step = int(sys.argv[5]) if len(sys.argv)>5 else 1
            t0=time.time()
            for f in range(a, e, step):
                pg.evaluate(f'V.render({f})')
                pg.screenshot(path=os.path.join(out, f'{f:06d}.jpg'), type='jpeg', quality=95)
                if (f-a) % 300 == 0:
                    print(f'{f} {time.time()-t0:.1f}s', flush=True)
                    if logs: print('LOG', logs[:5], flush=True); logs.clear()
            print('done', e-a, f'{time.time()-t0:.1f}s', flush=True)
        b.close()
main()
