// Every surface in the house is baked on the GPU at load: colour, normal and roughness maps.
import * as THREE from 'three';

const NOISE = /* glsl */`
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 h2(vec2 p){ return vec2(h1(p),h1(p+17.17)); }
// value noise that repeats every 'per' cells, so maps tile without a seam
float vn(vec2 p, vec2 per){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  vec2 a=mod(i,per), b=mod(i+1.,per);
  return mix(mix(h1(a),h1(vec2(b.x,a.y)),f.x),mix(h1(vec2(a.x,b.y)),h1(b),f.x),f.y); }
float fbm(vec2 uv, vec2 f, int o){ float s=0.,a=.5,n=0.; for(int i=0;i<o;i++){ s+=a*vn(uv*f+float(i)*0.,f); n+=a; a*=.5; f*=2.; } return s/n; }
vec3 vor(vec2 uv, vec2 f){ vec2 p=uv*f, i=floor(p), r=p-i; float d1=9.,d2=9.,id=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y), c=mod(i+g,f), o=h2(c); float d=length(g+o-r);
    if(d<d1){d2=d1;d1=d;id=h1(c+3.1);}else if(d<d2)d2=d; } return vec3(d1,d2,id); }
vec3 lin(vec3 c){ return pow(c,vec3(2.2)); }
const float PI=3.14159265;
`;

// Each body sets: c (sRGB-ish colour), h (height), r (roughness)
const BODY = {
  paper: `
    vec2 q=uv*vec2(A.x,A.y); vec2 id=floor(q); vec2 p=fract(q)-.5; 
    float pat=0.;
    if(S<.5){ // damask
      float row=mod(id.y,2.); vec2 a=abs(p);
      float og=abs(a.x-(.25+.21*cos(p.y*2.*PI)));
      pat=smoothstep(.035,.015,og);
      vec2 m=p; float rr=length(m*vec2(1.25,.85)), th=atan(m.y,m.x);
      pat=max(pat,smoothstep(.02,.0,rr-.17*(.62+.38*cos(6.*th))));
      pat=max(pat,smoothstep(.02,.0,abs(rr-.215)-.008)*step(.2,abs(sin(th*8.))));
      vec2 e=vec2(.5-a.x,a.y); float r2=length(vec2(e.x*1.6,(.5-e.y)*1.)), t2=atan(.5-e.y,e.x);
      pat=max(pat,smoothstep(.02,.0,r2-.16*(.6+.4*cos(4.*t2))));
      pat=max(pat,smoothstep(.015,.0,abs(p.x)-.012)*step(.3,a.y));
    } else if(S<1.5){ // small roses
      vec2 g=q+vec2(mod(id.y,2.)*.5,0.); vec2 gi=floor(g); p=fract(g)-.5; p+=(h2(mod(gi,A))-.5)*.16;
      float rr=length(p), th=atan(p.y,p.x);
      pat=smoothstep(.02,.0,rr-.13*(.78+.22*cos(5.*th+3.*rr*20.)));
      pat*=.65+.35*sin(rr*70.-th*2.);
      vec2 l=p-vec2(.17,-.12); pat=max(pat,.6*smoothstep(.02,.0,length(l*vec2(1.,2.2))-.07));
      l=p-vec2(-.18,-.1); pat=max(pat,.6*smoothstep(.02,.0,length(l*vec2(1.,2.2))-.065));
      pat=max(pat,.5*smoothstep(.012,.0,abs(p.x+.04*sin(p.y*14.))-.006)*step(p.y,0.));
    } else { // stripes
      pat=smoothstep(.03,.0,abs(p.x)-.2); pat*=.85;
      float s=length(p-vec2(.5*sign(p.x),0.)); pat=max(pat,smoothstep(.02,.0,s-.07));
    }
    float fib=fbm(uv,vec2(180.,60.),2);
    float fade=fbm(uv,vec2(3.,2.),5), st=fbm(uv+.37,vec2(4.,3.),6);
    c=mix(C1,C2,pat*(.62+.38*fib)); 
    c=mix(c,dot(c,vec3(.33))*vec3(1.08,1.,.86),.35+.3*fade);
    float damp=smoothstep(.52,.72,st); c*=1.-.45*damp; c=mix(c,c*vec3(1.05,.86,.6),damp);
    float seam=abs(fract(uv.x*4.)-.5); float sm=smoothstep(.494,.5,seam);
    h=.5+pat*.05+fib*.035; r=.82-.16*pat-.2*damp;
    float bub=fbm(uv+.7,vec2(9.,7.),4); h+=bub*.12;
    // torn patches show the plaster below
    float tn=fbm(uv+.11,vec2(5.,4.),6)+.10*fbm(uv,vec2(40.,30.),3)+sm*.06;
    float tear=smoothstep(.735,.748,tn), lip=smoothstep(.70,.742,tn)*(1.-tear);
    float pl=fbm(uv,vec2(50.,50.),4);
    c=mix(c,vec3(.52,.47,.4)*(.6+.55*pl),tear); c=mix(c,c*1.25+.05,lip*.6); c*=1.-.5*smoothstep(.75,.738,tn)*tear;
    h=mix(h+lip*.35,.12+pl*.12,tear); r=mix(r,.95,tear); c*=1.-sm*.35;`,
  boards: `
    float n=A.x; float px=uv.x*n, id=floor(px), fx=fract(px);
    float off=h1(vec2(id,7.)); float ly=uv.y*A.y+off*1.0; 
    float bid=h1(vec2(id,mod(floor(ly),A.y))+2.3); float fy=fract(ly);
    float seed=bid*37.;
    float g=fbm(vec2(uv.x+seed*.13,uv.y+seed*.07),vec2(96.,5.),5);
    float warp=fbm(uv+seed*.21,vec2(10.,3.),3);
    float ring=.5+.5*sin((fx*2.2+warp*5.+seed)*9.);
    c=mix(C1,C2,.25+.5*g+.25*ring*g); c*=.68+.5*bid;
    float gapx=min(fx,1.-fx)/n, gapy=min(fy,1.-fy)/A.y;
    float gap=1.-smoothstep(.0008,.0026,min(gapx,gapy));
    float wear=fbm(uv+.5,vec2(5.,4.),5); 
    float scr=smoothstep(.86,.9,fbm(uv,vec2(130.,9.),2));
    c=mix(c,c*1.35+.02,smoothstep(.5,.75,wear)*.5); c*=1.-.15*scr; c*=1.-.85*gap;
    float cup=abs(fx-.5)*2.; h=.6+g*.11-ring*.02+cup*cup*.07-gap*.6+bid*.06; 
    r=mix(.34,.72,smoothstep(.35,.7,wear))+g*.14; r=mix(r,.95,gap);
    vec2 nq=vec2(abs(fx-.5)-.36,(min(fy,1.-fy))*n/A.y-.22); float nail=smoothstep(.045,.03,length(nq)); c*=1.-.6*nail; h-=nail*.2;`,
  wood: `
    float w=fbm(uv,vec2(5.,2.),4); float g=fbm(uv,vec2(120.,4.),5);
    float ring=.5+.5*sin((uv.x*6.+w*4.5)*2.*PI); float pore=smoothstep(.62,.75,fbm(uv+.3,vec2(220.,12.),2));
    c=mix(C1,C2,.2+.4*g+.35*ring*(.5+.5*g)); c*=1.-.4*pore;
    float wear=fbm(uv+.8,vec2(6.,5.),5); c=mix(c,c*1.5+.015,smoothstep(.62,.8,wear)*.4);
    h=.5+.12*g-.12*pore+ring*.03; r=.34+.22*g+.3*smoothstep(.45,.7,wear);`,
  plaster: `
    float a=fbm(uv,vec2(4.,4.),6), b=fbm(uv,vec2(60.,60.),4), tr=fbm(uv+.2,vec2(24.,9.),3);
    c=mix(C1,C2,a*.8); c*=.86+.2*b;
    vec2 wv=uv+.03*vec2(fbm(uv,vec2(7.),4),fbm(uv+.4,vec2(7.),4)); vec3 v=vor(wv,vec2(4.)); 
    float cr=1.-smoothstep(.0,.018,v.y-v.x); cr*=smoothstep(.45,.6,fbm(uv+.6,vec2(3.),3));
    float st=fbm(uv+.55,vec2(3.),6), ring=smoothstep(.5,.57,st)-smoothstep(.57,.66,st)*.75;
    c=mix(c,c*vec3(.78,.62,.4),clamp(ring,0.,1.)*.85); c*=1.-.7*cr;
    float fl=smoothstep(.70,.715,fbm(uv+.9,vec2(6.),6)); c=mix(c,c*.62,fl); 
    h=.6+.14*b+.1*tr-cr*.45-fl*.22; r=.86+.1*b-.2*clamp(ring,0.,1.);`,
  tile: `
    vec2 q=uv*A; vec2 id=floor(q), p=fract(q); vec2 e=min(p,1.-p)/A; float d=min(e.x,e.y);
    float gr=1.-smoothstep(.0025,.0045,d); float k=h1(mod(id,A)+.7); float ck=mod(id.x+id.y,2.);
    vec3 t=S<.5?mix(C1,C1*.9,k):mix(C1,C2,ck); t*=.9+.16*k;
    float dirt=fbm(uv,vec2(5.),6), cz=1.-smoothstep(.0,.03,vor(uv+.02*dirt,vec2(22.)).y-vor(uv+.02*dirt,vec2(22.)).x);
    t*=1.-.16*cz*step(.45,k); 
    float chip=step(.9,k)*smoothstep(.55,.6,fbm(uv,vec2(26.),3)); t=mix(t,vec3(.45,.38,.3),chip);
    c=mix(t,vec3(.16,.14,.11),gr); float grime=smoothstep(.42,.75,dirt)+.5*(1.-smoothstep(.0,.02,d)); c=mix(c,c*vec3(.5,.42,.3),clamp(grime,0.,1.)*.75);
    float bev=smoothstep(.003,.011,d); h=.2+.6*bev-chip*.25+(k-.5)*.06; r=mix(.13+.35*clamp(grime,0.,1.),.95,max(gr,chip));`,
  fabric: `
    vec2 q=uv*A.x*2.*PI; float wv=sin(q.x)*sin(q.y); float th=.5+.5*sin(q.x+q.y);
    float a=fbm(uv,vec2(5.),6), b=fbm(uv,vec2(90.),3);
    c=mix(C1,C2,a); c*=.75+.22*b+.1*wv; float st=smoothstep(.58,.72,fbm(uv+.33,vec2(4.),5)); c=mix(c,c*vec3(.55,.45,.35),st);
    if(S>.5){ vec2 p=abs(fract(uv*4.)-.5); float m=smoothstep(.02,.0,abs(p.x+p.y-.36)-.02)+smoothstep(.02,.0,length(p)-.09); c=mix(c,C2*1.25,clamp(m,0.,1.)*.5);}
    h=.5+.1*wv+.14*b; r=.93;`,
  rug: `
    vec2 p=uv*vec2(A.x,1.); vec2 e=min(p,vec2(A.x,1.)-p); float d=min(e.x,e.y);
    vec3 dk=C1, lt=C2; vec3 bl=vec3(.10,.13,.2); c=dk;
    vec2 m=abs(p-vec2(A.x,1.)*.5); float z=abs(m.x*1.3+m.y*1.6); 
    float cell=length(abs(fract(p*9.)-.5)); c=mix(c,lt*.75,smoothstep(.16,.12,abs(cell-.2))*.55);
    float med=z; c=mix(c,bl,step(med,.42)); c=mix(c,lt,step(abs(med-.42),.012)+step(abs(med-.36),.005));
    float th=atan(m.y,m.x), rr=length(m); c=mix(c,dk*1.3,step(rr,.17*(.7+.3*cos(8.*th)))); c=mix(c,lt,step(rr,.07*(.7+.3*cos(8.*th))));
    float bd=step(d,.15); c=mix(c,bl*1.1,bd); 
    float al=e.x<e.y?p.y:p.x; float zz=abs(fract(al*10.)-.5)*.12+.045; c=mix(c,lt*.85,bd*step(abs(d-zz),.01)); c=mix(c,dk*1.25,bd*step(abs(d-.075),.018)*step(.3,abs(fract(al*10.)-.5)));
    c=mix(c,lt*.8,step(abs(d-.15),.006)+step(d,.012)); 
    float a=fbm(uv,vec2(4.),6), b=fbm(uv,vec2(150.),2); c*=.5+.6*a; c*=.75+.5*b; float st=smoothstep(.55,.7,fbm(uv+.4,vec2(3.),5)); c*=1.-.45*st;
    float wo=sin(p.y*420.)*.5+.5; h=.45+.3*b+.12*wo; r=.96;`,
  brick: `
    vec2 q=uv*A; float row=floor(q.y); q.x+=mod(row,2.)*.5; vec2 id=vec2(mod(floor(q.x),A.x),row), p=fract(q); vec2 e=min(p,1.-p)/A;
    float wob=.004*fbm(uv,vec2(40.),3); float d=min(e.x,e.y)-wob; float m=smoothstep(.003,.0075,d); float k=h1(id+.3), b=fbm(uv,vec2(60.),5);
    c=mix(C1,C2,k*.8)*(.65+.6*b); c=mix(vec3(.33,.3,.27)*(.6+.5*b),c,m); float soot=fbm(uv+.1,vec2(3.),4); c*=.55+.6*soot; h=.2+m*(.5+.25*b+.1*k); r=.93;`,
  skin: `
    float a=fbm(uv,vec2(6.),6), b=fbm(uv,vec2(70.),4); vec2 w=uv+.05*vec2(fbm(uv,vec2(8.),4),fbm(uv+.5,vec2(8.),4)); vec3 v=vor(w,vec2(9.)); 
    float ve=1.-smoothstep(.0,.07,v.y-v.x); vec3 v2=vor(w,vec2(34.)); float cr=1.-smoothstep(.0,.12,v2.y-v2.x);
    c=mix(C1,C2,a); c=mix(c,c*vec3(.55,.5,.62),ve*.55); c*=.82+.25*b; c*=1.-.18*cr; h=.5+.22*ve+.14*b-.16*cr; r=.42+.3*a+.1*b;`,
  grain: `
    vec3 v=vor(uv,vec2(A.x)); float b=fbm(uv,vec2(40.),4), a=fbm(uv,vec2(5.),5); c=mix(C1,C2,a*.7+.3*b); h=.5-.5*v.x+.1*b; r=.55+.25*a;`,
  pores: `
    vec3 v=vor(uv,vec2(34.)), v2=vor(uv+.3,vec2(61.)); vec2 w=uv+.02*vec2(fbm(uv,vec2(9.),3),fbm(uv+.4,vec2(9.),3)); float l1=1.-smoothstep(0.,.09,v.y-v.x), l2=1.-smoothstep(0.,.1,v2.y-v2.x), a=fbm(uv,vec2(5.),5), b=fbm(uv,vec2(90.),3); vec3 ve=vor(w,vec2(3.)); float vn2=1.-smoothstep(0.,.05,ve.y-ve.x);
    c=mix(C1,C2,a)*(.93+.1*b); c*=1.-.09*l1-.05*l2; c=mix(c,c*vec3(.86,.92,1.02),vn2*.35); h=.5-.22*l1-.12*l2+.08*b; r=.46+.16*a+.1*l1;`,
  knit: `
    vec2 q=uv*A; vec2 p=fract(q)-.5; float row=floor(q.y); float s=abs(p.x); float y=fract(q.y+s*.9)-.5; float st=smoothstep(.5,.0,abs(y))*smoothstep(.5,.12,abs(s-.22)*2.); float f=fbm(uv,vec2(150.),3), a=fbm(uv,vec2(6.),5); c=mix(C1,C2,a*.6+f*.4)*(.35+.85*st); h=.1+.8*st+.2*f; r=.95;`,
  ground: `
    float a=fbm(uv,vec2(5.),6), b=fbm(uv,vec2(70.),4), w=fbm(uv+.4,vec2(3.),5); vec3 v=vor(uv,vec2(26.)); float st=step(.72,v.z)*smoothstep(.34,.2,v.x); vec3 v2=vor(uv+.3,vec2(48.)); float lf=step(.6,v2.z)*smoothstep(.42,.3,v2.x*(1.+.6*sin(v2.z*40.)));
    c=mix(C1,C2,smoothstep(.42,.62,a)); c*=.55+.8*b; c=mix(c,vec3(.32,.3,.27)*(.7+.5*b),st); c=mix(c,mix(vec3(.26,.15,.06),vec3(.2,.17,.06),fract(v2.z*7.))*(.6+.6*b),lf*.8); h=.3+.35*b+.3*a+st*.25*(1.-v.x*2.)+lf*.08; r=mix(.95,.18,smoothstep(.6,.72,w)*(1.-st)); c*=mix(1.,.5,smoothstep(.58,.7,w));`,
  leaf: `
    vec3 v=vor(uv,A), v2=vor(uv+.37,A*1.7); float b=fbm(uv,vec2(60.),3); float k=1.-smoothstep(.1,.62,v.x), k2=1.-smoothstep(.1,.6,v2.x); c=mix(C1,C2,v.z*.7+.3*b)*(.25+1.1*k); c=mix(c,C2*1.2*v2.z,(1.-k)*k2*.5); h=k*.8+k2*.25; r=.5+.4*b;`,
  bark: `
    vec2 w=uv+.02*vec2(fbm(uv,vec2(9.),4),0.); float g=fbm(w,vec2(34.,4.),5), p=1.-abs(2.*fbm(w,vec2(16.,3.),4)-1.); c=mix(C1,C2,g)*(.4+.9*smoothstep(.35,.9,1.-p)); h=.3+.5*g-.45*smoothstep(.7,.95,p); r=.9;`,
  metal: `
    float a=fbm(uv,vec2(5.),6), b=fbm(uv,vec2(90.),3), s=fbm(uv,vec2(3.,160.),3); float rs=smoothstep(.5,.68,a); 
    c=mix(C1,C2,rs*.9)*(.82+.25*s); h=.5+.05*s+rs*b*.25; r=mix(.26+.15*s,.85,rs);`
};

export class Baker {
  constructor(renderer) {
    this.r = renderer;
    this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.scene.add(this.quad);
    this.aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  }
  bake(kind, { size = 1024, c1 = [1, 1, 1], c2 = [0, 0, 0], a = [1, 1], style = 0, bump = 1 } = {}) {
    const out = [];
    for (let pass = 0; pass < 3; pass++) {
      const px = pass === 2 ? size / 2 : size;
      const rt = new THREE.WebGLRenderTarget(px, px, {
        generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter,
        wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: this.aniso, depthBuffer: false,
        colorSpace: pass === 0 ? THREE.SRGBColorSpace : THREE.NoColorSpace
      });
      const m = new THREE.ShaderMaterial({
        uniforms: { C1: { value: new THREE.Vector3(...c1) }, C2: { value: new THREE.Vector3(...c2) }, A: { value: new THREE.Vector2(...a) }, S: { value: style }, bump: { value: bump }, px: { value: 1 / size } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
        fragmentShader: `precision highp float; varying vec2 vUv; uniform vec3 C1,C2; uniform vec2 A; uniform float S,bump,px; ${NOISE}
          void surf(vec2 uv, out vec3 c, out float h, out float r){ c=vec3(1.); h=.5; r=.8; ${BODY[kind]} }
          void main(){ vec3 c; float h,r; surf(vUv,c,h,r);
          ${pass === 0 ? 'gl_FragColor=vec4(lin(clamp(c,0.,1.)),1.);' : pass === 1 ? `
            vec3 t; float hx,hy,q; surf(vUv+vec2(px,0.),t,hx,q); surf(vUv+vec2(0.,px),t,hy,q);
            vec3 n=normalize(vec3((h-hx)*bump*6.,(h-hy)*bump*6.,1.)); gl_FragColor=vec4(n*.5+.5,1.);` : 'gl_FragColor=vec4(1.,clamp(r,.04,1.),clamp(h,0.,1.),1.);'} }`
      });
      this.quad.material = m; this.r.setRenderTarget(rt); this.r.render(this.scene, this.cam); this.r.setRenderTarget(null); m.dispose();
      out.push(rt.texture);
    }
    return { map: out[0], normalMap: out[1], roughnessMap: out[2] };
  }
}

const WORLD = /* glsl */`
float wh(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float wn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(mix(wh(i),wh(i+vec3(1,0,0)),f.x),mix(wh(i+vec3(0,1,0)),wh(i+vec3(1,1,0)),f.x),f.y),mix(mix(wh(i+vec3(0,0,1)),wh(i+vec3(1,0,1)),f.x),mix(wh(i+vec3(0,1,1)),wh(i+vec3(1,1,1)),f.x),f.y),f.z); }
float wf(vec3 p){ return wn(p)*.55+wn(p*2.1+3.)*.3+wn(p*4.3+7.)*.15; }
`;
// Large-scale grime in world space, so tiled maps never look tiled, plus soft corner darkening.
export const POM = { value: 1 };
const PARALLAX = /* glsl */`
  vec2 pUv = vec2(0.);
  #if defined(USE_MAP) && defined(USE_ROUGHNESSMAP)
  pUv = vMapUv;
  { float k = uPom * POMS * smoothstep(7., 2.2, length(vViewPosition));
    if (k > 0.) { vec3 V = normalize(vViewPosition), N = normalize(vNormal); N = gl_FrontFacing ? N : -N;
      vec3 dp1 = dFdx(-vViewPosition), dp2 = dFdy(-vViewPosition); vec2 du1 = dFdx(vMapUv), du2 = dFdy(vMapUv);
      vec3 a = cross(dp2, N), b = cross(N, dp1), T = a * du1.x + b * du2.x, B = a * du1.y + b * du2.y; float im = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-14));
      vec3 vt = vec3(dot(V, T * im), dot(V, B * im), dot(V, N)); float n = floor(mix(26., 8., clamp(vt.z, 0., 1.))), ls = 1. / n;
      vec2 du = vt.xy / max(vt.z, .3) * k * ls, uv = vMapUv; float cd = 0., h = 1. - textureGrad(roughnessMap, uv, du1, du2).b;
      for (int i = 0; i < 26; i++) { if (float(i) >= n || cd >= h) break; uv -= du; h = 1. - textureGrad(roughnessMap, uv, du1, du2).b; cd += ls; }
      vec2 pu = uv + du; float af = h - cd, bf = (1. - textureGrad(roughnessMap, pu, du1, du2).b) - cd + ls; uv = mix(uv, pu, clamp(af / (af - bf + 1e-5), 0., 1.)); pUv = uv; } }
  #endif`;
const swap = c => THREE.ShaderChunk[c].replace(/v(Map|NormalMap|RoughnessMap)Uv/g, 'pUv');
export function dress(m, amount = 1) {
  m.onBeforeCompile = s => {
    const pom = (m.userData.pom || 0).toFixed(4); s.uniforms.uPom = POM;
    if (m.userData.pom > 0) s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_pars_fragment>', '#include <roughnessmap_pars_fragment>\nuniform float uPom;\n#define POMS ' + pom)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + PARALLAX)
      .replace('#include <map_fragment>', swap('map_fragment')).replace('#include <roughnessmap_fragment>', swap('roughnessmap_fragment')).replace('#include <normal_fragment_maps>', swap('normal_fragment_maps'));
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\n vWP=(modelMatrix*vec4(transformed,1.)).xyz; vWN=mat3(modelMatrix)*objectNormal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; float gGrime=0.;' + WORLD)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float g=wf(vWP*.7), f=wf(vWP*vec3(3.,.8,3.)+9.); float vert=1.-smoothstep(.3,.7,abs(normalize(vWN).y)); 
          gGrime=smoothstep(.5,.78,g); float k=mix(1.12,.5,smoothstep(.3,.75,g))*mix(1.05,.72,smoothstep(.45,.8,f)*vert);
          float occ=1.-vert*(.5*exp(-max(vWP.y,0.)*6.)+.4*exp(-max(2.9-vWP.y,0.)*5.));
          diffuseColor.rgb*=mix(1.,k*occ,${amount.toFixed(2)}); }`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor-.22*gGrime*${amount.toFixed(2)},.07,1.);`)
      .replace('#include <clearcoat_normal_fragment_begin>', `#include <clearcoat_normal_fragment_begin>
        { float dd=length(vViewPosition), k=smoothstep(3.2,.5,dd)*${amount.toFixed(2)}; if(k>.01){ vec3 q=vWP*70.; float h0=wn(q)+.5*wn(q*2.3); vec3 gr=vec3(wn(q+vec3(.8,0.,0.))+.5*wn(q*2.3+vec3(1.8,0.,0.)),wn(q+vec3(0.,.8,0.))+.5*wn(q*2.3+vec3(0.,1.8,0.)),wn(q+vec3(0.,0.,.8))+.5*wn(q*2.3+vec3(0.,0.,1.8)))-h0; normal=normalize(normal-(viewMatrix*vec4(gr,0.)).xyz*.16*k); } }`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        gl_FragColor.a=1.-.9*smoothstep(.62,.1,roughnessFactor);`);
  };
  m.customProgramCacheKey = () => 'dress' + amount + '|' + (m.userData.pom || 0);
  return m;
}
