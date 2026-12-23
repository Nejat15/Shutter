// plays whole shuffled runs the way a person would: walk near, look, photograph, press E. No state is set by hand except standing still.
const V=(x,y,z)=>new g.THREE.Vector3(x,y,z), res=[];
const lookAt=p=>{const c=g.P.pos;g.P.yaw=Math.atan2(c.x-p.x,c.z-p.z);g.P.pitch=Math.atan2(p.y-1.6,Math.hypot(c.x-p.x,c.z-p.z));};
const standFor=(p,min,max,stop)=>{g.flood(g.P.pos.x,g.P.pos.z);let b=null,bd=1e9;for(const i of g.far){const x=g.cx(i),z=g.cz(i),d=Math.hypot(x-p.x,1.6-p.y,z-p.z),h=Math.hypot(x-p.x,z-p.z);if(d>max||h<min||g.blocked(V(x,1.6,z),p,stop))continue;if(Math.abs(d-(min+max)/2)<bd){bd=Math.abs(d-(min+max)/2);b=i;}}if(b===null)return false;g.P.pos.set(g.cx(b),0,g.cz(b));lookAt(p);return true;};
const ok=()=>{if(g.G.state==='wait'){g.G.state='play';document.body.dataset.s='play'}};const wait=s=>{ok();for(let i=0;i<s*30;i++){g.T.mode='away';g.T.t=99;g.update(1/30);}};
const snap=(p,min=1.4,max=4)=>{if(!standFor(p,min,max,.35))return false;g.G.film=Math.max(2,g.G.film);wait(2.2);lookAt(p);g.update(1/60);g.shoot();g.frame(.001);wait(4.2);return true;};
const press=(kind,f=()=>true)=>{ok();const it=g.items.find(i=>i.kind===kind&&i.zone===g.G.zone&&i.on&&f(i));if(!it)return 'none '+kind;const st=['hide','go','door'].includes(kind)?.9:.28;if(!standFor(it.p,.35,kind==='go'?2:1.7,st))return 'cannot reach '+kind;wait(.2);lookAt(it.p);g.update(1/60);g.scan();if(g.focus!==it)return 'not focused '+kind+' got '+(g.focus&&g.focus.kind);g.use();return true;};
for(let run=0;run<4;run++){ g.begin(); g.G.spookT=1e9; const log=[],no=(n,r)=>{if(r!==true)log.push(n+': '+r)};
 no('letter',press('note')); (g.close(),ok());
 no('stairs shot',snap(V(11.4,1.5,15.6),1.2,3.5)); if(!g.G.made.stairs)log.push('stairs not made');
 const fams=z=>g.FAMILY.filter(f=>f.spot.z===z&&!g.G.caught[f.id]); const shootFam=z=>{for(const f of fams(z)){const p=g.spirits[f.id].g.getWorldPosition(V(0,0,0));p.y=g.spirits[f.id].h; if(g.SPOTS[f.id][g.G.L.fam[f.id]].study&&!g.G.unlocked)continue; no(f.id,snap(p,1.2,4)); if(!g.G.caught[f.id])log.push(f.id+' missed');}};
 const olds=z=>{for(const it of g.items.filter(i=>i.kind==='old'&&i.zone===z&&i.on)){const r=press('old',i=>i===it);no('old'+it.i,r);if(g.G.state==='old')(g.close(),ok());}};
 shootFam('house'); // the code, then the padlock
 for(const c of g.G.L.codes.map((c,i)=>[c,i]))no('digit',true); g.dial.splice(0,3,...g.G.L.code.split('').map(Number)); no('lock',press('lock')); document.getElementById('trylock').click(); if(!g.G.unlocked)log.push('not unlocked'); wait(1);
 shootFam('house'); olds('house');
 const hk=g.MAKE.key.p.clone(); no('hook',snap(hk,1,2.6)); no('key',press('key')); no('hatch',press('hatch')); wait(2);
 no('up',press('go',i=>i.to[0]==='up')); wait(2.2); if(g.G.zone!=='up')log.push('not up'); shootFam('up'); olds('up'); no('back',press('go')); wait(2.2);
 no('down',press('go',i=>i.to[0]==='down')); wait(2.2); if(g.G.zone!=='down')log.push('not down'); no('bridge',snap(V(28,.2,22.6),1.5,4)); if(!g.G.made.bridge)log.push('no bridge'); shootFam('down'); olds('down'); no('back2',press('go')); wait(2.2);
 const n=g.count(); no('door',snap(V(10,1.3,17.9),1.5,4)); if(!g.G.made.door)log.push('no door'); no('out',press('go',i=>i.to[0]==='out')); wait(2.2); const z=g.G.zone, o=g.oldCount();
 if(run%2){ g.G.old={}; g.P.pos.set(51,0,29); g.P.yaw=Math.PI; g.keys.KeyW=true; for(let i=0;i<120&&g.G.state==='play';i++){g.T.mode='x';g.update(1/30);} g.keys.KeyW=false; }
 else { g.P.pos.set(53.6,0,21); lookAt(V(52,1,18.6)); g.T.mode='away'; g.T.t=-1; let i=0; for(;i<2400&&g.T.mode!=='seated';i++)g.update(1/30); lookAt(V(52,1.1,18.6)); g.G.film=3; for(let k=0;k<70;k++)g.update(1/30); g.shoot(); g.frame(.001); for(let k=0;k<130;k++)g.update(1/30); }
 await new Promise(r=>setTimeout(r,3200)); res.push({fam:g.G.L.fam,n,old:o,z,end:g.G.state,cap:document.getElementById('endcap').textContent,log}); }
return res;
