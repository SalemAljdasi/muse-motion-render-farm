// One Light Motion · © 2026 majdhkeem · see LICENSE.txt
// GPU compositor. A film is a few worlds (background shader + 2D back + optional 3D + 2D front + glow), one light above them,
// and a timeline that says which world is seen and how one turns into the next. Sub-frames are averaged in float: real motion blur.
import * as THREE from 'three';
import { RoomEnvironment } from '/engine/vendor/RoomEnvironment.js';
import { clamp, rgb } from './core.js';
export { THREE };

const HEAD = `precision highp float; varying vec2 v; vec3 toS(vec3 c){ c=max(c,0.); return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); }`;
const vert = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const f1 = n => (Number.isInteger(n) ? n + '.' : String(n));

const worldFS = (W, H) => `${HEAD} uniform float uL,u3D,uBloom; uniform vec3 uDk[3],uLt[2]; uniform vec4 uR[5],uC[5],uT[5]; uniform sampler2D tBack,t3D,tFront,tGlow,tB1,tB2;
void main(){ vec2 p=vec2(v.x,1.-v.y)*vec2(${f1(W)},${f1(H)}); float y=p.y/${f1(H)};
  vec3 dk=mix(uDk[0],uDk[1],smoothstep(-.05,.62,y)); dk=mix(dk,uDk[2],pow(smoothstep(.38,1.08,y),1.5)); vec3 c=mix(dk,mix(uLt[0],uLt[1],smoothstep(.1,1.05,y)),uL);
  for(int i=0;i<5;i++){ if(uC[i].a<=.001) continue; vec2 q=p-uR[i].xy; float d=length(q),a; if(uT[i].x<.5){ float e=(d-uR[i].z)/uR[i].w; a=exp(-e*e); } else a=1.-smoothstep(uR[i].z-uR[i].w,uR[i].z+uR[i].w,d);
    float g=clamp(.5+.5*(q.y*uT[i].z+q.x*uT[i].w)/(uR[i].z+1.),0.,1.); c=mix(c,uC[i].rgb*mix(1.,uT[i].y,g),a*uC[i].a); }
  c*=1.-.22*pow(length(v-.5)*1.25,3.)*(1.-uL);
  vec4 b=texture2D(tBack,v); c=b.rgb+c*(1.-b.a);
  if(u3D>.5){ vec4 s=texture2D(t3D,v); float a=clamp(s.a,0.,1.); c=(a>.0001?toS(s.rgb/a)*a:toS(s.rgb))+c*(1.-a); }
  vec4 f=texture2D(tFront,v); c=f.rgb+c*(1.-f.a); vec3 bl=(texture2D(tB1,v).rgb*.75+texture2D(tB2,v).rgb*.95+texture2D(tGlow,v).rgb*.55)*uBloom;
  gl_FragColor=vec4(1.-(1.-clamp(c,0.,1.))*(1.-clamp(bl,0.,1.)),1.); }`;
const brightFS = `${HEAD} uniform sampler2D tGlow,t3D; uniform float u3D,uTh; void main(){ vec3 g=texture2D(tGlow,v).rgb; if(u3D>.5){ vec3 c=toS(texture2D(t3D,v).rgb); g+=c*smoothstep(uTh,uTh+.18,max(c.r,max(c.g,c.b)))*.26; } gl_FragColor=vec4(g,1.); }`;
const blurFS = `${HEAD} uniform sampler2D tex; uniform vec2 d; void main(){ vec3 c=texture2D(tex,v).rgb*.1633; ${[.1531, .1225, .0918, .051].map((w, i) => `c+=(texture2D(tex,v+d*${i + 1}.).rgb+texture2D(tex,v-d*${i + 1}.).rgb)*${w};`).join('')} gl_FragColor=vec4(c,1.); }`;
const mixFS = (W, H) => `${HEAD} uniform sampler2D tA,tB; uniform int uMode; uniform vec4 uRect,uXA,uXB,uCut; uniform float uRad,uRot,uFit,uIn,uRim,uSh,uFlashA,uCutG; uniform vec3 uRimC,uFlash,uCutC;
uniform vec3 uP[14]; uniform float uK,uBar,uBarA,uBarH,uBarR,uHA,uHL,uGlow; uniform vec3 uCore,uEdge,uHalo;
const vec2 S=vec2(${f1(W)},${f1(H)}); const vec2 M=vec2(${f1(W / 2)},${f1(H / 2)});
vec2 turn(vec2 q,float a){ float s=sin(-a),k=cos(-a); return mat2(k,s,-s,k)*q; }
vec2 cam(vec2 p,vec4 x){ return turn(p-M-x.xy,x.w)/x.z+M; } vec2 tx(vec2 p){ return vec2(p.x/S.x,1.-p.y/S.y); }
float box(vec2 q,vec2 b,float r){ vec2 d=abs(q)-b+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
void main(){ vec2 p0=vec2(v.x,1.-v.y)*S,p=p0; float gap=0.;
  if(uCutG>.01||abs(uCut.w)>.01){ vec2 n=vec2(cos(uCut.z),sin(uCut.z)),t=vec2(-n.y,n.x); float sd=dot(p0-uCut.xy,n); gap=1.-smoothstep(uCutG-.8,uCutG+.8,abs(sd)); p=p0-(sd>0.?1.:-1.)*(n*uCutG+t*uCut.w); }
  vec3 c=texture2D(tA,tx(cam(p,uXA))).rgb;
  if(uMode>0&&uMode<4){ vec2 q=turn(p-uRect.xy,uRot),pb=p; float d; if(uMode==1) d=length(q)-uRect.z; else if(uMode==3){ float k=clamp((p.x-uRect.x)*sign(uRect.z)/abs(uRect.z),0.,1.); d=((p.x-uRect.x)*sign(uRect.z)<0.)?1e3:abs(p.y-uRect.y)-uRect.w*pow(k*k*(3.-2.*k),1.55); } else { d=box(q,uRect.zw*.5,uRad); if(uFit>.001) pb=q/uFit+M; }
    if(uSh>.001) c*=1.-uSh*.55*exp(-max(d,0.)/60.)*step(0.,d); c=mix(c,texture2D(tB,tx(cam(pb,uXB))).rgb,(1.-smoothstep(-.8,.8,d))*uIn); c=1.-(1.-c)*(1.-clamp(uRimC*(exp(-abs(d)/3.)*.9+exp(-abs(d)/26.)*.4)*uRim,0.,1.)); }
  c=mix(c,uFlash,uFlashA); c=mix(c,uMode==4?texture2D(tB,tx(p0)).rgb:uCutC,gap);
  if(uHA>.001){ float d=length(p0-uP[0].xy)-uP[0].z; for(int i=0;i<13;i++){ if(uP[i+1].z<=.01) break; vec2 a=p0-uP[i].xy,b=uP[i+1].xy-uP[i].xy; float h=clamp(dot(a,b)/(dot(b,b)+1e-3),0.,1.); d=smin(d,length(a-b*h)-mix(uP[i].z,uP[i+1].z,h),uK*.25); }
    if(uBar>.001){ vec2 q=turn(p0-uP[0].xy,uBarA); q.y-=clamp(q.y,-uBarH,uBarH); d=mix(d,length(q)-uBarR,uBar); }
    float a=1.-smoothstep(-.9,.9,d); vec3 body=mix(uEdge,uCore,clamp(smoothstep(0.,-uGlow*.28-2.,d)+(p0.x-uP[0].x)/(uGlow*3.)*.35*uHL,0.,1.)); float g=exp(-max(d,0.)/(uGlow*.32))*.62+exp(-max(d,0.)/(uGlow*1.5))*.34;
    vec3 lit=1.-(1.-c)*(1.-clamp(uHalo*g*uHA,0.,1.)),shd=c*(1.-uHA*.16*exp(-max(d,0.)/(uGlow*.55))); c=mix(mix(lit,shd,uHL),body,a*uHA); }
  gl_FragColor=vec4(c,1.); }`;
const copyFS = `${HEAD} uniform sampler2D tex; uniform float k; void main(){ gl_FragColor=vec4(texture2D(tex,v).rgb*k,1.); }`;
const outFS = `${HEAD} uniform sampler2D tex; uniform float uSeed,uGrain; float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); } void main(){ vec3 c=texture2D(tex,v).rgb; float n=h(gl_FragCoord.xy+uSeed*61.7)+h(gl_FragCoord.xy*1.37+uSeed*17.3+91.)-1.; gl_FragColor=vec4(clamp(c+n*uGrain*mix(1.,.55,dot(c,vec3(.3,.59,.11))),0.,1.),1.); }`;

export class Film {
  /** { width, height, fps, duration, palette, timeline(t), light(t), blur(t), fonts, setup(film), warp?, shutter?, grain? } */
  constructor(o) { Object.assign(this, { width: 1920, height: 1080, fps: 30, shutter: .62, grain: .022 }, o); }
  async init(scale) {
    const { width: W, height: H } = this; this.s = scale; const cw = this.cw = Math.round(W * scale / 2) * 2, ch = this.ch = Math.round(H * scale / 2) * 2;
    const R = this.R = new THREE.WebGLRenderer({ antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); R.setPixelRatio(1); R.setSize(cw, ch, false); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.autoClear = false; R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    this.out = document.createElement('canvas'); this.out.width = cw; this.out.height = ch; this.out.g = this.out.getContext('2d', { willReadFrequently: true });
    const layer = (k = 1) => { const c = document.createElement('canvas'); c.width = Math.round(cw * k); c.height = Math.round(ch * k); c.g = c.getContext('2d'); c.k = k; const t = c.t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = true; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; return c; };
    this.back = layer(); this.front = layer(); this.glow = layer(.5);
    const rt = (w, h, x = {}) => new THREE.WebGLRenderTarget(Math.max(2, Math.round(w)), Math.max(2, Math.round(h)), { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...x });
    this.r3 = rt(cw, ch, { depthBuffer: true, samples: 4 }); this.rA = rt(cw, ch); this.rB = rt(cw, ch); this.rM = rt(cw, ch); this.sum = rt(cw, ch, { type: THREE.FloatType }); this.b1 = [0, 1].map(() => rt(cw / 4, ch / 4)); this.b2 = [0, 1].map(() => rt(cw / 12, ch / 12));
    const v4 = n => Array.from({ length: n }, () => new THREE.Vector4()), v3 = n => Array.from({ length: n }, () => new THREE.Vector3()), V3 = () => new THREE.Vector3(), V4 = (...a) => new THREE.Vector4(...a);
    const mat = (fs, u, x) => { const m = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }])), depthTest: false, depthWrite: false, ...x }); m.u = m.uniforms; return m; };
    this.mW = mat(worldFS(W, H), { uL: 0, uDk: v3(3), uLt: v3(2), uR: v4(5), uC: v4(5), uT: v4(5), tBack: this.back.t, tFront: this.front.t, tGlow: this.glow.t, t3D: this.r3.texture, tB1: this.b1[0].texture, tB2: this.b2[0].texture, u3D: 0, uBloom: 1 });
    this.mBr = mat(brightFS, { tGlow: this.glow.t, t3D: this.r3.texture, u3D: 0, uTh: .86 }); this.mBl = mat(blurFS, { tex: null, d: new THREE.Vector2() });
    this.mM = mat(mixFS(W, H), { tA: this.rA.texture, tB: this.rB.texture, uMode: 0, uRect: V4(), uRad: 0, uRot: 0, uFit: 0, uIn: 1, uRim: 0, uSh: 0, uRimC: V3(), uXA: V4(0, 0, 1, 0), uXB: V4(0, 0, 1, 0), uFlash: V3(), uFlashA: 0, uCut: V4(), uCutG: 0, uCutC: V3(), uP: v3(14), uK: 20, uBar: 0, uBarA: 0, uBarH: 100, uBarR: 6, uHA: 0, uHL: 0, uGlow: 40, uCore: V3(), uEdge: V3(), uHalo: V3() });
    this.mAdd = mat(copyFS, { tex: this.rM.texture, k: 1 }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, transparent: true }); this.mOut = mat(outFS, { tex: this.sum.texture, uSeed: 0, uGrain: this.grain });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.quad); this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.env = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; await this.setup?.(this);
  }
  pass(m, to) { this.quad.material = m; this.R.setRenderTarget(to); this.R.render(this.qs, this.qc); }
  soften([a, b], spread) { const u = this.mBl.u; u.tex.value = a.texture; u.d.value.set(spread / a.width, 0); this.pass(this.mBl, b); u.tex.value = b.texture; u.d.value.set(0, spread / a.height); this.pass(this.mBl, a); }
  world(w, t, to) {
    const R = this.R, P = this.palette; for (const c of [this.back, this.front, this.glow]) { const g = c.g, k = this.s * c.k; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); g.setTransform(k, 0, 0, k, 0, 0); }
    if (w.cam) w.update?.(t); const a = { b: this.back.g, f: this.front.g, G: this.glow.g, S: this.s, W: this.width, H: this.height, P, film: this }; w.back?.(a, t); w.front?.(a, t); for (const c of [this.back, this.front, this.glow]) c.t.needsUpdate = true;
    const u = this.mW.u, bg = w.bg(t, P); u.uL.value = bg.light ?? 0; (bg.dark ?? P.bgDark).forEach((c, i) => u.uDk.value[i].set(...rgb(c))); (bg.pale ?? P.bgLight).forEach((c, i) => u.uLt.value[i].set(...rgb(c)));
    for (let i = 0; i < 5; i++) { const r = bg.rings?.[i]; if (!r || !(r.a > .001)) { u.uC.value[i].set(0, 0, 0, 0); continue; } u.uR.value[i].set(r.x, r.y, r.r, r.w); u.uC.value[i].set(...rgb(r.c), r.a); u.uT.value[i].set(r.disc ? 1 : 0, r.k ?? 1, r.gy ?? 0, r.gx ?? 0); }
    const d3 = !!w.cam && (w.show?.(t) ?? true); u.u3D.value = d3 ? 1 : 0; u.uBloom.value = bg.bloom ?? (bg.light ? 0 : .9); if (d3) { R.setRenderTarget(this.r3); R.setClearColor(0, 0); R.clear(true, true, true); R.render(w.scene, w.cam); }
    this.mBr.u.u3D.value = d3 && !bg.light ? 1 : 0; this.pass(this.mBr, this.b1[0]); this.soften(this.b1, 1.6); this.mBl.u.tex.value = this.b1[0].texture; this.mBl.u.d.value.set(2 / this.b1[0].width, 0); this.pass(this.mBl, this.b2[0]); this.soften(this.b2, 1.5); this.pass(this.mW, to);
  }
  sample(t, k) {
    const c = this.timeline(t), u = this.mM.u, P = this.palette; this.world(c.A, t, this.rA); if (c.B) this.world(c.B, t, this.rB); const m = (typeof c.mask === 'function' ? c.mask(t) : c.mask) ?? {};
    u.uMode.value = c.B ? { circle: 1, rect: 2, zip: 3, part: 4 }[m.type ?? 'rect'] : 0; if (c.B) { m.type === 'circle' ? u.uRect.value.set(m.x, m.y, m.r, 0) : u.uRect.value.set(m.x ?? 0, m.y ?? 0, m.w ?? 0, m.h ?? 0); u.uRad.value = m.rad ?? 0; u.uRot.value = m.rot ?? 0; u.uFit.value = m.fit === 'width' ? m.w / this.width : m.fit ? Math.max(m.w / this.width, m.h / this.height) : 0; u.uIn.value = m.a ?? 1; u.uRim.value = m.rim ?? 0; u.uSh.value = m.shadow ?? 0; u.uRimC.value.set(...rgb(m.rimC ?? P.warm)); }
    u.uXA.value.set(...(c.moveA ?? [0, 0, 1, 0])); u.uXB.value.set(...(c.moveB ?? [0, 0, 1, 0])); u.uFlashA.value = c.flash ?? 0; u.uFlash.value.set(...rgb(c.flashC ?? P.white)); const cu = c.cut; u.uCutG.value = cu?.gap ?? 0; u.uCut.value.set(cu?.x ?? 0, cu?.y ?? 0, cu?.angle ?? 0, cu?.slide ?? 0); u.uCutC.value.set(...rgb(cu?.c ?? P.deep));
    const h = this.light?.(t); u.uHA.value = h?.a ?? 0; if (h?.a > 0) { for (let i = 0; i < 14; i++) { const q = h.pts[i]; q ? u.uP.value[i].set(...q) : u.uP.value[i].set(0, 0, 0); } u.uK.value = Math.max(4, h.r * .9); u.uGlow.value = h.glow ?? h.r * 1.8 + 16; u.uBar.value = h.bar ?? 0; u.uBarA.value = h.angle ?? 0; u.uBarH.value = h.barH ?? 150; u.uBarR.value = h.barR ?? 7; u.uHL.value = h.onLight ?? 0; const L = h.onLight; u.uCore.value.set(...rgb(h.core ?? (L ? P.accent : P.white))); u.uEdge.value.set(...rgb(h.edge ?? (L ? P.dark : P.warm))); u.uHalo.value.set(...rgb(h.halo ?? P.haze)); }
    this.pass(this.mM, this.rM); this.mAdd.u.k.value = k; this.pass(this.mAdd, this.sum);
  }
  render(t) {
    const w = this.warp ?? (x => x), n = Math.max(1, Math.round((this.blur?.(w(t)) ?? 5) * (this.s < .5 ? .5 : 1))), R = this.R, sh = this.shutter / this.fps; R.setRenderTarget(this.sum); R.setClearColor(0, 1); R.clear();
    for (let i = 0; i < n; i++) this.sample(w(clamp(t + ((i + .5) / n - .5) * (n > 1 ? sh : 0), 0, this.duration - 1e-4)), 1 / n); this.mOut.u.uSeed.value = Math.round(t * this.fps) % 97; this.pass(this.mOut, null); this.out.g.drawImage(R.domElement, 0, 0); return this.out;
  }
}
