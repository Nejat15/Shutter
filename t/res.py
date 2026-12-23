import subprocess,time
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8123','--bind','127.0.0.1','-d','/home/claude/game/dist'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.7)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']); pg=b.new_page(viewport={'width':480,'height':300}); U='http://127.0.0.1:8123/index.html'
    S="JSON.stringify((({shots,film,v,time})=>({shots,film,v,time}))(JSON.parse(localStorage.getItem('undeveloped.save'))||{}))"
    pg.goto(U); pg.wait_for_function("document.body.dataset.s=='title'",timeout=300000); pg.click('#start'); pg.wait_for_timeout(2500)
    for i in range(3): pg.keyboard.press(' '); pg.wait_for_timeout(9000); print(pg.evaluate('document.body.dataset.s'),pg.evaluate("document.getElementById('tShot').dataset.n"))
    pg.keyboard.press('q'); pg.wait_for_timeout(800); print(pg.evaluate(S)); pg.reload(); pg.wait_for_function("document.body.dataset.s=='title'",timeout=300000); print('resume',pg.is_visible('#resume'),pg.evaluate(S)); 
    if pg.is_visible('#resume'): pg.click('#resume'); pg.wait_for_timeout(2500); print(pg.evaluate('document.body.dataset.s'),pg.evaluate("document.getElementById('tShot').dataset.n"))
    b.close()
srv.terminate()
