g.begin(); g.T.mode='x'; at(10,15,0); fl(); for(let i=0;i<130;i++)g.update(1/30); fr(10);
//SHOT rest
g.keys.look=true; fr(40);
//SHOT look
g.keys.look=false; g.hv=1; g.keys.aim=true; fr(30); g.keys.aim=false; go('house',12.2,13.3,-.9,-.3); g.light(2,1e9,true); fr(30); fr(60);
//SHOT dining
go('up',30.6,5.4,-.62,-.12); fl();
//SHOT darkroom
