g.begin(); g.T.mode='x'; const out=[],V=(x,y,z)=>new g.THREE.Vector3(x,y,z);
const near=(p,max,stop,eye=1.6)=>{let best=null;for(const i of g.far){const x=g.cx(i),z=g.cz(i),d=Math.hypot(x-p.x,eye-p.y,z-p.z);if(d>max||Math.hypot(x-p.x,z-p.z)<.1)continue;if(!g.blocked(V(x,eye,z),p,stop)){best=best===null?d:Math.min(best,d);}}return best};
const entry={house:[10,16.7],up:[28,9.2],down:[23,17.7],out:[51,2.5]};
for(const z in entry){ g.enter(z,entry[z][0],entry[z][1],0); if(z==='house'){g.unlock();g.realise('stairs',true);} if(z==='down')g.realise('bridge',true); g.nav(); g.flood(...entry[z]);
 out.push([z,'cells',g.far.length]);
 for(const it of g.items) if(it.zone===z&&it.kind!=='candle'&&it.kind!=='key'&&it.kind!=='old'){const m=it.kind==='lock'?1.5:(it.kind==='hide'||it.kind==='go')?2.1:1.85,s=['hide','go','door'].includes(it.kind)?.9:.28;const n=near(it.p,m,s);if(n===null)out.push(['UNREACHABLE',it.kind,it.i??it.id,z,it.p.toArray()]);}
 for(const k in g.SPOTS) g.SPOTS[k].forEach((q,i)=>{if(q.z!==z)return; g.G.L.fam[k]=i; g.layout(); g.nav(); g.flood(...entry[z]); const h=g.spirits[k].h; const n=near(V(q.at[0],h,q.at[1]),5.2,.3); if(n===null)out.push(['NOSHOT',k,i]);});
 const H=g.W[z]; }
g.enter('house',10,16.7,0); g.nav(); g.flood(10,16.7);
const S=await 0; const C=g.marks; 
for(const [i,c] of [[0,[14.62,1.5,3.9]],[1,[9.1,1.5,6.55]],[2,[5.35,1.5,7.9]]]){const n=near(V(...c),1.75,.35);if(n===null)out.push(['HOOK',i])}
for(const [i,c] of [[15.3,1.95,8.905],[7,2,3.095],[5.095,1.95,1.2],[12.35,1.9,13.905],[6.9,1.85,8.095],[2.25,1.9,7.905]].entries()){const n=near(V(...c),5,.35);if(n===null)out.push(['CODE',i])}
for(const [i,c] of [[6.6,1.24,8.35],[2.25,1.25,11.35],[15.6,0,10.45],[8.3,0.02,7],[1.75,.74,3.34],[10.76,.81,9.62],[16.6,.9,7.65],[6.5,0.02,2.2]].entries()){const n=near(V(c[0],c[1]+.02,c[2]),1.85,.28);if(n===null)out.push(['OLDH',i])}
for(const z of ['up','down']){g.enter(z,...entry[z],0);g.nav();g.flood(...entry[z]);g.W[z].spots.old.forEach((c,i)=>{const n=near(V(c[0],c[1]+.02,c[2]),1.85,.28);if(n===null)out.push(['OLD',z,i])})}
// before the bridge, the far rooms must really be cut off
g.begin(); g.enter('down',23,17.7,0); out.push(['cut off without bridge', g.dist[g.cell(24,26)]===65535, 'boiler ok', g.dist[g.cell(31,19)]<65535]);
const tally={}; for(let i=0;i<400;i++){const L=g.shuffle(g.W); const zs=Object.keys(L.fam).map(k=>g.SPOTS[k][L.fam[k]].z).sort().join(); tally[zs]=(tally[zs]||0)+1; if(g.SPOTS.thomas[L.fam.thomas].study&&L.hook===0)out.push('badhook'); if(new Set(L.codes).size!==3)out.push('dupcode');}
return {out,tally};
//SHOT x0
g.begin(); g.showOld(5);
//SHOT old5
g.close(); g.enter('house',7.6,6.8,0); g.T.mode='x'; g.light(6,1e9,true); g.enterHide(g.items.find(i=>i.id==='wardrobe')); fr(60);
//SHOT hide1
go('out',51,12.6,0,.05); fr(5); fl();
//SHOT garden
