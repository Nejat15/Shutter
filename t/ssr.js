g.begin(); g.T.mode='x'; document.querySelector('#hud').style.display='none'; go('house',10,13.6,0,-.28); fr(200);
//SHOT on1
g.post.useSSR=false; fr(1);
//SHOT off1
g.post.useSSR=true; go('house',13.8,5.6,-.1,-.35); g.light(4,1e9,true); at(12.6,8.3,-.75,-.3); fr(80);
//SHOT on2
g.post.useSSR=false; fr(1);
//SHOT off2
g.post.useSSR=true; go('house',12.2,13.3,-.9,-.3); g.light(2,1e9,true); g.light(3,1e9,true); fr(100);
//SHOT on3
g.post.useSSR=false; fr(1);
//SHOT off3
