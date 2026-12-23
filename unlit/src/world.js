import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import actorsGLB from '../assets/actors.glb';
import { R } from './level.js';

// The current map decides where (s, y, z) is in the real 3D world.
let AT = (s) => ({ x: s, z: 0, th: 0 });
export const useMap = (m) => { AT = m.at; };
export const headingAt = (s) => AT(s).th;
export const place = (s, y, z = 0, out = new THREE.Vector3()) => { const f = AT(s); return out.set(f.x + z * Math.sin(f.th), y, f.z + z * Math.cos(f.th)); };

const parse = (u8) => new Promise((ok, no) => new GLTFLoader().parse(u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength), '', (g) => ok(g.scene), no));
export const paint = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
paint.color.setScalar(1.55);

export async function loadActors() {
  const a = await parse(actorsGLB), actors = {};
  a.traverse((o) => { if (o.isMesh) { o.material = paint; o.castShadow = o.receiveShadow = true; actors[o.name] = o; } });
  return actors;
}
export async function loadWorld(glb) {
  const w = await parse(glb);
  w.traverse((o) => { if (o.isMesh) { o.material = paint; o.receiveShadow = true; o.castShadow = !/^(Far|Beach|Land|Wall|Glacier)/.test(o.name); } });
  return w;
}

const KEYS = ['fog', 'top', 'key', 'amb', 'gnd'];
export function moodAt(moods, v, out) {
  let i = 0; while (i < moods.length - 2 && v > moods[i + 1].at) i++;
  const a = moods[i], b = moods[i + 1], t = THREE.MathUtils.smoothstep(v, a.at, b.at);
  for (const m of [a, b]) m.c ||= Object.fromEntries(KEYS.map((k) => [k, new THREE.Color(m[k])]));
  for (const k of KEYS) (out[k] ||= new THREE.Color()).lerpColors(a.c[k], b.c[k], t);
  for (const k of ['ki', 'ai', 'den', 'star', 'glow', 'aur', 'snow']) out[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * t;
  return out;
}

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;
const END = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;

export function makeSky() {
  const u = { fog: { value: new THREE.Color() }, top: { value: new THREE.Color() }, star: { value: 0 }, glow: { value: 0 }, time: { value: 0 }, sunA: { value: 0 }, aur: { value: 0 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(800, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: u,
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 fog,top;uniform float star,glow,time,sunA,aur;${NOISE}
      void main(){vec3 n=normalize(d);float h=n.y;vec3 col=mix(fog,top,smoothstep(.02,.55,h));
      float a=atan(n.x,n.z);float da=abs(atan(sin(a-sunA),cos(a-sunA)));col+=vec3(1.,.5,.25)*glow*exp(-da*da*1.3)*exp(-max(h,0.)*7.)*.55;
      float cl=fbm(vec2(a*3.+time*.004,h*9.))*smoothstep(.0,.12,h)*smoothstep(.6,.15,h);col=mix(col,mix(fog,vec3(1.),.12),cl*.35*(1.-star*.7));
      vec2 g=vec2(a*70.,asin(clamp(h,-1.,1.))*70.);vec2 id=floor(g);float r=h21(id);vec2 f=fract(g)-.5-(vec2(h21(id+3.),h21(id+9.))-.5)*.6;
      float s=step(.93,r)*smoothstep(.13*r,.0,length(f*vec2(max(.2,cos(h*1.4)),1.)))*(.55+.45*sin(time*(1.+r*2.)+r*90.));col+=s*star*smoothstep(.04,.3,h)*vec3(.8,.88,1.);
      if(aur>.01)for(int i=0;i<2;i++){float j=float(i);float w=.13+.12*j+.05*sin(a*2.3+time*.06+j*2.)+.16*(fbm(vec2(a*2.2+time*.02,3.+j*9.))-.5);float v=h-w;float c=smoothstep(-.012,.02,v)*exp(-max(v,0.)*(8.-3.*j));float ray=.35+.9*fbm(vec2(a*24.+time*.14+j*5.,h*1.4));
        col+=aur*c*ray*mix(vec3(.08,.72,.42),vec3(.36,.22,.74),smoothstep(.0,.24,v))*(.62-.22*j);}
      gl_FragColor=vec4(col,1.);${END}}`,
  }));
  m.frustumCulled = false; m.renderOrder = -10; return { mesh: m, u };
}

export function makeSea() {
  const u = { fog: { value: new THREE.Color() }, top: { value: new THREE.Color() }, den: { value: 0.01 }, time: { value: 0 }, beam: { value: 0 }, beamA: { value: 0 } };
  const g = new THREE.RingGeometry(R + 1.5, 720, 160, 70); g.rotateX(-Math.PI / 2);
  { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), t = (r - R - 1.5) / (720 - R - 1.5), k = (R + 1.5 + (720 - R - 1.5) * t * t * t) / r; p.setX(i, x * k); p.setZ(i, z * k); } }
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: u, transparent: true,
    vertexShader: `uniform float time;varying vec3 w;void main(){vec3 p=position;float r=length(p.xz);float k=smoothstep(18.,40.,r)*smoothstep(400.,90.,r);
      p.y=-.52+.07*sin(time*.75)*sin(time*.21)*2.+k*(.35*sin(p.x*.16+time*.7)+.28*sin(p.z*.21-time*.55+p.x*.05)+.12*sin(p.x*.6+p.z*.5+time*1.3));w=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: `varying vec3 w;uniform vec3 fog,top;uniform float den,time,beam,beamA;${NOISE}
      void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));if(n.y<0.)n=-n;vec2 q=w.xz;float rip=fbm(q*.8+time*.18)-.5;n=normalize(n+vec3(rip*.5,0.,(fbm(q*.8-time*.15+9.)-.5)*.5));
      vec3 v=normalize(cameraPosition-w);float fr=pow(1.-max(dot(v,n),0.),4.);vec3 deep=mix(vec3(.018,.045,.06),top*.25,.35);vec3 col=mix(deep,mix(fog,top,.35),clamp(fr*.9+.08,0.,1.));
      float r=length(q);float edge=r-(${(R + 5.1).toFixed(1)}+1.1*sin(time*.75)*sin(time*.21)+1.6*(vn(q*.35)-.5));float foam=smoothstep(1.3,.0,abs(edge-.4))*smoothstep(.35,.62,fbm(q*2.1+time*.12));
      foam+=.5*smoothstep(.62,.8,fbm(q*.35+vec2(time*.1,0.)))*smoothstep(50.,20.,r)*step(.0,edge);col=mix(col,mix(fog,vec3(.9),.5),clamp(foam,0.,1.)*.75);
      float a=atan(q.x,q.y);float da=abs(atan(sin(a-beamA),cos(a-beamA)));float db=abs(atan(sin(a-beamA-3.14159),cos(a-beamA-3.14159)));col+=beam*vec3(1.,.85,.55)*.5*exp(-min(da,db)*min(da,db)*160.)*smoothstep(20.,60.,r)*smoothstep(600.,120.,r)*(.6+rip);
      float d=length(cameraPosition-w);float f=1.-exp(-den*den*d*d);col=mix(col,fog,f);gl_FragColor=vec4(col,smoothstep(-1.2,.3,edge));${END}}`,
  }));
  m.frustumCulled = false; return { mesh: m, u };
}

// Open water for map 2: a calm sea, plus a river that follows the path and visibly runs.
export function makeWaters(waterY, s0, s1) {
  const u = { fog: { value: new THREE.Color() }, top: { value: new THREE.Color() }, key: { value: new THREE.Color() }, den: { value: 0.01 }, time: { value: 0 } };
  const vert = (body) => `uniform float time;varying vec3 w;varying vec2 q;void main(){vec3 p=position;${body}w=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
  const frag = (river) => `varying vec3 w;varying vec2 q;uniform vec3 fog,top,key;uniform float den,time;${NOISE}
    void main(){float r1=${river ? 'fbm(vec2(q.x*.55+time*2.6,q.y*1.7))' : 'fbm(w.xz*.55+time*.14)'}-.5,r2=${river ? 'fbm(vec2(q.x*.7+time*3.1,q.y*2.1+7.))' : 'fbm(w.zx*.5-time*.11+5.)'}-.5;
    vec3 n=normalize(vec3(r1*.42,1.,r2*.42));vec3 v=normalize(cameraPosition-w);float fr=pow(1.-max(dot(v,n),0.),3.);
    vec3 col=mix(mix(vec3(.03,.10,.12),top*.35,.45),mix(fog,top,.45),clamp(fr*.95+.12,0.,1.));col+=key*pow(max(0.,r1+r2),3.)*2.2;
    ${river ? 'float ed=smoothstep(2.6,4.6,abs(q.y+.4));float fo=smoothstep(.56,.74,fbm(vec2(q.x*.42+time*2.2,q.y*2.6+3.)))*smoothstep(64.,80.,q.x)*.55+ed*smoothstep(.4,.62,fbm(vec2(q.x*1.3+time*2.4,q.y*2.)))*.6;col=mix(col,mix(fog,vec3(1.),.6),clamp(fo,0.,1.));' : 'float fo=smoothstep(.66,.8,fbm(w.xz*.3+vec2(time*.06,-time*.04)))*.28;col=mix(col,mix(fog,vec3(1.),.5),fo);'}
    float d=length(cameraPosition-w);col=mix(col,fog,1.-exp(-den*den*d*d));gl_FragColor=vec4(col,${river ? 'smoothstep(61.,68.,q.x)*.93' : '.94'});${END}}`;
  const grp = new THREE.Group();
  const sea = new THREE.Mesh(new THREE.CircleGeometry(1100, 96).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: u, transparent: true, vertexShader: vert('q=vec2(0.);'), fragmentShader: frag(false) }));
  const pos = [], uv = [], idx = [], zs = [-6.4, -4.4, -2, 0, 2, 3.6, 5.2]; let n = 0; const p = new THREE.Vector3();
  for (let s = s0; s <= s1 + 0.01; s += 1) { for (const z of zs) { place(s, waterY(s) + 0.03, z, p); pos.push(p.x, p.y, p.z); uv.push(s, z); } if (n) for (let k = 0; k < zs.length - 1; k++) { const a = (n - 1) * zs.length + k, b = n * zs.length + k; idx.push(a, a + 1, b + 1, a, b + 1, b); } n++; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const river = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, side: THREE.DoubleSide, vertexShader: vert('q=uv;p.y+=.05*sin(uv.x*1.1+time*5.)*sin(uv.y*1.3+time);'), fragmentShader: frag(true) }));
  sea.renderOrder = -6; river.renderOrder = -5; sea.frustumCulled = river.frustumCulled = false; grp.add(sea, river); return { group: grp, u };
}

// a sea of cloud that you climb through and then look down on
export function makeClouds() {
  const u = { col: { value: new THREE.Color() }, fog: { value: new THREE.Color() }, a: { value: 0 }, time: { value: 0 } };
  const m = new THREE.Mesh(new THREE.CircleGeometry(700, 90).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `varying vec3 w;uniform vec3 col,fog;uniform float a,time;${NOISE}
      void main(){vec2 q=w.xz;float n=fbm(q*.022+time*.008);float m=fbm(q*.06-time*.012);float k=smoothstep(.28,.62,n*.7+m*.4);float r=length(q);
      vec3 c=mix(fog*.55,mix(col,vec3(1.),.12),n*.7+m*.45);c=mix(c,fog,smoothstep(120.,620.,r));gl_FragColor=vec4(c,a*mix(k*.93,1.,smoothstep(80.,400.,r))*smoothstep(13.5,24.,r));${END}}`,
  }));
  m.position.y = 41; m.frustumCulled = false; return { mesh: m, u };
}

// falling snow: a box of flakes that always surrounds the camera
export function makeSnow() {
  const N = 900, u = { time: { value: 0 }, amt: { value: 0 }, cam: { value: new THREE.Vector3() }, px: { value: 600 } }, p = new Float32Array(N * 3), r = new Float32Array(N);
  for (let i = 0; i < N; i++) { p[i * 3] = Math.random() * 34; p[i * 3 + 1] = Math.random() * 24; p[i * 3 + 2] = Math.random() * 30; r[i] = Math.random(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('rand', new THREE.BufferAttribute(r, 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false,
    vertexShader: `uniform float time,amt,px;uniform vec3 cam;attribute float rand;varying float o;void main(){vec3 b=vec3(34.,24.,30.),h=b*.5;float f=1.2+rand*1.5;
      vec3 w=position+vec3(-time*(1.1+2.2*amt)*(.7+rand*.6)+sin(time*(.6+rand)+rand*40.)*.5,-time*f,sin(time*.5+rand*20.)*.4);w=mod(w-cam+h,b)-h+cam;vec4 q=viewMatrix*vec4(w,1.);
      gl_PointSize=px*(.035+.05*rand)/max(1.5,-q.z);o=step(rand*rand,amt)*smoothstep(1.5,4.,-q.z)*.75;gl_Position=projectionMatrix*q;}`,
    fragmentShader: `varying float o;void main(){float d=length(gl_PointCoord-.5);float a=o*smoothstep(.5,.15,d);if(a<.01)discard;gl_FragColor=vec4(vec3(.92,.95,1.),a);${END}}`,
  }));
  m.frustumCulled = false; m.renderOrder = 5; return { mesh: m, u };
}

export function softSprite(inner = 'rgba(255,255,255,1)', mid = 'rgba(255,255,255,.35)') {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, inner); g.addColorStop(0.35, mid); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function makeBeam() {
  const g = new THREE.Group(), u = { a: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: 'varying float t;varying vec3 n,v;void main(){t=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader: `varying float t;varying vec3 n,v;uniform float a;void main(){float e=pow(abs(dot(normalize(n),normalize(v))),2.6);gl_FragColor=vec4(vec3(1.,.8,.48)*a*e*pow(t,2.6)*.13,1.);${END}}` });
  for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 15, 260, 40, 1, true), mat); m.rotation.x = -Math.PI / 2 * s; m.position.z = 130 * s; m.frustumCulled = false; g.add(m); }
  return { group: g, u };
}
