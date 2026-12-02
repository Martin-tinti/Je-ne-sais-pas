/* ==========================================================
   Scène 3D : une goutte de chrome liquide irisée + poussière.
   Pilotée depuis main.js via l'objet `state`.
   ========================================================== */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const NOISE = /* glsl */`
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
uniform float uTime; uniform float uAmp; uniform float uFreq; uniform vec3 uPointer;
vec3 displace(vec3 p){
  vec3 n = normalize(p);
  float d = snoise(n*uFreq + vec3(uTime*0.22, uTime*0.17, -uTime*0.12)) * uAmp;
  d += snoise(n*uFreq*1.9 - uTime*0.25) * uAmp * 0.18;
  d += smoothstep(0.9, 0.0, distance(n, uPointer)) * 0.12;
  return n * (1.0 + d);
}
vec3 orthogonal(vec3 v){ return normalize(abs(v.x) > abs(v.z) ? vec3(-v.y, v.x, 0.0) : vec3(0.0, -v.z, v.y)); }
`;

export function createScene(canvas, { reduce = false, onProgress } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 7);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.03).texture;
  onProgress && onProgress(0.5);

  // Lumières colorées pour teinter les reflets
  const l1 = new THREE.PointLight(0x3a4bff, 40, 20); l1.position.set(-3, 2, 3); scene.add(l1);
  const l2 = new THREE.PointLight(0xffb48a, 22, 20); l2.position.set(3, -2, 2); scene.add(l2);

  // ----- Goutte -----
  const uniforms = {
    uTime: { value: 0 }, uAmp: { value: 0.16 }, uFreq: { value: 0.95 },
    uPointer: { value: new THREE.Vector3(0, 0, 1) }
  };
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 1, roughness: 0.04,
    clearcoat: 1, clearcoatRoughness: 0.05,
    iridescence: 1, iridescenceIOR: 1.7, iridescenceThicknessRange: [180, 820],
    envMapIntensity: 1.25
  });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\n' + NOISE)
      .replace('#include <beginnormal_vertex>', `
        vec3 dp = displace(position);
        vec3 tg = orthogonal(normal);
        vec3 bt = normalize(cross(normal, tg));
        float e = 0.012;
        vec3 objectNormal = normalize(cross(displace(position + tg*e) - dp, displace(position + bt*e) - dp));
        #ifdef USE_TANGENT
          vec3 objectTangent = vec3( tangent.xyz );
        #endif`)
      .replace('#include <begin_vertex>', 'vec3 transformed = dp;');
  };
  const isSmall = Math.min(window.innerWidth, window.innerHeight) < 700;
  const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(1, isSmall ? 40 : 64), mat);
  const group = new THREE.Group();
  group.add(blob);
  scene.add(group);

  // ----- Poussière -----
  const COUNT = isSmall ? 500 : 1200;
  const pos = new Float32Array(COUNT * 3);
  const seed = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    const r = 2.2 + Math.random() * 6;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
    pos[i * 3 + 2] = r * Math.cos(ph) - 2;
    seed[i] = Math.random();
  }
  const pgeo = new THREE.BufferGeometry();
  pgeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pgeo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const pmat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: uniforms.uTime, uColor: { value: new THREE.Color('#efe9dc') }, uPR: { value: renderer.getPixelRatio() } },
    vertexShader: `
      attribute float aSeed; uniform float uTime; uniform float uPR; varying float vA;
      void main(){
        vec3 p = position;
        p.y += sin(uTime*0.3 + aSeed*20.0)*0.15;
        p.x += cos(uTime*0.2 + aSeed*12.0)*0.15;
        vec4 mv = modelViewMatrix * vec4(p,1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (1.0 + aSeed*2.2) * uPR * (6.0 / -mv.z);
        vA = 0.25 + 0.6*fract(aSeed*7.0 + uTime*0.05);
      }`,
    fragmentShader: `
      uniform vec3 uColor; varying float vA;
      void main(){ float d = length(gl_PointCoord-0.5); if(d>0.5) discard; gl_FragColor = vec4(uColor, vA*smoothstep(0.5,0.0,d)); }`
  });
  const dust = new THREE.Points(pgeo, pmat);
  scene.add(dust);

  // ----- État piloté depuis l'extérieur -----
  const state = { x: 0, y: 0, s: 0, amp: 0.16, velocity: 0, mx: 0, my: 0 };

  let vw = 1, vh = 1;
  const resize = () => {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    vh = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    vw = vh * camera.aspect;
  };
  resize();
  window.addEventListener('resize', resize);

  const pointer = new THREE.Vector2();
  window.addEventListener('pointermove', (e) => {
    pointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  });

  const clock = new THREE.Clock();
  const target = new THREE.Vector3();
  let running = true;
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) clock.getDelta(); });

  const render = () => {
    requestAnimationFrame(render);
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    uniforms.uTime.value = reduce ? 4 : t;

    state.mx += (pointer.x - state.mx) * 0.06;
    state.my += (pointer.y - state.my) * 0.06;

    // Taille : pas plus large que ~ 55 % du plus petit côté visible
    const base = Math.min(vw, vh) * 0.3;
    const sc = Math.max(0.0001, state.s * base);
    group.scale.setScalar(sc);
    group.position.set(state.x * vw * 0.5 + state.mx * 0.15, state.y * vh * 0.5 + state.my * 0.15, 0);

    const v = Math.min(Math.abs(state.velocity), 3000) / 3000;
    uniforms.uAmp.value += ((state.amp + v * 0.12) - uniforms.uAmp.value) * 0.06;

    blob.rotation.y += dt * (0.12 + v * 0.8);
    blob.rotation.x = state.my * 0.4;
    blob.rotation.z = -state.mx * 0.3;

    // Point d'attraction vers la souris (sur la surface)
    target.set(state.mx, state.my, 0.8).normalize();
    uniforms.uPointer.value.lerp(target, 0.08);

    dust.rotation.y = t * 0.02 + state.mx * 0.08;
    dust.rotation.x = state.my * 0.05;
    dust.position.y = (window.scrollY / window.innerHeight) * 0.35;

    renderer.render(scene, camera);
  };
  onProgress && onProgress(1);
  requestAnimationFrame(render);

  return {
    state,
    setDustColor(hex) { pmat.uniforms.uColor.value.set(hex); }
  };
}
