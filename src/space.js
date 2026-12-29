// The solar system behind the page. Scrolling flies the camera along the way out: Sun, Earth, Ark, Saturn, gate, Pange Alpha.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const NOISE = /* glsl */`
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
const mat3 RT=mat3(.00,.80,.60,-.80,.36,-.48,-.60,-.48,.64);
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*vn(p);p=RT*p*2.03+1.7;a*=.5;}return s;}`;
const VERT = /* glsl */`
varying vec3 vP,vN,vW;
void main(){vP=normalize(position);vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const PLANET = /* glsl */`
varying vec3 vP,vN,vW;uniform vec3 uA,uB,uC,uAir,uLight;uniform float uT,uSeed;
void main(){
 vec3 N=normalize(vN),L=normalize(uLight-vW),E=normalize(cameraPosition-vW),p=vP+uSeed;
 float d=dot(N,L),night=0.;vec3 c;float gloss=0.;
#if TYPE==0
 float n=fbm(p*3.),m=fbm(p*9.+n*2.);c=mix(uA,uB,smoothstep(.3,.65,n));c=mix(c,uC,smoothstep(.5,.75,m)*.6);c*=.65+.6*m;
#elif TYPE==1
 float w=fbm(p*1.8),n=fbm(p*2.3+w*1.1),fine=fbm(p*11.);float land=smoothstep(.485,.505,n+fine*.06-.03);
 float lat=abs(vP.y);vec3 sea=mix(uA*.55,uA*1.5,smoothstep(.32,.49,n));
 vec3 dirt=mix(uB,uC,smoothstep(.35,.6,fine));dirt=mix(dirt,vec3(.2,.25,.14),smoothstep(.45,.62,fbm(p*3.+7.))*.55);dirt*=.6+.75*fine;
 c=mix(sea,dirt,land);c=mix(c,vec3(.86,.9,.95),smoothstep(.9,.95,lat+fine*.06));gloss=(1.-land)*.9;
 float cl=smoothstep(.5,.76,fbm(vP*3.2+vec3(uT*.006,0.,uT*.004)+fbm(vP*6.)*.9));c=mix(c,vec3(.93,.92,.9),cl*.85);gloss*=1.-cl;
 float grid=smoothstep(.62,.8,fbm(p*26.))*smoothstep(.45,.62,fbm(p*5.+3.));night=land*grid*(1.-cl);
#elif TYPE==2
 float q=vP.y+fbm(vec3(p.x*2.,p.y*7.,p.z*2.)+uT*.004)*.10;float b=fbm(vec3(q*9.,uSeed,2.)),e=fbm(vec3(p.x*4.+uT*.01,q*26.,p.z*4.));
 c=mix(uA,uB,smoothstep(.3,.65,b));c=mix(c,uC,smoothstep(.5,.72,e)*.55);
 vec3 o=vec3(vP.x-.72,(vP.y+.36)*2.1,vP.z-.58);float spot=smoothstep(.24,.10,length(o)+e*.05);c=mix(c,uC*vec3(1.1,.62,.45),spot*SPOT);
#elif TYPE==3
 float n=fbm(vec3(p.x*1.4,p.y*5.,p.z*1.4)+uT*.003);c=mix(uA,uB,smoothstep(.25,.7,n));c=mix(c,uC,smoothstep(.62,.8,fbm(vec3(p.x*3.,p.y*14.,p.z*3.)))*.5);
#else
 float w=fbm(p*2.),n=fbm(p*2.1+w*1.4),fine=fbm(p*10.);float land=smoothstep(.47,.5,n+fine*.05-.02);
 vec3 sea=mix(uA*.35,uA*1.15,smoothstep(.36,.49,n));vec3 g=mix(uB,uC,smoothstep(.46,.68,fbm(p*4.+2.))*.8);g=mix(g,vec3(.42,.36,.24),smoothstep(.5,.66,fbm(p*7.+9.))*.5);g*=.4+1.1*fine;
 c=mix(sea,g,land);gloss=(1.-land);float cl=smoothstep(.5,.78,fbm(vP*2.8+vec3(uT*.008,0.,0.)+fbm(vP*5.)*1.1));c=mix(c,vec3(.8,.85,.88),cl*.88);gloss*=1.-cl;
 night=smoothstep(.66,.8,fbm(p*30.))*smoothstep(.55,.62,fbm(p*3.+5.))*land*.6;
#endif
 float day=smoothstep(-.12,.35,d);vec3 col=c*(day*max(d,.0)*1.25+.022);
 col+=uAir*pow(max(dot(reflect(-L,N),E),0.),60.)*gloss*day*.55;
 col+=vec3(1.,.62,.28)*night*(1.-smoothstep(-.18,.06,d))*1.5;
 float rim=pow(1.-max(dot(N,E),0.),3.);col+=uAir*rim*smoothstep(-.3,.6,d)*AIR;
 gl_FragColor=vec4(col,1.);}`;
const AIRSHELL = /* glsl */`
varying vec3 vP,vN,vW;uniform vec3 uAir,uLight;uniform float uK;
void main(){vec3 N=normalize(vN),E=normalize(cameraPosition-vW),L=normalize(uLight-vW);
 float f=max(dot(N,-E),0.);float a=pow(smoothstep(0.,.42,f),2.2);gl_FragColor=vec4(uAir*a*smoothstep(-.35,.5,dot(-N,-L))*uK,1.);}`;
const SUN = /* glsl */`
varying vec3 vP,vN,vW;uniform float uT;
void main(){vec3 E=normalize(cameraPosition-vW);float f=max(dot(normalize(vN),E),0.);
 float a=fbm(vP*4.+vec3(0.,uT*.03,0.)),b=fbm(vP*9.+a*2.5-uT*.05),g=fbm(vP*26.+b*2.+uT*.09);
 float v=a*.45+b*.45+g*.35;vec3 c=mix(vec3(.55,.05,.0),vec3(1.,.33,.05),smoothstep(.3,.56,v));c=mix(c,vec3(1.,.72,.28),smoothstep(.52,.7,v));c=mix(c,vec3(1.,.96,.8),smoothstep(.68,.84,v));
 float spot=smoothstep(.27,.2,fbm(vP*5.5+4.));c*=1.-spot*vec3(.55,.75,.85);c*=.62+.75*pow(f,.55);c+=vec3(1.,.4,.1)*pow(1.-f,3.)*.9;gl_FragColor=vec4(c,1.);}`;
const CORONA = /* glsl */`
varying vec2 vU;uniform float uT,uR,uFar;
void main(){vec2 p=vU*2.-1.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x);vec2 d=p/max(r,1e-3);
 float x=max(r-uR*.97,0.)/(1.-uR);
 float ray=fbm(vec3(d*2.6,uT*.05+r*1.2)),fine=fbm(vec3(d*9.,r*3.-uT*.12));
 float loop_=smoothstep(.52,.8,fbm(vec3(d*5.,r*7.-uT*.08)))*exp(-x*16.);
 float g=exp(-x*7.)*.75+exp(-x*2.6)*.30*(ray*1.4)+exp(-x*11.)*fine*.9;
 g*=smoothstep(1.,.35,r);g*=smoothstep(uR*.86,uR*1.0,r);
 vec3 c=mix(vec3(1.,.26,.04),vec3(1.,.74,.42),exp(-x*9.))*g+vec3(1.,.42,.12)*loop_*1.2;
 float s=(exp(-abs(p.y)*90.)*exp(-abs(p.x)*4.))*.35*uFar;c+=vec3(1.,.6,.3)*s*smoothstep(1.,.2,r);
 gl_FragColor=vec4(c,1.);}`;
const BILL = /* glsl */`varying vec2 vU;uniform float uS;void main(){vU=uv;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy*uS;gl_Position=projectionMatrix*m;}`;

export function createSpace(canvas, { still = false } = {}) {
  const small = Math.min(innerWidth, innerHeight) < 600;
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  gl.setClearColor(0, 1); gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.1;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, 0.1, 4000);
  const T = { value: 0 }, OCT = small ? 4 : 5, col = h => new THREE.Color().setHex(h, THREE.LinearSRGBColorSpace);
  const mat = (vertexShader, frag, uniforms, defines = {}, o = {}) => new THREE.ShaderMaterial({ vertexShader, fragmentShader: NOISE + frag, uniforms: { uT: T, ...uniforms }, defines: { OCT, ...defines }, ...o });
  const add = { blending: THREE.AdditiveBlending, depthWrite: false, transparent: true };
  const ball = new THREE.SphereGeometry(1, 96, 64), ORIGIN = V();

  /* Sun */
  const sun = new THREE.Mesh(ball, mat(VERT, SUN, {}, { OCT: OCT - 1 })); sun.scale.setScalar(10); scene.add(sun);
  const coronaU = { uR: { value: 0.2 }, uS: { value: 100 }, uFar: { value: 1 } };
  const corona = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat(BILL, CORONA, coronaU, { OCT: 4 }, add)); corona.frustumCulled = false; scene.add(corona);
  scene.add(new THREE.PointLight(0xffe2c0, 3.4, 0, 0), new THREE.AmbientLight(0x2a3a55, 1.1)); const fill = new THREE.DirectionalLight(0xc4cedd, 0.8); scene.add(fill, fill.target);

  /* Planets: orbit radius, size, starting angle, speed, look */
  const planets = {};
  const planet = (name, R, r, a0, w, type, A, B, C, air, k = 0.5, o = {}) => {
    const g = new THREE.Group(), light = { value: o.light || ORIGIN };
    const m = new THREE.Mesh(ball, mat(VERT, PLANET, { uA: { value: col(A) }, uB: { value: col(B) }, uC: { value: col(C) }, uAir: { value: col(air) }, uLight: light, uSeed: { value: o.seed ?? R * 0.37 } }, { TYPE: type, AIR: k.toFixed(2), SPOT: o.spot ? '.8' : '0.' }));
    m.scale.setScalar(r); g.rotation.z = o.tilt || 0; g.add(m);
    if (k > 0.3) { const s = new THREE.Mesh(ball, mat(VERT, AIRSHELL, { uAir: { value: col(air) }, uLight: light, uK: { value: k * 1.3 } }, {}, { ...add, side: THREE.BackSide })); s.scale.setScalar(r * 1.055); g.add(s); }
    scene.add(g);
    if (R) {
      const pts = [], cols = [];
      for (let i = 0; i <= 256; i++) { const t = i / 256 * Math.PI * 2; pts.push(Math.cos(t) * R, 0, -Math.sin(t) * R); const f = (0.04 + 0.34 * Math.pow(1 - i / 256, 2.4)) * THREE.MathUtils.smoothstep(Math.min(i, 256 - i), 2, 9); cols.push(f, f * 1.05, f * 1.2); }
      const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      const trail = new THREE.Line(lg, new THREE.LineBasicMaterial({ vertexColors: true, ...add, toneMapped: false })); scene.add(trail); g.userData.trail = trail;
    }
    return planets[name] = Object.assign(g, { ball: m, R, r, a0, w, spin: o.spin ?? 0.03 });
  };
  planet('mercury', 19, 0.75, 1.2, 0.05, 0, 0x4a4039, 0x8c7a6a, 0xc4b19c, 0x887766, 0.1);
  planet('venus', 27, 1.4, 4.1, 0.032, 3, 0xb5803a, 0xe6c07a, 0xfff0c8, 0xffc070, 0.5);
  planet('earth', 40, 1.8, 0.55, 0.012, 1, 0x0b2a48, 0x7a4c2a, 0xb98a55, 0x6db4ff, 0.75, { tilt: 0.4, spin: 0.02, seed: 4.2 });
  planet('mars', 52, 1.1, 2.6, 0.014, 0, 0x6b2a14, 0xb0532a, 0xd98a58, 0xff9060, 0.35);
  planet('jupiter', 90, 6.2, 5.35, 0.005, 2, 0x8a5b3a, 0xd9b48c, 0xf3e4cf, 0xffc896, 0.35, { spot: true, tilt: 0.05 });
  const saturn = planet('saturn', 128, 5.2, 0.95, 0.0035, 2, 0xa8854f, 0xe0c58c, 0xf6e7bf, 0xffdc9c, 0.35, { tilt: 0.42 });
  planet('uranus', 160, 2.9, 3.1, 0.0025, 3, 0x5aa6ad, 0x8fd3d6, 0xd0f4f2, 0x9ff5f5, 0.5, { tilt: 1.6 });
  planet('neptune', 186, 2.8, 2.2, 0.002, 3, 0x1c3fa8, 0x3a6fe0, 0x9cc4ff, 0x5a90ff, 0.55);
  const moon = new THREE.Mesh(ball, mat(VERT, PLANET, { uA: { value: col(0x3b3a39) }, uB: { value: col(0x77736e) }, uC: { value: col(0xa8a39b) }, uAir: { value: col(0) }, uLight: { value: ORIGIN }, uSeed: { value: 9 } }, { TYPE: 0, AIR: '.0', SPOT: '0.' })); moon.scale.setScalar(0.42); scene.add(moon);
  const rings = new THREE.Mesh(new THREE.RingGeometry(6.4, 12.4, 200, 1), mat(VERT, /* glsl */`
    varying vec3 vP,vN,vW;uniform vec3 uC0;uniform float uPr;
    void main(){float r=length(vW-uC0),x=(r-6.4)/6.;float b=fbm(vec3(x*26.,1.,1.)),f=fbm(vec3(x*90.,4.,1.));
     float a=(.25+.95*smoothstep(.28,.62,b))*(.6+.6*f);a*=smoothstep(0.,.05,x)*smoothstep(1.,.94,x);a*=1.-.92*smoothstep(.018,.0,abs(x-.66)-.012);a*=mix(.35,1.,smoothstep(.12,.3,x));
     vec3 L=normalize(-vW),o=uC0-vW;float t=dot(o,L),s=length(o-L*t);float sh=t>0.?smoothstep(uPr*.96,uPr*1.05,s):1.;
     vec3 c=mix(vec3(.55,.42,.28),vec3(1.,.9,.72),b);gl_FragColor=vec4(c*sh*1.05,a*.9);}`, { uC0: { value: V() }, uPr: { value: 5.2 } }, {}, { side: THREE.DoubleSide, transparent: true, depthWrite: false }));
  rings.rotation.x = -Math.PI / 2; saturn.add(rings);

  /* Asteroid belt */
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const N = small ? 700 : 1800, belt = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0x8a7a6c, roughness: 1, flatShading: true }), N);
  { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < N; i++) { const a = rnd() * 6.283, R = 62 + (rnd() + rnd()) * 6, s = 0.05 + Math.pow(rnd(), 5) * 0.5; m.compose(V(Math.cos(a) * R, (rnd() - 0.5) * 2.4, Math.sin(a) * R), q.setFromEuler(e.set(rnd() * 6, rnd() * 6, 0)), V(s, s * (0.6 + rnd() * 0.5), s)); belt.setMatrixAt(i, m); } }
  scene.add(belt);

  /* Stars. The far shells follow the camera a little less than fully, so they slide against each other. */
  const shells = [[small ? 2200 : 5200, 900, 1.5, 0.985], [small ? 500 : 1300, 700, 2.4, 0.96], [small ? 120 : 260, 520, 3.8, 0.93]].map(([n, R, size, follow]) => {
    const p = [], c = [], k = [];
    for (let i = 0; i < n; i++) {
      const band = rnd() < 0.55, u = rnd() * 6.283; let y = band ? (rnd() + rnd() + rnd() - 1.5) * 0.3 : rnd() * 2 - 1; const r = Math.sqrt(Math.max(0, 1 - y * y));
      const v = V(Math.cos(u) * r, y, Math.sin(u) * r).applyAxisAngle(V(1, 0, 0.4).normalize(), 0.9).multiplyScalar(R); p.push(v.x, v.y, v.z);
      const h = rnd(), t = h < 0.16 ? [1, 0.6, 0.36] : h < 0.4 ? [1, 0.88, 0.72] : h < 0.75 ? [0.92, 0.95, 1] : [0.62, 0.76, 1], b = 0.25 + Math.pow(rnd(), 3) * 1.1; c.push(t[0] * b, t[1] * b, t[2] * b); k.push(rnd() * 6.283, 0.5 + rnd());
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(k, 2));
    const s = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { uT: T, uPx: { value: 1 }, uS: { value: size } }, ...add,
      vertexShader: 'attribute vec3 color;attribute vec2 k;varying vec3 vC;uniform float uT,uPx,uS;void main(){vC=color*(.72+.28*sin(uT*k.y*2.+k.x));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=uS*uPx*(.6+k.y*.5);}',
      fragmentShader: 'varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vC*(smoothstep(.5,.0,d)+smoothstep(.2,.0,d)),1.);}' }));
    s.frustumCulled = false; s.userData.follow = follow; scene.add(s); return s;
  });
  /* Burning stars and far-off planetary systems */
  const FLARE = /* glsl */`varying vec2 vU;uniform float uT,uK;uniform vec3 uC;void main(){vec2 p=vU*2.-1.;float r=length(p);if(r>1.)discard;vec2 d=p/max(r,1e-3);
    float f=.78+.22*sin(uT*2.1+uK*9.)*sin(uT*3.7+uK*4.);float fire=fbm(vec3(d*2.4+uK,r*5.-uT*.7));
    float g=exp(-r*26.)*2.4+exp(-r*7.)*(.16+.75*fire*fire)*f;vec2 q=abs(p);g+=(exp(-q.y*70.-q.x*4.5)+exp(-q.x*70.-q.y*6.5))*.55*f;g*=smoothstep(1.,.3,r);
    gl_FragColor=vec4(mix(uC,vec3(1.),exp(-r*15.))*g,1.);}`;
  const far = new THREE.Group(); scene.add(far);
  const flare = (pos, size, c, k) => { const m = new THREE.Mesh(corona.geometry, mat(BILL, FLARE, { uS: { value: size }, uK: { value: k }, uC: { value: new THREE.Color(...c) } }, { OCT: 3 }, add)); m.position.copy(pos); m.frustumCulled = false; far.add(m); return m; };
  const tones = [[1, 0.42, 0.14], [0.45, 0.68, 1], [1, 0.78, 0.5], [0.35, 0.95, 0.88], [0.72, 0.55, 1]];
  for (let i = 0; i < (small ? 10 : 20); i++) { const a = i * 2.399, y = 0.75 * (rnd() - 0.42), r = Math.sqrt(1 - y * y); flare(V(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(620), 16 + rnd() * 34, tones[i % 5], i); }
  const minis = [[-0.55, 0.36, -0.76, 0], [0.62, 0.3, -0.72, 1], [0.25, 0.42, 0.87, 4], [-0.9, 0.22, 0.38, 3], [0.95, 0.12, 0.3, 2], [0.15, -0.78, -0.6, 2]].map(([x, y, z, t], i) => {
    const g = new THREE.Group(); g.position.set(x, y, z).normalize().multiplyScalar(480); g.rotation.set(0.75 + i * 0.12, i * 1.3, 0.35 - i * 0.16); far.add(g);
    flare(g.position, 26, tones[t], i + 30);
    const parts = [10, 16, 24, 34].map((R, j) => {
      const pts = Array.from({ length: 97 }, (_, n) => V(Math.cos(n / 96 * 6.2832) * R, 0, Math.sin(n / 96 * 6.2832) * R));
      const arm = new THREE.Group(); arm.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(...tones[t])  .multiplyScalar(0.14), ...add })));
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.7 + ((j * 7 + i) % 3) * 0.45, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(...tones[(t + j) % 5]).lerp(new THREE.Color(1, 1, 1), 0.35) })); b.position.x = R; arm.add(b);
      arm.rotation.y = i + j * 2; g.add(arm); return [arm, 0.34 / (1 + j * 0.8)];
    });
    return parts;
  }).flat();

  /* The Ark: a long spine, crooked ribs, hab rings and engines */
  const ark = new THREE.Group(); scene.add(ark);
  { const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.72, metalness: 0.35, ...o });
    const ivory = std(0xd8ccb4), rust = std(0x8d4322), dark = std(0x23262b, { metalness: 0.7, roughness: 0.45 }), glow = new THREE.MeshBasicMaterial({ color: 0xffb060 }), hot = new THREE.MeshBasicMaterial({ color: 0x6fe8ff });
    const put = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); ark.add(o); return o; };
    const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, s = 24) => new THREE.CylinderGeometry(a, b, h, s);
    put(cyl(0.32, 0.32, 9, 12), dark, 0, 0, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < 9; i++) { const x = -3.4 + i * 0.78, w = 0.86 + 0.42 * Math.sin((i + 1) / 10 * Math.PI); put(cyl(w, w, 0.5, 10), i % 3 === 1 ? rust : ivory, x, 0, 0, 0, 0, Math.PI / 2); put(new THREE.TorusGeometry(w + 0.16, 0.045, 6, 30), i % 2 ? dark : rust, x + 0.38, 0, 0, 0, Math.PI / 2 + (i === 2 ? 0.16 : 0)); }
    put(cyl(0.12, 0.8, 1.5, 10), ivory, 4.35, 0, 0, 0, 0, -Math.PI / 2); put(box(0.9, 0.34, 0.6), dark, 3.5, 0.86, 0); put(box(0.5, 0.1, 0.62), glow, 3.75, 0.9, 0);
    for (const s of [1, -1]) { put(box(3.6, 0.09, 1.5), dark, -0.6, 0, s * 2.1); put(box(3.2, 0.5, 0.34), rust, -0.6, 0, s * 1.5); for (let i = 0; i < 6; i++) put(box(0.52, 0.03, 1.36), std(0x1b2f52, { metalness: 0.9, roughness: 0.25 }), -2.05 + i * 0.58, 0.07, s * 2.1); }
    for (const [y, z] of [[0.48, 0.48], [-0.48, 0.48], [0.48, -0.48], [-0.48, -0.48]]) { put(cyl(0.24, 0.42, 0.9, 16), dark, -4.4, y, z, 0, 0, -Math.PI / 2); put(cyl(0.32, 0.32, 0.05, 16), hot, -4.86, y, z, 0, 0, Math.PI / 2); }
    const win = new THREE.InstancedMesh(box(0.05, 0.03, 0.03), glow, 420), m = new THREE.Matrix4();
    for (let i = 0; i < 420; i++) { const s = Math.floor(rnd() * 9), w = 0.86 + 0.42 * Math.sin((s + 1) / 10 * Math.PI), a = Math.floor(rnd() * 40) / 40 * 6.283; m.makeTranslation(-3.4 + s * 0.78 + (Math.floor(rnd() * 5) - 2) * 0.09, Math.cos(a) * w * 0.985, Math.sin(a) * w * 0.985); win.setMatrixAt(i, m); }
    ark.add(win); ark.scale.setScalar(0.24); }

  /* The gate, just outside Earth's air */
  const gate = new THREE.Group(); scene.add(gate);
  { const m = new THREE.MeshStandardMaterial({ color: 0x3a4648, metalness: 0.85, roughness: 0.35 });
    gate.add(new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.08, 8, 72), m));
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, b = new THREE.Mesh(new THREE.ConeGeometry(0.11, i % 2 ? 0.75 : 0.45, 4), m); b.position.set(Math.cos(a) * 1.72, Math.sin(a) * 1.72, 0); b.rotation.z = a - Math.PI / 2; gate.add(b); const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.2), new THREE.MeshBasicMaterial({ color: 0x5ff5e2 })); l.position.set(Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0); l.rotation.z = a; gate.add(l); }
    gate.add(new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), mat('varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', /* glsl */`
      varying vec2 vU;void main(){float r=length(vU)*1.533,a=atan(vU.y,vU.x);float sw=a+3.2/(r+.35)-uT*.5;float n=fbm(vec3(cos(sw)*1.6,sin(sw)*1.6,r*3.4+uT*.5)),m=fbm(vec3(cos(sw*1.)*4.,sin(sw)*4.,r*7.+uT*.9));
      float in_=smoothstep(1.,.93,r);vec3 c=mix(vec3(.0,.05,.08),vec3(.05,.5,.48),smoothstep(.36,.72,n));c+=vec3(.6,1.,.93)*pow(m,4.5)*2.2;c+=vec3(.6,1.,.95)*exp(-r*6.)*.9;c*=.45+r*.75;
      float halo=exp(-max(r-1.,0.)*6.)*.5*(1.-in_)*smoothstep(1.533,1.1,r);gl_FragColor=vec4(c*in_+vec3(.1,.8,.72)*halo,1.);}`.replace('varying vec2 vU;', 'uniform float uT;varying vec2 vU;'), {}, { OCT: 4 }, { ...add, side: THREE.DoubleSide }))); }

  /* Pange Alpha, under its own sun */
  const HOME = V(-900, 700, -1500), HOMESUN = HOME.clone().add(V(-150, 46, 40));
  const pange = planet('pange', 0, 9, 0, 0, 4, 0x0b4a5c, 0x2c5a3c, 0x5d4a86, 0x86e8dc, 0.6, { light: HOMESUN, seed: 2.6, tilt: 0.25, spin: 0.012 }); pange.position.copy(HOME);
  const pm = [[17, 1.1, 0.05, 0x4d4a55], [25, 1.9, 0.028, 0x5a4636]].map(([R, r, w, c], i) => { const m = new THREE.Mesh(ball, mat(VERT, PLANET, { uA: { value: col(c) }, uB: { value: col(0x8b8790) }, uC: { value: col(0xc9c2bb) }, uAir: { value: col(0) }, uLight: { value: HOMESUN }, uSeed: { value: i * 3 + 1 } }, { TYPE: 0, AIR: '.0', SPOT: '0.' })); m.scale.setScalar(r); scene.add(m); return { m, R, w, i }; });
  const hs = flare(HOMESUN, 120, [1, 0.8, 0.55], 77); scene.add(hs);

  /* Crystal shards that drift past as you scroll */
  const SH = small ? 7 : 15, shardGeo = new THREE.OctahedronGeometry(1, 0); shardGeo.scale(0.34, 1, 0.26);
  const shardMat = new THREE.ShaderMaterial({ uniforms: { uT: T, uSun: { value: V() }, uO: { value: 1 } }, ...add, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 vV,vB;varying float vI;attribute vec3 bary;void main(){vB=bary;vI=float(gl_InstanceID);vec4 m=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);vV=m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec3 vV,vB;varying float vI;uniform vec3 uSun;uniform float uT,uO;void main(){vec3 N=normalize(cross(dFdx(vV),dFdy(vV))),E=normalize(-vV);if(dot(N,E)<0.)N=-N;vec3 L=normalize(uSun-vV);
      float f=pow(1.-dot(N,E),2.4),s=pow(max(dot(reflect(-L,N),E),0.),18.),t=pow(max(dot(-L,E),0.)*.5+.5,6.);vec3 b3=fwidth(vB),q=smoothstep(vec3(0.),b3*1.6,vB);float edge=1.-min(q.x,min(q.y,q.z));
      vec3 ir=.5+.5*cos(6.283*(dot(N,E)*1.3+vI*.13+vec3(0.,.33,.67)));vec3 c=ir*(f*.55+.035)+vec3(1.,.72,.45)*s*1.4+mix(vec3(.7,.9,1.),ir,.4)*edge*(.22+.5*t);
      float fog=smoothstep(26.,9.,-vV.z)*smoothstep(1.6,4.,-vV.z);gl_FragColor=vec4(c*fog*uO,1.);}` });
  { const b = []; for (let i = 0; i < shardGeo.attributes.position.count; i++) b.push(+(i % 3 === 0), +(i % 3 === 1), +(i % 3 === 2)); shardGeo.setAttribute('bary', new THREE.Float32BufferAttribute(b, 3)); }
  const shards = new THREE.InstancedMesh(shardGeo, shardMat, SH); shards.frustumCulled = false; scene.add(shards);
  const sd = Array.from({ length: SH }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (3.2 + rnd() * 7), y: rnd() * 16, z: -7 - rnd() * 12, s: 0.35 + rnd() * rnd() * 1.5, a: V(rnd() - 0.5, 1, rnd() - 0.5).normalize(), w: 0.08 + rnd() * 0.22, p: 1.2 + rnd() * 2 }));

  /* The jump through the gate */
  const tunnel = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat('varying vec2 vU;void main(){vU=position.xy;gl_Position=vec4(position.xy,0.,1.);}', /* glsl */`
    uniform float uT,uO,uAsp;varying vec2 vU;void main(){vec2 p=vU*vec2(uAsp,1.);float r=length(p),z=.6/(r+.04);vec2 d=p/max(r,1e-3);
    float n=fbm(vec3(d*2.2,z*1.4+uT*2.4)),s=pow(vn(vec3(d*26.,z*.5+uT*3.)),7.);vec3 c=mix(vec3(0.,.05,.08),vec3(.1,.78,.74),smoothstep(.35,.8,n))*smoothstep(.0,.5,r);c+=vec3(.7,1.,.96)*s*2.*smoothstep(.1,.6,r)+vec3(.85,1.,.98)*exp(-r*5.)*1.3;
    gl_FragColor=vec4(c,uO);}`, { uO: { value: 0 }, uAsp: { value: 1 } }, { OCT: 4 }, { transparent: true, depthTest: false, depthWrite: false })); tunnel.frustumCulled = false; tunnel.renderOrder = 99; tunnel.visible = false; scene.add(tunnel);

  /* Shots: where the camera sits for each part of the page. Offsets are outward from the Sun, along the orbit, and up. */
  const UP = V(0, 1, 0), frame = (g, o) => { const r = V().copy(g.position).setY(0).normalize(), t = V().crossVectors(UP, r); return V().copy(g.position).addScaledVector(r, o[0]).addScaledVector(t, o[1]).addScaledVector(UP, o[2]); };
  const e = planets.earth, s = planets.saturn;
  const SHOTS = {
    hero: () => { const a = T.value * 0.006; return [V(Math.sin(a - 0.35) * 122, 30, Math.cos(a - 0.35) * 122), V(0, 1, 0), 0.23, -0.05]; },
    sun: () => { const r = V().copy(e.position).setY(0).normalize(); return [r.multiplyScalar(27).add(V(0, 3.5, 0)), V(0, 0, 0), -0.27, 0]; },
    earth: () => [frame(e, [1.6, 6.2, 1.1]), frame(e, [0, 0, 0]), 0.25, 0],
    ark: () => [frame(e, [2.3, -5.1, 1.7]), frame(e, [-0.3, -2.3, 0.7]), -0.22, 0.02],
    saturn: () => [frame(s, [-9, 24, 6.5]), frame(s, [0, 0, 0]), 0.22, 0],
    gate: () => [frame(e, [4.5, 6.9, 1.9]), frame(e, [2.2, 3.4, 1.05]), -0.2, 0],
    pange: () => [V(-9, 5, 28).add(HOME), V(0, 0, 0).add(HOME), 0.25, 0.02],
    crew: () => [V(20, 12, 34).add(HOME), V(0, 9, 0).add(HOME), 0, 0.3],
    games: () => [V(44, 4, 36).add(HOME), V(4, 0, -6).add(HOME), 0, 0.12],
    past: () => [V(60, -14, 60).add(HOME), V(-20, 6, 0).add(HOME), 0, 0.1],
    wiki: () => [V(80, 40, 120).add(HOME), V(60, 90, 0).add(HOME), 0, 0]
  };
  const aim = new THREE.Object3D(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), pa = V(), tmp = V(), m4 = new THREE.Matrix4(), one = V();
  const look = (from, to, q) => { m4.lookAt(from, to, UP); return q.setFromRotationMatrix(m4); };
  const ease = t => { t = Math.min(1, Math.max(0, (t - 0.2) / 0.6)); return t * t * t * (t * (t * 6 - 15) + 10); };
  const state = { stops: [], y: 0, target: 0, px: 0, py: 0, mx: 0, my: 0, running: true, w: 1, h: 1, sun: { x: 0.5, y: 0.3 }, dim: 1 };
  let clock = 120, last = 0;

  function place() {
    for (const k in planets) { const p = planets[k]; if (!p.R) continue; const a = p.a0 + clock * p.w; p.position.set(Math.cos(a) * p.R, 0, -Math.sin(a) * p.R); p.ball.rotation.y = clock * p.spin; p.userData.trail.rotation.y = a; }
    pange.ball.rotation.y = clock * pange.spin; belt.rotation.y = clock * 0.006;
    const ma = clock * 0.05 + 2.6; moon.position.copy(e.position).add(V(Math.cos(ma) * 5.2, 0.9, Math.sin(ma) * 5.2));
    ark.position.copy(frame(e, [0, -2.55, 0.8])); ark.lookAt(frame(e, [-3, -2.2, 1.2])); ark.rotateY(-Math.PI / 2 + 0.55); ark.rotateX(0.35 + Math.sin(clock * 0.1) * 0.05);
    gate.position.copy(frame(e, [2.6, 3.9, 1.1])); gate.lookAt(frame(e, [4.5, 6.9, 1.9])); gate.rotateZ(clock * 0.03);
    rings.material.uniforms.uC0.value.copy(s.position);
    for (const o of pm) o.m.position.copy(HOME).add(tmp.set(Math.cos(clock * o.w + o.i * 2.4) * o.R, 2 + o.i * 3, Math.sin(clock * o.w + o.i * 2.4) * o.R));
    for (const [arm, w] of minis) arm.rotation.y += state.dt * w;
  }
  function shoot() {
    const st = state.stops; if (!st.length) return; const far_ = st.find(o => o.shot === 'saturn'); gate.visible = !!far_ && state.y >= far_.y; let i = 0; while (i < st.length - 2 && state.y > st[i + 1].y) i++;
    const A = st[i], B = st[Math.min(i + 1, st.length - 1)], raw = B === A ? 0 : (state.y - A.y) / (B.y - A.y), jump = A.shot === 'gate' && B.shot === 'pange';
    const a = SHOTS[A.shot](), b = SHOTS[B.shot](); let t = ease(raw), sx, sy;
    if (jump) {   // fly into the gate, then come out over Pange Alpha
      const u = Math.min(1, Math.max(0, (raw - 0.15) / 0.7)), hide = Math.min(1, Math.max(0, 1 - Math.abs(u - 0.5) / 0.32));
      tunnel.material.uniforms.uO.value = hide * hide * (3 - 2 * hide); tunnel.visible = hide > 0;
      if (u < 0.5) { const k = Math.pow(u * 2, 2); pa.copy(a[0]).lerp(gate.position, k * 0.97); look(a[0], a[1], qa); look(a[0], gate.position, qb); cam.quaternion.copy(qa).slerp(qb, Math.min(1, u * 3)); t = 0; sx = a[2] * (1 - Math.min(1, u * 3)); sy = a[3]; }
      else { const k = Math.pow((1 - u) * 2, 2); pa.copy(b[0]).addScaledVector(tmp.copy(b[0]).sub(HOME), k * 1.6); look(b[0], b[1], cam.quaternion); sx = b[2]; sy = b[3]; }
    } else {
      tunnel.visible = false; pa.copy(a[0]).lerp(b[0], t); const d = a[0].distanceTo(b[0]); pa.y += Math.sin(Math.PI * t) * d * 0.16;
      look(a[0], a[1], qa); look(b[0], b[1], qb); cam.quaternion.copy(qa).slerp(qb, t); sx = a[2] + (b[2] - a[2]) * t; sy = a[3] + (b[3] - a[3]) * t;
    }
    cam.position.copy(pa);
    const near = Math.min(6, pa.distanceTo(ORIGIN) * 0.02 + 0.12);
    cam.translateX(state.mx * near); cam.translateY(-state.my * near * 0.6); cam.rotateY(-state.mx * 0.02); cam.rotateX(-state.my * 0.014);
    const tall = state.w < 820; cam.fov = tall ? 56 : 42;
    cam.setViewOffset(state.w, state.h, tall ? 0 : -sx * state.w, tall ? state.h * (sx ? 0.2 : 0.05) : -sy * state.h * 0.6, state.w, state.h);
    state.dim = A.shot === 'wiki' ? 1 : B.shot === 'wiki' ? t : 0;
  }
  function draw() {
    T.value = clock; place(); shoot(); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    for (const g of shells) g.position.copy(cam.position).multiplyScalar(g.userData.follow); far.position.copy(cam.position).multiplyScalar(0.9);
    const d = cam.position.length(), S = Math.max(70, Math.min(150, d * 1.15)); coronaU.uS.value = S; coronaU.uR.value = 20 / S; coronaU.uFar.value = THREE.MathUtils.smoothstep(d, 40, 100);
    const lit = d > 700 ? HOMESUN : ORIGIN, v = tmp.copy(lit).applyMatrix4(cam.matrixWorldInverse); shardMat.uniforms.uSun.value.copy(v); const behind = v.z > 0; v.applyMatrix4(cam.projectionMatrix); const fl = behind ? -1 : 1;
    state.sun.x = 0.5 + v.x * 0.5 * fl; state.sun.y = 0.5 - v.y * 0.5 * fl;
    shards.visible = !tunnel.visible && state.dim < 0.9; shardMat.uniforms.uO.value = 1 - state.dim;
    if (shards.visible) { const q = qa.identity(); shards.position.copy(cam.position); shards.quaternion.copy(cam.quaternion);
      sd.forEach((o, i) => { let y = (o.y + state.y / Math.max(1, state.h) * o.p * 2.2 + clock * 0.03) % 16; if (y < 0) y += 16; q.setFromAxisAngle(o.a, clock * o.w + i); m4.compose(one.set(o.x + state.mx * -0.25 * o.p, y - 8, o.z), q, pa.setScalar(o.s)); shards.setMatrixAt(i, m4); }); shards.instanceMatrix.needsUpdate = true; }
    fill.position.copy(cam.position); fill.target.position.copy(cam.position).add(cam.getWorldDirection(tmp)); fill.target.updateMatrixWorld();
    gl.render(scene, cam);
  }
  let raf = 0, sum = 0, count = 0, before = 0, best = 1, settled = false, ratio = 1;
  const sharp = v => { ratio = v; gl.setPixelRatio(v); gl.setSize(state.w, state.h, false); for (const g of shells) g.material.uniforms.uPx.value = v; };
  const api = {
    state,
    onframe: null,
    resize() { state.w = innerWidth; state.h = innerHeight; ratio = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75); settled = false; before = sum = count = 0; sharp(ratio); cam.aspect = state.w / state.h; tunnel.material.uniforms.uAsp.value = cam.aspect; api.once(); },
    stops(list) { state.stops = list; api.once(); },
    scroll(y) { state.target = y; if (!state.running) { state.y = y; api.once(); } },
    pointer(x, y) { if (state.running) { state.px = x; state.py = y; } },
    run(on) { state.running = on; if (on) { last = 0; kick(); } },
    once() { state.dt = 0; draw(); api.onframe?.(state); },
    at(y, time) { state.y = state.target = y; if (time != null) clock = time; api.once(); },
    destroy() { cancelAnimationFrame(raf); gl.dispose(); }
  };
  function tick(now) {
    raf = 0; if (!state.running || document.hidden) return;
    const real = last ? (now - last) / 1000 : 0.016, dt = Math.min(0.05, real); last = now; state.dt = dt; clock += dt;
    // If the graphics card struggles, draw fewer pixels. If that doesn't help, something else sets the pace, so put them back.
    if (real < 0.5 && !settled) {
      sum += real; if (++count === 45) {
        const avg = sum / 45; sum = count = 0;
        if (before && avg > before * 0.88) { sharp(best); settled = true; } else if (avg > 0.024 && ratio > 0.75) { best = ratio; before = avg; sharp(Math.max(0.75, ratio * 0.75)); } else before = 0;
      }
    }
    state.y += (state.target - state.y) * (1 - Math.exp(-dt * 7)); state.mx += (state.px - state.mx) * (1 - Math.exp(-dt * 3)); state.my += (state.py - state.my) * (1 - Math.exp(-dt * 3));
    draw(); api.onframe?.(state); kick();
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && state.running) { last = 0; kick(); } });
  state.running = !still; api.resize(); if (!still) kick();
  return api;
}
