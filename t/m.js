g.begin(); g.G.L.hook=1; g.G.L.fam={walter:2,edith:0,june:2,ada:1,thomas:0}; g.layout(); go('house',9.9,16.9,-.75,.12); fr(60);
//SHOT stair_before
fl();
//SHOT stair_flash
for(let i=0;i<130;i++)g.update(1/30); g.keys.look=true; fr(20); return [Object.keys(g.G.made)];
//SHOT stair_print
g.keys.look=false; fr(90);
//SHOT stair_after
at(9.95,6.4,1.45,-.1); fl(); for(let i=0;i<130;i++)g.update(1/30); g.keys.look=true; fr(20); return [Object.keys(g.G.made)];
//SHOT key_print
g.keys.look=false; g.scan(); fr(30); const f1=g.focus&&g.focus.label; g.use(); const k=g.G.key; at(13.1,8.3,1.5,-.9); fr(30); const f2=g.focus&&g.focus.label; g.use(); fr(120); return [f1,k,f2,g.G.hatch];
//SHOT hatch
fr(5); const f3=g.focus&&g.focus.label; g.use(); for(let i=0;i<80;i++)g.update(1/30); g.T.mode='x'; fr(2); return [f3,g.G.zone,g.P.pos.toArray()];
//SHOT cellar_in
go('down',28,20.4,3.14,-.2); fl(); for(let i=0;i<130;i++)g.update(1/30); g.keys.look=true; fr(20); return [Object.keys(g.G.made)];
//SHOT bridge_print
g.keys.look=false; fr(60); fl();
//SHOT bridge_real
