g.begin(); g.T.mode="x"; g.T.root.visible=false; g.frame(.01);
const r=g.house.dyn.rocker, p=r.getWorldPosition(new g.THREE.Vector3()), z=r.parent.name, rm=(z==='house'?g.house:g.W[z]).plan.rooms.find(q=>p.x>q.x0&&p.x<q.x1&&p.z>q.z0&&p.z<q.z1); let dx=(rm.x0+rm.x1)/2-p.x, dz=(rm.z0+rm.z1)/2-p.z; const L=Math.hypot(dx,dz); dx/=L; dz/=L; const cx=p.x+dx*1.7, cz=p.z+dz*1.7; go(z,cx,cz,Math.atan2(dx,dz),-.3); fl(); return [z,p.x,p.z,rm.id];
//SHOT rocker
