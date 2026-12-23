const R={}; const sim=(sec,fn)=>{let i=0;for(;i<sec*30;i++){if(fn&&fn(i)===false)break;g.update(1/30);if(g.G.state==='dead'||g.G.state==='dying')break;}return i/30};
const start=(z,x,zz,yaw=0)=>{g.begin();g.G.spookT=1e9;g.G.nextBolt=1e9;g.enter(z,x,zz,yaw);g.G.flashT=9;g.sayQ=0;};
// 1 hide unseen: does he give up? seen: does he drag you out?
let gone=0,n=8; for(let k=0;k<n;k++){start('house',7.6,6.9);g.startHunt(g.cell(10,1.2));g.T.goal=[7.6,6.9];sim(.8);g.enterHide(g.items.find(i=>i.id==='wardrobe'));g.T.knows=false;g.T.seenT=9;const t=sim(60,()=>g.T.mode==='hunt');if(g.G.state==='play')gone++;} R.hideUnseenSurvive=gone+'/'+n;
let caught=0; for(let k=0;k<5;k++){start('house',7.6,6.9);g.startHunt(g.cell(6,5.8));sim(.2);g.T.seenT=0;g.enterHide(g.items.find(i=>i.id==='wardrobe'));sim(40,()=>g.T.mode==='hunt');if(g.G.state!=='play')caught++;g.G.hid=null;} R.hideSeenCaught=caught+'/5';
// 2 hearing: player 9 m away round a corner, still / quiet / walking / running
for(const [name,q] of [['still',0],['quiet',1.1],['walk',4.4],['run',11]]){let h=0;for(let k=0;k<10;k++){start('house',14,12.9);g.G.hid=null;g.startHunt(g.cell(10,4));g.T.goal=[10,2];g.flood(10,2,g.gdist);g.T.gnew=false;const t=sim(14,i=>{if(q&&i%14===0)g.noise(q);return g.T.seenT>0&&g.T.mode==='hunt'});if(g.T.seenT<1||g.G.state!=='play')h++;}R['found_'+name]=h+'/10';}
// 3 does he keep out of the lens once he has learned
for(const f of [0,4]){let adv=0,vis=0;for(let k=0;k<6;k++){start('house',10,13);g.G.mem.flash=f;g.P.yaw=0;g.startHunt(g.cell(10,4));sim(7,()=>{const d=g.P.pos.distanceTo(g.T.pos);if(!g.blocked(g.cam.position,new g.THREE.Vector3(g.T.pos.x,1.6,g.T.pos.z),.4))vis++;return true});adv+=g.P.pos.distanceTo(g.T.pos);}R['learned'+f]={endDist:+(adv/6).toFixed(1),framesInView:Math.round(vis/6)};}
// 4 candle holds then goes out
start('house',8.9,16.2);g.startHunt(g.cell(10,11));g.T.goal=[8.9,16.2];g.flood(8.9,16.2,g.gdist);const t4=sim(60,()=>g.cand[0].lit);R.candle=[+t4.toFixed(1),g.cand[0].lit,g.G.state]; R.relit=(g.G.state='play',g.T.mode='x',sim(45),g.cand[0].lit);
// 5 follows you upstairs
start('house',11.2,17.4);g.realise('stairs',true);g.startHunt(g.cell(10,9));sim(.5);g.travel(['up',28,9.2,0],'wood');sim(2);const z=g.G.zone,fm=g.T.mode;const t5=sim(20,()=>g.T.mode!=='hunt');R.follow=[z,fm,+t5.toFixed(1),+g.P.pos.distanceTo(g.T.pos).toFixed(1)];
return R;
//SHOT x0
const T0=performance.now(),Q={deaths:0,modes:{},zones:{},spooks:0,errs:[]}; g.begin(); for(const id of ['stairs','key','bridge','door'])g.realise(id,true); g.G.hatch=true; g.unlock(); const ent=[['house',10,16.4],['up',28,9.2],['down',23,17.7],['out',51,2.6]]; let zi=0,sp=g.G.lastSpook;
for(let i=0;i<30*60*40;i++){ if(i%(30*75)===0){const e=ent[zi++%4]; g.G.hid&&g.leaveHide(); if(g.G.state==='play')g.travel([e[0],e[1],e[2],Math.random()*6],'wood');}
 if(g.G.state==='dead'){Q.deaths++;g.revive();} if(g.G.state==='old')g.close(); if(g.G.state==='ending'||g.G.state==='end'){Q.ended=(Q.ended||0)+1;break;}
 g.keys.KeyW=Math.random()<.97; g.keys.ShiftLeft=i%900<150; g.keys.KeyC=i%900>600; if(i%40===0)g.P.yaw+=(Math.random()-.5)*2.2; const b=[g.P.pos.x,g.P.pos.z]; g.update(1/30); if(Math.hypot(g.P.pos.x-b[0],g.P.pos.z-b[1])<.004)g.P.yaw+=.25;
 if(i%97===0&&g.focus&&g.focus.kind!=='go'&&g.focus.kind!=='note'&&g.focus.kind!=='lock'){g.use();} if(i%1200===0&&g.G.state==='play'){g.open('album');g.close();}
 Q.modes[g.T.mode]=(Q.modes[g.T.mode]||0)+1; Q.zones[g.G.zone]=(Q.zones[g.G.zone]||0)+1; if(g.G.lastSpook!==sp){sp=g.G.lastSpook;Q.spooks++;}
 const rm=g.W[g.G.zone].plan.rooms,p=g.P.pos; if(!isFinite(p.x)||(!rm.some(r=>p.x>r.x0-.6&&p.x<r.x1+.6&&p.z>r.z0-.6&&p.z<r.z1+.6))){Q.escaped=[g.G.zone,...p.toArray()];break;}
 if(i%600===0&&g.G.film>0&&g.G.charge===1&&g.G.state==='play'&&!g.G.hid){g.shoot();g.frame(.001);} if(g.G.film<2)g.G.film=6; if(performance.now()-T0>330000){Q.stop=Math.round(i/30);break;} }
Q.mem=g.G.mem; Q.changed=g.G.changed; Q.old=g.oldCount(); Q.t=Math.round(g.G.time); Q.st=g.G.state; return Q;
