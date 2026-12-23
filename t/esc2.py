import subprocess,time
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8123','--bind','127.0.0.1','-d','/home/claude/game/dist'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.7)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']); c=b.new_context(viewport={'width':480,'height':320}); pg=c.new_page(); E=[]; pg.on('pageerror',lambda e:E.append(str(e)))
    # real browser rules: Esc releases the mouse and is swallowed; the mouse can't be retaken for 1.25 s, nor by a key press
    pg.add_init_script("""window.__esc=-1e9;const R=Element.prototype.requestPointerLock;Element.prototype.requestPointerLock=function(){if(performance.now()-window.__esc<1250||!navigator.userActivation.isActive){document.dispatchEvent(new Event('pointerlockerror'));return Promise.reject(new DOMException('no','SecurityError'));}return R.call(this)};
      window.realEsc=()=>{const t=performance.now(),k=()=>{const e=new KeyboardEvent('keydown',{code:'Escape',key:'Escape',cancelable:true});dispatchEvent(e)};if(document.pointerLockElement){window.__esc=t;document.exitPointerLock();}else k()}""")
    pg.goto('http://127.0.0.1:8123/index.html#sound-check'); pg.wait_for_function("document.body.dataset.s=='title'",timeout=300000)
    st=lambda n:(pg.wait_for_timeout(700),print(f'{n:28}',pg.evaluate("[document.body.dataset.s,!!document.pointerLockElement,window.__snd.c?.state,document.getElementById('relook').classList.contains('on')]")))
    pg.click('#start'); pg.wait_for_timeout(2500); st('start')
    t0=pg.evaluate('window.__g?0:0')
    pg.evaluate('realEsc()'); st('Esc (releases mouse)'); pg.evaluate('realEsc()'); st('Esc again'); pg.evaluate('realEsc()'); st('Esc again'); pg.evaluate('realEsc()'); st('Esc again')
    pg.mouse.move(240,160); pg.mouse.move(300,170); pg.wait_for_timeout(1400); pg.mouse.click(240,160); st('click')
    pg.keyboard.press('p'); st('P'); pg.keyboard.press('p'); st('P again (key, no mouse)'); pg.keyboard.press('Escape'); st('Esc'); pg.keyboard.press('p'); st('P'); pg.wait_for_timeout(900); pg.click('#back'); st('Back button')
    print('errors',E); b.close()
srv.terminate()
