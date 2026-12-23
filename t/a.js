g.opt.quality='high'; for(let i=0;i<40;i++) g.update(1/30); g.frame(1/30); const i=g.renderer.info; return {tris:i.render.triangles, geo:i.memory.geometries, tex:i.memory.textures};
//SHOT title
g.begin(); document.exitPointerLock?.(); fr(30);
//SHOT start
