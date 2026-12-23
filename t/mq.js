g.begin(); go('up',25.0,6.2,0,0); g.G.state='play'; document.body.dataset.s='play'; const m=g.W.up.poser, o=g.W.up.dyn.dummy; o.position.set(25.3,0,3.72); const r=[];
g.T.mode='away'; g.T.t=999; let c0=m.cur, ch=0; for(let i=0;i<30*40;i++){ g.P.yaw=0; g.T.t=999; g.update(1/30); if(m.cur!==c0){ch++; c0=m.cur;} } r.push(['watching',ch]);
ch=0; for(let i=0;i<30*60;i++){ g.P.yaw=Math.PI; g.T.t=999; g.update(1/30); if(m.cur!==c0){ch++; c0=m.cur;} } r.push(['looking away 60s',ch]); return r;
