g.begin(); at(10,15,0); g.T.mode='x'; fl(); for(let i=0;i<130;i++)g.update(1/30); fr(10);
g.hv=(obj,px,py,pz,tx,ty,tz)=>{const T=g.THREE,c=new T.PerspectiveCamera(30,1100/800,.01,5);g.cam.fov=70; const o=obj; const p0=o.position.clone(),r0=o.rotation.clone();o.position.set(0,0,0);o.rotation.set(0,0,0);const other=obj===g.rig?g.printMesh:g.rig,v=other.visible;other.visible=false;obj.visible=true;c.position.set(px,py,pz);c.lookAt(tx,ty,tz);const L=new T.DirectionalLight(0xffffff,2);L.position.set(-.5,1,1.2);const A=new T.AmbientLight(0xffffff,.7);g.viewScene.add(L,A);g.viewScene.background=new T.Color(0x556677);const tm=g.renderer.toneMapping;g.renderer.setRenderTarget(null);g.renderer.setSize(1100,800,false);g.renderer.toneMapping=T.ACESFilmicToneMapping;g.renderer.render(g.viewScene,c);g.renderer.toneMapping=tm;g.viewScene.remove(L,A);g.viewScene.background=null;other.visible=v;o.position.copy(p0);o.rotation.copy(r0);document.querySelector('#hud').style.display='none'};
g.hv(g.rig,.05,.16,.42,.05,-.02,0);
//SHOT g1
g.hv(g.rig,.4,.12,.22,.06,-.02,0);
//SHOT g2
g.hv(g.rig,.22,.05,-.4,.05,-.02,0);
//SHOT g3
g.hv(g.printMesh,-.02,-.05,.45,-.05,-.08,0);
//SHOT p1
g.hv(g.printMesh,.3,-.02,.3,-.05,-.08,0);
//SHOT p2
g.hv(g.printMesh,-.3,-.02,-.3,-.05,-.08,0);
//SHOT p3
