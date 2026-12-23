// a bot wanders, shoots and dies for 25 simulated minutes
const R={deaths:0,modes:{},kills:[],lit:0}; g.renderer.info.autoReset=false; g.begin(); g.G.fadeV=1; g.frame(.01); g.renderer.info.reset(); g.cam.position.set(10,1.6,13); g.renderer.setRenderTarget(g.post.rtS); g.renderer.render(g.scene,g.cam); g.renderer.setRenderTarget(null); R.calls=g.renderer.info.render.calls; R.tris=g.renderer.info.render.triangles; g.renderer.info.autoReset=true;
let seed=1; const rr=()=>Math.random(); let goal=null; const T0=performance.now(); let shots=0, stuck=0;
for(let i=0;i<30*60*25;i++){ if(g.G.state==='dead'){R.deaths++;R.kills.push(Math.round(g.G.time));g.revive();} if(g.G.state!=='play'&&g.G.state!=='dying'){ if(g.G.state==='dead')continue; break;}
 g.keys.KeyW=rr()<.97?true:false; g.keys.ShiftLeft=(i%900)<200; if(i%40===0) g.P.yaw+= (rr()-.5)*2.2; const b=[g.P.pos.x,g.P.pos.z]; g.update(1/30); if(Math.hypot(g.P.pos.x-b[0],g.P.pos.z-b[1])<.004) g.P.yaw+=.25; R.modes[g.T.mode]=(R.modes[g.T.mode]||0)+1;
 if(g.P.pos.x<-1||g.P.pos.x>17||g.P.pos.z<0||g.P.pos.z>18.3||!isFinite(g.P.pos.x)){R.escaped=[...g.P.pos.toArray()];break;}
 if(i%700===0&&g.G.film>0&&g.G.charge===1){g.shoot();g.frame(.001);shots++;} if(performance.now()-T0>280000){R.stop=i;break;} }
R.shots=shots; R.time=g.G.time; R.st=g.G.state; return R;
