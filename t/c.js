g.frame(1/30);for(let i=0;i<40;i++) g.update(1/30); g.G.fadeV=1; g.frame(1/30); const c=g.renderer.domElement,x=document.createElement('canvas');x.width=x.height=9;const k=x.getContext('2d');k.drawImage(c,0,0,9,9); return {px:[...k.getImageData(0,0,9,9).data].filter((v,i)=>i%4!=3).slice(90,130),w:c.width,h:c.height,st:g.G.state,fp:g.G.flashPow,fa:g.G.fadeV,cam:g.cam.position.toArray(),ex:g.post.final.uniforms.uExp.value,br:g.opt};
//SHOT title
g.begin(); fr(100);
//SHOT start
at(8,9,3.5); fr(200);
//SHOT living_dark
at(12.0,13.2,-1.1); fr(200);
//SHOT dining_dark
