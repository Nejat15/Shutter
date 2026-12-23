import subprocess,time
srv=subprocess.Popen(['python3','-m','http.server','8123','--bind','127.0.0.1','-d','/home/claude/game/dist'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.7)
from playwright.sync_api import sync_playwright
A=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A); pg=b.new_page(viewport={'width':760,'height':900}); E=[]; pg.on('pageerror',lambda e:E.append(str(e)))
    O="JSON.parse(localStorage.getItem('undeveloped.opt'))"
    pg.goto('http://127.0.0.1:8123/index.html'); pg.wait_for_function("document.body.dataset.s=='title'",timeout=300000); pg.wait_for_timeout(1500); pg.screenshot(path='t/s1.png',timeout=200000)
    pg.click('#settings'); pg.fill('#oSens','2'); pg.check('#oInv'); pg.wait_for_timeout(600); pg.screenshot(path='t/s2.png',timeout=200000); print('set',pg.evaluate(O))
    pg.keyboard.press('Escape'); print('after esc',pg.evaluate('document.body.dataset.s'))
    pg.click('#start'); pg.wait_for_timeout(1500); pg.keyboard.press(']'); pg.keyboard.press(']'); pg.keyboard.press('['); pg.wait_for_timeout(300); print('keys',pg.evaluate(O)['sens'],pg.inner_text('#tip'))
    pg.keyboard.press('p'); pg.wait_for_timeout(500); print('pause',pg.evaluate('document.body.dataset.s'),pg.inner_text('#pauseH'),pg.is_visible('#quit')); pg.click('#sensReset'); print('reset',pg.evaluate(O)); pg.click('#back'); pg.wait_for_timeout(400); print('play',pg.evaluate('document.body.dataset.s'),E)
    pg.set_viewport_size({'width':375,'height':700}); pg.keyboard.press('p'); pg.wait_for_timeout(900); print('overflow',pg.evaluate("document.querySelector('#pause').scrollWidth-innerWidth")); pg.screenshot(path='t/s3.png',timeout=200000); b.close()

srv.terminate()
