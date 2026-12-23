import subprocess,time
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8123','--bind','127.0.0.1','-d','/home/claude/game/dist'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.7)
A=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A); c=b.new_context(viewport={'width':560,'height':360}); pg=c.new_page(); E=[]; pg.on('pageerror',lambda e:E.append(str(e)))
    U='http://127.0.0.1:8123/index.html#sound-check'; t=time.time(); pg.goto(U); pg.wait_for_function("document.body.dataset.s=='title'",timeout=300000); print('load',round(time.time()-t,1))
    pg.click('#start'); pg.wait_for_timeout(3500); print('sound',pg.evaluate("[window.__snd.ok, Object.keys(window.__snd.b), +window.__snd.b.shots.duration.toFixed(1), window.__snd.m.s.hum, window.__snd.c.state, Object.fromEntries(Object.entries(window.__snd.beds).map(([k,v])=>[k,+v.gain.value.toFixed(2)]))]"))
    # really measure that recordings make a signal
    print('signal',pg.evaluate("""async()=>{const s=window.__snd,a=s.c.createAnalyser();a.fftSize=2048;s.out.connect(a);const R={};const peak=async ms=>{let m=0;const t=performance.now();while(performance.now()-t<ms){const d=new Float32Array(2048);a.getFloatTimeDomainData(d);for(const v of d)m=Math.max(m,Math.abs(v));await new Promise(r=>setTimeout(r,15))}return +m.toFixed(3)};R.bed=await peak(500);for(const k of ['wood','creak','scream','hum','match','thunder','doorshut','moan']){s.play(k,{v:1});R[k]=await peak(900);await new Promise(r=>setTimeout(r,300))}return R}"""))
    pg.keyboard.down('w'); pg.wait_for_timeout(1500); pg.keyboard.up('w'); pg.mouse.down(); pg.mouse.up(); pg.wait_for_timeout(2500); pg.keyboard.press('q'); pg.wait_for_timeout(500); print('album',pg.evaluate("[document.body.dataset.s, document.querySelector('#albsum').textContent, document.querySelectorAll('#olds button').length]")); 
    for i in range(5): pg.keyboard.press('q'); pg.wait_for_timeout(900); pg.keyboard.press(' ') ; pg.wait_for_timeout(2800); pg.keyboard.press('q'); pg.wait_for_timeout(300)
    pg.reload(); pg.wait_for_function("document.body.dataset.s=='title'",timeout=300000); print('resume shown',pg.is_visible('#resume')); 
    if pg.is_visible('#resume'): pg.click('#resume'); pg.wait_for_timeout(2500); print('resumed',pg.evaluate('document.body.dataset.s'))
    print('errors',E); c.close()
    c=b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True); pg=c.new_page(); pg.goto(U); pg.wait_for_function("document.body.dataset.s=='title'",timeout=300000); pg.tap('#start'); pg.wait_for_timeout(2500); ev=lambda i:pg.evaluate("i=>document.getElementById(i).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))",i)
    ev('tShot'); pg.wait_for_timeout(4500); pg.screenshot(path='t/p1.png',timeout=200000); ev('tAlb'); pg.wait_for_timeout(1200); pg.screenshot(path='t/p2.png',timeout=200000); print('overflow',pg.evaluate("document.querySelector('#album').scrollWidth-innerWidth")); b.close()
srv.terminate()
