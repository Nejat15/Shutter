g.show=(x,z,ry,p='tilt')=>{g.T.mode='x';g.T.layer(0);g.T.root.visible=true;g.T.set(p);g.T.root.position.set(x,0,z);g.T.root.rotation.y=ry;};
g.begin(); g.enter('house',7.6,6.8,0); g.T.mode='x'; g.enterHide(g.items.find(i=>i.id==='wardrobe')); fr(70); g.show(7.1,5.2,.2); fr(2);
//SHOT w1
g.leaveHide(); g.enterHide(g.items.find(i=>i.id==='desk')); g.T.root.visible=false; fr(70);
//SHOT desk
g.leaveHide(); g.enterHide(g.items.find(i=>i.id==='table')); fr(70); g.show(11.9,11.6,1.5,'crawl'); fr(2);
//SHOT table
g.leaveHide(); g.enter('up',32,9.9,0); g.enterHide(g.items.find(i=>i.id==='upwardrobe')); g.T.root.visible=false; fr(70);
//SHOT w2
g.leaveHide(); g.enterHide(g.items.find(i=>i.id==='sheet')); fr(70);
//SHOT sheet
g.leaveHide(); g.enter('down',30.2,17.8,0); g.enterHide(g.items.find(i=>i.id==='coal')); fr(70);
//SHOT coal
g.leaveHide(); g.enter('out',44.2,17.3,0); g.enterHide(g.items.find(i=>i.id==='greenhouse')); fr(70);
//SHOT green
