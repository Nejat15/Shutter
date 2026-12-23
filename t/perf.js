g.begin(); g.T.mode="x"; g.T.root.visible=false; const r=[]; const m=()=>{g.renderer.info.reset(); g.renderer.info.autoReset=false; fr(1); const i=g.renderer.info.render; r.push([i.calls,i.triangles]); g.renderer.info.autoReset=true;};
at(12,13.4,-.85,-.1); m(); at(7.8,12.9,1.04,-.15); m(); at(5.2,7,-.75,-.1); m(); return r;
