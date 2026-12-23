g.begin(); g.G.L.fam={walter:0,edith:0,june:0,ada:0,thomas:0}; g.layout(); go('house',10,11,0); fl(); for(let i=0;i<120;i++)g.update(1/30); at(5.4,6.6,-1.2); fl(); for(let i=0;i<120;i++)g.update(1/30); at(1.2,5.6,-.55); fl(); for(let i=0;i<120;i++)g.update(1/30); g.G.shots=9; const R=[]; for(let k=0;k<9;k++){g.G.time+=60; R.push(g.mutate());} const al=g.album.map(a=>[a.cap,a.stage]); g.G.mutAt=1e9; g.open('album'); document.querySelector('#who').style.display='none'; return [R,al];
//SHOT mutated
g.close(); g.G.old={0:1,1:1,2:1}; g.showOld(1); 
//SHOT old1
g.showOld(0);
//SHOT old0
g.showOld(3);
//SHOT old3
g.showOld(5);
//SHOT old5
g.close(); at(0,0,0); const it=g.items.find(i=>i.id==='wardrobe'); g.enter('house',7.6,6.8,0); g.T.mode='x'; g.enterHide(it); fr(40);
//SHOT hide1
g.leaveHide(); g.enterHide(g.items.find(i=>i.id==='bed')); fr(40);
//SHOT hide2
g.leaveHide(); g.G.old={0:1,1:1,2:1,3:1,4:1,5:1}; g.enter('out',52,12,3.14); g.T.mode='away'; fr(5); const m0=g.T.mode; at(53.6,20.9,.45); g.T.t=-1; const log=[]; for(let i=0;i<900&&g.T.mode!=='seated';i++){g.G.film=9;g.update(1/30); if(i%30==0)log.push(g.T.mode)} fr(2); return [m0,g.T.mode,log.length,log.slice(0,4),g.G.state];
//SHOT seated_dark
at(53.0,21.2,.28,-.05); fl();
//SHOT seated_flash
for(let i=0;i<125;i++)g.update(1/30); await new Promise(r=>setTimeout(r,2800)); return g.G.state;
//SHOT end_crane
