import subprocess,time
srv=subprocess.Popen(['python3','-m','http.server','8123','--bind','127.0.0.1','-d','/home/claude/game/dist'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.7)
import time
from playwright.sync_api import sync_playwright
A=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A)
    for name,kw in [('desk',dict(viewport={'width':560,'height':350})),('phone',dict(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,device_scale_factor=1))]:
        c=b.new_context(**kw); pg=c.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' else None)
        pg.goto('http://127.0.0.1:8123/index.html'); pg.wait_for_function("document.body.dataset.s=='title'",timeout=300000); pg.wait_for_timeout(4000)
        pg.screenshot(path=f't/r_{name}_title.png',timeout=200000)
        (pg.tap if name=='phone' else pg.click)('#start'); pg.wait_for_timeout(2500)
        if name=='desk':
            print('locked',pg.evaluate('document.pointerLockElement?.id')); pg.keyboard.down('w'); pg.wait_for_timeout(2500); pg.keyboard.up('w')
            pg.mouse.move(200,200); pg.mouse.down(); pg.mouse.up(); pg.wait_for_timeout(3000)
            print('film',pg.evaluate("document.getElementById('tShot').dataset.n"))
        else:
            pg.evaluate("document.getElementById('tShot').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))"); pg.wait_for_timeout(5000); print('film',pg.evaluate("document.getElementById('tShot').dataset.n"))
        pg.screenshot(path=f't/r_{name}_play.png',timeout=200000); print(name,'state',pg.evaluate('document.body.dataset.s'),errs[:4])
        if name=='phone':
            pg.evaluate("document.getElementById('tAlb').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))"); pg.wait_for_timeout(1500); pg.screenshot(path='t/r_phone_album.png',timeout=200000)
        c.close()
    b.close()

srv.terminate()
