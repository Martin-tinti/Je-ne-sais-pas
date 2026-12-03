/* ==========================================================
   L'île du studio — monde 3D
   - Une boule de lumière qui roule (vraie physique) sur une île flottante
   - Clic / toucher pour s'y rendre, clavier pour la piloter, Espace pour sauter
   - On bouscule les tonneaux et les caisses, on visite les lieux
   - Près d'un lieu : bouton « Entrer » → portail → page du lieu
   Ressources 3D, textures et ciel : Poly Haven (CC0)
   ========================================================== */
import * as THREE from 'three';
import * as CANNON from './vendor/cannon-es.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ➜ À personnaliser
const STUDIO = 'Studio Nuit';
const EMAIL = 'contact@votre-domaine.fr';

const SKY = 0x05070f;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const small = Math.min(window.innerWidth, window.innerHeight) < 700;
const params = new URLSearchParams(location.search);
let quality = params.get('q') === 'low' ? 'low' : 'high';
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
$$('.js-brand').forEach((e) => (e.textContent = STUDIO));
document.title = `${STUDIO} — L'île`;

/* ---------------------------------------------------------- */
/*  Contenu                                                    */
/* ---------------------------------------------------------- */
const PROJECTS = [
  { id: 'noctis', name: 'Noctis', kicker: 'Maison de parfum', sub: 'Site de marque immersif', img: 'assets/img/noctis.jpg', color: '#f2a54a', logo: 'serif', nav: ['Collections', 'Maison', 'Boutique'],
    lead: "Une maison de parfum confidentielle qui voulait faire ressentir ses fragrances avant même qu'on les sente.",
    defi: "Vendre une émotion invisible à travers un écran, sans tomber dans les clichés du luxe.",
    idee: "Chaque parfum devient une heure du jour : la lumière du site change selon la fragrance explorée.",
    points: ['Lumière qui suit la fragrance choisie', 'Boutique avec coffret d\'échantillons', 'Histoire de la maison racontée au scroll', 'Site bilingue français / anglais'] },
  { id: 'volta', name: 'Volta', kicker: 'Mobilité électrique', sub: 'Expérience produit en 3D', img: 'assets/img/volta.jpg', color: '#46c8ff', logo: 'mono', nav: ['Modèles', 'Recharge', 'Essai'],
    lead: "Une jeune marque de véhicules électriques qui voulait rendre la recharge aussi désirable que la conduite.",
    defi: "Expliquer l'autonomie et la recharge sans tableaux techniques indigestes.",
    idee: "Un configurateur où l'on suit l'énergie, de la borne jusqu'aux roues, d'un seul geste.",
    points: ['Configurateur 3D en temps réel', "Calculateur d'autonomie", "Réservation d'essai en 2 clics", 'Carte des bornes de recharge'] },
  { id: 'brume', name: 'Atelier Brume', kicker: 'Céramiste', sub: 'Boutique en ligne', img: 'assets/img/brume.jpg', color: '#e9c9a0', logo: 'serif', nav: ['Boutique', 'Atelier', 'Panier (2)'],
    lead: "Une céramiste qui vend des pièces uniques et voulait que sa boutique ait la douceur de son atelier.",
    defi: "Montrer la matière et le geste, et vendre des pièces qui n'existent qu'en un exemplaire.",
    idee: "Des fiches produits qu'on fait tourner du doigt, comme on tourne un bol entre ses mains.",
    points: ['Pièces uniques avec stock en direct', 'Vues produit à 360°', "Journal de l'atelier", 'Paiement sécurisé Stripe'] },
  { id: 'orbe', name: 'Orbe', kicker: 'Fintech', sub: 'Landing page', img: 'assets/img/orbe.jpg', color: '#7cf2a0', logo: 'sans', nav: ['Produit', 'Tarifs', 'Connexion'],
    lead: "Une application d'épargne qui voulait inspirer confiance à ceux qui n'osent pas parler d'argent.",
    defi: "Rassurer, simplifier, et faire passer à l'inscription en moins d'une minute.",
    idee: "Un simulateur : on déplace un curseur et on voit son épargne pousser comme une plante.",
    points: ["Simulateur d'épargne animé", 'Inscription en 3 étapes', 'Preuves de sécurité claires', 'Pensé d\'abord pour le mobile'] },
  { id: 'lumen', name: 'Maison Lumen', kicker: 'Hôtel & spa', sub: 'Site de réservation', img: 'assets/img/lumen.jpg', color: '#ffcf8a', logo: 'wide', nav: ['Chambres', 'Spa', 'Réserver'],
    lead: "Un hôtel de bord de mer qui dépendait des plateformes et voulait des réservations en direct.",
    defi: "Donner envie de réserver en direct plutôt que sur les grandes plateformes.",
    idee: "Le site suit la course du soleil : on visite l'hôtel de l'aube au crépuscule, chambre par chambre.",
    points: ['Réservation directe sans commission', 'Visite des chambres en plein écran', 'Séjours et soins du spa', 'Avis des clients mis en avant'] },
  { id: 'ardoise', name: 'Ardoise', kicker: 'Restaurant', sub: 'Réservation en ligne', img: 'assets/img/ardoise.jpg', color: '#ff8a6a', logo: 'serif', nav: ['Carte', 'Événements', 'Réserver'],
    lead: "Un restaurant de quartier dont la carte change chaque semaine et dont le téléphone sonnait sans arrêt.",
    defi: "Faire vivre une carte qui change sans cesse et libérer le téléphone.",
    idee: "Une ardoise numérique que le chef met à jour depuis son téléphone, et une réservation en 20 secondes.",
    points: ['Carte modifiable par le chef', 'Réservation en ligne', 'Privatisations et événements', 'Fiche Google optimisée'] }
];

const PLAZA = new THREE.Vector3(0, 0, 6);
const R = 44; // rayon de l'île
const PLACES = [];
PROJECTS.forEach((p, i) => {
  const a = THREE.MathUtils.degToRad(-64 + i * (128 / (PROJECTS.length - 1)));
  const pos = new THREE.Vector3(Math.sin(a) * 25, 0, -3 - Math.cos(a) * 23);
  PLACES.push({ id: p.id, type: 'project', project: p, name: p.name, kicker: `Projet ${String(i + 1).padStart(2, '0')} · ${p.kicker}`, sub: p.sub, color: p.color, pos, thumb: p.img });
});
PLACES.push(
  { id: 'manifeste', type: 'about', name: 'Manifeste', kicker: 'Le studio', sub: 'Qui je suis et ce que je fais', color: '#dfe6ff', pos: new THREE.Vector3(0, 0, -6) },
  { id: 'offres', type: 'offers', name: 'Offres', kicker: 'Tarifs', sub: 'De 1 490 € au projet sur mesure', color: '#9fb0ff', pos: new THREE.Vector3(31, 0, 10) },
  { id: 'methode', type: 'method', name: 'Méthode', kicker: 'Comment on travaille', sub: '4 étapes, zéro surprise', color: '#b6f0ff', pos: new THREE.Vector3(16, 0, 29) },
  { id: 'contact', type: 'contact', name: 'Contact', kicker: 'Démarrer un projet', sub: 'Réponse sous 48 h, devis gratuit', color: '#c9b6ff', pos: new THREE.Vector3(-16, 0, 29) },
  { id: 'classique', type: 'link', name: 'Version classique', kicker: 'Autre façon de visiter', sub: 'Tout le site sur une seule page', color: '#f2f0ea', pos: new THREE.Vector3(-31, 0, 10), href: 'site.html' }
);
PLACES.forEach((pl) => {
  const dir = PLAZA.clone().sub(pl.pos).setY(0).normalize();
  pl.dir = dir;
  pl.stand = pl.pos.clone().addScaledVector(dir, pl.type === 'project' ? 6 : pl.type === 'about' ? 6.5 : 5.5);
  pl.near = 7.5;
  pl.glowV = 0;
});
const byId = (id) => PLACES.find((p) => p.id === id);
const START = new THREE.Vector3(0, 0, 15);

/* ---------------------------------------------------------- */
/*  Rendu                                                      */
/* ---------------------------------------------------------- */
const canvas = $('.world');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  $('.js-intro-label').textContent = 'Votre navigateur ne gère pas la 3D';
  $('.intro__lead').innerHTML = 'Pas de souci : <a href="site.html" style="text-decoration:underline">ouvrez la version classique</a>.';
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = quality === 'high';
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// Bruit commun à tous les shaders
const NOISE = `
  float hsh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float nz(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
    return mix(mix(hsh(i), hsh(i+vec2(1,0)), u.x), mix(hsh(i+vec2(0,1)), hsh(i+vec2(1,1)), u.x), u.y); }
  float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a*nz(p); p = p*2.03 + 17.0; a *= 0.5; } return v; }
`;
const TIME = { value: 0 };
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(SKY, 0.009);
scene.background = new THREE.Color(SKY);
scene.add(new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uTime: TIME },
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform float uTime; varying vec3 vP;
    float h(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
    float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
      return mix(mix(mix(h(i), h(i+vec3(1,0,0)), f.x), mix(h(i+vec3(0,1,0)), h(i+vec3(1,1,0)), f.x), f.y),
                 mix(mix(h(i+vec3(0,0,1)), h(i+vec3(1,0,1)), f.x), mix(h(i+vec3(0,1,1)), h(i+vec3(1,1,1)), f.x), f.y), f.z); }
    void main(){
      float y = vP.y;
      vec3 col = mix(vec3(0.035, 0.045, 0.1), vec3(0.012, 0.014, 0.03), smoothstep(-0.05, 0.5, y));
      col = mix(col, vec3(0.02, 0.027, 0.06), smoothstep(0.0, -0.4, y));
      vec3 q = floor(vP * 240.0); float st = step(0.9982, h(q));
      col += vec3(0.85, 0.88, 1.0) * st * (0.3 + 0.9 * h(q + 3.0)) * smoothstep(0.05, 0.35, y);
      // aurore : rideaux qui ondulent lentement
      float az = atan(vP.z, vP.x);
      float curtain = smoothstep(0.06, 0.2, y) * smoothstep(0.55, 0.22, y);
      float flow = n3(vec3(az * 2.2 + uTime * 0.025, y * 3.0, uTime * 0.03));
      float rays = pow(n3(vec3(az * 26.0 + flow * 6.0, y * 1.2, uTime * 0.06)), 2.5);
      float mask = smoothstep(0.35, 0.75, flow);
      vec3 aur = mix(vec3(0.25, 0.45, 1.0), vec3(0.55, 0.35, 1.0), smoothstep(0.15, 0.45, y));
      col += aur * curtain * mask * (0.35 + rays) * 0.16;
      gl_FragColor = vec4(col, 1.0);
    }`
})));
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 600);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.4, 0.6, 0.92);
bloom.enabled = quality === 'high';
composer.addPass(bloom);
const finalPass = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uWarp: { value: 0 }, uPortal: { value: 0 }, uPC: { value: new THREE.Vector2(0.5, 0.5) }, uPColor: { value: new THREE.Color(0xdfe6ff) }, uAspect: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; uniform float uWarp; uniform float uPortal; uniform vec2 uPC; uniform vec3 uPColor; uniform float uAspect; varying vec2 vUv;
    ${NOISE}
    void main(){
      vec2 c = vUv - 0.5; float d = dot(c, c);
      vec2 uv = vUv - c * d * uWarp * 0.7;
      // vortex : la scène s'enroule autour du lieu, puis un anneau de lumière s'ouvre
      vec2 pv = (uv - uPC) * vec2(uAspect, 1.0);
      float pr = length(pv), pa = atan(pv.y, pv.x);
      float R = uPortal * 1.9;
      float twist = uPortal * 2.6 * smoothstep(R + 0.6, 0.0, pr);
      float ca = cos(twist), sa = sin(twist);
      vec2 tw = mat2(ca, -sa, sa, ca) * pv * (1.0 - 0.35 * uPortal * smoothstep(R + 0.4, 0.0, pr));
      uv = uPC + tw / vec2(uAspect, 1.0);
      float ab = 0.004 * d + 0.03 * uWarp * d;
      vec3 col = vec3(texture2D(tDiffuse, uv - c * ab).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv + c * ab).b);
      float edge = R + (fbm(vec2(pa * 2.0, uTime * 1.5)) - 0.5) * 0.25 * uPortal;
      float inside = smoothstep(edge, edge - 0.08, pr) * step(0.001, uPortal);
      float ring = smoothstep(0.06, 0.0, abs(pr - edge)) * step(0.001, uPortal) * (1.0 - smoothstep(0.85, 1.0, uPortal));
      vec3 deep = mix(uPColor * 0.25, vec3(0.02, 0.02, 0.05), smoothstep(0.0, R, pr));
      col = mix(col, deep + uPColor * fbm(tw * 6.0 - uTime) * 0.3, inside);
      col += uPColor * ring * 2.5;
      col *= 1.0 - d * 0.9;
      col += (fract(sin(dot(vUv * vec2(1931.0, 1093.0) + fract(uTime), vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.012;
      gl_FragColor = vec4(col, 1.0);
    }`
});
composer.addPass(finalPass);
composer.addPass(new OutputPass());

const U = { uTime: { value: 0 }, uPlayer: { value: new THREE.Vector3() } };
// Matières de la galerie : une porcelaine mate pour tous les objets, une pierre sombre pour l'île
const porcelain = new THREE.MeshPhysicalMaterial({ color: 0xcfcbc3, roughness: 0.6, clearcoat: 0.2, clearcoatRoughness: 0.5 });
const REVEAL = { value: 0 };
porcelain.onBeforeCompile = (sh) => {
  Object.assign(sh.uniforms, { uTime: TIME, uPlayer: U.uPlayer, uReveal: REVEAL });
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform float uTime; uniform vec3 uPlayer; uniform float uReveal;\n' + NOISE)
    .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      float dn = fbm(vWP.xz * 0.35) * 0.7 + vWP.y * 0.08;
      float rv = uReveal * 1.25 - 0.1;
      if (dn > rv) discard;`)
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      vec3 vd = normalize(vViewPosition);
      float fres = pow(1.0 - abs(dot(normal, vd)), 3.0);
      totalEmissiveRadiance += vec3(0.5, 0.58, 1.0) * fres * 0.22;
      totalEmissiveRadiance += vec3(0.8, 0.85, 1.0) * exp(-distance(vWP, uPlayer) * 0.7) * 0.35;
      totalEmissiveRadiance += vec3(0.6, 0.7, 1.0) * smoothstep(0.08, 0.0, rv - dn) * 3.0 * step(rv, 1.1);`);
};

/* ---------- Chargement ---------- */
const manager = new THREE.LoadingManager();
const texLoader = new THREE.TextureLoader(manager);
const gltfLoader = new GLTFLoader(manager);
const models = {};
const loadModel = (id, scale = 1) => new Promise((res) => {
  gltfLoader.load(`assets/3d/${id}/${id}_1k.gltf`, (g) => {
    g.scene.traverse((o) => {
      if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material) o.material.envMapIntensity = 0.9; }
    });
    g.scene.scale.setScalar(scale);
    models[id] = g.scene; res(g.scene);
  }, undefined, () => res(null));
});
const clone = (id) => {
  if (id === 'cube') { const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), porcelain); m.geometry.translate(0, 0.55, 0); m.castShadow = m.receiveShadow = true; return m; }
  if (!models[id]) return new THREE.Group();
  const c = models[id].clone(true);
  c.traverse((o) => { if (o.isMesh) o.material = porcelain; });
  return c;
};

const pbr = (name, repeat, extra = {}) => {
  const set = (t, srgb) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return new THREE.MeshStandardMaterial({
    map: set(texLoader.load(`assets/tex/${name}_diff.jpg`), true),
    normalMap: set(texLoader.load(`assets/tex/${name}_nor.jpg`)),
    roughnessMap: extra.rough ? set(texLoader.load(`assets/tex/${name}_rough.jpg`)) : null,
    roughness: 1, ...extra.mat
  });
};

/* ---------- Ciel de nuit (HDRI) ---------- */
new RGBELoader(manager).load('assets/hdr/night_2k.hdr', (hdr) => {
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromEquirectangular(hdr).texture;
  porcelain.envMapIntensity = 0.35;
  pm.dispose();
});

/* ---------- Lumières ---------- */
const moon = new THREE.DirectionalLight(0xdfe4ff, 1.1);
moon.position.set(-28, 46, 18);
moon.castShadow = true;
moon.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
Object.assign(moon.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 140 });
moon.shadow.bias = -0.0004; moon.shadow.normalBias = 0.04;
scene.add(moon, new THREE.HemisphereLight(0x9aa6d6, 0x0a0c16, 0.55));

// Texture de lueur
const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.22, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
})();
const sprite = (color, scale, opacity = 1) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  s.scale.setScalar(scale); return s;
};

/* ---------- Bruit pour le relief ---------- */
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, y) => {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x, y) => { let s = 0, a = 0.5; for (let i = 0; i < 4; i++) { s += a * vnoise(x, y); x *= 2.03; y *= 2.03; a *= 0.5; } return s; };
const segDist = (x, z, a, b) => {
  const t = Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z)) / ((b.x - a.x) ** 2 + (b.z - a.z) ** 2)));
  return Math.hypot(x - (a.x + t * (b.x - a.x)), z - (a.z + t * (b.z - a.z)));
};
const onPath = (x, z, w) => PLACES.some((p) => segDist(x, z, PLAZA, p.stand) < w);
const nearPlace = (x, z, d) => PLACES.some((p) => Math.hypot(p.pos.x - x, p.pos.z - z) < d) || Math.hypot(x - PLAZA.x, z - PLAZA.z) < 6 || Math.hypot(x - START.x, z - START.z) < 5;
const islandH = (x, z) => {
  const r = Math.hypot(x, z);
  let h = (fbm(x * 0.07 + 3, z * 0.07) - 0.5) * 0.35;
  if (r > R - 3.5) h -= Math.pow((r - (R - 3.5)) / 3.5, 2) * 1.4;
  return h;
};

/* ---------- L'île : dessus ---------- */
const RIPPLES = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -99, 0));
let ripI = 0;
const ripple = (x, z, strength = 1) => { RIPPLES[ripI].set(x, z, TIME.value, strength); ripI = (ripI + 1) % RIPPLES.length; };
const island = new THREE.Group(); scene.add(island);
let topMat, underMat;
{
  const geo = new THREE.RingGeometry(0.01, R, 180, 70).rotateX(-Math.PI / 2);
  const p = geo.attributes.position, uv = geo.attributes.uv;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    p.setY(i, islandH(x, z) * 0.35);
    uv.setXY(i, x / 7, z / 7);
    // chemins plus clairs, terre battue
    const r = Math.hypot(x, z) / R;
    const path = Math.max(0, 1 - Math.min(...PLACES.map((pl) => segDist(x, z, PLAZA, pl.stand))) / 1.8);
    const k = 1 - r * r * 0.35 + path * 0.55;
    col.set([k, k, k * 1.04], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color: 0x1a1e32, roughness: 0.85, metalness: 0, vertexColors: true });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uTime: TIME, uPlayer: U.uPlayer, uRip: { value: RIPPLES } });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform float uTime; uniform vec3 uPlayer; uniform vec4 uRip[6];')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float d = distance(vWP.xz, uPlayer.xz);
        vec2 g = fract(vWP.xz / 1.2) - 0.5;
        float dots = smoothstep(0.06, 0.025, length(g)) * exp(-d * 0.42);
        float waves = 0.0;
        for (int i = 0; i < 6; i++) {
          vec4 r = uRip[i]; float age = uTime - r.z;
          if (age < 0.0 || age > 3.0) continue;
          float rad = age * 7.0;
          waves += smoothstep(0.45, 0.0, abs(distance(vWP.xz, r.xy) - rad)) * exp(-age * 1.4) * r.w;
        }
        float halo = exp(-d * 0.45);
        totalEmissiveRadiance += vec3(0.62, 0.7, 1.0) * (dots * 0.55 + waves * 0.9) + vec3(0.35, 0.4, 0.8) * halo * 0.1;`);
  };
  const top = new THREE.Mesh(geo, mat);
  top.receiveShadow = true;
  island.add(top);
  topMat = mat;
}
/* ---------- Mer de nuages ---------- */
{
  const sea = new THREE.Mesh(new THREE.CircleGeometry(420, 96).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false,
    uniforms: { uTime: TIME },
    vertexShader: 'varying vec3 vWP; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uTime; varying vec3 vWP; ${NOISE}
      void main(){
        vec2 p = vWP.xz * 0.012;
        vec2 q = vec2(fbm(p + uTime * 0.01), fbm(p + vec2(4.0, 1.3) - uTime * 0.008));
        float f = fbm(p * 1.6 + q * 1.8 + uTime * 0.006);
        float dens = smoothstep(0.35, 0.8, f);
        vec3 col = mix(vec3(0.03, 0.04, 0.09), vec3(0.16, 0.19, 0.34), dens);
        col += vec3(0.3, 0.34, 0.6) * pow(dens, 3.0) * 0.4;
        float r = length(vWP.xz);
        float a = dens * smoothstep(420.0, 160.0, r) * 0.9;
        gl_FragColor = vec4(col, a);
      }`
  }));
  sea.position.y = -34; sea.renderOrder = -1;
  scene.add(sea);
}

/* ---------- L'île : dessous rocheux ---------- */
{
  const pts = [];
  for (let i = 0; i <= 30; i++) {
    const t = i / 30;
    pts.push(new THREE.Vector2(Math.max(R * Math.pow(1 - t, 0.55) * (1 - 0.04 * Math.sin(t * 25)), 0.05), -1.4 - t * 34));
  }
  const geo = new THREE.LatheGeometry(pts, 160);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const a = Math.atan2(z, x), r = Math.hypot(x, z);
    const n = fbm(Math.cos(a) * 3 + 10, Math.sin(a) * 3 + y * 0.12);
    const k = 1 + (n - 0.5) * 0.18 * Math.min(1, -y / 6);
    p.setXYZ(i, Math.cos(a) * r * k, y, Math.sin(a) * r * k);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color: 0x141729, roughness: 0.9, side: THREE.DoubleSide, flatShading: false });
  const under = new THREE.Mesh(geo, mat);
  under.receiveShadow = true;
  island.add(under);
  underMat = mat;
  // lueur sous l'île

}

/* ---------- Herbe animée par le vent ---------- */
let grass = null;
{
  const N = quality === 'low' ? 2500 : small ? 7000 : 16000;
  const blade = new THREE.PlaneGeometry(0.07, 0.38, 1, 3);
  blade.translate(0, 0.19, 0);
  const bp = blade.attributes.position;
  for (let i = 0; i < bp.count; i++) bp.setX(i, bp.getX(i) * (1 - bp.getY(i) / 0.4));
  const mesh = new THREE.InstancedMesh(blade, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, fog: true,
    uniforms: { ...U, ...THREE.UniformsLib.fog },
    vertexShader: `uniform float uTime; uniform vec3 uPlayer; varying float vY; varying float vLight; varying float vShade;
      #include <fog_pars_vertex>
      void main(){
        vY = uv.y;
        vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
        float wind = sin(uTime * 1.6 + w.x * 0.35 + w.z * 0.22) * 0.18 + sin(uTime * 3.1 + w.x * 1.3) * 0.05;
        w.x += wind * vY * vY; w.z += wind * 0.5 * vY * vY;
        float d = distance(w.xz, uPlayer.xz);
        vec2 push = normalize(w.xz - uPlayer.xz + 1e-4) * smoothstep(1.6, 0.0, d) * 0.45 * vY;
        w.xz += push;
        vLight = exp(-d * 0.35);
        vShade = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
        vec4 mvPosition = viewMatrix * w;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `varying float vY; varying float vLight; varying float vShade;
      #include <fog_pars_fragment>
      void main(){
        vec3 base = mix(vec3(0.012, 0.03, 0.02), vec3(0.05, 0.11, 0.07), vY) * (0.7 + 0.6 * vShade);
        base += vec3(0.35, 0.42, 0.7) * vLight * vY * 0.5;
        gl_FragColor = vec4(base, 1.0);
        #include <fog_fragment>
      }`
  }), N);
  const m = new THREE.Object3D();
  let k = 0, tries = 0;
  while (k < N && tries < N * 6) {
    tries++;
    const r = Math.sqrt(Math.random()) * (R - 4.5), a = Math.random() * Math.PI * 2;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (onPath(x, z, 1.9) || nearPlace(x, z, 4.2)) continue;
    // touffes
    const clump = fbm(x * 0.15, z * 0.15);
    if (Math.random() > clump * 1.5) continue;
    m.position.set(x, islandH(x, z) - 0.02, z);
    m.rotation.set(0, Math.random() * Math.PI, 0);
    const s = 0.6 + Math.random() * 0.9; m.scale.set(s, s * (0.8 + clump), s);
    m.updateMatrix(); mesh.setMatrixAt(k++, m.matrix);
  }
  mesh.count = k;
  mesh.frustumCulled = false;
  // herbe retirée : version épurée
  grass = mesh;
}

/* ---------- Physique ---------- */
const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -22, 0) });
world.broadphase = new CANNON.SAPBroadphase(world);
world.allowSleep = true;
const matGround = new CANNON.Material('ground'), matBall = new CANNON.Material('ball'), matProp = new CANNON.Material('prop');
world.addContactMaterial(new CANNON.ContactMaterial(matGround, matBall, { friction: 0.5, restitution: 0.25 }));
world.addContactMaterial(new CANNON.ContactMaterial(matGround, matProp, { friction: 0.6, restitution: 0.1 }));
world.addContactMaterial(new CANNON.ContactMaterial(matBall, matProp, { friction: 0.3, restitution: 0.35 }));
world.addContactMaterial(new CANNON.ContactMaterial(matProp, matProp, { friction: 0.5, restitution: 0.15 }));
{
  const ground = new CANNON.Body({ mass: 0, material: matGround });
  ground.addShape(new CANNON.Cylinder(R - 1.2, R - 1.2, 4, 48));
  ground.position.set(0, -2, 0);
  world.addBody(ground);
}
const staticBox = (x, y, z, hx, hy, hz, rotY = 0) => {
  const b = new CANNON.Body({ mass: 0, material: matGround });
  b.addShape(new CANNON.Box(new CANNON.Vec3(hx, hy, hz)));
  b.position.set(x, y, z); b.quaternion.setFromEuler(0, rotY, 0);
  world.addBody(b); return b;
};
const staticCyl = (x, y, z, r, h) => {
  const b = new CANNON.Body({ mass: 0, material: matGround });
  b.addShape(new CANNON.Cylinder(r, r, h, 16));
  b.position.set(x, y, z); world.addBody(b); return b;
};

/* ---------- Matériaux et décor des lieux ---------- */
const interactive = []; const animated = []; const labels = [];
const labelsBox = $('.labels');
const dark = new THREE.MeshStandardMaterial({ color: 0x15161d, roughness: 0.35, metalness: 0.85 });
const stone = new THREE.MeshStandardMaterial({ color: 0x2a2c36, roughness: 0.8, metalness: 0.1 });

const addLabel = (place, pos, title, sub, cls = '') => {
  const el = document.createElement('div');
  el.className = 'label ' + cls;
  el.innerHTML = `<b></b>${sub ? '<span></span>' : ''}${cls ? '' : '<button type="button" class="label__go"><span></span><b aria-hidden="true">↗</b></button>'}`;
  el.querySelector('b').textContent = title;
  if (sub) el.querySelector('span').textContent = sub;
  const go = el.querySelector('.label__go');
  if (go) {
    go.style.setProperty('--c', place.color);
    go.querySelector('span').textContent = place.type === 'link' ? 'Ouvrir' : 'Entrer';
    go.setAttribute('aria-label', `${place.type === 'link' ? 'Ouvrir' : 'Entrer dans'} ${title}`);
    go.addEventListener('click', (e) => { e.stopPropagation(); enter(place); });
  }
  labelsBox.appendChild(el);
  labels.push({ el, pos, place, base: cls ? null : place.pos.clone().setY(0.6) });
};
const groundRing = (place, r, opacity = 0.4) => {
  const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.04, 128).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: place.color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  ring.position.copy(place.pos).setY(0.06);
  scene.add(ring); place.ring = ring;
};
const COVER = `vec2 cover(vec2 uv, vec2 res, vec2 img){ float rs = res.x/res.y, ri = img.x/img.y; vec2 s = rs < ri ? vec2(rs/ri,1.0) : vec2(1.0,ri/rs); return (uv-0.5)*s+0.5; }`;
const screenMat = (tex, size, color) => new THREE.ShaderMaterial({
  uniforms: { ...U, uTex: { value: tex }, uImg: { value: new THREE.Vector2(1, 1) }, uSize: { value: size }, uNear: { value: 0 }, uColor: { value: new THREE.Color(color) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D uTex; uniform vec2 uImg; uniform vec2 uSize; uniform float uNear; uniform float uTime; uniform vec3 uColor; varying vec2 vUv; ${COVER}
    void main(){
      vec2 uv = vUv;
      float line = uNear * 1.25 - 0.1;
      float wave = smoothstep(0.12, 0.0, abs(vUv.y - line)) * (1.0 - smoothstep(0.85, 1.0, uNear));
      uv.x += wave * 0.01 * sin(vUv.y * 80.0 + uTime * 10.0);
      vec2 c = cover((uv - 0.5) * (1.0 - 0.04 * uNear) + 0.5, uSize, uImg);
      vec3 col = texture2D(uTex, c).rgb;
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      float colored = smoothstep(line + 0.02, line - 0.02, vUv.y);
      col = mix(vec3(l) * 0.75, col, colored);
      col *= 0.62 + 0.5 * uNear;
      col += uColor * wave * 0.9;
      gl_FragColor = vec4(col, 1.0);
    }`
});
const beam = (pl, H, r0, r1) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, H, 40, 1, true), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(pl.color) }, uGlow: { value: 0 }, uTime: U.uTime },
    vertexShader: `varying vec2 vUv; varying float vRim;
      void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vec3 n = normalize(normalMatrix * normal); vRim = abs(dot(n, normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uGlow; uniform float uTime; varying vec2 vUv; varying float vRim;
      void main(){ float a = pow(1.0 - vUv.y, 2.5) * pow(vRim, 3.0);
        gl_FragColor = vec4(uColor * a * (0.035 + 0.22 * uGlow), 1.0); }`
  }));
  m.position.set(pl.pos.x, H / 2, pl.pos.z); scene.add(m);
  pl.beam = m.material.uniforms;
};
const faceY = (pl) => Math.atan2(pl.dir.x, pl.dir.z);

function buildPlaces() {
  PLACES.forEach((pl) => {
    const rotY = faceY(pl);
    if (pl.type === 'project') {
      const portrait = pl.project.id === 'noctis';
      const w = portrait ? 3.6 : 6.2, h = portrait ? 4.8 : 4.0;
      const g = new THREE.Group(); g.position.copy(pl.pos); g.rotation.y = rotY; scene.add(g);
      const tex = texLoader.load(pl.project.img, (t) => mat.uniforms.uImg.value.set(t.image.width, t.image.height));
      tex.colorSpace = THREE.SRGBColorSpace;
      const mat = screenMat(tex, new THREE.Vector2(w, h), pl.color);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      screen.position.set(0, h / 2 + 1.0, 0.095);
      const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, h + 0.24, 0.16), porcelain);
      back.position.set(0, h / 2 + 1.0, 0); back.castShadow = true;
      const stem = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.0, 0.22), porcelain); stem.position.set(0, 0.5, 0);
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.14, 48), porcelain); plinth.position.y = 0.07;
      [stem, plinth].forEach((o) => { o.castShadow = true; o.receiveShadow = true; });
      g.add(back, screen, stem, plinth);
      const light = sprite(pl.color, Math.max(w, h) * 2.2, 0.05); light.position.set(0, h / 2 + 1, -0.4); g.add(light);
      staticCyl(pl.pos.x, 0.5, pl.pos.z, 1.2, 1.0);
      staticBox(pl.pos.x, h / 2 + 1, pl.pos.z, (w + 0.24) / 2, h / 2 + 0.12, 0.1, rotY);
      groundRing(pl, 3.2, 0.3);
      beam(pl, 30, 1.8, 4.2);
      pl.uni = [mat.uniforms];
      pl.focus = new THREE.Vector3(pl.pos.x, h / 2 + 1, pl.pos.z);
      animated.push(() => { light.material.opacity = 0.03 + 0.14 * pl.glowV; });
      interactive.push({ mesh: screen, place: pl }, { mesh: back, place: pl });
      addLabel(pl, new THREE.Vector3(pl.pos.x, h + 2.4, pl.pos.z), pl.name, pl.project.kicker);
    }

    if (pl.type === 'about') {
      // L'arbre du studio, entouré de lanternes, et la sculpture lumineuse
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 1.1, 64), porcelain); ped.position.set(pl.pos.x, 0.55, pl.pos.z); ped.castShadow = ped.receiveShadow = true; scene.add(ped);
      staticCyl(pl.pos.x, 0.55, pl.pos.z, 1.8, 1.1);
      const g = new THREE.Group(); g.position.set(pl.pos.x, 3.8, pl.pos.z); scene.add(g);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.9, 64, 32), porcelain); core.castShadow = true;
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.035, 12, 120), porcelain);
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.025, 12, 120), porcelain);
      g.add(core, ring1, ring2);
      animated.push((t) => { ring1.rotation.set(t * 0.3, t * 0.2, 0); ring2.rotation.set(-t * 0.2, 0, t * 0.25); g.position.y = 3.8 + Math.sin(t) * 0.15; });
      const hit = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.copy(g.position); scene.add(hit);
      groundRing(pl, 3.4, 0.35); beam(pl, 24, 1.2, 3.2);
      interactive.push({ mesh: hit, place: pl }, { mesh: ped, place: pl });
      pl.focus = g.position.clone();
      addLabel(pl, new THREE.Vector3(pl.pos.x, 6.6, pl.pos.z), pl.name, pl.kicker);
    }

    if (pl.type === 'offers') {
      const g = new THREE.Group(); g.position.copy(pl.pos); g.rotation.y = rotY; scene.add(g);
      [['Lancement', '1 490 €', 3.2], ['Signature', '3 900 €', 5.0], ['Immersif', 'Sur devis', 4.1]].forEach(([n, price, hh], k) => {
        const box = new THREE.Mesh(new THREE.BoxGeometry(1.8, hh, 1.0), porcelain);
        box.position.set((k - 1) * 3.2, hh / 2, 0); box.castShadow = box.receiveShadow = true;
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.03, hh * 0.7, 1.02), new THREE.MeshBasicMaterial({ color: 0x9fb0ff, toneMapped: false }));
        strip.position.set((k - 1) * 3.2, hh / 2, 0);
        g.add(box, strip);
        g.updateMatrixWorld(true);
        const wp = new THREE.Vector3(); box.getWorldPosition(wp);
        staticBox(wp.x, hh / 2, wp.z, 0.9, hh / 2, 0.5, rotY);
        interactive.push({ mesh: box, place: pl });
        addLabel(pl, wp.clone().setY(hh + 0.9), price, n, 'label--small');
      });
      groundRing(pl, 5.8, 0.25); beam(pl, 24, 2.4, 5.5);
      pl.focus = pl.pos.clone().setY(2.6);
      addLabel(pl, pl.pos.clone().setY(7.6), pl.name, pl.sub);
    }

    if (pl.type === 'method') {
      const side = new THREE.Vector3(-pl.dir.z, 0, pl.dir.x);
      for (let k = 0; k < 4; k++) {
        const hh = 0.12 + k * 0.1;
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.35, hh, 64), porcelain);
        disc.position.copy(pl.pos).addScaledVector(side, (k - 1.5) * 3.1).setY(hh / 2);
        disc.receiveShadow = true; scene.add(disc);
        staticCyl(disc.position.x, hh / 2, disc.position.z, 1.4, hh);
        interactive.push({ mesh: disc, place: pl });
        addLabel(pl, disc.position.clone().setY(1.6), `0${k + 1}`, ['Écoute', 'Maquettes', 'Code', 'Lancement'][k], 'label--small');
      }
      groundRing(pl, 7, 0.2); beam(pl, 22, 2, 5);
      pl.focus = pl.pos.clone().setY(1);
      addLabel(pl, pl.pos.clone().setY(4.4), pl.name, pl.sub);
    }

    if (pl.type === 'contact') {
      const g = new THREE.Group(); g.position.set(pl.pos.x, 3.7, pl.pos.z); g.rotation.y = rotY; scene.add(g);
      const torus = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.14, 24, 160), porcelain);
      torus.castShadow = true;
      const disc = new THREE.Mesh(new THREE.CircleGeometry(3.0, 64), new THREE.ShaderMaterial({
        transparent: true, side: THREE.DoubleSide, depthWrite: false,
        uniforms: { uTime: U.uTime, uNear: { value: 0 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: `uniform float uTime; uniform float uNear; varying vec2 vUv;
          void main(){ vec2 p = vUv - 0.5; float r = length(p) * 2.0; float a = atan(p.y, p.x);
            float s = sin(a * 5.0 + r * 14.0 - uTime * (2.0 + 2.0 * uNear)) * 0.5 + 0.5;
            vec3 col = mix(vec3(0.04, 0.03, 0.15), vec3(0.7, 0.62, 1.0), s * (1.0 - r));
            col += vec3(1.0) * pow(1.0 - r, 5.0) * (0.6 + uNear);
            gl_FragColor = vec4(col * (0.35 + 0.6 * uNear), smoothstep(1.0, 0.92, r) * 0.85); }`
      }));
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 0.9), porcelain); base.position.set(0, -3.45, 0); base.castShadow = base.receiveShadow = true;
      g.add(torus, disc, base);
      staticBox(pl.pos.x, 0.25, pl.pos.z, 1.1, 0.25, 0.6, rotY);
      groundRing(pl, 3.6, 0.35); beam(pl, 24, 1.6, 4);
      interactive.push({ mesh: disc, place: pl }, { mesh: torus, place: pl });
      pl.uni = [disc.material.uniforms];
      animated.push((t) => { torus.rotation.z = t * 0.25; });
      pl.focus = g.position.clone();
      addLabel(pl, new THREE.Vector3(pl.pos.x, 8.2, pl.pos.z), pl.name, pl.kicker);
    }

    if (pl.type === 'link') {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.2, 0.4), porcelain);
      slab.position.set(pl.pos.x, 2.1, pl.pos.z); slab.rotation.y = rotY; slab.castShadow = slab.receiveShadow = true;
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 3.2), new THREE.MeshBasicMaterial({ color: 0x9fb0ff, toneMapped: false }));
      glow.position.copy(slab.position).addScaledVector(pl.dir, 0.21); glow.rotation.y = rotY;
      scene.add(slab, glow);
      staticBox(pl.pos.x, 2.1, pl.pos.z, 1.3, 2.1, 0.2, rotY);
      groundRing(pl, 2.6, 0.3); beam(pl, 20, 1, 2.6);
      interactive.push({ mesh: slab, place: pl }, { mesh: glow, place: pl });
      pl.focus = slab.position.clone();
      addLabel(pl, new THREE.Vector3(pl.pos.x, 5.6, pl.pos.z), pl.name, pl.kicker);
    }
  });
}

/* ---------- Décor naturel et objets à bousculer ---------- */
const props = [];
const addProp = (id, x, z, y, shape, half, mass, rotY = 0) => {
  const mesh = clone(id); scene.add(mesh);
  const body = new CANNON.Body({ mass, material: matProp, linearDamping: 0.15, angularDamping: 0.2, allowSleep: true, sleepSpeedLimit: 0.2 });
  body.addShape(shape, new CANNON.Vec3(0, half, 0));
  body.position.set(x, y, z); body.quaternion.setFromEuler(0, rotY, 0);
  world.addBody(body);
  const home = { p: body.position.clone(), q: body.quaternion.clone() };
  body.addEventListener('collide', (e) => {
    const v = Math.abs(e.contact.getImpactVelocityAlongNormal());
    if (v > 2.2) sound.knock(Math.min(1, v / 10));
  });
  props.push({ mesh, body, home });
};
function buildDecor() {
  const S = 1.5;
  // Tonneaux en triangle, comme des quilles : à renverser !
  const bh = 0.88 * S, br = 0.29 * S;
  const bx = 5.5, bz = 11;
  [[0, 0], [-0.5, 1], [0.5, 1], [-1, 2], [0, 2], [1, 2], [-1.5, 3], [-0.5, 3], [0.5, 3], [1.5, 3]].forEach(([i, j]) => {
    addProp('Barrel_01', bx + i * (br * 2 + 0.35), bz - j * (br * 2 + 0.25), 0.01, new CANNON.Cylinder(br, br, bh, 14), bh / 2, 1.6);
  });
  // Caisses empilées
  const cs = 1.8, cw = 0.93 * cs / 2, ch = 0.38 * cs / 2, cd = 0.68 * cs / 2;
  const cube = 0.55;
  // cubes empilés en petite pyramide : [x, z, étage]
  [[0, 0, 0], [1.2, 0, 0], [0.6, 0, 1], [0.3, 1.25, 0], [1.5, 1.3, 0]].forEach(([x, z, lv], i) => addProp('cube', -7.5 + x, 10.5 + z, lv * cube * 2 + 0.02, new CANNON.Box(new CANNON.Vec3(cube, cube, cube)), cube, 1.5, i * 0.15));
  // Vases près de l'atelier de céramique
  const brume = byId('brume');
  for (let k = 0; k < 5; k++) {
    const vs = 2.6;
    const p = brume.pos.clone().addScaledVector(brume.dir, 3.5).add(new THREE.Vector3((k - 2) * 0.9, 0, (k % 2) * 0.6));
    addProp('ceramic_vase_01', p.x, p.z, 0.05, new CANNON.Cylinder(0.1 * vs, 0.1 * vs, 0.4 * vs, 12), 0.2 * vs, 0.6);
    props[props.length - 1].mesh.scale.setScalar(vs);
  }

  // Bancs sur la place
  [[-4, 3, 0.5], [4.5, 2.5, -0.6]].forEach(([x, z, r]) => {
    const b = clone('painted_wooden_bench'); b.scale.setScalar(1.8); b.position.set(x, 0, z); b.rotation.y = r; scene.add(b);
    staticBox(x, 0.8, z, 1.05, 0.8, 0.45, r);
  });
  // Quelques galets sculptés, posés avec parcimonie
  [[-12, 4, 2.2], [13, 2, 1.6], [-20, -8, 2.8], [22, -6, 2], [-9, 20, 1.8], [9, 19, 2.4], [-27, 22, 3], [28, 24, 2.6]].forEach(([x, z, s], i) => {
    const b = clone('namaqualand_boulder_02'); b.scale.setScalar(s); b.position.set(x, -0.1, z); b.rotation.y = i * 1.7; scene.add(b);
    staticBox(x, 0.45 * s, z, 1.1 * s, 0.45 * s, 0.55 * s, b.rotation.y);
  });
  // Quelques îlots lisses au loin
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.7, d = 70 + i * 9, sc = 3 + (i % 2) * 2.5;
    const pts = []; for (let j = 0; j <= 12; j++) { const t = j / 12; pts.push(new THREE.Vector2(Math.max(sc * Math.pow(1 - t * t, 0.5), 0.02), -t * sc * 1.6)); }
    const g = new THREE.Group();
    const rock = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), underMat);
    const top = new THREE.Mesh(new THREE.CircleGeometry(sc, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1a1e32, roughness: 0.85 }));
    const stone = clone('namaqualand_boulder_02'); stone.scale.setScalar(sc * 0.35);
    g.add(rock, top, stone);
    g.position.set(Math.cos(a) * d, -2 + i * 3, Math.sin(a) * d);
    scene.add(g);
    const ph = i * 1.3, y0 = g.position.y;
    animated.push((t) => { g.position.y = y0 + Math.sin(t * 0.35 + ph) * 0.7; });
  }
  // Lucioles
  {
    const D = 140, pos = new Float32Array(D * 3), seed = new Float32Array(D);
    for (let i = 0; i < D; i++) { const r = Math.sqrt(Math.random()) * (R - 3), a = Math.random() * Math.PI * 2; pos.set([Math.cos(a) * r, 0.4 + Math.random() * 4, Math.sin(a) * r], i * 3); seed[i] = Math.random(); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { ...U, uPR: { value: renderer.getPixelRatio() } },
      vertexShader: `attribute float aSeed; uniform float uTime; uniform float uPR; varying float vA;
        void main(){ vec3 p = position; p.y += sin(uTime * 0.6 + aSeed * 30.0) * 0.6; p.x += cos(uTime * 0.35 + aSeed * 20.0) * 0.8; p.z += sin(uTime * 0.3 + aSeed * 11.0) * 0.8;
          vec4 mv = modelViewMatrix * vec4(p,1.0); gl_Position = projectionMatrix * mv;
          vA = pow(0.5 + 0.5 * sin(uTime * (1.0 + aSeed * 2.0) + aSeed * 40.0), 3.0);
          gl_PointSize = (2.0 + aSeed * 2.5) * uPR * (22.0 / max(-mv.z, 1.0)); }`,
      fragmentShader: `varying float vA; void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(vec3(0.85, 0.88, 1.0) * vA * 1.2 * smoothstep(0.5, 0.0, r), 1.0); }`
    });
    scene.add(new THREE.Points(g, m));
  }
}

/* ---------- La boule de lumière ---------- */
const BALL_R = 0.55;
const ballBody = new CANNON.Body({ mass: 3, material: matBall, linearDamping: 0.32, angularDamping: 0.35 });
ballBody.addShape(new CANNON.Sphere(BALL_R));
ballBody.position.set(START.x, 3, START.z);
world.addBody(ballBody);
ballBody.addEventListener('collide', (e) => {
  const v = Math.abs(e.contact.getImpactVelocityAlongNormal());
  if (v > 3) { sound.knock(Math.min(1, v / 12)); shake = Math.min(0.5, v * 0.02); ripple(ballBody.position.x, ballBody.position.z, Math.min(1.2, v / 8)); }
});
const ball = new THREE.Group();
const core = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 48, 24), new THREE.ShaderMaterial({
  uniforms: { uTime: TIME, uSpeed: { value: 0 } },
  vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP;
    void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform float uTime; uniform float uSpeed; varying vec3 vN; varying vec3 vV; varying vec3 vP; ${NOISE}
    void main(){
      float f = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 2.2);
      float n = fbm(vP.xy * 4.0 + vec2(uTime * 0.6, -uTime * 0.4)) * 0.6 + fbm(vP.yz * 5.0 - uTime * 0.5) * 0.4;
      vec3 col = vec3(1.0, 0.99, 0.97) * (1.6 + n * 0.9 + uSpeed * 0.04);
      col = mix(col, vec3(0.6, 0.7, 1.0) * 2.4, f);
      gl_FragColor = vec4(col, 1.0);
    }`
}));
const inner = new THREE.Group();
const glow1 = sprite(0xe6ebff, 2.0, 0.35), glow2 = sprite(0x9fb0ff, 6, 0.07);
const plight = new THREE.PointLight(0xd5ddff, 9, 18, 1.6); plight.position.y = 1.8;
ball.add(core, inner, glow1, glow2, plight);
scene.add(ball);
const shadowBlob = new THREE.Mesh(new THREE.CircleGeometry(1.4, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowTex, color: 0xdfe6ff, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
scene.add(shadowBlob);
let shake = 0;

const trail = (() => {
  const N = 36, pos = new Float32Array(N * 3), idx = new Float32Array(N);
  for (let i = 0; i < N; i++) idx[i] = i / (N - 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aI', new THREE.BufferAttribute(idx, 1));
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uPR: { value: renderer.getPixelRatio() } },
    vertexShader: `attribute float aI; uniform float uPR; varying float vA;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * mv; vA = 1.0 - aI; gl_PointSize = (14.0 * (1.0 - aI) + 2.0) * uPR * (12.0 / max(-mv.z,1.0)); }`,
    fragmentShader: `varying float vA; void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(vec3(0.8, 0.84, 1.0) * vA * 0.25 * smoothstep(0.5, 0.0, r), 1.0); }`
  }));
  pts.frustumCulled = false; scene.add(pts);
  const hist = Array.from({ length: N }, () => new THREE.Vector3(START.x, 1, START.z));
  return { update(p) { hist.unshift(p.clone()); hist.pop(); hist.forEach((h, i) => pos.set([h.x, h.y, h.z], i * 3)); g.attributes.position.needsUpdate = true; } };
})();

const marker = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.64, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xdfe6ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
marker.position.y = 0.1; scene.add(marker);

/* ---------------------------------------------------------- */
/*  Caméra                                                     */
/* ---------------------------------------------------------- */
const cam = { dist: 120, targetDist: 16, yaw: 0, targetYaw: 0, pitch: 1.2, look: new THREE.Vector3(START.x, 1, START.z) };
const camGoal = new THREE.Vector3();
const ballPos = new THREE.Vector3(START.x, 1, START.z);
const placeCamera = (instant) => {
  const off = new THREE.Vector3(Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.cos(cam.yaw) * Math.cos(cam.pitch)).multiplyScalar(cam.dist);
  const follow = ballPos.clone(); follow.y = Math.max(follow.y, 0) * 0.6;
  camGoal.copy(follow).add(off);
  if (instant) camera.position.copy(camGoal); else camera.position.lerp(camGoal, 0.1);
  cam.look.lerp(follow.clone().setY(follow.y + 1.2), instant ? 1 : 0.12);
  camera.lookAt(cam.look);
  if (shake > 0.001) { camera.position.x += (Math.random() - 0.5) * shake; camera.position.y += (Math.random() - 0.5) * shake; shake *= 0.85; }
};
let baseFov = 45;
const resize = () => {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h); bloom.resolution.set(w / 2, h / 2);
  camera.aspect = w / h; camera.fov = w < h ? 60 : 45; camera.updateProjectionMatrix(); baseFov = camera.fov;
  finalPass.uniforms.uAspect.value = w / h;
};
resize();
window.addEventListener('resize', resize);

/* ---------------------------------------------------------- */
/*  Son                                                        */
/* ---------------------------------------------------------- */
const sound = (() => {
  let ctx, master, filter, on = false;
  const start = () => {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 500; filter.Q.value = 3; filter.connect(master);
    [[55, 'sine', 0.16], [82.4, 'triangle', 0.07], [110, 'sine', 0.08], [164.8, 'sine', 0.04], [246.9, 'sine', 0.018]].forEach(([f, type, g], i) => {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = (i - 2) * 4;
      const gn = ctx.createGain(); gn.gain.value = g; o.connect(gn).connect(filter); o.start();
    });
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05;
    const lg = ctx.createGain(); lg.gain.value = 180; lfo.connect(lg).connect(filter.frequency); lfo.start();
  };
  const btn = $('.js-sound');
  const set = (v) => {
    if (!ctx) start();
    on = v; ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(on ? 0.22 : 0, ctx.currentTime + (on ? 2 : 0.4));
    btn.setAttribute('aria-pressed', on);
    $('.js-sound-txt').textContent = on ? 'Son activé' : 'Son coupé';
  };
  btn.addEventListener('click', () => set(!on));
  return {
    set,
    speed(v) { if (on) filter.frequency.setTargetAtTime(500 + v * 90, ctx.currentTime, 0.2); },
    blip(f = 880, vol = 0.04, dur = 0.15) {
      if (!on) return;
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(vol, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur + 0.02);
    },
    knock(v = 0.5) {
      if (!on) return;
      const len = 0.12, buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4);
      const src = ctx.createBufferSource(); src.buffer = buf;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500 + v * 900;
      const g = ctx.createGain(); g.gain.value = 0.35 * v;
      src.connect(lp).connect(g).connect(ctx.destination); src.start();
    },
    whoosh(up = true) {
      if (!on) return;
      const len = 1.3, buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(); src.buffer = buf;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
      bp.frequency.setValueAtTime(up ? 200 : 3000, ctx.currentTime); bp.frequency.exponentialRampToValueAtTime(up ? 3500 : 180, ctx.currentTime + len);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + len * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + len);
      src.connect(bp).connect(g).connect(ctx.destination); src.start();
    }
  };
})();


/* ---------------------------------------------------------- */
/*  Interface                                                  */
/* ---------------------------------------------------------- */
const toast = (msg) => { const t = $('.toast'); t.textContent = msg; t.classList.add('is-on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('is-on'), 2400); };

let projectCursor = -1;
$$('.dock button').forEach((b) => b.addEventListener('click', () => {
  const id = b.dataset.dock;
  if (id === 'projets') {
    const cur = nearP && nearP.type === 'project' ? PROJECTS.findIndex((p) => p.id === nearP.id) : projectCursor;
    projectCursor = (cur + 1) % PROJECTS.length;
    const pl = byId(PROJECTS[projectCursor].id); goTo(pl.stand, pl);
  } else { const pl = byId(id); goTo(pl.stand, pl); }
}));

if (coarse) $('.js-step-move').textContent = 'Touchez le sol pour rouler';
const guide = $('.guide');
const steps = { move: false, near: false, enter: false };
const updateGuide = () => {
  let current = null;
  $$('li', guide).forEach((li) => {
    const done = steps[li.dataset.step];
    li.classList.toggle('is-done', done);
    const cur = !done && !current; if (cur) current = li;
    li.classList.toggle('is-current', cur);
  });
  if (steps.move && steps.near && steps.enter) setTimeout(() => guide.classList.add('is-done'), 1600);
};
const stepDone = (k) => { if (!steps[k]) { steps[k] = true; updateGuide(); } };
updateGuide();
guide.style.opacity = 0;

let nearP = null, hoverP = null;
const setNear = (pl) => {
  if (pl === nearP) return;
  nearP = pl;
  labels.forEach((l) => l.el.classList.toggle('is-near', l.place === pl && !l.el.classList.contains('label--small')));
  const cat = pl ? (pl.type === 'project' ? 'projets' : pl.id) : null;
  $$('.dock button').forEach((b) => b.classList.toggle('is-on', b.dataset.dock === cat));
  if (!pl) return;
  stepDone('near');
  sound.blip(660, 0.05, 0.25); setTimeout(() => sound.blip(990, 0.04, 0.3), 90);
};

const wpBox = $('.waypoints');
PLACES.forEach((pl) => {
  const el = document.createElement('div'); el.className = 'wp';
  el.innerHTML = '<i>→</i><span></span>'; el.querySelector('span').textContent = pl.name;
  el.style.setProperty('--c', pl.color);
  wpBox.appendChild(el); pl.wp = el; pl.wpArrow = el.querySelector('i');
});

/* ---------------------------------------------------------- */
/*  Déplacement                                                */
/* ---------------------------------------------------------- */
const target = { p: null, place: null };
function goTo(p, place = null) {
  if (busy || !started) return;
  const t = p.clone().setY(0);
  if (t.length() > R - 2) t.setLength(R - 2);
  target.p = t; target.place = place;
  marker.position.set(t.x, islandH(t.x, t.z) + 0.1, t.z);
  gsap.killTweensOf(marker.material); gsap.killTweensOf(marker.scale);
  marker.material.opacity = 1; marker.scale.setScalar(0.4);
  gsap.to(marker.scale, { x: 1.5, y: 1.5, z: 1.5, duration: 0.8, ease: 'expo.out' });
  gsap.to(marker.material, { opacity: 0.4, duration: 0.8 });
  ballBody.wakeUp();
  ripple(t.x, t.z, 0.8);
  sound.blip(520, 0.04);
  stepDone('move');
  if (place) {
    const goal = Math.atan2(place.dir.x, place.dir.z);
    let d = goal - cam.targetYaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    cam.targetYaw += d;
  }
}
const keys = new Set();
const jump = () => {
  if (!started || busy || panelOpen) return;
  if (ballBody.position.y < BALL_R + 0.35 && Math.abs(ballBody.velocity.y) < 2) {
    ballBody.applyImpulse(new CANNON.Vec3(0, 26, 0)); sound.blip(380, 0.05, 0.2); ripple(ballBody.position.x, ballBody.position.z, 0.6);
  }
};

/* ---------- Entrées ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const pick = (x, y) => {
  ndc.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(interactive.map((i) => i.mesh), false);
  if (hits.length) return { place: interactive.find((i) => i.mesh === hits[0].object).place };
  const p = new THREE.Vector3();
  return ray.ray.intersectPlane(groundPlane, p) && Math.hypot(p.x, p.z) < R ? { point: p } : null;
};
const tap = (x, y) => {
  const r = pick(x, y); if (!r) return;
  if (r.place) { if (nearP === r.place) enter(r.place); else goTo(r.place.stand, r.place); }
  else goTo(r.point);
};
const pointers = new Map();
let down = null, pinch = null;
canvas.addEventListener('pointerdown', (e) => {
  if (!started || busy) return;
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 1) down = { x: e.clientX, y: e.clientY, yaw: cam.targetYaw, moved: false };
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), dist: cam.targetDist }; if (down) down.moved = true; }
});
canvas.addEventListener('pointermove', (e) => {
  if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && pointers.size === 2) { const [a, b] = [...pointers.values()]; cam.targetDist = THREE.MathUtils.clamp(pinch.dist * pinch.d / Math.max(Math.hypot(a.x - b.x, a.y - b.y), 1), 8, 30); return; }
  if (down) {
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!down.moved && Math.hypot(dx, dy) > 8) { down.moved = true; canvas.classList.add('is-dragging'); }
    if (down.moved) cam.targetYaw = down.yaw - dx * 0.006;
    return;
  }
  if (e.pointerType === 'mouse' && started && !busy) {
    const r = pick(e.clientX, e.clientY);
    canvas.classList.toggle('is-hovering', !!(r && r.place));
    hoverP = r && r.place ? r.place : null;
    labels.forEach((l) => l.el.classList.toggle('is-hover', l.place === hoverP));
  }
});
const up = (e) => {
  pointers.delete(e.pointerId);
  if (pointers.size < 2) pinch = null;
  if (down && !down.moved && pointers.size === 0) tap(e.clientX, e.clientY);
  if (pointers.size === 0) { down = null; canvas.classList.remove('is-dragging'); }
};
canvas.addEventListener('pointerup', up);
canvas.addEventListener('pointercancel', (e) => { pointers.delete(e.pointerId); down = null; pinch = null; canvas.classList.remove('is-dragging'); });
canvas.addEventListener('dblclick', (e) => { e.preventDefault(); jump(); });
canvas.addEventListener('wheel', (e) => { e.preventDefault(); if (!started || busy) return; cam.targetDist = THREE.MathUtils.clamp(cam.targetDist * (1 + Math.sign(e.deltaY) * 0.12), 8, 30); }, { passive: false });

const MOVE_KEYS = { arrowup: 'f', z: 'f', w: 'f', arrowdown: 'b', s: 'b', arrowleft: 'l', q: 'l', a: 'l', arrowright: 'r', d: 'r' };
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'escape' && panelOpen) { exit(); return; }
  if (panelOpen || !started || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName)) return;
  if (MOVE_KEYS[k]) { e.preventDefault(); keys.add(MOVE_KEYS[k]); target.p = null; stepDone('move'); }
  if (k === ' ') { e.preventDefault(); jump(); }
  if ((k === 'enter' || k === 'e') && nearP) enter(nearP);
});
window.addEventListener('keyup', (e) => { const k = MOVE_KEYS[e.key.toLowerCase()]; if (k) keys.delete(k); });
window.addEventListener('blur', () => keys.clear());

/* ---------------------------------------------------------- */
/*  Portail et pages                                           */
/* ---------------------------------------------------------- */
const portal = $('.portal'), panel = $('.panel'), content = $('.panel__content');
let busy = false, panelOpen = false, started = false, paused = false, savedDist = 16;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const pages = {
  project(p) {
    const i = PROJECTS.indexOf(p), next = PROJECTS[(i + 1) % PROJECTS.length];
    const logoStyle = { serif: 'font-family:var(--serif);font-style:italic;font-weight:400', mono: 'font-family:var(--mono);letter-spacing:.08em;font-weight:500;font-size:.7em', sans: '', wide: 'font-weight:300;letter-spacing:.08em;text-transform:uppercase;font-size:.6em' }[p.logo] || '';
    return `
      <article>
        <header class="pp-hero">
          <img src="${esc(p.img)}" alt="" />
          <nav class="pp-site" aria-hidden="true">${p.nav.map((n) => `<span>${esc(n)}</span>`).join('')}</nav>
          <div class="pp-hero__txt">
            <p class="mono" style="color:${esc(p.color)}">Projet ${String(i + 1).padStart(2, '0')} · Concept ${new Date().getFullYear()}</p>
            <h1 class="pp-logo"><span style="${logoStyle}">${esc(p.name)}</span></h1>
            <div class="pp-tags"><span>${esc(p.kicker)}</span><span>${esc(p.sub)}</span></div>
          </div>
        </header>
        <div class="p-wrap" style="padding-top:clamp(40px,6vw,80px)">
          <p class="p-title" style="font-size:clamp(30px,3.6vw,56px);max-width:22ch">${esc(p.lead)}</p>
          <div class="p-grid">
            <div class="p-card"><p class="mono">Le défi</p><h3>${esc(p.defi)}</h3></div>
            <div class="p-card"><p class="mono">L'idée</p><h3>${esc(p.idee)}</h3></div>
            <div class="p-card"><p class="mono">Ce que fait le site</p><ul>${p.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
          </div>
          <div class="p-actions"><button class="btn" data-go="contact">Je veux un site comme ça <b>↗</b></button><button class="btn btn--ghost" data-go="offres">Voir les offres</button></div>
          <nav class="pp-nav">
            <p class="muted" style="color:var(--muted)">Projet fictif réalisé pour présenter le savoir-faire du studio.</p>
            <button class="pp-next" data-go="${esc(next.id)}"><span class="mono" style="color:var(--muted)">Projet suivant →</span><b>${esc(next.name)}</b></button>
          </nav>
        </div>
      </article>`;
  },
  about() {
    return `
      <div class="p-wrap">
        <header class="p-head"><p class="p-kicker mono">Manifeste</p>
          <h1 class="p-title">Des sites qu'on <em>visite</em>, pas qu'on survole.</h1>
          <p class="p-lead">${esc(STUDIO)} est un studio indépendant de création web. Je conçois et développe des sites sur mesure qui captent l'attention, inspirent confiance et transforment vos visiteurs en clients.</p>
        </header>
        <div class="facts">
          <div><b>3 s</b><span>pour convaincre un visiteur de rester</span></div>
          <div><b>53 %</b><span>des visites sur mobile abandonnées après 3 s de chargement (Google)</span></div>
          <div><b>100 %</b><span>sur mesure : aucun template, aucun site identique au vôtre</span></div>
        </div>
        <div class="p-grid p-grid--2">
          <div class="p-card"><p class="mono">2 à 4 semaines</p><h3>Site vitrine & landing page</h3><p>Un message clair et un parcours qui mène à l'action : contact, devis, réservation.</p></div>
          <div class="p-card"><p class="mono">6 à 10 semaines</p><h3>Expérience immersive</h3><p>3D, shaders, monde à explorer comme celui-ci : le site dont on parle.</p></div>
          <div class="p-card"><p class="mono">4 à 8 semaines</p><h3>E-commerce</h3><p>Des fiches produits qui donnent envie et un paiement fluide et sécurisé.</p></div>
          <div class="p-card"><p class="mono">1 à 3 semaines</p><h3>Identité & direction artistique</h3><p>Logo, couleurs, typographies : une marque cohérente partout.</p></div>
        </div>
        <div class="p-actions"><button class="btn" data-go="${esc(PROJECTS[0].id)}">Voir les projets <b>↗</b></button><button class="btn btn--ghost" data-go="contact">Me contacter</button></div>
      </div>`;
  },
  offers() {
    return `
      <div class="p-wrap">
        <header class="p-head"><p class="p-kicker mono">Offres</p><h1 class="p-title">Un investissement, pas une <em>dépense</em>.</h1></header>
        <div class="p-grid">
          <div class="p-card"><p class="mono">Lancement</p><p class="price"><small>à partir de</small>1 490 €</p><p>Une landing page qui présente votre offre et déclenche des demandes.</p><ul><li>1 page sur mesure</li><li>Animations soignées</li><li>Responsive & SEO de base</li><li>Livrée en 2 semaines</li></ul><button class="btn btn--ghost" data-go="contact">Choisir Lancement</button></div>
          <div class="p-card offer--hot"><p class="mono">Signature · le plus choisi</p><p class="price"><small>à partir de</small>3 900 €</p><p>Le site complet qui installe votre marque comme une référence.</p><ul><li>Jusqu'à 6 pages</li><li>Direction artistique complète</li><li>Motion design & micro-interactions</li><li>Contenu modifiable par vous</li></ul><button class="btn" data-go="contact">Choisir Signature <b>↗</b></button></div>
          <div class="p-card"><p class="mono">Immersif</p><p class="price"><small>projet dédié</small>Sur devis</p><p>Un monde 3D comme celui-ci, pensé pour votre marque.</p><ul><li>Concept créatif dédié</li><li>3D & shaders temps réel</li><li>Sound design en option</li><li>Pensé pour Awwwards</li></ul><button class="btn btn--ghost" data-go="contact">En parler</button></div>
        </div>
        <ul class="guar">
          <li><b>Paiement en 3 fois</b><span>Sans frais, étalé sur le projet</span></li>
          <li><b>Maquettes validées</b><span>Rien n'est codé sans votre accord</span></li>
          <li><b>Formation incluse</b><span>Vous gérez votre site seul</span></li>
          <li><b>30 jours de support</b><span>Après la mise en ligne</span></li>
        </ul>
      </div>`;
  },
  method() {
    const s = [['Écoute', 'Semaine 1', "Un appel de 45 minutes pour comprendre votre activité, vos clients et vos objectifs. Brief et devis clairs sous 48 h."],
      ['Direction artistique', 'Semaines 1 à 3', 'Moodboard puis maquettes animées. Vous validez chaque écran avant la moindre ligne de code.'],
      ['Développement', 'Semaines 3 à 6', 'Code sur mesure, rapide, accessible et optimisé pour Google. Vous suivez l\'avancement sur un lien privé.'],
      ['Lancement & suivi', 'Mise en ligne', 'Mise en ligne, formation pour gérer votre contenu, puis 30 jours de support pour tout ajuster.']];
    return `
      <div class="p-wrap">
        <header class="p-head"><p class="p-kicker mono">Méthode</p><h1 class="p-title">Quatre étapes, <em>zéro</em> surprise.</h1></header>
        <ol class="steps">${s.map(([t, w, d], k) => `<li><span class="n">0${k + 1}</span><div><p class="mono" style="color:var(--muted)">${w}</p><h3>${t}</h3></div><p>${d}</p></li>`).join('')}</ol>
        <div class="p-actions"><button class="btn" data-go="contact">Démarrer l'étape 1 <b>↗</b></button></div>
      </div>`;
  },
  contact() {
    return `
      <div class="p-wrap">
        <header class="p-head"><p class="p-kicker mono">Contact</p><h1 class="p-title">Prêt à laisser vos concurrents <em>derrière vous ?</em></h1><p class="p-lead">Décrivez votre projet en quelques mots. Réponse sous 48 h, devis gratuit.</p></header>
        <form class="form" novalidate>
          <div class="field"><input id="f-name" name="name" type="text" required autocomplete="name" placeholder=" " /><label for="f-name">Votre nom</label></div>
          <div class="field"><input id="f-email" name="email" type="email" required autocomplete="email" placeholder=" " /><label for="f-email">Votre email</label></div>
          <fieldset class="field field--full pills"><legend class="mono">Votre projet</legend>
            ${['Site vitrine', 'Immersif', 'E-commerce', 'Identité'].map((v, k) => `<label><input type="radio" name="type" value="${v}" ${k ? '' : 'checked'} /><span>${v}</span></label>`).join('')}
          </fieldset>
          <fieldset class="field field--full pills"><legend class="mono">Budget</legend>
            ${['< 2 k€', '2 – 5 k€', '5 – 10 k€', '10 k€ +'].map((v, k) => `<label><input type="radio" name="budget" value="${esc(v)}" ${k ? '' : 'checked'} /><span>${esc(v)}</span></label>`).join('')}
          </fieldset>
          <div class="field field--full"><textarea id="f-msg" name="message" rows="3" required placeholder=" "></textarea><label for="f-msg">Parlez-moi de votre projet</label></div>
          <div class="form__send"><button type="submit" class="btn">Envoyer la demande <b>↗</b></button></div>
          <p class="form__status" role="status" aria-live="polite"></p>
        </form>
        <div class="mailbox"><span class="mono" style="color:var(--muted)">Ou écrivez à</span><a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a><button type="button" class="btn btn--ghost js-copy">Copier l'adresse</button></div>
      </div>`;
  }
};

const renderPage = (place) => {
  content.innerHTML = place.type === 'project' ? pages.project(place.project) : pages[{ about: 'about', offers: 'offers', method: 'method', contact: 'contact' }[place.type]]();
  $('.panel__scroll').scrollTop = 0;
  panel.setAttribute('aria-label', place.name);
  // Liens internes entre pages
  $$('[data-go]', content).forEach((b) => b.addEventListener('click', () => {
    const pl = byId(b.dataset.go); if (!pl) return;
    gsap.to(content, { opacity: 0, y: -20, duration: 0.3, ease: 'power2.in', onComplete: () => {
      renderPage(pl); currentPlace = pl;
      teleportBall(pl.stand);
      gsap.fromTo(content, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' });
    } });
    sound.whoosh(true);
  }));
  const form = $('form', content);
  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();
    const status = $('.form__status', form);
    $$('.field', form).forEach((f) => f.classList.remove('is-invalid'));
    const bad = [...form.querySelectorAll('[required]')].filter((i) => !i.checkValidity());
    if (bad.length) {
      bad.forEach((i) => i.closest('.field').classList.add('is-invalid'));
      status.textContent = bad[0].type === 'email' && bad[0].value ? 'Cette adresse email ne semble pas valide.' : 'Il manque votre nom, votre email ou quelques mots sur le projet.';
      bad[0].focus(); return;
    }
    const f = new FormData(form);
    const body = `Nom : ${f.get('name')}\nEmail : ${f.get('email')}\nProjet : ${f.get('type')}\nBudget : ${f.get('budget')}\n\n${f.get('message')}`;
    status.textContent = `Votre logiciel mail va s'ouvrir avec le message prêt. S'il ne s'ouvre pas, écrivez à ${EMAIL}.`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Nouveau projet — ' + f.get('name'))}&body=${encodeURIComponent(body)}`;
  });
  const copy = $('.js-copy', content);
  if (copy) copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(EMAIL); toast('Adresse copiée'); }
    catch { const a = $('.mailbox a', content); const r = document.createRange(); r.selectNodeContents(a); const s = getSelection(); s.removeAllRanges(); s.addRange(r); toast('Adresse sélectionnée'); }
  });
};


let currentPlace = null;
function teleportBall(p) { ballBody.position.set(p.x, BALL_R + 0.05, p.z); ballBody.velocity.setZero(); ballBody.angularVelocity.setZero(); target.p = null; ballPos.copy(ballBody.position); }
function enter(place) {
  if (busy || panelOpen) return;
  busy = true; stepDone('enter'); setNear(null); keys.clear(); target.p = null;
  ballBody.velocity.setZero(); ballBody.angularVelocity.setZero();
  const v = (place.focus || place.pos).clone().project(camera);
  v.x = THREE.MathUtils.clamp(v.x, -0.9, 0.9); v.y = THREE.MathUtils.clamp(v.y, -0.9, 0.9);
  const x = (v.x * 0.5 + 0.5) * window.innerWidth, y = (-v.y * 0.5 + 0.5) * window.innerHeight;
  portal.style.setProperty('--x', `${x}px`); portal.style.setProperty('--y', `${y}px`); portal.style.setProperty('--pc', place.color);
  portal.style.backgroundImage = place.thumb ? `url("${place.thumb}")` : '';
  portal.classList.toggle('portal--img', !!place.thumb);
  portal.style.opacity = 0; portal.style.clipPath = 'none';
  finalPass.uniforms.uPC.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5);
  finalPass.uniforms.uPColor.value.set(place.color);
  sound.whoosh(true);
  savedDist = cam.targetDist;
  const goal = Math.atan2(place.dir.x, place.dir.z);
  let dy = goal - cam.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  gsap.timeline({
    onComplete: () => {
      if (place.type === 'link') { window.location.href = place.href; return; }
      renderPage(place); currentPlace = place;
      panel.hidden = false; panelOpen = true; paused = true;
      gsap.fromTo(content, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out' });
      gsap.to(portal, { opacity: 0, duration: 0.7, ease: 'power2.out' });
      finalPass.uniforms.uPortal.value = 0;
      $('.panel__back').focus({ preventScroll: true });
      busy = false;
    }
  })
    .to(cam, { targetYaw: cam.yaw + dy, yaw: cam.yaw + dy, duration: 0.6, ease: 'power2.inOut' }, 0)
    .to(cam, { dist: 6, targetDist: 6, pitch: 0.3, duration: 1.1, ease: 'power3.in' }, 0)
    .to(camera, { fov: baseFov + 45, duration: 1.1, ease: 'power3.in', onUpdate: () => camera.updateProjectionMatrix() }, 0)
    .to(finalPass.uniforms.uWarp, { value: 1, duration: 1.1, ease: 'power3.in' }, 0)
    .to(finalPass.uniforms.uPortal, { value: 1, duration: 1.0, ease: 'power2.in' }, 0.25)
    .to(portal, { opacity: 1, duration: 0.35, ease: 'power1.in' }, 1.0);
}
function exit() {
  if (busy || !panelOpen) return;
  busy = true; paused = false;
  sound.whoosh(false);
  if (currentPlace) teleportBall(currentPlace.stand);
  portal.style.opacity = 1;
  finalPass.uniforms.uPC.value.set(0.5, 0.5);
  finalPass.uniforms.uPortal.value = 1;
  gsap.timeline({ onComplete: () => { busy = false; } })
    .to(content, { opacity: 0, duration: 0.3 }, 0)
    .add(() => { panel.hidden = true; panelOpen = false; }, 0.3)
    .to(portal, { opacity: 0, duration: 0.4 }, 0.3)
    .to(finalPass.uniforms.uPortal, { value: 0, duration: 1.1, ease: 'power3.out' }, 0.35)
    .fromTo(cam, { dist: 6, pitch: 0.3 }, { dist: savedDist, targetDist: savedDist, pitch: 0.55, duration: 1.4, ease: 'expo.out' }, 0.3)
    .fromTo(camera, { fov: baseFov + 45 }, { fov: baseFov, duration: 1.4, ease: 'expo.out', onUpdate: () => camera.updateProjectionMatrix() }, 0.3)
    .to(finalPass.uniforms.uWarp, { value: 0, duration: 1.2, ease: 'expo.out' }, 0.3);
}
$('.panel__back').addEventListener('click', exit);

/* ---------------------------------------------------------- */
/*  Boucle                                                     */
/* ---------------------------------------------------------- */
const clock = new THREE.Clock();
const tmp = new THREE.Vector3();
const force = new CANNON.Vec3();
let frame = 0, fallen = false;
const loop = () => {
  requestAnimationFrame(loop);
  if (document.hidden || paused) { clock.getDelta(); return; }
  const dt = Math.min(clock.getDelta(), 0.1);
  const t = clock.elapsedTime;
  U.uTime.value = t; TIME.value = t;

  // pilotage de la boule
  if (started && !busy) {
    const fwd = new THREE.Vector3(-Math.sin(cam.yaw), 0, -Math.cos(cam.yaw)), right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    const dir = new THREE.Vector3();
    if (keys.has('f')) dir.add(fwd); if (keys.has('b')) dir.sub(fwd); if (keys.has('r')) dir.add(right); if (keys.has('l')) dir.sub(right);
    const v = ballBody.velocity;
    if (dir.lengthSq() > 0) {
      dir.normalize();
      force.set(dir.x * 60, 0, dir.z * 60); ballBody.applyForce(force);
    } else if (target.p) {
      tmp.set(target.p.x - ballBody.position.x, 0, target.p.z - ballBody.position.z);
      const d = tmp.length();
      if (d > 0.5) {
        const sp = Math.min(10, d * 1.8 + 1);
        tmp.normalize().multiplyScalar(sp);
        force.set((tmp.x - v.x) * 14, 0, (tmp.z - v.z) * 14); ballBody.applyForce(force);
      } else {
        force.set(-v.x * 14, 0, -v.z * 14); ballBody.applyForce(force);
        if (Math.hypot(v.x, v.z) < 0.4) { target.p = null; marker.material.opacity = 0; }
      }
    }
  }
  world.step(1 / 60, dt, 4);

  // chute hors de l'île
  if (ballBody.position.y < -18 && !fallen) {
    fallen = true; toast('Oups ! Retour sur l\'île'); sound.whoosh(false);
    setTimeout(() => { teleportBall(START); ballBody.position.y = 6; fallen = false; }, 900);
  }
  props.forEach((p) => {
    if (p.body.position.y < -30) { p.body.position.copy(p.home.p); p.body.quaternion.copy(p.home.q); p.body.velocity.setZero(); p.body.angularVelocity.setZero(); }
    p.mesh.position.copy(p.body.position); p.mesh.quaternion.copy(p.body.quaternion);
  });

  ballPos.copy(ballBody.position);
  ball.position.copy(ballPos);
  inner.quaternion.copy(ballBody.quaternion);
  const speed = Math.hypot(ballBody.velocity.x, ballBody.velocity.z);
  glow1.scale.setScalar(2.3 + Math.sin(t * 3) * 0.1 + speed * 0.04);
  core.material.uniforms.uSpeed.value = speed;
  shadowBlob.position.set(ballPos.x, Math.max(islandH(ballPos.x, ballPos.z), -2) + 0.07, ballPos.z);
  shadowBlob.material.opacity = 0.3 * THREE.MathUtils.clamp(1 - (ballPos.y - BALL_R) / 4, 0, 1);
  U.uPlayer.value.copy(ballPos);
  trail.update(ballPos);
  sound.speed(speed);

  // caméra
  cam.dist += (cam.targetDist - cam.dist) * 0.08;
  cam.yaw += (cam.targetYaw - cam.yaw) * 0.1;
  placeCamera(false);

  animated.forEach((f) => f(t));
  marker.rotation.y = t;

  // lieu le plus proche
  let best = null, bd = Infinity;
  PLACES.forEach((p) => { const dd = Math.hypot(p.pos.x - ballPos.x, p.pos.z - ballPos.z); if (dd < p.near && dd < bd) { bd = dd; best = p; } });
  if (!busy && started) setNear(best);
  PLACES.forEach((p) => {
    const goal = p === nearP ? 1 : p === hoverP ? 0.6 : 0;
    p.glowV += (goal - p.glowV) * 0.08;
    p.uni && p.uni.forEach((u) => (u.uNear.value = p.glowV));
    if (p.beam) p.beam.uGlow.value = p.glowV;
    if (p.ring) p.ring.material.opacity = 0.12 + 0.6 * p.glowV;
  });

  // flèches hors champ
  const W = window.innerWidth, H = window.innerHeight;
  const off = [];
  PLACES.forEach((p) => {
    tmp.copy(p.focus || p.pos).project(camera);
    const behind = tmp.z > 1;
    const inside = !behind && Math.abs(tmp.x) < 0.95 && Math.abs(tmp.y) < 0.95;
    if (inside || !started || panelOpen) { p.wp.style.opacity = 0; return; }
    let x = tmp.x, y = tmp.y; if (behind) { x = -x; y = -y; }
    const m = Math.max(Math.abs(x), Math.abs(y)) || 1; x /= m; y /= m;
    off.push({ p, x, y, d: Math.hypot(p.pos.x - ballPos.x, p.pos.z - ballPos.z) });
  });
  off.sort((a, b) => a.d - b.d);
  off.forEach((o, i) => {
    if (i >= 4) { o.p.wp.style.opacity = 0; return; }
    const px = THREE.MathUtils.clamp(W / 2 + o.x * W / 2, 90, W - 130), py = THREE.MathUtils.clamp(H / 2 - o.y * H / 2, 90, H - 190);
    o.p.wp.style.opacity = 1; o.p.wp.style.transform = `translate(${px}px, ${py}px)`;
    o.p.wpArrow.style.transform = `rotate(${Math.atan2(-o.y, o.x)}rad)`;
  });

  // étiquettes
  labels.forEach((l) => {
    const anchor = l.el.classList.contains('is-near') && l.base ? l.base : l.pos;
    tmp.copy(anchor).project(camera);
    const dist = camera.position.distanceTo(anchor);
    const vis = tmp.z < 1 && dist < 70 && started && !panelOpen;
    if (!vis) { l.el.style.opacity = 0; return; }
    const smallL = l.el.classList.contains('label--small');
    const pd = Math.hypot(l.pos.x - ballPos.x, l.pos.z - ballPos.z);
    l.el.style.opacity = smallL ? Math.max(0, 1 - pd / 14) : Math.max(0.3, Math.min(1, 1.6 - dist / 45));
    l.el.style.transform = `translate(${(tmp.x * 0.5 + 0.5) * W}px, ${(-tmp.y * 0.5 + 0.5) * H}px)`;
  });

  finalPass.uniforms.uTime.value = t;
  composer.render();
};

/* ---------- Qualité automatique ---------- */
const setLow = () => {
  if (quality === 'low') return;
  quality = 'low';
  renderer.shadowMap.enabled = false;
  scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => (m.needsUpdate = true)); });
  bloom.enabled = false;
  renderer.setPixelRatio(1); resize();
  if (grass) grass.count = Math.min(grass.count, 3000);
};
let perf = null;
const watchPerf = () => {
  perf = { n: 0, t0: performance.now() };
  const f = () => { perf.n++; if (performance.now() - perf.t0 < 2500) requestAnimationFrame(f); else if (perf.n / 2.5 < 28) setLow(); };
  requestAnimationFrame(f);
};
if (params.has('debug')) window.__island = { teleportBall, goTo, cam, placeCamera, byId, PLACES, setLow, enter, ripple, finalPass, get ball() { return ballPos; } };

/* ---------------------------------------------------------- */
/*  Démarrage                                                  */
/* ---------------------------------------------------------- */
const goBtn = $('.intro__go');
const shown = { v: 0 };
let loaded = 0;
manager.onProgress = (_u, a, b) => { loaded = a / b; };
const progressTween = gsap.to(shown, {
  v: 100, duration: 60, ease: 'none',
  onUpdate: () => { if (shown.v > loaded * 100) shown.v = loaded * 100; $('.js-pct').textContent = Math.round(shown.v); gsap.set('.intro__bar span', { scaleX: shown.v / 100 }); }
});
gsap.from('.intro__title span, .intro__lead, .intro__actions, .intro__keys', { y: 30, autoAlpha: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, delay: 0.2 });

const MODELS = [['Barrel_01', 1.5], ['painted_wooden_bench', 1], ['namaqualand_boulder_02', 1], ['ceramic_vase_01', 1]];
Promise.all(MODELS.map(([id, s]) => loadModel(id, s))).then(() => {
  buildPlaces();
  buildDecor();
  ballPos.copy(ballBody.position);
  placeCamera(true);
  loop();
});
const ready = () => {
  progressTween.kill();
  gsap.set('.intro__bar span', { scaleX: 1 });
  goBtn.disabled = false;
  $('.js-intro-label').textContent = 'Entrer sur l\'île';
  goBtn.focus({ preventScroll: true });
};
manager.onLoad = () => setTimeout(ready, 200);
setTimeout(() => { if (goBtn.disabled) ready(); }, 25000);

goBtn.addEventListener('click', () => {
  sound.set(true); sound.whoosh(false);
  gsap.timeline({ onComplete: () => { $('.intro').remove(); started = true; gsap.to(guide, { opacity: 1, duration: 0.8 }); watchPerf(); } })
    .to('.intro__mid', { y: -40, autoAlpha: 0, duration: 0.6, ease: 'power2.in' })
    .to('.intro', { autoAlpha: 0, duration: 0.8 }, '-=0.1')
    .to(cam, { dist: 16, pitch: 0.55, yaw: 0, duration: reduce ? 0.1 : 3.4, ease: 'expo.inOut' }, 0.2)
    .to(REVEAL, { value: 1.2, duration: reduce ? 0.1 : 3.2, ease: 'power2.inOut' }, 0.6)
    .add(() => ripple(START.x, START.z, 1.4), 1.2)
    .from('.hud__top, .dock', { autoAlpha: 0, y: 16, duration: 1, stagger: 0.06, ease: 'power3.out', clearProps: 'opacity,visibility,transform' }, 1.8);
});
