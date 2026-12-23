g.frame(1/30);g.G.fadeV=1;for(let i=0;i<14;i++)g.update(1/30);g.frame(1/30);
//SHOT title
g.begin(); g.enter('house',7.6,6.8,0); g.T.mode='x'; g.light(6,1e9,true); g.enterHide(g.items.find(i=>i.id==='wardrobe')); fr(60); g.T.layer(0); g.T.root.visible=true; g.T.set('tilt'); g.T.root.position.set(7.2,0,5.9); g.T.root.rotation.y=.4; fr(2);
//SHOT wardrobe
