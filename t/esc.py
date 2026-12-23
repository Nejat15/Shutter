import subprocess,time
srv=subprocess.Popen(['python3','-m','http.server','8123','--bind','127.0.0.1','-d','/home/claude/game/dist'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.7)
from playwright.sync_api import sync_playwright
A=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A); c=b.new_context(viewport={'width':480,'height':320}); pg=c.new_page(); E=[]; pg.on('pageerror',lambda e:E.append(str(e)))
    # cooldown: behave like a real browser, refusing the mouse for 1.25s after Esc released it
    pg.add_init_script("""window.__esc=-1e9;window.__log=[];const R=Element.prototype.requestPointerLock;Element.prototype.requestPointerLock=function(){if(performance.now()-window.__esc<1250){document.dispatchEvent(new Event('pointerlockerror'));return Promise.reject(new DOMException('cooldown','SecurityError'));}return R.call(this)};
      addEventListener('DOMContentLoaded',()=>new MutationObserver(()=>{const s=document.body.dataset.s;if(window.__log.at(-1)!==s)window.__log.push(s)}).observe(document.body,{attributes:true}));
      window.realEsc=()=>{const t=performance.now(),k=()=>{const e=new KeyboardEvent('keydown',{code:'Escape',key:'Escape',cancelable:true});Object.defineProperty(e,'timeStamp',{value:t});dispatchEvent(e)};if(document.pointerLockElement){window.__esc=t;document.exitPointerLock();document.addEventListener('pointerlockchange',()=>setTimeout(k,0),{once:true})}else k()}""")
    pg.goto('http://127.0.0.1:8123/index.html'); pg.wait_for_function("document.body.dataset.s=='title'",timeout=300000)
    st=lambda n:(pg.wait_for_timeout(900),print(n,'->',pg.evaluate("[document.body.dataset.s,!!document.pointerLockElement,window.__log.splice(0)]")))
    pg.click('#start'); st('start')
    pg.evaluate('realEsc()'); st('esc in play'); pg.evaluate('realEsc()'); st('esc in menu'); pg.evaluate('realEsc()'); st('esc again'); pg.evaluate('realEsc()'); st('esc again')
    if pg.evaluate('document.body.dataset.s')=='pause': pg.evaluate('realEsc()')
    pg.wait_for_timeout(1300); pg.click('#wait'); st('click to carry on')
    pg.evaluate('realEsc()'); pg.wait_for_timeout(300); pg.click('#back'); st('back button at once (cooldown)'); pg.wait_for_timeout(1500); st('...auto retry')
    pg.evaluate("dispatchEvent(new KeyboardEvent('keydown',{code:'KeyQ',cancelable:true}))"); st('album'); pg.evaluate("dispatchEvent(new KeyboardEvent('keydown',{code:'KeyQ',cancelable:true}))"); st('album closed')
    print(E); c.close()
    # frame that refuses the mouse entirely: must still be playable by dragging
    pg=b.new_page(viewport={'width':480,'height':320}); pg.add_init_script("Element.prototype.requestPointerLock=()=>Promise.reject(new DOMException('no'))"); pg.goto('http://127.0.0.1:8123/index.html'); pg.wait_for_function("document.body.dataset.s=='title'",timeout=300000); pg.click('#start'); pg.wait_for_timeout(900); s=lambda:pg.evaluate('document.body.dataset.s'); a=s(); pg.keyboard.press('Escape'); pg.wait_for_timeout(200); d=s(); pg.keyboard.press('Escape'); pg.wait_for_timeout(200); print('no lock:',a,d,s()); b.close()

srv.terminate()
