g.begin(); g.frame(.01); g.unlock(); g.flood(10,16.7); return {study:g.dist[g.cell(12.5,1.8)],desk:g.dist[g.cell(13.2,2.2)],door:g.dist[g.cell(11.1,2)],at12:g.grid[g.cell(12,2.5)]};
//SHOT x0
g.keys.look=false; g.G.look=0; at(7.0,1.3,3.0,0); fl();
//SHOT mirror
at(7,6.4,0,.05); fl(); for(let i=0;i<200;i++)g.update(1/30); g.keys.look=true; fr(30);
//SHOT digit2
at(7.6,1.8,-.45,.1); fl(); for(let i=0;i<200;i++)g.update(1/30); g.keys.look=true; fr(30);
//SHOT digit3
g.keys.look=false; for(const f of g.FAMILY) g.G.caught[f.id]=true; at(10,15.2,3.1416); g.T.mode='x';g.T.root.visible=false; for(let i=0;i<30;i++)g.update(1/30); fl(); for(let i=0;i<155;i++)g.update(1/30); g.keys.look=true; fr(25);
//SHOT doorprint
g.keys.look=false; fr(60); return [g.G.doorReal,g.P.pos.z];
//SHOT doorreal
g.keys.KeyW=true; let k=0; while(g.G.state==='play'&&k++<300) g.update(1/30); g.keys.KeyW=false; await new Promise(r=>setTimeout(r,1300)); return [g.G.state,k/30];
//SHOT ending
