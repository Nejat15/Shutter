g.begin(); g.T.mode="x"; g.T.root.visible=false; g.frame(.01);
const lit=()=>{for(const l of g.cand)g.light?.(g.cand.indexOf(l),1e9,true)}; 
at(10.8,15.7,1.57,-.12); fl();
//SHOT foyer
at(7.8,12.9,1.04,-.15); fl();
//SHOT living
at(5.6,10.3,-1.28,-.05); fl();
//SHOT shelf
at(12,13.4,-.85,-.1); fl();
//SHOT dining
at(13,13.4,-.67,.05); fl();
//SHOT cabinet
at(13.6,5.2,-2.7,-.1); fl();
//SHOT hutch
at(13.4,8.2,.5,-.1); fl();
//SHOT kitchen
at(11.7,3.2,-.95,-.06); fl();
//SHOT study
at(5.2,7.0,-.75,-.1); fl();
//SHOT bed
at(4.0,5.0,-2.45,-.1); fl();
//SHOT commode
at(2.4,7.0,.75,-.1); fl();
//SHOT nursery
const r=g.house.dyn.rocker; const p=r.getWorldPosition(new g.THREE.Vector3()); const z=g.G.zone; at(p.x+1.6,p.z+1.2,Math.atan2(1.6,1.2),-.2); fl(); return [p.x,p.z,r.parent?.name];
//SHOT rocker
