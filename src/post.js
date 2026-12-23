import * as THREE from 'three';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const ACES = `vec3 aces(vec3 v){ v*=.6; mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777), b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); v=a*v; v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081); return clamp(b*v,0.,1.); } vec3 tone(vec3 s){ float l=dot(s,vec3(.3,.59,.11)); return mix(s*.5,aces(s),smoothstep(0.,.42,l)); } vec3 toS(vec3 c){ return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)); } float hs(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }`;

export class Post {
  constructor(r) {
    this.r = r; this.fr = { value: 0 }; this.useTAA = true; this.reset = true; this.ti = 0; this.pVP = new THREE.Matrix4(); this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.scene.add(this.q);
    const M = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    const REC = `varying vec2 vUv; uniform sampler2D tD; uniform mat4 iP,P; uniform vec2 px;
      vec3 vp(vec2 u){ vec4 p=iP*vec4(vec3(u,texture2D(tD,u).r)*2.-1.,1.); return p.xyz/p.w; }
      vec3 nrm(vec3 p){ vec3 a=vp(vUv+vec2(px.x,0.))-p, b=p-vp(vUv-vec2(px.x,0.)), c=vp(vUv+vec2(0.,px.y))-p, d=p-vp(vUv-vec2(0.,px.y)); return normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d)); }
      uniform float uFr; float ign(vec2 p){ p+=uFr*5.588238; return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }`;
    const cu = () => ({ uFr: this.fr, tD: { value: null }, iP: { value: new THREE.Matrix4() }, P: { value: new THREE.Matrix4() }, px: { value: new THREE.Vector2() } });
    // shading in corners (alpha) and light bouncing from one surface to the next (colour)
    this.ao = M(REC + `uniform sampler2D tC; uniform float R;
      void main(){ vec3 p=vp(vUv), n=nrm(p); float ig=ign(gl_FragCoord.xy), z=max(-p.z,.1); float rr=min(R*P[1][1]*.5/z,.2), r2=min(1.25*P[1][1]*.5/z,.34), o=0.; vec3 gi=vec3(0.); const int N=14;
        for(int i=0;i<N;i++){ float t=(float(i)+ig)/float(N), an=t*25.13+ig*6.283; vec2 d=vec2(cos(an)*px.x/px.y,sin(an)); vec3 v=vp(vUv+d*rr*t)-p; float l=length(v); o+=max(0.,dot(v,n)/(l+.004)-.12-.01*z)*smoothstep(R*1.15,R*.15,l);
          vec2 u2=vUv+d*r2*(.12+.88*t); if(u2.x>0.&&u2.x<1.&&u2.y>0.&&u2.y<1.){ vec3 w=vp(u2)-p; float m=dot(w,w); float c=max(0.,dot(w,n)/(sqrt(m)+.02)-.03); gi+=min(texture2D(tC,u2).rgb,vec3(5.))*c/(1.+m*1.6); } }
        gl_FragColor=vec4(gi/float(N),pow(clamp(1.-o/float(N)*1.25,0.,1.),1.3)); }`, { ...cu(), tC: { value: null }, R: { value: .42 } });
    // reflections in varnish, tile and wet stone, traced through the picture
    this.ssr = M(REC + `uniform sampler2D tC; uniform float uTime; float vh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      void main(){ gl_FragColor=vec4(0.); float g=(1.-texture2D(tC,vUv).a)/.9; if(g<.05) return; vec3 p=vp(vUv); if(-p.z>16.) return; vec3 n=nrm(p), v=normalize(p); float ig=ign(gl_FragCoord.xy), i2=vh(gl_FragCoord.xy); float ro=(1.-g)*.16+.012; n=normalize(n+ro*(vec3(ig,i2,fract(ig+i2*1.7))-.5)); vec3 rd=reflect(v,n); if(dot(rd,n)<.02) return;
        float F=.05+.95*pow(1.-max(0.,dot(-v,n)),4.); float t=.04+.05*ig, st=.07; vec2 hit=vec2(-1.); for(int i=0;i<34;i++){ vec3 q=p+rd*t; if(q.z>-.05) break; vec4 c=P*vec4(q,1.); vec2 u=c.xy/c.w*.5+.5; if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) break; float dz=vp(u).z-q.z; if(dz>.008&&dz<.12+t*.16){ float lo=t-st, hi=t; for(int k=0;k<5;k++){ float m=(lo+hi)*.5; vec3 w=p+rd*m; vec4 e=P*vec4(w,1.); vec2 y=e.xy/e.w*.5+.5; if(vp(y).z-w.z>0.) hi=m; else lo=m; } vec4 e=P*vec4(p+rd*hi,1.); hit=e.xy/e.w*.5+.5; break; } st*=1.13; t+=st; }
        if(hit.x<0.) return; vec2 ed=smoothstep(vec2(0.),vec2(.09),hit)*smoothstep(vec2(1.),vec2(.91),hit); float w=min(.85,ed.x*ed.y*(F*1.5+.05)*g*smoothstep(9.,3.,t)); gl_FragColor=vec4(min(texture2D(tC,hit).rgb,vec3(9.))*w,w); }`, { ...cu(), tC: { value: null }, uTime: { value: 0 } });
    // dusty air: the flash, candles, lamps and mist, with real shadows falling through the beam
    this.vol = M(REC + `uniform mat4 iV,uFM,uMM; uniform vec3 uMD,uMC; uniform highp sampler2DShadow tMS; uniform vec3 uFP,uFD,uFC,uAmb,uC0,uC1,uP0,uP1,uMist; uniform float uTime; uniform highp sampler2DShadow tFS; float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);} float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
      void main(){ vec3 p=vp(vUv); float L=min(length(p),15.); vec3 rd=normalize((iV*vec4(normalize(p),0.)).xyz), ro=iV[3].xyz; const int N=12; float ds=L/float(N), t=ds*ign(gl_FragCoord.xy), tr=1.; vec3 ac=vec3(0.); bool fl=uFC.r>.01;
        for(int i=0;i<N;i++){ vec3 q=ro+rd*t; float d=uMist.x+uMist.y*exp(-max(q.y,0.)*uMist.z)*smoothstep(.25,.8,n3(q*vec3(.55,1.1,.55)+vec3(uTime*.12,0.,uTime*.07))*.7+n3(q*1.7-uTime*.1)*.3)*2.; d*=.75+.5*n3(q*2.6+uTime*.1); vec3 l=uAmb; vec3 e=q-uP0; l+=uC0/(dot(e,e)+.07); e=q-uP1; l+=uC1/(dot(e,e)+.07);
          if(fl){ vec3 f=q-uFP; float m=dot(f,f), c=dot(f,uFD)/sqrt(m); vec4 s=uFM*vec4(q,1.); s.xyz/=s.w; float sh=1.; if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.&&s.z<1.) sh=texture(tFS,vec3(s.xy,s.z-.0006)); l+=uFC*smoothstep(.56,.9,c)*sh/(m*.55+.5); }
          if(uMC.r>.0001){ vec4 s=uMM*vec4(q,1.); float sh=0.; if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.&&s.z<1.) sh=texture(tMS,vec3(s.xy,s.z-.0015)); float cs=dot(rd,uMD); l+=uMC*sh*(.35+.25/pow(1.36-1.2*cs,1.5)); }
          float a=d*ds; ac+=tr*a*l; tr*=exp(-a); t+=ds; }
        gl_FragColor=vec4(ac,tr); }`, { ...cu(), iV: { value: new THREE.Matrix4() }, uFM: { value: new THREE.Matrix4() }, uFP: { value: new THREE.Vector3() }, uFD: { value: new THREE.Vector3() }, uFC: { value: new THREE.Vector3() }, uAmb: { value: new THREE.Vector3() }, uC0: { value: new THREE.Vector3() }, uC1: { value: new THREE.Vector3() }, uP0: { value: new THREE.Vector3() }, uP1: { value: new THREE.Vector3() }, uMist: { value: new THREE.Vector3(.01, 0, 1) }, uMM: { value: new THREE.Matrix4() }, uMD: { value: new THREE.Vector3() }, uMC: { value: new THREE.Vector3() }, tMS: { value: null }, uTime: { value: 0 }, tFS: { value: null } });
    // smooths the half-size layers without smearing across edges
    this.blur = M(`varying vec2 vUv; uniform sampler2D t,tD; uniform vec2 px; uniform float nf,sh; float lz(vec2 u){ return nf/(1.0004-texture2D(tD,u).r); } void main(){ float z=lz(vUv); vec4 s=vec4(0.); float w=0.; for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){ vec2 u=vUv+(vec2(x,y)+.5)*px; float k=max(.002,1.-abs(lz(u)-z)/(z*sh+.0001)); s+=texture2D(t,u)*k; w+=k; } gl_FragColor=s/w; }`, { t: { value: null }, tD: { value: null }, px: { value: new THREE.Vector2() }, nf: { value: .04 }, sh: { value: .06 } });
    this.hdr = M(`varying vec2 vUv; uniform sampler2D t,tA,tR,tV; uniform vec3 use; void main(){ vec3 c=min(texture2D(t,vUv).rgb,vec3(60.)); if(use.x>.5){ vec4 a=texture2D(tA,vUv); float L=dot(c,vec3(.3,.59,.11)); vec3 al=mix(vec3(.34),c/(L+.02)*.42,smoothstep(0.,.015,L)); c=c*a.a+a.rgb*min(al,vec3(1.1))*(.45+.55*a.a)*1.5; } if(use.y>.5){ vec4 r=texture2D(tR,vUv); c=c*(1.-r.a*.7)+r.rgb; } if(use.z>.5){ vec4 v=texture2D(tV,vUv); c=c*v.a+v.rgb; } gl_FragColor=vec4(min(c,vec3(40.)),1.); }`, { t: { value: null }, tA: { value: null }, tR: { value: null }, tV: { value: null }, use: { value: new THREE.Vector3(1, 1, 1) } });
    this.final = M(`varying vec2 vUv; uniform sampler2D t,tV; uniform float uSharp,uView,uExp,uTime,uFear,uDim,uFade,uGrain,uFlash,uRed; uniform vec2 res; ${ACES}
      void main(){ vec2 c=vUv-.5; float r2=dot(c,c); float ca=(.0016+.006*uFear)*r2*4.; vec3 s=vec3(texture2D(t,vUv+c*ca).r,texture2D(t,vUv).g,texture2D(t,vUv-c*ca).b); { vec2 e=1./res; vec3 nb=texture2D(t,vUv+vec2(e.x,0.)).rgb+texture2D(t,vUv-vec2(e.x,0.)).rgb+texture2D(t,vUv+vec2(0.,e.y)).rgb+texture2D(t,vUv-vec2(0.,e.y)).rgb; vec3 m=nb*.25; s+=clamp((s-m)*uSharp,-.25*s,.3*s+.002); s=max(s,0.); }
        vec4 v=texture2D(tV,vUv)*uView; 
        s=s*uExp*(1.-.6*uDim); s=s*(1.-v.a)+v.rgb;
        s*=1.-smoothstep(.12,.62,r2)*(.8+.4*uFear); s=tone(s); { float l=dot(s,vec3(.3,.59,.11)); s*=mix(vec3(.9,1.,1.1),vec3(1.05,1.,.93),smoothstep(.02,.5,l)); s=mix(vec3(l),s,1.08); s=clamp(s,0.,1.); } s=toS(s);
        float g=hs(gl_FragCoord.xy+fract(uTime*7.13)*431.)+hs(gl_FragCoord.yx+fract(uTime*3.7)*173.)-1.; float lm=dot(s,vec3(.33)); s+=g*(.018+.035*uGrain)*(1.-.6*lm)+g*.05*uFear*(1.-lm); s=mix(s,vec3(lm*.8,lm*.1,lm*.08),uRed); s*=uFade; s+=(hs(gl_FragCoord.xy*1.7)-.5)/255.;
        gl_FragColor=vec4(s,1.); }`, { t: { value: null }, tV: { value: null }, uExp: { value: 1 }, uView: { value: 0 }, uSharp: { value: .55 }, uTime: { value: 0 }, uFear: { value: 0 }, uDim: { value: 0 }, uFade: { value: 1 }, uGrain: { value: .5 }, uFlash: { value: 0 }, uRed: { value: 0 }, res: { value: new THREE.Vector2(1, 1) } });
    // the look of instant film
    this.film = M(`varying vec2 vUv; uniform sampler2D t; uniform float seed,ex,old; ${ACES}
      void main(){ vec2 c=vUv-.5; float r2=dot(c,c); vec2 u=.5+c*(1.-.05+.10*r2); vec3 s=vec3(0.); float w=0.; for(int i=0;i<9;i++){ float a=float(i)*2.4,q=sqrt(float(i))*(.0007+.0032*r2); vec3 k=texture2D(t,u+vec2(cos(a),sin(a))*q).rgb; s+=min(k,vec3(9.)); w+=1.; } s/=w;
        vec3 h=vec3(0.); for(int i=0;i<16;i++){ float a=float(i)*2.4,q=sqrt(float(i)+1.)*.0075; h+=max(texture2D(t,u+vec2(cos(a),sin(a))*q).rgb-1.1,0.); } s+=min(h/16.,vec3(3.))*vec3(.5,.2,.1)*.45;
        s*=ex*(1.-.9*r2); s=tone(s*1.5); s=toS(s); float L=dot(s,vec3(.3,.59,.11)); s=mix(vec3(L),s,.78); s=s*vec3(1.,.965,.86)+vec3(.0,.0,.0);
        s=mix(vec3(.052,.06,.068)*(1.-L),vec3(0.),0.)+s*.94; s.b=mix(s.b,.5,.08); s.r=mix(s.r,smoothstep(0.,1.,s.r),.35);
        float lk=fract(sin(seed*91.7)*437.5); if(lk>.45){ float e=lk>.72?vUv.x:1.-vUv.x; s+=vec3(.5,.2,.07)*exp(-e*(9.+8.*lk))*(.5+.5*sin(vUv.y*4.+seed))*.7; }
        float g=hs(floor(vUv*620.)+seed)+hs(floor(vUv*310.)+seed*3.)-1.; s+=g*.045*(1.-.5*L); if(old>.5){ float q=dot(s,vec3(.35,.5,.15)); s=mix(s,vec3(q)*vec3(1.08,.9,.66)+vec3(.08,.055,.03),.72); s=mix(s,vec3(.72,.62,.44),.14+.25*smoothstep(.1,.5,r2)); float cr=smoothstep(.006,.0,abs(vUv.x-.62-.03*sin(vUv.y*9.+seed)))*step(.4,fract(seed*3.7)); s=mix(s,vec3(.85,.78,.62),cr*.6); } gl_FragColor=vec4(clamp(s,0.,1.),1.); }`, { t: { value: null }, seed: { value: 1 }, ex: { value: 1 }, old: { value: 0 } });
    // temporal anti-aliasing: each frame is nudged by a fraction of a pixel and blended with the last ones, re-projected through the depth
    this.taa = M(`varying vec2 vUv; uniform sampler2D tCur,tHist,tD; uniform mat4 iP,iV,pVP; uniform vec2 px; uniform float reset;
      vec3 tm(vec3 c){ return c/(1.+max(max(c.r,c.g),c.b)); } vec3 itm(vec3 c){ return c/max(1.-max(max(c.r,c.g),c.b),1e-3); }
      vec3 y(vec3 c){ return vec3(.25*c.r+.5*c.g+.25*c.b,.5*c.r-.5*c.b,-.25*c.r+.5*c.g-.25*c.b); } vec3 rgb(vec3 q){ return vec3(q.x+q.y-q.z,q.x+q.z,q.x-q.y-q.z); }
      vec3 bic(vec2 uv){ vec2 sz=1./px, p=uv*sz-.5, f=fract(p), i=floor(p)+.5; vec2 w0=f*(-.5+f*(1.-.5*f)), w1=1.+f*f*(-2.5+1.5*f), w2=f*(.5+f*(2.-1.5*f)), w3=f*f*(-.5+.5*f), w12=w1+w2, t0=(i-1.)*px, t3=(i+2.)*px, t12=(i+w2/w12)*px;
        vec3 c=texture2D(tHist,vec2(t12.x,t0.y)).rgb*w12.x*w0.y+texture2D(tHist,vec2(t0.x,t12.y)).rgb*w0.x*w12.y+texture2D(tHist,t12).rgb*w12.x*w12.y+texture2D(tHist,vec2(t3.x,t12.y)).rgb*w3.x*w12.y+texture2D(tHist,vec2(t12.x,t3.y)).rgb*w12.x*w3.y;
        return max(c/(w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y),0.); }
      void main(){ float d=texture2D(tD,vUv).r; vec4 v=iP*vec4(vec3(vUv,d)*2.-1.,1.); v/=v.w; vec4 c4=pVP*(iV*v); vec2 pu=c4.xy/c4.w*.5+.5;
        vec3 c=y(tm(texture2D(tCur,vUv).rgb)), m1=c, m2=c*c; for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){ if(i==0&&j==0) continue; vec3 s=y(tm(texture2D(tCur,vUv+vec2(i,j)*px).rgb)); m1+=s; m2+=s*s; }
        m1/=9.; m2/=9.; vec3 sd=sqrt(max(m2-m1*m1,0.)), mn=m1-sd*1.1, mx=m1+sd*1.1; bool off=pu.x<0.||pu.x>1.||pu.y<0.||pu.y>1.;
        vec3 h=clamp(y(tm(bic(pu))),mn,mx); float a=reset>.5||off?1.:.1; gl_FragColor=vec4(itm(rgb(mix(h,c,a))),1.); }`, { tCur: { value: null }, tHist: { value: null }, tD: { value: null }, iP: { value: new THREE.Matrix4() }, iV: { value: new THREE.Matrix4() }, pVP: { value: new THREE.Matrix4() }, px: { value: new THREE.Vector2() }, reset: { value: 1 } });
    this.cp = M('varying vec2 vUv; uniform sampler2D t; void main(){ gl_FragColor=vec4(texture2D(t,vUv).rgb,1.); }', { t: { value: null } });
    this.bloom = new UnrealBloomPass(new THREE.Vector2(64, 64), .24, .6, .85); this.bloom.enabled = true;
    const opt = { type: THREE.HalfFloatType, depthBuffer: false };
    for (const k of ['rtAO', 'rtAO2', 'rtR', 'rtR2', 'rtVo', 'rtVo2']) this[k] = new THREE.WebGLRenderTarget(4, 4, opt); this.useSSR = this.useVol = true; this.rtH = new THREE.WebGLRenderTarget(4, 4, opt);
    this.rtS = this.rtV = null; this.useAO = true;
  }
  size(w, h, samples) {
    this.w = w; this.h = h; this.rtS?.depthTexture?.dispose(); this.rtS?.dispose(); this.rtV?.dispose();
    this.rtS = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) }); this.rtV = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples });
    const a = [Math.ceil(w / 2), Math.ceil(h / 2)]; for (const k of ['rtAO', 'rtAO2', 'rtR', 'rtR2', 'rtVo', 'rtVo2']) this[k].setSize(...a); this.rtH.setSize(w, h); this.rtT ||= [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false })); for (const t of this.rtT) t.setSize(w, h); this.reset = true; this.bloom.setSize(w / 2, h / 2); this.final.uniforms.res.value.set(w, h);
  }
  pass(m, rt) { this.q.material = m; this.r.setRenderTarget(rt); this.r.render(this.scene, this.cam); }
  run(cam) {
    const s = this.rtS, hx = 2 / this.w, hy = 2 / this.h, set = m => { const u = m.uniforms; u.tD.value = s.depthTexture; u.iP.value.copy(cam.projectionMatrixInverse); u.P.value.copy(cam.projectionMatrix); u.px.value.set(hx, hy); if (u.tC) u.tC.value = s.texture; return m; };
    const soft = (a, b, n, sh) => { const u = this.blur.uniforms; u.tD.value = s.depthTexture; u.nf.value = cam.near; u.sh.value = sh; for (let i = 0; i < n; i++) { u.t.value = a.texture; u.px.value.set(hx * (1 + i), hy * (1 + i)); this.pass(this.blur, b); [a, b] = [b, a]; } return a; };
    const h = this.hdr.uniforms; h.use.value.set(this.useAO ? 1 : 0, this.useSSR ? 1 : 0, this.useVol ? 1 : 0); h.t.value = s.texture;
    if (this.useAO) { this.pass(set(this.ao), this.rtAO); h.tA.value = soft(this.rtAO, this.rtAO2, 2, .06).texture; }
    if (this.useSSR) { this.pass(set(this.ssr), this.rtR); h.tR.value = soft(this.rtR, this.rtR2, 2, .05).texture; }
    if (this.useVol && this.vol.uniforms.tFS.value) { this.vol.uniforms.iV.value.copy(cam.matrixWorld); this.pass(set(this.vol), this.rtVo); h.tV.value = soft(this.rtVo, this.rtVo2, 2, .25).texture; } else h.use.value.z = 0;
    this.pass(this.hdr, this.rtH);
    if (this.useTAA) { const t = this.taa.uniforms, i = this.ti ^= 1; t.tCur.value = this.rtH.texture; t.tHist.value = this.rtT[i ^ 1].texture; t.tD.value = s.depthTexture; t.iP.value.copy(cam.projectionMatrixInverse); t.iV.value.copy(cam.matrixWorld); t.pVP.value.copy(this.pVP); t.px.value.set(1 / this.w, 1 / this.h); t.reset.value = this.reset ? 1 : 0; this.pass(this.taa, this.rtT[i]); this.cp.uniforms.t.value = this.rtT[i].texture; this.pass(this.cp, this.rtH); this.reset = false; }
    this.bloom.render(this.r, null, this.rtH, 0, false);
    const f = this.final.uniforms; f.t.value = this.rtH.texture; f.tV.value = this.rtV.texture; this.pass(this.final, null);
  }
}
