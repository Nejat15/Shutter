g.frame(1/30);g.G.fadeV=1;for(let i=0;i<14;i++) g.update(1/30);g.frame(1/30);
//SHOT title_open
g.begin(); at(10,9,0); for(const [i,n] of ['stand','tilt','reach','crawl'].entries()){g.T.pose[n].visible=true;g.T.pose[n].position.x=[-.75,0,.7,.1][i]; g.T.pose[n].position.z=[0,-1,0,1.1][i];} g.T.layer(0); g.T.root.visible=true; g.T.root.position.set(10,0,6); g.T.root.rotation.y=0; g.T.mode='x'; fl();
//SHOT poses
g.T.set('stand');for(const n in g.T.pose)g.T.pose[n].position.set(0,0,0); g.T.root.position.set(10,0,7.9); at(10,9,0,.35); fl();
//SHOT face
g.T.set('reach'); g.T.root.position.set(10,0,7.5);at(10,9,0,.05); fl();
//SHOT reach
