// A small WebGL2 renderer: one big instanced sprite batch, a floor you can stamp marks onto,
// a light map, bloom, and a final pass with shockwaves and colour fringing.
const VS = `#version 300 es
layout(location=0) in vec2 q;layout(location=1) in vec4 a;layout(location=2) in vec4 b;layout(location=3) in vec4 u;layout(location=4) in vec4 c;
uniform vec4 cam;uniform vec3 rot;out vec2 uv;out vec4 col;out vec2 fx;
void main(){vec2 p=(q-.5)*a.zw;float s=sin(b.x),k=cos(b.x);p=vec2(p.x*k-p.y*s,p.x*s+p.y*k)+a.xy-cam.xy;p=vec2(p.x*rot.y-p.y*rot.x,p.x*rot.x+p.y*rot.y);
gl_Position=vec4(p*cam.zw,0.,1.);uv=mix(u.xy,u.zw,q);col=c;fx=b.yz;}`;
const FS = `#version 300 es
precision mediump float;in vec2 uv;in vec4 col;in vec2 fx;uniform sampler2D t;out vec4 o;
void main(){vec4 s=texture(t,uv);vec3 rgb=mix(s.rgb*col.rgb,vec3(s.a),fx.y);o=vec4(rgb,s.a*(1.-fx.x))*col.a;}`;
const FULL = `#version 300 es
in vec2 q;out vec2 uv;void main(){uv=q;gl_Position=vec4(q*2.-1.,0.,1.);}`;
const FLOOR = `#version 300 es
in vec2 q;uniform vec4 cam;uniform vec3 rot;uniform vec2 size;out vec2 uv;
void main(){vec2 p=q*size-cam.xy;p=vec2(p.x*rot.y-p.y*rot.x,p.x*rot.x+p.y*rot.y);uv=q;gl_Position=vec4(p*cam.zw,0.,1.);}`;
const COPY = `#version 300 es
precision mediump float;in vec2 uv;uniform sampler2D t;out vec4 o;void main(){o=texture(t,uv);}`;
const BRIGHT = `#version 300 es
precision mediump float;in vec2 uv;uniform sampler2D t,l;out vec4 o;void main(){vec3 c=texture(t,uv).rgb*min(texture(l,uv).rgb*2.,vec3(1.25));float m=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.8,1.15,m),1.);}`;
const BLUR = `#version 300 es
precision mediump float;in vec2 uv;uniform sampler2D t;uniform vec2 d;out vec4 o;
void main(){vec3 c=texture(t,uv).rgb*.227;c+=(texture(t,uv+d*1.38).rgb+texture(t,uv-d*1.38).rgb)*.316;c+=(texture(t,uv+d*3.23).rgb+texture(t,uv-d*3.23).rgb)*.07;o=vec4(c,1.);}`;
const FINAL = `#version 300 es
precision highp float;in vec2 uv;uniform sampler2D t,l,b,b2;uniform vec4 sh[8];uniform float asp,fringe,hurt,gray,bloom;uniform vec4 flash;out vec4 o;
void main(){vec2 p=uv,off=vec2(0.);
for(int i=0;i<8;i++){vec4 s=sh[i];if(s.w<=0.)continue;vec2 d=(uv-s.xy)*vec2(asp,1.);float r=length(d),k=(r-s.z)/.055;off-=(d/max(r,.001))/vec2(asp,1.)*exp(-k*k)*s.w;}
p+=off;vec2 cc=uv-.5;float f=fringe+length(off)*.5;vec2 ca=cc*f;
vec3 c=vec3(texture(t,p+ca).r,texture(t,p).g,texture(t,p-ca).b);
vec3 li=min(texture(l,p).rgb*2.,vec3(1.3));c*=li;
c+=(texture(b,p).rgb*.65+texture(b2,p).rgb*.75)*bloom;
float v=dot(cc*vec2(1.,.92),cc);c*=1.-v*.75;c=mix(c,vec3(.85,.08,.1),clamp(hurt*(v*3.2-.12),0.,.75));
c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(.86,.93,1.12),gray);c=mix(c,flash.rgb,flash.a);
c=c/(1.+max(vec3(0.),c-.85)*.55);o=vec4(c,1.);}`;

const MAX = 14000;
export class Renderer {
  constructor(canvas, atlas) {
    const gl = (this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })); if (!gl) throw new Error('this browser has no WebGL 2');
    this.canvas = canvas; this.uv = atlas.uv; this.n = 0; this.drawn = 0; this.shocks = [];
    const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
    this.sp = prog(VS, FS); this.fl = prog(FLOOR, COPY); this.br = prog(FULL, BRIGHT); this.bl = prog(FULL, BLUR); this.fin = prog(FULL, FINAL);
    const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    this.vq = gl.createVertexArray(); gl.bindVertexArray(this.vq); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.vs = gl.createVertexArray(); gl.bindVertexArray(this.vs); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.ib);
    // a: x y w h | b: rot add white - | u: uv | c: rgba   (15 floats a row)
    this.data = new Float32Array(MAX * 15); gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    [[1, 4, 0], [2, 3, 4], [3, 4, 7], [4, 4, 11]].forEach(([l, s, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 60, o * 4); gl.vertexAttribDivisor(l, 1); });
    this.atlas = this.tex(atlas.canvas, true); this.floor = null; this.size = [1, 1]; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.resize();
  }
  tex(src, mip, w, h) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); return t; }
  target(w, h, t) { const gl = this.gl; t ||= this.tex(null, false, w, h); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { f, t, w, h }; }
  free(x) { if (x) { this.gl.deleteFramebuffer(x.f); this.gl.deleteTexture(x.t); } }
  resize() {
    const d = Math.min(devicePixelRatio || 1, 1.5), w = Math.max(2, Math.round(innerWidth * d)), h = Math.max(2, Math.round(innerHeight * d)); this.canvas.width = w; this.canvas.height = h;
    for (const k of ['scene', 'light', 'b1', 'b2', 'b3', 'b4']) this.free(this[k]); const q = (n) => [Math.max(2, (w / n) | 0), Math.max(2, (h / n) | 0)];
    this.scene = this.target(w, h); this.light = this.target(...q(6)); this.b1 = this.target(...q(4)); this.b2 = this.target(...q(4)); this.b3 = this.target(...q(12)); this.b4 = this.target(...q(12));
  }
  setFloor(canvas) { this.free(this.floor); const w = canvas.width, h = canvas.height; this.floor = this.target(w, h, this.tex(canvas)); }
  view(x, y, zoom, rot, W, H) { this.cam = [x, y, (2 * zoom) / W, (-2 * zoom) / H]; this.rot = [Math.sin(rot), Math.cos(rot), 0]; }
  put(name, x, y, w, h, rot = 0, r = 1, g = 1, b = 1, a = 1, add = 0, white = 0) {
    const u = this.uv[name]; if (!u) { if (!this.miss?.[name]) { (this.miss ||= {})[name] = 1; console.warn('no sprite ' + name); } return; } if (this.n >= MAX) this.flush();
    const d = this.data; let i = this.n++ * 15; d[i++] = x; d[i++] = y; d[i++] = w; d[i++] = h; d[i++] = rot; d[i++] = add; d[i++] = white; d[i++] = u[0]; d[i++] = u[1]; d[i++] = u[2]; d[i++] = u[3]; d[i++] = r; d[i++] = g; d[i++] = b; d[i] = a;
  }
  // draw a named sprite at its own size, scaled
  spr(name, x, y, sx = 1, sy = sx, rot = 0, a = 1, white = 0, r = 1, g = 1, b = 1, add = 0) { const u = this.uv[name]; if (u) this.put(name, x, y, u[4] * sx, u[5] * sy, rot, r, g, b, a, add, white); else this.put(name); }
  flush(cam = this.cam, rot = this.rot) {
    if (!this.n) return; const gl = this.gl; gl.useProgram(this.sp.p); gl.uniform4fv(this.sp.u.cam, cam); gl.uniform3fv(this.sp.u.rot, rot); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.atlas); gl.uniform1i(this.sp.u.t, 0);
    gl.bindVertexArray(this.vs); gl.bindBuffer(gl.ARRAY_BUFFER, this.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data, 0, this.n * 15); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n); this.drawn += this.n; this.n = 0;
  }
  into(t) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null); gl.viewport(0, 0, t ? t.w : this.canvas.width, t ? t.h : this.canvas.height); }
  // stamp whatever fn draws onto the floor for good
  stamp(fn, W, H) { if (!this.floor) return; this.into(this.floor); fn(); this.flush([W / 2, H / 2, 2 / W, 2 / H], [0, 1, 0]); }
  begin(r, g, b) { this.drawn = 0; const gl = this.gl; this.into(this.scene); gl.clearColor(r, g, b, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
  drawFloor(W, H) { const gl = this.gl; gl.useProgram(this.fl.p); gl.uniform4fv(this.fl.u.cam, this.cam); gl.uniform3fv(this.fl.u.rot, this.rot); gl.uniform2f(this.fl.u.size, W, H); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.floor.t); gl.uniform1i(this.fl.u.t, 0); gl.bindVertexArray(this.vq); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  lights(amb, fn) { this.flush(); const gl = this.gl; this.into(this.light); gl.clearColor(amb[0] / 2, amb[1] / 2, amb[2] / 2, 1); gl.clear(gl.COLOR_BUFFER_BIT); fn(); this.flush(); }
  pass(p, out, tex, set) { const gl = this.gl; this.into(out); gl.useProgram(p.p); tex.forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.uniform1i(p.u[n], i); }); set?.(p.u); gl.bindVertexArray(this.vq); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  end({ fringe = 0, hurt = 0, gray = 0, flash = [0, 0, 0, 0], shocks = [], bloom = 1 }) {
    const gl = this.gl; gl.disable(gl.BLEND); this.pass(this.br, this.b1, [['t', this.scene], ['l', this.light]]); const bl = (a, b, x, y) => this.pass(this.bl, b, [['t', a]], (u) => gl.uniform2f(u.d, x / a.w, y / a.h));
    bl(this.b1, this.b2, 1, 0); bl(this.b2, this.b1, 0, 1); bl(this.b1, this.b3, 2, 0); bl(this.b3, this.b4, 0, 1.6); bl(this.b4, this.b3, 1.6, 0);
    const s = new Float32Array(32); shocks.slice(-8).forEach((q, i) => s.set(q, i * 4));
    this.pass(this.fin, null, [['t', this.scene], ['l', this.light], ['b', this.b1], ['b2', this.b3]], (u) => { gl.uniform4fv(u.sh, s); gl.uniform1f(u.asp, this.canvas.width / this.canvas.height); gl.uniform1f(u.fringe, fringe); gl.uniform1f(u.hurt, hurt); gl.uniform1f(u.gray, gray); gl.uniform4fv(u.flash, flash); gl.uniform1f(u.bloom, bloom); }); gl.enable(gl.BLEND);
  }
}
