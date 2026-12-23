import sys,time,asyncio,json
from playwright.sync_api import sync_playwright
# usage: run.py script.js outprefix [w h] ; script.js defines async function(shot) steps
src=open(sys.argv[1]).read(); out=sys.argv[2]; w=int(sys.argv[3]) if len(sys.argv)>3 else 960; h=int(sys.argv[4]) if len(sys.argv)>4 else 600
page_file=sys.argv[5] if len(sys.argv)>5 else 'dev'
import subprocess
srv=subprocess.Popen(['python3','-m','http.server','8123','--bind','127.0.0.1','-d','/home/claude/game/dist'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.7)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--mute-audio'])
    pg=b.new_page(viewport={'width':w,'height':h})
    errs=[]
    pg.on('console',lambda m: (errs.append(m.text[:900])) if m.type in('error','warning','log') else None); pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)[:900]+(e.stack or '')[:600]))
    t=time.time(); pg.goto('http://127.0.0.1:8123/%s.html'%page_file)
    try: pg.wait_for_function("document.body.dataset.s!='load'",timeout=400000)
    except Exception as e: print('LOAD FAIL',pg.inner_text('#loadmsg'))
    print('load',round(time.time()-t,1),'s'); pg.wait_for_timeout(300)
    def shot(name): pg.screenshot(path=f'{out}{name}.png',timeout=180000)
    for i,part in enumerate(src.split('//SHOT')):
        if i: 
            name,part=part.split('\n',1)
            shot(name.strip())
        if part.strip():
            r=pg.evaluate('async()=>{const g=window.__g;const at=(x,z,yaw,p=0)=>{document.body.dataset.s="play";g.P.pos.set(x,0,z);g.P.yaw=yaw;g.P.pitch=p;g.P.vel.set(0,0,0);g.G.charge=1;g.G.state="play";g.G.film=9;};const go=(z,x,zz,yaw,p=0)=>{g.enter(z,x,zz,yaw);at(x,zz,yaw,p);g.T.mode="x";g.T.root.visible=false;};const fl=()=>{g.G.fadeV=1;g.update(1/30);g.shoot();g.frame(.001)};const fr=(n=1,dt=1/30)=>{g.G.fadeV=1;for(let i=0;i<n;i++)g.update(dt);g.frame(dt)};\n'+part+'\n}')
            if r is not None: print(json.dumps(r)[:1500])
    for e in dict.fromkeys(errs): print('>>',e)
    b.close()
srv.terminate()
