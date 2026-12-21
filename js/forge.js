/* forge.js — 立体をその場で計算して描く（WebGL・外部ライブラリなし）
   new Forge(canvas, { scene:'ten'|'spring'|'melt'|'plastic', frame(u, t){ … } })
   frame の中で u を書き換える：yaw/pitch 向き、z 距離、x/y 画面内の位置、a・b 場面ごとの進み具合、hl 光らせる段
   画面の外では止まる。動きを減らす設定では1枚だけ描く。WebGL が使えないときは .no-gl が付く */
(() => {
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const HEAD = `precision highp float;
uniform vec2 R,O;uniform float T,A,B,Z,Yaw,Pit,Hl;
const float F=3.2;
vec3 toObj(vec3 v){float c=cos(Pit),s=sin(Pit),C=cos(Yaw),S=sin(Yaw);
  vec3 q=vec3(v.x,c*v.y-s*v.z,s*v.y+c*v.z);return vec3(C*q.x+S*q.z,q.y,-S*q.x+C*q.z);}
vec3 toView(vec3 w){float c=cos(Pit),s=sin(Pit),C=cos(Yaw),S=sin(Yaw);
  vec3 q=vec3(C*w.x-S*w.z,w.y,S*w.x+C*w.z);return vec3(q.x,c*q.y+s*q.z,-s*q.y+c*q.z);}
float box2(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
float ext(float d,float z,float h,float r){vec2 w=vec2(d+r,abs(z)-h+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
/* 撮影スタジオ：上に大きな面光源、左右に細長い灯り、黒い旗 */
float bar(float x,float c,float w,float s){return smoothstep(w+s,w-s,abs(x-c));}
vec3 studio(vec3 r,float s,vec3 tint){
  float e=mix(.16,.62,smoothstep(-.9,.9,r.y));
  e+=1.0*smoothstep(.55-s,.75+s,r.y)*bar(r.x,.1,.75,.12+s);
  e+=.72*bar(r.x,-.72,.13,.03+s)*smoothstep(-.7,-.2,r.y);
  e+=.55*bar(r.x,.86,.06,.03+s);
  e*=1.-.78*bar(r.x,.42,.13,.05+s)*smoothstep(.7,.3,abs(r.y));
  e*=1.-.6*bar(r.y,-.12,.07,.04+s);
  return vec3(e)+tint*bar(r.x,-.28,.07,.04+s)*smoothstep(.6,.0,abs(r.y+.25))*1.1;}
`;
  if (window.self !== window.top) document.documentElement.classList.add('in-frame');
  const SCENES = {
    /* 塊から「10」を削り出し（B:1→0）、5枚に分ける（A:0→1） */
    ten: `
float ten(vec2 p){p.x-=.14;
  float one=box2(p-vec2(-.93,0.),vec2(.23,1.),.02);
  vec2 q=p-vec2(-1.13,.70);float c=.79,s=.61;q=vec2(c*q.x+s*q.y,-s*q.x+c*q.y);
  one=min(one,box2(q,vec2(.36,.165),.02));
  one=max(one,max(p.y-1.,q.y-.165));
  float o=box2(p-vec2(.56,0.),vec2(.76,1.),.74);
  return min(one,abs(o+.23)-.23);}
float idx(float z,float s){return clamp(floor(z/s+.5),-2.,2.);}
float gap(){return mix(.172,.74,A);}
float map(vec3 p){
  float d2=ten(p.xy),s=gap(),z=p.z-s*idx(p.z,s);
  float d=A<.004?ext(d2,p.z,.43,.014):ext(d2,z,.082,.010);
  if(B>.001){float zc=mix(-.43,.43,B);
    float m=.5*(zc-.43);float h=.5*(zc+.43);
    if(h>.004)d=min(d,ext(box2(p.xy,vec2(1.75,1.28),.06),p.z-m,h,.012));
    d=max(d,-1e3);}
  return d;}
vec4 shade(vec3 p,vec3 n,vec3 rd){
  float d2=ten(p.xy);
  vec3 g=normalize(vec3(ten(p.xy+vec2(.004,0.))-d2,ten(p.xy+vec2(0.,.004))-d2,1e-4));
  float face=smoothstep(.7,.95,abs(n.z));
  float w=face*(d2>.005?.085:.016);
  n=normalize(n+g*w*sin(d2*(d2>.005?95.:120.)));
  if(face<.5)n=normalize(n+vec3(0.,0.,.010*sin(p.z*150.)));
  vec3 v=toView(n),r=reflect(toView(rd),v);
  float f=pow(1.-max(dot(-toView(rd),v),0.),4.);
  vec3 c=studio(r,.07,vec3(1.,.82,.02))*mix(vec3(.90,.915,.93),vec3(1.),f);
  float i=2.-idx(p.z,gap());
  float on=smoothstep(.6,.0,abs(i-Hl))*A;
  c=mix(c,vec3(1.,.86,.0)*(.42+.75*dot(c,vec3(.33))),on*.92);
  return vec4(c,1.);}
`,
    spring: '',
    /* 溶けた鉄 */
    melt: `
float map(vec3 p){float d=9.;
  for(int i=0;i<6;i++){float f=float(i);
    vec3 c=vec3(sin(T*.42+f*2.1)*.95,cos(T*.33+f*1.7)*.62,sin(T*.27+f*3.3)*.5);
    d=smin(d,length(p-c)-(.40+.12*sin(f*4.)),.55);}
  return (d+.05*noise(p*3.2+T*.15))*.8;}
vec4 shade(vec3 p,vec3 n,vec3 rd){
  float h=noise(p*2.4+vec3(0.,T*.18,0.))*.6+noise(p*6.5-T*.12)*.28+noise(p*15.)*.12;
  float e=smoothstep(.40,.72,h+.16*n.y*-1.+.05);
  float rim=pow(1.-max(dot(-rd,n),0.),2.2);
  vec3 hot=mix(vec3(.95,.14,.01),vec3(1.,.55,.06),smoothstep(.25,.7,e));hot=mix(hot,vec3(1.,.93,.62),smoothstep(.75,1.,e));
  vec3 crust=vec3(.030,.022,.02)+.16*studio(reflect(toView(rd),toView(n)),.2,vec3(0.))*vec3(1.,.8,.7);
  return vec4(mix(crust,hot,smoothstep(.0,.35,e))+vec3(.75,.16,.02)*rim*.75,1.);}
`,
    /* 樹脂部品：歯車・ケース・キャップ */
    plastic: `
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 rot2(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
vec2 mapm(vec3 p){
  vec3 q=p-vec3(-.72,.28,0.);q.xy=rot2(q.xy,T*.35);
  float r=length(q.xy),a=atan(q.y,q.x);
  float g=r-(.72+.075*smoothstep(-.35,.35,sin(a*14.)));g=max(g,.24-r);
  float hub=ext(max(r-.36,.24-r),q.z,.30,.04);
  vec2 d=vec2(min(ext(g,q.z,.16,.045)*.8,hub),0.);
  q=p-vec3(.78,-.42,.16);q.xy=rot2(q.xy,.32);q.xz=rot2(q.xz,.25*sin(T*.4));
  float b=box2(q.xy,vec2(.56,.42),.14),bx=ext(b,q.z,.30,.05);bx=max(bx,-ext(b+.085,q.z-.16,.32,.02));
  d=U(d,vec2(bx,1.));
  q=p-vec3(.62,.72,-.05);q.y+=.05*sin(T*.7);
  float rr=length(q.xz)+.012*sin(atan(q.z,q.x)*30.);vec2 w=vec2(rr-.36+.06,abs(q.y)-.20+.06);
  float cp=min(max(w.x,w.y),0.)+length(max(w,0.))-.06;
  return U(d,vec2(cp*.9,2.));}
float map(vec3 p){return mapm(p).x;}
vec4 shade(vec3 p,vec3 n,vec3 rd){float m=mapm(p).y;
  vec3 c=m<.5?vec3(1.,.27,.16):m<1.5?vec3(.99,.97,.93):vec3(.06,.36,.95);
  vec3 v=toView(n),r=reflect(toView(rd),v);
  float dif=.42+.62*max(dot(v,normalize(vec3(-.4,.8,.55))),0.);
  float ao=clamp(map(p+n*.14)/.14,.0,1.)*.45+.55;
  float f=.05+.75*pow(1.-max(dot(-toView(rd),v),0.),5.);
  return vec4(c*dif*ao+studio(r,.03,vec3(0.))*f,1.);}
`
  };
  /* ばねだけは立体モデルで描く。軽いので、画面本来の細かさのまま動く */
  const VIEW = HEAD.slice(HEAD.indexOf('vec3 toView'), HEAD.indexOf('float box2')), LIGHT = HEAD.slice(HEAD.indexOf('float bar('));
  const UNI = 'precision highp float;uniform vec2 R,O;uniform float T,A,B,Z,Yaw,Pit,Hl;';
  const COIL_VS = `attribute vec3 p;${UNI}varying vec3 vN,vP;varying vec2 vC;varying float vK;
${VIEW}
void main(){float k=mix(.44,.25,A),a=6.2831853*p.x,c=cos(a),s=sin(a),b=p.z,o=max(abs(p.x)-8.1,0.),k2=min(k,.253);
  float y=sign(p.x)*(k*abs(p.x)-(k-k2)*(o<.5?o*o:o-.25)),q=mix(k,k2,clamp(o*2.,0.,1.)),cap=step(.5,abs(b));vK=q;   /* 端の1巻きは詰めて、平らに切る */
  vec3 e=vec3(c,0.,s),t=normalize(vec3(-.86*6.2831853*s,q,.86*6.2831853*c)),h=cross(t,e);
  vec3 m=e*cos(p.y)+h*sin(p.y),n=mix(m,t*sign(b),cap);
  vec3 v=toView(vec3(.86*c,y,.86*s)+m*.125*mix(1.,abs(b)-1.,cap));
  vN=toView(n);vP=v;vC=mix(vec2(cos(p.y),sin(p.y)),vec2(1.,0.),cap);
  float w=Z-v.z,N=max(Z-5.,.2),f=Z+5.;
  gl_Position=vec4((v.x*3.2+O.x*w)*R.y/R.x,v.y*3.2+O.y*w,(f+N)/(f-N)*w-2.*f*N/(f-N),w);}`;
  const COIL_FS = `${UNI}varying vec3 vN,vP;varying vec2 vC;varying float vK;
${LIGHT}
void main(){vec3 v=normalize(vN),i=normalize(vP-vec3(0.,0.,Z)),r=reflect(i,v);
  float f=pow(1.-max(dot(-i,v),0.),4.);
  vec3 c=studio(r,.035,vec3(.05,.25,1.)*1.5)*mix(vec3(.86,.9,.96),vec3(1.),f);
  float k=vK*.985;vec2 q=normalize(vC)*.225;
  float d=min(.1,min(length(q-vec2(0.,k)),length(q+vec2(0.,k)))-.125),ao=clamp(d/.1,0.,1.)*.5+.5;
  c*=mix(1.,ao,.7);
  gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.94)),1.);}`;
  const coil = () => {
    const TURN = 9.5, SEG = 80, SIDE = 32, ring = [], v = [], ix = [];
    ring.push([-TURN, -1], [-TURN, -2]);
    for (let i = 0; i <= TURN * 2 * SEG; i++) ring.push([-TURN + i / SEG, 0]);
    ring.push([TURN, 2], [TURN, 1]);
    ring.forEach(([u, b]) => { for (let j = 0; j < SIDE; j++) v.push(u, j / SIDE * Math.PI * 2, b); });
    for (let i = 0; i < ring.length - 1; i++) for (let j = 0; j < SIDE; j++) { const a = i * SIDE + j, b = i * SIDE + (j + 1) % SIDE; ix.push(a, b, a + SIDE, b, b + SIDE, a + SIDE); }
    return [new Float32Array(v), new Uint16Array(ix)];
  };

  const MAIN = `
vec3 nor(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
void main(){
  vec2 uv=(2.*gl_FragCoord.xy-R)/R.y-O;
  vec3 ro=toObj(vec3(0.,0.,Z)),rd=normalize(toObj(vec3(uv,-F)));
  float t=max(Z-3.2,0.),end=Z+3.4,near=1e3,d=0.;bool hit=false;
  for(int i=0;i<110;i++){d=map(ro+rd*t);near=min(near,d/t);if(d<.0007*t){hit=true;break;}t+=d;if(t>end)break;}
  float px=2./(R.y*F);
  if(!hit){float k=1.-smoothstep(0.,px*1.6,near);if(k<=0.){gl_FragColor=vec4(0.);return;}t=min(t,end);gl_FragColor=vec4(EDGE*k,k);return;}
  vec3 p=ro+rd*t,n=nor(p);vec4 c=shade(p,n,rd);
  float ao=clamp(map(p+n*.10)/.10,0.,1.)*.5+.5;
  c.rgb*=AOMIX;
  c.rgb=pow(clamp(c.rgb,0.,1.),vec3(.94));
  gl_FragColor=vec4(c.rgb,1.);
}`;
  const TUNE = { ten: ['vec3(.55)', 'mix(1.,ao,.75)'], spring: ['vec3(.5)', 'mix(1.,ao,.7)'], melt: ['vec3(.5,.1,.01)', '1.'], plastic: ['vec3(.6)', '1.'] };

  class Forge {
    constructor(canvas, opt) {
      this.c = canvas; this.opt = opt;
      this.u = { yaw: 0, pitch: 0, z: 9, x: 0, y: 0, a: 0, b: 0, hl: -9 };
      const gl = this.gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: opt.scene === 'spring', depth: opt.scene === 'spring', powerPreference: 'high-performance' });
      const fail = () => { this.dead = true; canvas.classList.add('no-gl'); document.documentElement.classList.add('no-gl'); };
      if (!gl) return fail();
      const [edge, ao] = TUNE[opt.scene];
      const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      const mesh = this.mesh = opt.scene === 'spring';
      const pr = gl.createProgram(), fs = mk(gl.FRAGMENT_SHADER, mesh ? COIL_FS : HEAD + SCENES[opt.scene] + MAIN.replace('EDGE', edge).replace('AOMIX', ao));
      gl.attachShader(pr, mk(gl.VERTEX_SHADER, mesh ? COIL_VS : VS)); gl.attachShader(pr, fs); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error('forge', opt.scene, gl.getShaderInfoLog(fs)); return fail(); }
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      const at = gl.getAttribLocation(pr, 'p'); let geo;
      if (mesh) { geo = coil(); this.count = geo[1].length; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo[1], gl.STATIC_DRAW); gl.enable(gl.DEPTH_TEST); }
      gl.bufferData(gl.ARRAY_BUFFER, mesh ? geo[0] : new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, mesh ? 3 : 2, gl.FLOAT, false, 0, 0);
      this.loc = {}; for (const n of ['R', 'O', 'T', 'A', 'B', 'Z', 'Yaw', 'Pit', 'Hl']) this.loc[n] = gl.getUniformLocation(pr, n);
      this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.q = mesh ? Math.min(Math.max(devicePixelRatio || 1, 1.5), 2) : Math.min(devicePixelRatio || 1, 1.5); this.slow = 0; this.dt = 1 / 60;
      this.mx = this.my = this.tx = this.ty = 0;
      addEventListener('pointermove', e => { this.tx = e.clientX / innerWidth * 2 - 1; this.ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
      this.t0 = performance.now(); this.on = false;
      new ResizeObserver(() => this.size()).observe(canvas); this.size();
      new IntersectionObserver(([e]) => { const was = this.on; this.on = e.isIntersecting; if (this.on && !was) { this.last = 0; cancelAnimationFrame(this.raf); this.loop(performance.now()); } }).observe(canvas);
    }
    size() {
      const w = this.c.clientWidth, h = this.c.clientHeight; if (!w || !h || this.dead) return;
      this.w = w; this.h = h; this.c.width = Math.round(w * this.q); this.c.height = Math.round(h * this.q);
      if (this.still) this.draw(0);
    }
    loop(now) {
      if (!this.on || this.dead) return;
      if (this.still) return this.draw(0);
      // 重い端末では、粗く描いてなめらかさを優先する
      this.dt = Math.min(.05, this.last ? (now - this.last) / 1000 : 1 / 60);
      if (this.last && !this.mesh && now - this.t0 > 2500) { const dt = now - this.last; this.slow = dt > 30 && dt < 400 ? this.slow + 1 : Math.max(0, this.slow - 1); if (this.slow > 24 && this.q > .55) { this.q = Math.max(.55, this.q * .75); this.slow = 0; this.size(); } }
      this.last = now;
      if (window.__hold && (this.n = (this.n || 0) + 1) > 3) { this.raf = requestAnimationFrame(t => this.loop(t)); return; }   // 額の中で見えていない間は休む
      const e = 1 - Math.exp(-this.dt * 3.7); this.mx += (this.tx - this.mx) * e; this.my += (this.ty - this.my) * e;
      this.draw((now - this.t0) / 1000);
      this.raf = requestAnimationFrame(t => this.loop(t));
    }
    draw(t) {
      const gl = this.gl, u = this.u, l = this.loc;
      this.opt.frame && this.opt.frame(u, t, this);
      gl.viewport(0, 0, this.c.width, this.c.height);
      gl.uniform2f(l.R, this.c.width, this.c.height); gl.uniform2f(l.O, u.x, u.y); gl.uniform1f(l.T, t);
      gl.uniform1f(l.A, u.a); gl.uniform1f(l.B, u.b); gl.uniform1f(l.Z, u.z); gl.uniform1f(l.Yaw, u.yaw); gl.uniform1f(l.Pit, u.pitch); gl.uniform1f(l.Hl, u.hl);
      if (this.mesh) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0); }
      else gl.drawArrays(gl.TRIANGLES, 0, 3);
      this.opt.after && this.opt.after(u, this);
    }
    /* ばねの揺れ：目標 to に向かって弾みながら動く。画面の更新速度が違っても同じ速さ */
    spring(to) {
      const s = this.s || (this.s = { k: 0, v: 0, o: 0 }), h = 1 / 240; s.o += this.dt;
      while (s.o >= h) { s.v += ((to - s.k) * 330 - s.v * 9) * h; s.k += s.v * h; s.o -= h; }
      return s.k + s.v * s.o;
    }
    /* 立体の中の点が、画面のどこに見えるか（線や番号を合わせる） */
    project([x, y, z]) {
      const u = this.u, C = Math.cos(u.yaw), S = Math.sin(u.yaw), c = Math.cos(u.pitch), s = Math.sin(u.pitch);
      const qx = C * x - S * z, qz = S * x + C * z, vy = c * y + s * qz, vz = -s * y + c * qz, k = 3.2 / (u.z - vz);
      return [((qx * k + u.x) * this.h + this.w) / 2, (this.h - (vy * k + u.y) * this.h) / 2];
    }
  }
  window.Forge = Forge;
})();
