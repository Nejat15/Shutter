g.begin(); g.frame(.01); g.flood(10,16.7); const R={}; for(const [n,x,z] of [['hall',10,5],['living',5.2,12.4],['dining',12.2,12.9],['kitchen',15,7.6],['bed',5,6.5],['bath',7.4,1.3],['nursery',1.2,6],['study',12,2.5]]) R[n]=g.dist[g.cell(x,z)]; g.unlock(); g.flood(10,16.7); R.study2=g.dist[g.cell(12,2.5)]; const S=g.house.spots.film.map(([x,y,z],i)=>{let b=1e9;for(let a=-9;a<10;a++)for(let c=-9;c<10;c++){const j=g.cell(x+a*.15,z+c*.15);if(g.dist[j]<65535)b=Math.min(b,Math.hypot(a*.15,c*.15))}return +b.toFixed(2)}); R.film=S; return R;
//SHOT x0
g.begin(); g.frame(.01); at(14.6,6.9,-2.6,.06); fl(); for(let i=0;i<200;i++)g.update(1/30); g.keys.look=true; fr(30);
//SHOT digit
g.keys.look=false; at(10.3,9.6,1.35,0); fl(); for(let i=0;i<200;i++)g.update(1/30); g.keys.look=true; fr(30);
//SHOT writing
g.keys.look=false; at(7.3,1.2,3.14,0); fl();
//SHOT mirror
// chase: stand still in the hall and let him come
g.begin(); at(10,8,0); g.T.mode='hunt'; g.T.next=1; g.T.huntT=0; g.T.layer(0); g.flood(10,8); g.T.pos.set(10,0,1.4); const log=[]; let n=0; while(g.G.state==='play'&&n<2400){g.update(1/30); if(n%20===0)log.push(+Math.hypot(g.T.pos.x-10,g.T.pos.z-8).toFixed(2)); n++} g.update(1/30); return {secs:n/30,state:g.G.state,log:log.slice(0,30)};
//SHOT x1
g.G.dieT=0; for(let i=0;i<14;i++)g.update(1/30); g.G.fadeV=1; g.frame(1/30);
//SHOT jump
for(let i=0;i<50;i++)g.update(1/30); return g.G.state;
//SHOT dead
g.revive(); at(10,8,0); g.G.film=9; g.T.mode='hunt'; g.T.next=9; g.T.layer(0); g.T.root.visible=true; g.T.pos.set(10,0,5); g.T.root.position.set(10,0,5); g.update(1/30); g.shoot(); g.frame(.001); const m1=g.T.mode; for(let i=0;i<40;i++)g.update(1/30); return [m1,g.T.mode,g.T.t,g.G.film];
//SHOT repel
