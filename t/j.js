g.begin(); at(10,15.5,0); g.T.mode='x'; g.T.root.visible=false; fr(60); fl();
//SHOT t00
fr(12);
//SHOT t04
fr(9);
//SHOT t07
fr(15);
//SHOT t12
fr(25);
//SHOT t20
fr(75);
//SHOT t45
g.keys.look=true; fr(30);
//SHOT look
at(10,6,0); g.keys.look=false; g.T.mode='hunt'; g.T.next=9; g.T.layer(0); g.T.root.visible=true; g.T.pos.set(10,0,3.2); g.T.root.position.set(10,0,3.2); g.update(1/30); g.shoot(); g.frame(.001); fr(14); return [g.T.mode,g.T.root.visible];
//SHOT hunt
