/* ==========================================================
   Shaders WebGL synchronisés avec le DOM.
   Chaque élément [data-gl] reçoit un plan WebGL placé exactement
   sur lui, à chaque image :
   - "image" : photo avec ondulation + aberration chromatique au survol,
               courbure selon la vitesse de scroll, apparition en pixels.
   - "reel"  : vitrine du hero, transition liquide entre les projets.
   - "flow"  : fond fluide animé (section contact).
   ========================================================== */
import * as THREE from 'three';

const COMMON = /* glsl */`
  varying vec2 vUv;
  uniform vec2 uRes; uniform float uRadius; uniform float uTime;
  uniform float uHover; uniform vec2 uMouse; uniform float uVelocity;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
  float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a*noise(p); p *= 2.02; a *= 0.5; } return v; }
  vec2 cover(vec2 uv, vec2 res, vec2 img){
    float rs = res.x/res.y, ri = img.x/img.y;
    vec2 s = rs < ri ? vec2(rs/ri, 1.0) : vec2(1.0, ri/rs);
    return (uv - 0.5) * s + 0.5;
  }
  float roundMask(){
    vec2 p = (vUv - 0.5) * uRes; vec2 b = uRes * 0.5;
    vec2 q = abs(p) - b + uRadius;
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
    return 1.0 - smoothstep(-1.0, 0.5, d);
  }
  vec2 ripple(vec2 uv){
    vec2 dir = uv - uMouse; float asp = uRes.x / uRes.y;
    float d = length(dir * vec2(asp, 1.0));
    float w = sin(d * 26.0 - uTime * 5.0) * smoothstep(0.45, 0.0, d) * uHover;
    return uv + normalize(dir + 1e-5) * w * 0.012;
  }
`;

const VERT = /* glsl */`
  varying vec2 vUv;
  uniform float uVelocity;
  void main(){
    vUv = uv;
    vec3 p = position;
    p.y += sin(uv.x * 3.14159) * uVelocity * 0.05;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const FRAG_IMAGE = /* glsl */`
  ${COMMON}
  uniform sampler2D uTex; uniform vec2 uImg; uniform float uReveal;
  void main(){
    vec2 uv = ripple(vUv);
    float zoom = 1.0 - 0.07 * uHover - 0.18 * (1.0 - uReveal);
    uv = (uv - 0.5) * zoom + 0.5;
    vec2 cuv = cover(uv, uRes, uImg);
    float shift = 0.0025 * uHover + abs(uVelocity) * 0.012;
    vec3 col;
    col.r = texture2D(uTex, cuv + vec2(shift, 0.0)).r;
    col.g = texture2D(uTex, cuv).g;
    col.b = texture2D(uTex, cuv - vec2(shift, 0.0)).b;
    float l = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(l), col, 0.82 + 0.18 * uHover);
    col *= 1.0 - 0.35 * smoothstep(0.72, 1.0, vUv.y);           // ombre douce sous la barre du site
    // apparition en pixels, du bas vers le haut
    vec2 cell = floor(vUv * vec2(28.0, 22.0));
    float n = hash(cell);
    float edge = vUv.y * 0.8 + n * 0.2;
    float reveal = step(edge, uReveal * 1.05);
    gl_FragColor = vec4(col, roundMask() * reveal);
  }
`;

const FRAG_REEL = /* glsl */`
  ${COMMON}
  uniform sampler2D uTex1; uniform sampler2D uTex2; uniform vec2 uImg1; uniform vec2 uImg2; uniform float uProgress;
  void main(){
    vec2 uv = ripple(vUv);
    float p = uProgress;
    float n = fbm(uv * 3.0 + uTime * 0.05);
    float t = p * 1.6 - 0.3;
    float mask = 1.0 - smoothstep(t - 0.12, t + 0.12, n * 0.7 + vUv.x * 0.3);
    vec2 d = vec2(n - 0.5) * 0.25;
    vec2 uv1 = (uv - 0.5) * (1.0 - 0.08 * p) + 0.5 + d * p;
    vec2 uv2 = (uv - 0.5) * (0.92 + 0.08 * p) + 0.5 - d * (1.0 - p);
    float drift = uTime * 0.01;
    uv1.x += sin(drift) * 0.01; uv2.x += sin(drift) * 0.01;
    float edge = smoothstep(0.0, 0.5, mask) * smoothstep(1.0, 0.5, mask);
    float s = 0.004 + edge * 0.03 + 0.002 * uHover;
    vec3 a = vec3(texture2D(uTex1, cover(uv1 + vec2(s,0), uRes, uImg1)).r, texture2D(uTex1, cover(uv1, uRes, uImg1)).g, texture2D(uTex1, cover(uv1 - vec2(s,0), uRes, uImg1)).b);
    vec3 b = vec3(texture2D(uTex2, cover(uv2 + vec2(s,0), uRes, uImg2)).r, texture2D(uTex2, cover(uv2, uRes, uImg2)).g, texture2D(uTex2, cover(uv2 - vec2(s,0), uRes, uImg2)).b);
    vec3 col = mix(a, b, mask);
    col += edge * vec3(0.55, 0.62, 1.0) * 0.6;                     // liseré cobalt pendant la transition
    col *= 1.0 - 0.45 * smoothstep(0.45, 0.0, vUv.y);             // lisibilité du texte en bas
    col *= 1.0 - 0.25 * smoothstep(0.8, 1.0, vUv.y);
    gl_FragColor = vec4(col, roundMask());
  }
`;

const FRAG_FLOW = /* glsl */`
  ${COMMON}
  uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3;
  void main(){
    vec2 p = vUv * vec2(uRes.x / uRes.y, 1.0);
    vec2 q = vec2(fbm(p * 1.4 + uTime * 0.04), fbm(p * 1.4 + vec2(5.2, 1.3) - uTime * 0.035));
    float m = smoothstep(0.55, 0.0, distance(vUv, uMouse)) * 0.35 * uHover;
    float f = fbm(p * 1.2 + 2.0 * q + m);
    vec3 col = mix(uC1, uC2, smoothstep(0.35, 0.8, f + m));
    col = mix(col, uC3, smoothstep(0.72, 0.98, f + q.x * 0.2) * 0.55);
    float a = smoothstep(0.0, 0.3, vUv.y) * smoothstep(1.0, 0.65, vUv.y);
    col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.03;
    gl_FragColor = vec4(col, a * 0.95);
  }
`;

export async function createGL(canvas, { onProgress, reduce = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, 1, 0, -1, -10, 10);
  const geo = new THREE.PlaneGeometry(1, 1, 24, 24);
  const loader = new THREE.TextureLoader();
  const cache = new Map();

  const els = [...document.querySelectorAll('[data-gl]')];
  const urls = new Set();
  els.forEach((el) => {
    if (el.dataset.gl === 'image') urls.add(el.querySelector('img').getAttribute('src'));
    if (el.dataset.gl === 'reel') el.dataset.images.split(',').forEach((u) => urls.add(u));
  });
  let done = 0;
  const load = (url) => {
    if (!cache.has(url)) {
      cache.set(url, new Promise((res) => loader.load(url, (t) => {
        t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
        done++; onProgress && onProgress(done / urls.size);
        res(t);
      }, undefined, () => { done++; onProgress && onProgress(done / urls.size); res(null); })));
    }
    return cache.get(url);
  };
  const size = (t) => new THREE.Vector2(t ? t.image.width : 1, t ? t.image.height : 1);

  const items = [];
  for (const el of els) {
    const type = el.dataset.gl;
    const u = {
      uRes: { value: new THREE.Vector2(1, 1) }, uRadius: { value: 0 }, uTime: { value: 0 },
      uHover: { value: 0 }, uMouse: { value: new THREE.Vector2(0.5, 0.5) }, uVelocity: { value: 0 }
    };
    let frag;
    if (type === 'image') {
      const t = await load(el.querySelector('img').getAttribute('src'));
      if (!t) continue;
      Object.assign(u, { uTex: { value: t }, uImg: { value: size(t) }, uReveal: { value: reduce ? 1 : 0 } });
      frag = FRAG_IMAGE;
    } else if (type === 'reel') {
      const ts = await Promise.all(el.dataset.images.split(',').map(load));
      Object.assign(u, {
        uTex1: { value: ts[0] }, uTex2: { value: ts[1] || ts[0] },
        uImg1: { value: size(ts[0]) }, uImg2: { value: size(ts[1] || ts[0]) }, uProgress: { value: 0 }
      });
      el._textures = ts;
      frag = FRAG_REEL;
    } else if (type === 'flow') {
      Object.assign(u, {
        uC1: { value: new THREE.Color('#05050a') }, uC2: { value: new THREE.Color('#2a36a8') }, uC3: { value: new THREE.Color('#c9d2ff') }
      });
      frag = FRAG_FLOW;
    } else continue;

    const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: frag, transparent: true, depthTest: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    scene.add(mesh);

    const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    u.uRadius.value = radius;

    const target = el.closest('a, section') && type === 'flow' ? el.closest('section') : el;
    target.addEventListener('pointerenter', () => window.gsap && gsap.to(u.uHover, { value: 1, duration: 0.8, ease: 'power3.out' }));
    target.addEventListener('pointerleave', () => window.gsap && gsap.to(u.uHover, { value: 0, duration: 1, ease: 'power3.out' }));
    target.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const mx = (e.clientX - r.left) / r.width, my = 1 - (e.clientY - r.top) / r.height;
      window.gsap ? gsap.to(u.uMouse.value, { x: mx, y: my, duration: 0.6, ease: 'power3.out' }) : u.uMouse.value.set(mx, my);
    });

    items.push({ el, u, mesh, type });
    el.classList.add('gl-ready');
  }
  document.documentElement.classList.add('gl-on');

  let W = 1, H = 1;
  const resize = () => {
    W = window.innerWidth; H = window.innerHeight;
    renderer.setSize(W, H, false);
    camera.right = W; camera.bottom = -H; camera.updateProjectionMatrix();
    items.forEach((it) => { it.u.uRadius.value = parseFloat(getComputedStyle(it.el).borderTopLeftRadius) || 0; });
  };
  resize();
  window.addEventListener('resize', resize);

  let velocity = 0, targetVel = 0;
  const clock = new THREE.Clock();
  let running = true;
  document.addEventListener('visibilitychange', () => { running = !document.hidden; });

  const frame = () => {
    requestAnimationFrame(frame);
    if (!running) return;
    const t = clock.getElapsedTime();
    velocity += (targetVel - velocity) * 0.1;
    targetVel *= 0.9;
    for (const it of items) {
      const r = it.el.getBoundingClientRect();
      const vis = r.bottom > -50 && r.top < H + 50 && r.width > 0;
      it.mesh.visible = vis;
      if (!vis) continue;
      it.mesh.position.set(r.left + r.width / 2, -(r.top + r.height / 2), 0);
      it.mesh.scale.set(r.width, r.height, 1);
      it.u.uRes.value.set(r.width, r.height);
      it.u.uTime.value = t;
      it.u.uVelocity.value = it.type === 'flow' ? 0 : velocity;
    }
    renderer.render(scene, camera);
  };
  requestAnimationFrame(frame);

  return {
    items,
    setVelocity(v) { targetVel = Math.max(-1, Math.min(1, v)); },
    get(el) { return items.find((i) => i.el === el); }
  };
}
