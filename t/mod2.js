g.begin(); g.T.mode="x"; g.T.root.visible=false; g.frame(.01);
go('up',28.3,4.2,1.2,-.05); fl();
//SHOT landing
go('up',25.2,5.6,-2.2,-.15); fl();
//SHOT sewing
go('up',23.6,9.2,-2.6,-.1); fl();
//SHOT attic
go('up',31.2,7.4,-2.2,-.2); fl();
//SHOT crane
go('down',24.2,19.6,-2.9,-.1); fl();
//SHOT coal
go('down',31.6,18.4,-3.0,-.15); fl();
//SHOT boiler
go('down',24.6,27.2,-2.0,-.2); fl();
//SHOT store
go('out',51,27.2,3.14,.05); fl(); fl();
//SHOT gate
go('out',51,4.2,-1.3,-.05); fl();
//SHOT chairlamp
const r=g.house.dyn.rocker; const p=r.getWorldPosition(new g.THREE.Vector3()); go(r.parent.name,p.x-1.3,p.z-1.0,Math.atan2(1.3,1.0)+3.14159,-.25); fl(); return [p.x,p.z,r.parent.name];
//SHOT rocker
