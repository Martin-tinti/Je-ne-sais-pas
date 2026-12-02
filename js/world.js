/* ==========================================================
   Monde 3D du studio
   - Une boule de lumière qu'on dirige en cliquant / touchant le sol
   - Des lieux : projets (écrans), offres, méthode, contact, manifeste
   - Près d'un lieu : bouton « Entrer » → portail → page du lieu
   ========================================================== */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

THREE.ColorManagement.enabled = false;

// ➜ À personnaliser
const STUDIO = 'Studio Nuit';
const EMAIL = 'contact@votre-domaine.fr';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
$$('.js-brand').forEach((e) => (e.textContent = STUDIO));
document.title = `${STUDIO} — Le monde`;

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

const PLAZA = new THREE.Vector3(0, 0, 5);
const PLACES = [];
PROJECTS.forEach((p, i) => {
  const a = THREE.MathUtils.degToRad(-62 + i * (124 / (PROJECTS.length - 1)));
  const pos = new THREE.Vector3(Math.sin(a) * 23, 0, -4 - Math.cos(a) * 21);
  PLACES.push({ id: p.id, type: 'project', project: p, name: p.name, kicker: `Projet ${String(i + 1).padStart(2, '0')} · ${p.kicker}`, sub: p.sub, color: p.color, pos, thumb: p.img });
});
PLACES.push(
  { id: 'manifeste', type: 'about', name: 'Manifeste', kicker: 'Le studio', sub: 'Qui je suis et ce que je fais', color: '#dfe6ff', pos: new THREE.Vector3(0, 0, -5) },
  { id: 'offres', type: 'offers', name: 'Offres', kicker: 'Tarifs', sub: 'De 1 490 € au projet sur mesure', color: '#9fb0ff', pos: new THREE.Vector3(31, 0, 8) },
  { id: 'methode', type: 'method', name: 'Méthode', kicker: 'Comment on travaille', sub: '4 étapes, zéro surprise', color: '#b6f0ff', pos: new THREE.Vector3(17, 0, 28) },
  { id: 'contact', type: 'contact', name: 'Contact', kicker: 'Démarrer un projet', sub: 'Réponse sous 48 h, devis gratuit', color: '#c9b6ff', pos: new THREE.Vector3(-17, 0, 28) },
  { id: 'classique', type: 'link', name: 'Version classique', kicker: 'Autre façon de visiter', sub: 'Tout le site sur une seule page', color: '#f2f0ea', pos: new THREE.Vector3(-31, 0, 8), href: 'site.html' }
);
PLACES.forEach((pl) => {
  const dir = PLAZA.clone().sub(pl.pos).setY(0).normalize();
  const standDist = pl.type === 'project' ? 5.5 : pl.type === 'about' ? 6 : 5;
  pl.stand = pl.pos.clone().addScaledVector(dir, standDist);
  pl.dir = dir;
  pl.near = pl.type === 'project' ? 7.2 : 7.5;
});
const byId = (id) => PLACES.find((p) => p.id === id);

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
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.setClearColor(0x030306, 1);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x030306, 0.021);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 320);

// Post-traitement : halo lumineux (bloom) + vignette, grain, légère aberration
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.7, 0.5, 0.78);
composer.addPass(bloom);
const finalPass = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uWarp: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; uniform float uWarp; varying vec2 vUv;
    void main(){
      vec2 c = vUv - 0.5; float d = dot(c, c);
      vec2 uv = vUv - c * d * uWarp * 0.6;
      float ab = 0.006 * d + 0.02 * uWarp * d;
      vec3 col = vec3(texture2D(tDiffuse, uv - c * ab).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv + c * ab).b);
      col *= 1.0 - d * 1.15;
      col += (fract(sin(dot(vUv * vec2(1931.0, 1093.0) + fract(uTime), vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.04;
      col = col * vec3(0.98, 1.0, 1.06) + vec3(0.002, 0.003, 0.01);
      gl_FragColor = vec4(col, 1.0);
    }`
});
composer.addPass(finalPass);

const U = {
  uTime: { value: 0 }, uPlayer: { value: new THREE.Vector3() },
  uFogC: { value: new THREE.Color(0x030306) }, uFogD: { value: 0.021 }
};
const FOG_GLSL = `uniform vec3 uFogC; uniform float uFogD; varying float vFogDepth;
  vec3 applyFog(vec3 c){ float f = 1.0 - exp(-uFogD*uFogD*vFogDepth*vFogDepth); return mix(c, uFogC, clamp(f,0.0,1.0)); }`;

scene.add(new THREE.AmbientLight(0x3a4266, 0.6));
scene.add(new THREE.Mesh(new THREE.SphereGeometry(220, 48, 24), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `varying vec3 vP;
    float h(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
    void main(){
      float y = vP.y;
      vec3 col = mix(vec3(0.05, 0.06, 0.16), vec3(0.012, 0.012, 0.024), smoothstep(-0.02, 0.45, y));
      col += vec3(0.25, 0.3, 0.8) * exp(-abs(y) * 18.0) * 0.18;
      vec3 q = floor(vP * 260.0); float st = step(0.9975, h(q)) * smoothstep(0.05, 0.4, y);
      col += vec3(0.85, 0.9, 1.0) * st * (0.5 + 0.5 * h(q + 1.0));
      gl_FragColor = vec4(col, 1.0);
    }`
})));
scene.add(new THREE.HemisphereLight(0x20264a, 0x000000, 0.5));

// Texture de lueur (pour les sprites)
const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const sprite = (color, scale, opacity = 1) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  s.scale.setScalar(scale); return s;
};

/* ---------- Sol ---------- */
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2),
  new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { ...U, uClick: { value: new THREE.Vector3(0, 0, 9999) }, uClickT: { value: 0 } },
    vertexShader: `varying vec3 vW; varying float vFogDepth;
      void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vFogDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uTime; uniform vec3 uPlayer; uniform vec3 uClick; uniform float uClickT; varying vec3 vW; ${FOG_GLSL}
      float grid(vec2 p, float s){ vec2 q = p / s; vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q); return 1.0 - min(min(g.x, g.y), 1.0); }
      void main(){
        vec2 p = vW.xz;
        float d = length(p - uPlayer.xz);
        float light = exp(-d * 0.17);
        float halo = exp(-d * 0.045);
        float g1 = grid(p, 2.0), g2 = grid(p, 10.0);
        vec3 col = vec3(0.008, 0.009, 0.018);
        col += vec3(0.42, 0.5, 1.0) * (g1 * 0.03 + g2 * 0.075);
        col += vec3(0.62, 0.7, 1.0) * (g1 * 0.55 + g2 * 0.7) * light;
        col += vec3(0.5, 0.58, 1.0) * (light * 0.16 + halo * 0.035);
        float cd = length(p - uClick.xz); float r = uClickT * 5.0;
        col += vec3(0.8, 0.86, 1.0) * smoothstep(0.28, 0.0, abs(cd - r)) * (1.0 - uClickT) * step(0.0001, uClickT);
        gl_FragColor = vec4(applyFog(col), 0.84);
      }`
  })
);
ground.renderOrder = 1;
scene.add(ground);

/* ---------- Matériau des écrans (projets) ---------- */
const COVER = `vec2 cover(vec2 uv, vec2 res, vec2 img){ float rs = res.x/res.y, ri = img.x/img.y; vec2 s = rs < ri ? vec2(rs/ri,1.0) : vec2(1.0,ri/rs); return (uv-0.5)*s+0.5; }`;
const screenMat = (tex, size, color, refl) => new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  uniforms: { ...U, uTex: { value: tex }, uImg: { value: new THREE.Vector2(1, 1) }, uSize: { value: size }, uNear: { value: 0 }, uRefl: { value: refl ? 1 : 0 }, uColor: { value: new THREE.Color(color) } },
  vertexShader: `varying vec2 vUv; varying float vFogDepth;
    void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vFogDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform sampler2D uTex; uniform vec2 uImg; uniform vec2 uSize; uniform float uNear; uniform float uTime; uniform float uRefl; uniform vec3 uColor;
    varying vec2 vUv; ${FOG_GLSL} ${COVER}
    void main(){
      vec2 uv = vUv;
      uv.x += sin(uv.y * 16.0 + uTime * 2.4) * 0.004 * uNear;
      vec2 c = cover(uv, uSize, uImg);
      float s = 0.002 + 0.003 * uNear;
      vec3 col = vec3(texture2D(uTex, c + vec2(s,0.0)).r, texture2D(uTex, c).g, texture2D(uTex, c - vec2(s,0.0)).b);
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(l) * 0.6, col, 0.4 + 0.6 * uNear);
      col *= 0.93 + 0.07 * sin(vUv.y * 520.0 - uTime * 5.0);
      vec2 e2 = min(vUv, 1.0 - vUv) * uSize; float e = min(e2.x, e2.y);
      col += uColor * smoothstep(0.1, 0.0, e) * (0.6 + 0.9 * uNear);
      col *= 0.62 + 0.3 * uNear;
      if (uRefl > 0.5) col *= 0.5 * pow(1.0 - vUv.y, 1.6);
      gl_FragColor = vec4(applyFog(col), 1.0);
    }`
});

/* ---------- Construction des lieux ---------- */
const manager = new THREE.LoadingManager();
const loader = new THREE.TextureLoader(manager);
const interactive = [];          // { mesh, place }
const animated = [];             // fonctions appelées chaque image
const labels = [];               // { el, pos, place }
const labelsBox = $('.labels');

const addLabel = (place, pos, title, sub, cls = '') => {
  const el = document.createElement('div');
  el.className = 'label ' + cls;
  el.innerHTML = `<b></b>${sub ? '<span></span>' : ''}${cls ? '' : '<button type="button" class="label__go"><span></span><b aria-hidden="true">↗</b></button>'}`;
  const go = el.querySelector('.label__go');
  if (go) {
    go.style.setProperty('--c', place.color);
    go.querySelector('span').textContent = place.type === 'link' ? 'Ouvrir' : 'Entrer';
    go.setAttribute('aria-label', `${place.type === 'link' ? 'Ouvrir' : 'Entrer dans'} ${title}`);
    go.addEventListener('click', (e) => { e.stopPropagation(); enter(place); });
  }
  el.querySelector('b').textContent = title;
  if (sub) el.querySelector('span').textContent = sub;
  labelsBox.appendChild(el);
  labels.push({ el, pos, place, base: cls ? null : place.pos.clone().setY(0.4) });
};

const groundRing = (place, r = 2.4, opacity = 0.5) => {
  const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.08, 96).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: place.color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: true }));
  ring.position.copy(place.pos).setY(0.02);
  scene.add(ring);
  place.ring = ring;
  return ring;
};

PLACES.forEach((pl) => {
  const face = (obj) => obj.lookAt(PLAZA.x, obj.position.y, PLAZA.z);

  if (pl.type === 'project') {
    const portrait = pl.project.id === 'noctis';
    const w = portrait ? 3.8 : 6.6, h = portrait ? 5.1 : 4.3;
    const size = new THREE.Vector2(w, h);
    const tex = loader.load(pl.project.img, (t) => { mat.uniforms.uImg.value.set(t.image.width, t.image.height); rmat.uniforms.uImg.value.set(t.image.width, t.image.height); });
    const mat = screenMat(tex, size, pl.color, false);
    const rmat = screenMat(tex, size, pl.color, true);
    const geo = new THREE.PlaneGeometry(w, h);
    const baseY = h / 2 + 0.7;
    const screen = new THREE.Mesh(geo, mat);
    screen.position.set(pl.pos.x, baseY, pl.pos.z); face(screen);
    const refl = new THREE.Mesh(geo, rmat);
    refl.position.set(pl.pos.x, -baseY, pl.pos.z); refl.scale.y = -1; face(refl);
    scene.add(screen, refl);
    const glow = sprite(pl.color, Math.max(w, h) * 2.2, 0.12);
    glow.position.set(pl.pos.x, baseY, pl.pos.z); scene.add(glow);
    groundRing(pl, 2.6, 0.35);
    pl.uni = [mat.uniforms, rmat.uniforms];
    pl.focus = screen.position.clone();
    const phase = Math.random() * 6;
    let rot = screen.rotation.y;
    animated.push((t) => {
      const y = baseY + Math.sin(t * 0.8 + phase) * 0.12; screen.position.y = y; refl.position.y = -y;
      const goal = Math.atan2(ball.position.x - pl.pos.x, ball.position.z - pl.pos.z);
      let dr = goal - rot; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); rot += dr * 0.04;
      screen.rotation.set(0, rot, 0); refl.rotation.set(0, rot, 0);
      glow.material.opacity = 0.08 + 0.2 * mat.uniforms.uNear.value;
    });
    interactive.push({ mesh: screen, place: pl });
    addLabel(pl, new THREE.Vector3(pl.pos.x, h + 1.6, pl.pos.z), pl.name, pl.project.kicker);
  }

  if (pl.type === 'about') {
    const g = new THREE.Group(); g.position.set(pl.pos.x, 3.4, pl.pos.z);
    const ico = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.9, 1)), new THREE.LineBasicMaterial({ color: 0xdfe6ff, transparent: true, opacity: 0.75 }));
    const ico2 = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.0, 0)), new THREE.LineBasicMaterial({ color: 0x9fb0ff }));
    const core = sprite(0xbfcaff, 3.4, 0.9);
    g.add(ico, ico2, core); scene.add(g);
    const hit = new THREE.Mesh(new THREE.SphereGeometry(2.4, 12, 8), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.copy(g.position); scene.add(hit);
    groundRing(pl, 3.2, 0.4);
    animated.push((t) => { ico.rotation.set(t * 0.15, t * 0.22, 0); ico2.rotation.set(-t * 0.4, t * 0.3, 0); g.position.y = 3.4 + Math.sin(t) * 0.2; core.scale.setScalar(3.2 + Math.sin(t * 2) * 0.3); });
    interactive.push({ mesh: hit, place: pl });
    pl.focus = g.position.clone();
    addLabel(pl, new THREE.Vector3(pl.pos.x, 6.6, pl.pos.z), pl.name, pl.kicker);
  }

  if (pl.type === 'offers') {
    const g = new THREE.Group(); g.position.copy(pl.pos); face(g); scene.add(g); g.updateMatrixWorld(true);
    const data = [['Lancement', '1 490 €', 3.4], ['Signature', '3 900 €', 5.2], ['Immersif', 'Sur devis', 4.2]];
    data.forEach(([n, price, hgt], k) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.7, hgt, 0.7), new THREE.MeshStandardMaterial({ color: 0x1a1d36, roughness: 0.6, metalness: 0.25, emissive: 0x0a0d2a }));
      box.position.set((k - 1) * 3.1, hgt / 2, 0);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(box.geometry), new THREE.LineBasicMaterial({ color: k === 1 ? 0xffffff : 0x9fb0ff }));
      edges.position.copy(box.position);
      g.add(box, edges); g.updateMatrixWorld(true);
      interactive.push({ mesh: box, place: pl });
      const wp = new THREE.Vector3(); box.getWorldPosition(wp);
      addLabel(pl, wp.clone().setY(hgt + 1.1), price, n, 'label--small');
    });
    groundRing(pl, 5.6, 0.3);
    pl.focus = pl.pos.clone().setY(2.6);
    addLabel(pl, pl.pos.clone().setY(8), pl.name, pl.sub);
  }

  if (pl.type === 'method') {
    const dir = pl.dir.clone(); const side = new THREE.Vector3(-dir.z, 0, dir.x);
    for (let k = 0; k < 4; k++) {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.16, 48), new THREE.MeshStandardMaterial({ color: 0x10142a, emissive: new THREE.Color(pl.color), emissiveIntensity: 0.15 + k * 0.12, roughness: 0.4, metalness: 0.4 }));
      disc.position.copy(pl.pos).addScaledVector(side, (k - 1.5) * 3.2).addScaledVector(dir, Math.sin(k * 1.3) * 1.2).setY(0.08 + k * 0.28);
      scene.add(disc);
      interactive.push({ mesh: disc, place: pl });
      addLabel(pl, disc.position.clone().setY(disc.position.y + 1.4), `0${k + 1}`, ['Écoute', 'Maquettes', 'Code', 'Lancement'][k], 'label--small');
      const sp = sprite(pl.color, 2.4, 0.25); sp.position.copy(disc.position).setY(disc.position.y + 0.2); scene.add(sp);
    }
    groundRing(pl, 7, 0.22);
    pl.focus = pl.pos.clone().setY(1);
    addLabel(pl, pl.pos.clone().setY(4.4), pl.name, pl.sub);
  }

  if (pl.type === 'contact') {
    const g = new THREE.Group(); g.position.set(pl.pos.x, 3.6, pl.pos.z); face(g); scene.add(g);
    const torus = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.13, 16, 120), new THREE.MeshBasicMaterial({ color: 0xdcd2ff }));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(3.0, 64), new THREE.ShaderMaterial({
      transparent: true, side: THREE.DoubleSide, depthWrite: false,
      uniforms: { uTime: U.uTime, uNear: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform float uTime; uniform float uNear; varying vec2 vUv;
        void main(){ vec2 p = vUv - 0.5; float r = length(p) * 2.0; float a = atan(p.y, p.x);
          float s = sin(a * 5.0 + r * 14.0 - uTime * (2.0 + 2.0 * uNear)) * 0.5 + 0.5;
          vec3 col = mix(vec3(0.05, 0.04, 0.2), vec3(0.75, 0.68, 1.0), s * (1.0 - r));
          col += vec3(1.0) * pow(1.0 - r, 5.0) * (0.5 + 0.8 * uNear);
          gl_FragColor = vec4(col * (0.55 + 0.6 * uNear), smoothstep(1.0, 0.92, r) * 0.95); }`
    }));
    const glow = sprite(0xb9a6ff, 12, 0.18);
    g.add(torus, disc, glow);
    groundRing(pl, 3.4, 0.4);
    interactive.push({ mesh: disc, place: pl }, { mesh: torus, place: pl });
    pl.uni = [disc.material.uniforms];
    animated.push((t) => { torus.rotation.z = t * 0.2; g.position.y = 3.6 + Math.sin(t * 0.9) * 0.15; });
    pl.focus = g.position.clone();
    addLabel(pl, new THREE.Vector3(pl.pos.x, 8, pl.pos.z), pl.name, pl.kicker);
  }

  if (pl.type === 'link') {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.2, 0.3), new THREE.MeshStandardMaterial({ color: 0x15151c, roughness: 0.3, metalness: 0.6, emissive: 0x111118 }));
    slab.position.set(pl.pos.x, 2.4, pl.pos.z); face(slab);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(slab.geometry), new THREE.LineBasicMaterial({ color: 0xf2f0ea }));
    edges.position.copy(slab.position); edges.rotation.copy(slab.rotation);
    scene.add(slab, edges);
    groundRing(pl, 2.4, 0.35);
    interactive.push({ mesh: slab, place: pl });
    pl.focus = slab.position.clone();
    addLabel(pl, new THREE.Vector3(pl.pos.x, 5.6, pl.pos.z), pl.name, pl.kicker);
  }
});

/* ---------- Faisceaux de lumière (visibles de loin) ---------- */
PLACES.forEach((pl) => {
  const H = pl.type === 'project' ? 26 : 22;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(pl.type === 'project' ? 1.6 : 1.2, pl.type === 'project' ? 3.6 : 3.0, H, 40, 1, true),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { uColor: { value: new THREE.Color(pl.color) }, uGlow: { value: 0 }, uTime: U.uTime },
      vertexShader: `varying vec2 vUv; varying float vRim;
        void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0);
          vec3 n = normalize(normalMatrix * normal); vRim = abs(dot(n, normalize(-mv.xyz)));
          gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uColor; uniform float uGlow; uniform float uTime; varying vec2 vUv; varying float vRim;
        void main(){
          float a = pow(1.0 - vUv.y, 1.8) * pow(vRim, 2.5);
          a *= 0.85 + 0.15 * sin(vUv.y * 30.0 - uTime * 2.0);
          gl_FragColor = vec4(uColor * a * (0.16 + 0.3 * uGlow), 1.0);
        }`
    }));
  beam.position.set(pl.pos.x, H / 2, pl.pos.z);
  scene.add(beam);
  pl.beam = beam.material.uniforms;
  pl.glowV = 0;
});

/* ---------- Chemins lumineux ---------- */
(() => {
  const pts = [], cols = [];
  PLACES.forEach((pl) => {
    const a = PLAZA, b = pl.stand; const d = a.distanceTo(b);
    const c = new THREE.Color(pl.color);
    for (let s = 2; s < d; s += 1.15) {
      const p = a.clone().lerp(b, s / d);
      pts.push(p.x, 0.04, p.z); cols.push(c.r, c.g, c.b);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...U, uPR: { value: renderer.getPixelRatio() } },
    vertexShader: `attribute vec3 color; uniform vec3 uPlayer; uniform float uPR; uniform float uTime; varying vec3 vC; varying float vA; varying float vFogDepth;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vFogDepth = -mv.z; gl_Position = projectionMatrix * mv;
        float d = distance(position.xz, uPlayer.xz);
        vA = 0.18 + 0.9 * exp(-d * 0.22) + 0.08 * sin(uTime * 2.0 - length(position.xz) * 0.6);
        vC = color; gl_PointSize = (2.5 + 4.0 * exp(-d * 0.2)) * uPR * (24.0 / max(-mv.z, 1.0)); }`,
    fragmentShader: `varying vec3 vC; varying float vA; ${FOG_GLSL}
      void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(applyFog(vC * vA * smoothstep(0.5, 0.0, r)), 1.0); }`
  });
  mat.fog = false;
  scene.add(new THREE.Points(geo, mat));
})();

/* ---------- Décor : colonnes, lampes, poussière ---------- */
(() => {
  const N = 240, dummy = new THREE.Object3D();
  const cols = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x23263c, roughness: 0.45, metalness: 0.3, emissive: 0x05060e }), N);
  const lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: 0x9fb0ff }), N);
  let k = 0, tries = 0, l = 0;
  while (k < N && tries < 6000) {
    tries++;
    const r = 13 + Math.pow(Math.random(), 0.7) * 70, a = Math.random() * Math.PI * 2;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.hypot(x, z - 13) < 9) continue;
    if (PLACES.some((p) => Math.hypot(p.pos.x - x, p.pos.z - z) < 9 || Math.hypot(p.stand.x - x, p.stand.z - z) < 6)) continue;
    if (PLACES.some((p) => { // éviter les chemins
      const ax = PLAZA.x, az = PLAZA.z, bx = p.stand.x, bz = p.stand.z;
      const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
      return Math.hypot(x - (ax + t * (bx - ax)), z - (az + t * (bz - az))) < 2.6;
    })) continue;
    const h = 0.5 + Math.random() * (1.5 + r * 0.09), w = 0.5 + Math.random() * 1.1;
    dummy.position.set(x, h / 2, z); dummy.rotation.set(0, Math.random() * Math.PI, 0); dummy.scale.set(w, h, w); dummy.updateMatrix();
    cols.setMatrixAt(k++, dummy.matrix);
    if (Math.random() < 0.35) { dummy.position.set(x, h + 0.25, z); dummy.scale.setScalar(1); dummy.updateMatrix(); lamps.setMatrixAt(l++, dummy.matrix); }
  }
  cols.count = k; lamps.count = l;
  scene.add(cols, lamps);

  const D = 1100, pos = new Float32Array(D * 3), seed = new Float32Array(D);
  for (let i = 0; i < D; i++) {
    const r = Math.random() * 70, a = Math.random() * Math.PI * 2;
    pos.set([Math.cos(a) * r, 0.3 + Math.random() * 9, Math.sin(a) * r], i * 3); seed[i] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...U, uPR: { value: renderer.getPixelRatio() } },
    vertexShader: `attribute float aSeed; uniform float uTime; uniform float uPR; uniform vec3 uPlayer; varying float vA; varying float vFogDepth;
      void main(){ vec3 p = position; p.y += sin(uTime * 0.4 + aSeed * 30.0) * 0.4; p.x += cos(uTime * 0.25 + aSeed * 20.0) * 0.4;
        vec4 mv = modelViewMatrix * vec4(p,1.0); vFogDepth = -mv.z; gl_Position = projectionMatrix * mv;
        float d = distance(p, uPlayer);
        vA = (0.15 + 0.85 * exp(-d * 0.18)) * (0.5 + 0.5 * sin(uTime * (0.5 + aSeed) + aSeed * 40.0));
        gl_PointSize = (1.0 + aSeed * 2.0) * uPR * (20.0 / max(-mv.z, 1.0)); }`,
    fragmentShader: `varying float vA; ${FOG_GLSL}
      void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(applyFog(vec3(0.75, 0.8, 1.0) * vA * smoothstep(0.5, 0.0, r)), 1.0); }`
  });
  scene.add(new THREE.Points(g, m));
})();

/* ---------- La boule de lumière ---------- */
const player = { pos: new THREE.Vector3(0, 0, 13), target: new THREE.Vector3(0, 0, 13), speed: 0, pending: null };
const ball = new THREE.Group();
const core = new THREE.Mesh(new THREE.SphereGeometry(0.38, 32, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }));
const glow1 = sprite(0xb7c4ff, 2.8, 0.95), glow2 = sprite(0x6f84ff, 9, 0.28);
const plight = new THREE.PointLight(0xcdd6ff, 55, 30, 1.6); plight.position.y = 0.8;
ball.add(core, glow1, glow2, plight);
scene.add(ball);

const trail = (() => {
  const N = 40, pos = new Float32Array(N * 3), idx = new Float32Array(N);
  for (let i = 0; i < N; i++) idx[i] = i / (N - 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aI', new THREE.BufferAttribute(idx, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uPR: { value: renderer.getPixelRatio() } },
    vertexShader: `attribute float aI; uniform float uPR; varying float vA;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * mv; vA = (1.0 - aI); gl_PointSize = (14.0 * (1.0 - aI) + 2.0) * uPR * (12.0 / max(-mv.z,1.0)); }`,
    fragmentShader: `varying float vA; void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(vec3(0.65, 0.72, 1.0) * vA * 0.5 * smoothstep(0.5, 0.0, r), 1.0); }`
  });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts);
  const hist = Array.from({ length: N }, () => player.pos.clone());
  return {
    update(p) {
      hist.unshift(p.clone()); hist.pop();
      hist.forEach((h, i) => pos.set([h.x, h.y, h.z], i * 3));
      g.attributes.position.needsUpdate = true;
    }
  };
})();

// Repère de destination
const marker = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xdfe6ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
marker.position.y = 0.03; scene.add(marker);

/* ---------------------------------------------------------- */
/*  Caméra                                                     */
/* ---------------------------------------------------------- */
const cam = { dist: 85, targetDist: 19, yaw: 0, targetYaw: 0, pitch: 1.38, look: player.pos.clone() };
const camGoal = new THREE.Vector3();
const placeCamera = (instant) => {
  const off = new THREE.Vector3(Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.cos(cam.yaw) * Math.cos(cam.pitch)).multiplyScalar(cam.dist);
  camGoal.copy(ball.position).add(off);
  if (instant) camera.position.copy(camGoal); else camera.position.lerp(camGoal, 0.12);
  cam.look.lerp(ball.position.clone().setY(0.8), instant ? 1 : 0.14);
  camera.lookAt(cam.look);
};

const resize = () => {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  bloom.resolution.set(w / 2, h / 2);
  camera.aspect = w / h;
  camera.fov = w < h ? 58 : 45;
  camera.updateProjectionMatrix();
  baseFov = camera.fov;
};
let baseFov = 45;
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
    speed(v) { if (on) filter.frequency.setTargetAtTime(500 + v * 120, ctx.currentTime, 0.2); },
    blip(f = 880, vol = 0.04, dur = 0.15) {
      if (!on) return;
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(vol, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur + 0.02);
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
/*  Interface : destinations, carte de proximité, aide         */
/* ---------------------------------------------------------- */
const toast = (msg) => { const t = $('.toast'); t.textContent = msg; t.classList.add('is-on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('is-on'), 2200); };

// Dock de destinations
let projectCursor = -1;
$$('.dock button').forEach((b) => b.addEventListener('click', () => {
  const id = b.dataset.dock;
  if (id === 'projets') {
    const cur = nearPlace && nearPlace.type === 'project' ? PROJECTS.findIndex((p) => p.id === nearPlace.id) : projectCursor;
    projectCursor = (cur + 1) % PROJECTS.length;
    const pl = byId(PROJECTS[projectCursor].id); walkTo(pl.stand, pl);
  } else { const pl = byId(id); walkTo(pl.stand, pl); }
}));

// Guide en 3 étapes
const coarse = matchMedia('(pointer: coarse)').matches;
if (coarse) $('.js-step-move').textContent = 'Touchez le sol pour avancer';
const guide = $('.guide');
const steps = { move: false, near: false, enter: false };
const updateGuide = () => {
  let current = null;
  $$('li', guide).forEach((li) => {
    const done = steps[li.dataset.step];
    li.classList.toggle('is-done', done);
    li.classList.toggle('is-current', !done && !current && (current = li));
  });
  if (steps.move && steps.near && steps.enter) setTimeout(() => guide.classList.add('is-done'), 1600);
};
const stepDone = (k) => { if (!steps[k]) { steps[k] = true; updateGuide(); } };
updateGuide();
guide.style.opacity = 0;

let nearPlace = null, hoverPlace = null;
const setNear = (pl) => {
  if (pl === nearPlace) return;
  nearPlace = pl;
  labels.forEach((l) => l.el.classList.toggle('is-near', l.place === pl && !l.el.classList.contains('label--small')));
  const cat = pl ? (pl.type === 'project' ? 'projets' : pl.id) : null;
  $$('.dock button').forEach((b) => b.classList.toggle('is-on', b.dataset.dock === cat));
  if (!pl) return;
  stepDone('near');
  sound.blip(660, 0.05, 0.25); setTimeout(() => sound.blip(990, 0.04, 0.3), 90);
};

// Flèches vers les lieux hors champ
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
const clickU = ground.material.uniforms;
function walkTo(p, place = null) {
  if (busy || !started) return;
  const t = p.clone().setY(0);
  if (t.length() > 78) t.setLength(78);
  player.target.copy(t);
  player.pending = place;
  marker.position.set(t.x, 0.03, t.z);
  gsap.killTweensOf(marker.material); gsap.killTweensOf(marker.scale);
  marker.material.opacity = 0.9; marker.scale.setScalar(0.4);
  gsap.to(marker.scale, { x: 1.4, y: 1.4, z: 1.4, duration: 0.8, ease: 'expo.out' });
  gsap.to(marker.material, { opacity: 0.35, duration: 0.8 });
  clickU.uClick.value.copy(t); gsap.fromTo(clickU.uClickT, { value: 0.001 }, { value: 1, duration: 1.1, ease: 'power2.out' });
  sound.blip(520, 0.04);
  stepDone('move');
  if (place) {
    let goal = Math.atan2(place.dir.x, place.dir.z);
    let d = goal - cam.targetYaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    cam.targetYaw += d;
  }
}

/* ---------------------------------------------------------- */
/*  Entrées : souris, toucher, molette                          */
/* ---------------------------------------------------------- */
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const pick = (x, y) => {
  ndc.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(interactive.map((i) => i.mesh), false);
  if (hits.length) return { place: interactive.find((i) => i.mesh === hits[0].object).place };
  const p = new THREE.Vector3();
  return ray.ray.intersectPlane(groundPlane, p) ? { point: p } : null;
};
const tap = (x, y) => {
  const r = pick(x, y); if (!r) return;
  if (r.place) {
    if (nearPlace === r.place) enter(r.place); else walkTo(r.place.stand, r.place);
  } else walkTo(r.point);
};

const pointers = new Map();
let down = null, pinch = null;
canvas.addEventListener('pointerdown', (e) => {
  if (!started || busy) return;
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 1) down = { x: e.clientX, y: e.clientY, yaw: cam.targetYaw, moved: false };
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), dist: cam.targetDist };
    if (down) down.moved = true;
  }
});
canvas.addEventListener('pointermove', (e) => {
  if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    cam.targetDist = THREE.MathUtils.clamp(pinch.dist * pinch.d / Math.max(Math.hypot(a.x - b.x, a.y - b.y), 1), 9, 34);
    return;
  }
  if (down) {
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!down.moved && Math.hypot(dx, dy) > 8) { down.moved = true; canvas.classList.add('is-dragging'); }
    if (down.moved) cam.targetYaw = down.yaw - dx * 0.006;
    return;
  }
  if (e.pointerType === 'mouse' && started && !busy) {
    const r = pick(e.clientX, e.clientY);
    canvas.classList.toggle('is-hovering', !!(r && r.place));
    hoverPlace = r && r.place ? r.place : null;
    labels.forEach((l) => l.el.classList.toggle('is-hover', l.place === hoverPlace));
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
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  if (!started || busy) return;
  cam.targetDist = THREE.MathUtils.clamp(cam.targetDist * (1 + Math.sign(e.deltaY) * 0.12), 9, 34);
}, { passive: false });

$('.js-zoom-in').addEventListener('click', () => (cam.targetDist = Math.max(9, cam.targetDist * 0.8)));
$('.js-zoom-out').addEventListener('click', () => (cam.targetDist = Math.min(34, cam.targetDist * 1.25)));
$('.js-recenter').addEventListener('click', () => { cam.targetYaw = Math.round(cam.targetYaw / (Math.PI * 2)) * Math.PI * 2; walkTo(new THREE.Vector3(0, 0, 13)); });

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && panelOpen) exit();
  if ((e.key === 'Enter' || e.key === 'e' || e.key === 'E') && !panelOpen && nearPlace && document.activeElement === document.body) enter(nearPlace);
  if (!panelOpen && started && document.activeElement === document.body) {
    const step = 4, f = new THREE.Vector3(-Math.sin(cam.yaw), 0, -Math.cos(cam.yaw)), r = new THREE.Vector3(-f.z, 0, f.x);
    const m = { ArrowUp: f, z: f, w: f, ArrowDown: f.clone().negate(), s: f.clone().negate(), ArrowLeft: r.clone().negate(), q: r.clone().negate(), a: r.clone().negate(), ArrowRight: r, d: r }[e.key];
    if (m) { e.preventDefault(); walkTo(player.pos.clone().addScaledVector(m, step)); }
  }
});

/* ---------- Mini-carte ---------- */
const mm = $('.minimap canvas'), mctx = mm.getContext('2d');
const MAP_R = 46;
const toMap = (x, z) => [150 + (x / MAP_R) * 130, 150 + (z / MAP_R) * 130];
const drawMap = () => {
  mctx.clearRect(0, 0, 300, 300);
  mctx.lineWidth = 2;
  PLACES.forEach((p) => {
    const [ax, ay] = toMap(PLAZA.x, PLAZA.z), [bx, by] = toMap(p.stand.x, p.stand.z);
    mctx.strokeStyle = 'rgba(160,176,255,.18)'; mctx.beginPath(); mctx.moveTo(ax, ay); mctx.lineTo(bx, by); mctx.stroke();
  });
  PLACES.forEach((p) => {
    const [x, y] = toMap(p.pos.x, p.pos.z);
    mctx.fillStyle = p.color; mctx.globalAlpha = p === nearPlace ? 1 : 0.75;
    mctx.beginPath(); mctx.arc(x, y, p === nearPlace ? 9 : 6, 0, Math.PI * 2); mctx.fill();
  });
  mctx.globalAlpha = 1;
  const [px, py] = toMap(player.pos.x, player.pos.z);
  // champ de vision
  const a = -cam.yaw - Math.PI / 2;
  mctx.fillStyle = 'rgba(223,230,255,.16)';
  mctx.beginPath(); mctx.moveTo(px, py); mctx.arc(px, py, 46, a - 0.5, a + 0.5); mctx.closePath(); mctx.fill();
  mctx.fillStyle = '#fff'; mctx.shadowColor = '#9fb0ff'; mctx.shadowBlur = 14;
  mctx.beginPath(); mctx.arc(px, py, 7, 0, Math.PI * 2); mctx.fill(); mctx.shadowBlur = 0;
};
$('.minimap').addEventListener('click', (e) => {
  const r = mm.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * 300, y = ((e.clientY - r.top) / r.height) * 300;
  const wx = ((x - 150) / 130) * MAP_R, wz = ((y - 150) / 130) * MAP_R;
  const hit = PLACES.find((p) => Math.hypot(p.pos.x - wx, p.pos.z - wz) < 5);
  hit ? walkTo(hit.stand, hit) : walkTo(new THREE.Vector3(wx, 0, wz));
});

/* ---------------------------------------------------------- */
/*  Portail et pages                                           */
/* ---------------------------------------------------------- */
const portal = $('.portal');
const panel = $('.panel');
const content = $('.panel__content');
let busy = false, panelOpen = false, started = false, paused = false;
let savedDist = 22;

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
      player.pos.copy(pl.stand); player.target.copy(pl.stand);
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
function enter(place) {
  if (busy || panelOpen) return;
  busy = true;
  stepDone('enter');
  setNear(null);
  const v = (place.focus || place.pos).clone().project(camera);
  v.x = THREE.MathUtils.clamp(v.x, -0.9, 0.9); v.y = THREE.MathUtils.clamp(v.y, -0.9, 0.9);
  const x = (v.x * 0.5 + 0.5) * window.innerWidth, y = (-v.y * 0.5 + 0.5) * window.innerHeight;
  portal.style.setProperty('--x', `${x}px`); portal.style.setProperty('--y', `${y}px`);
  portal.style.setProperty('--pc', place.color);
  portal.style.backgroundImage = place.thumb ? `url("${place.thumb}")` : '';
  portal.classList.toggle('portal--img', !!place.thumb);
  portal.style.opacity = 1;
  sound.whoosh(true);
  savedDist = cam.targetDist;
  const st = { r: 0 };
  // tourner la caméra face au lieu
  const yawTo = Math.atan2(-place.dir.x, -place.dir.z) + Math.PI;
  let dy = yawTo - cam.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  gsap.timeline({
    onComplete: () => {
      if (place.type === 'link') { window.location.href = place.href; return; }
      renderPage(place); currentPlace = place;
      panel.hidden = false; panelOpen = true; paused = true;
      gsap.fromTo(content, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out' });
      gsap.to(portal, { opacity: 0, duration: 0.7, ease: 'power2.out', onComplete: () => { portal.style.clipPath = 'circle(0% at 50% 50%)'; } });
      $('.panel__back').focus({ preventScroll: true });
      busy = false;
    }
  })
    .to(cam, { targetYaw: cam.yaw + dy, yaw: cam.yaw + dy, duration: 0.6, ease: 'power2.inOut' }, 0)
    .to(cam, { dist: 7, targetDist: 7, pitch: 0.35, duration: 1.1, ease: 'power3.in' }, 0)
    .to(camera, { fov: baseFov + 45, duration: 1.1, ease: 'power3.in', onUpdate: () => camera.updateProjectionMatrix() }, 0)
    .to(finalPass.uniforms.uWarp, { value: 1, duration: 1.1, ease: 'power3.in' }, 0)
    .to(st, { r: 150, duration: 0.7, ease: 'power2.in', onUpdate: () => { portal.style.clipPath = `circle(${st.r}% at ${x}px ${y}px)`; } }, 0.55);
}

function exit() {
  if (busy || !panelOpen) return;
  busy = true; paused = false;
  sound.whoosh(false);
  if (currentPlace) { player.pos.copy(currentPlace.stand); player.target.copy(currentPlace.stand); ball.position.copy(player.pos).setY(0.9); }
  portal.style.opacity = 1; portal.style.clipPath = 'circle(150% at 50% 50%)';
  const st = { r: 150 };
  gsap.timeline({ onComplete: () => { busy = false; } })
    .to(content, { opacity: 0, duration: 0.3 }, 0)
    .add(() => { panel.hidden = true; panelOpen = false; }, 0.3)
    .to(st, { r: 0, duration: 0.9, ease: 'power3.out', onUpdate: () => { portal.style.clipPath = `circle(${st.r}% at 50% 50%)`; } }, 0.3)
    .fromTo(cam, { dist: 7, pitch: 0.35 }, { dist: savedDist, targetDist: savedDist, pitch: 0.62, duration: 1.4, ease: 'expo.out' }, 0.3)
    .to(finalPass.uniforms.uWarp, { value: 0, duration: 1.2, ease: 'expo.out' }, 0.3)
    .fromTo(camera, { fov: baseFov + 45 }, { fov: baseFov, duration: 1.4, ease: 'expo.out', onUpdate: () => camera.updateProjectionMatrix() }, 0.3);
}
$('.panel__back').addEventListener('click', exit);

/* ---------------------------------------------------------- */
/*  Boucle                                                     */
/* ---------------------------------------------------------- */
const clock = new THREE.Clock();
const tmp = new THREE.Vector3();
let frame = 0;
const loop = () => {
  requestAnimationFrame(loop);
  if (document.hidden || paused) { clock.getDelta(); return; }
  const dt = Math.min(clock.getDelta(), 0.1);
  const t = clock.elapsedTime;
  U.uTime.value = t;

  // déplacement
  tmp.copy(player.target).sub(player.pos).setY(0);
  const d = tmp.length();
  if (d > 0.05) {
    const sp = 12 * Math.min(1, d / 3.5) + 0.6;
    player.pos.addScaledVector(tmp.normalize(), Math.min(d, sp * dt));
    player.speed = sp;
  } else {
    player.speed *= 0.9;
    if (player.pending) { player.pending = null; }
    marker.material.opacity *= 0.92;
  }
  sound.speed(player.speed);
  ball.position.set(player.pos.x, 0.95 + Math.sin(t * 2.2) * 0.1, player.pos.z);
  glow1.scale.setScalar(2.7 + Math.sin(t * 3) * 0.15 + player.speed * 0.03);
  U.uPlayer.value.copy(ball.position);
  trail.update(ball.position);

  // caméra
  cam.dist += (cam.targetDist - cam.dist) * 0.08;
  cam.yaw += (cam.targetYaw - cam.yaw) * 0.1;
  placeCamera(false);

  animated.forEach((f) => f(t));
  marker.rotation.y = t;

  // lieu le plus proche
  let best = null, bd = Infinity;
  PLACES.forEach((p) => { const dd = Math.hypot(p.pos.x - player.pos.x, p.pos.z - player.pos.z); if (dd < p.near && dd < bd) { bd = dd; best = p; } });
  if (!busy && started) setNear(best);
  PLACES.forEach((p) => {
    const goal = p === nearPlace ? 1 : p === hoverPlace ? 0.6 : 0;
    p.glowV += (goal - p.glowV) * 0.08;
    p.uni && p.uni.forEach((u) => (u.uNear.value = p.glowV));
    if (p.beam) p.beam.uGlow.value = p.glowV;
    if (p.ring) p.ring.material.opacity = 0.3 + 0.6 * p.glowV;
  });

  // étiquettes
  const W = window.innerWidth, H = window.innerHeight;
  // flèches vers les lieux hors champ (les 5 plus proches)
  const off = [];
  PLACES.forEach((p) => {
    tmp.copy(p.focus || p.pos).project(camera);
    const behind = tmp.z > 1;
    const inside = !behind && Math.abs(tmp.x) < 0.95 && Math.abs(tmp.y) < 0.95;
    if (inside || !started || panelOpen) { p.wp.style.opacity = 0; return; }
    let x = tmp.x, y = tmp.y; if (behind) { x = -x; y = -y; }
    const m = Math.max(Math.abs(x), Math.abs(y)) || 1; x /= m; y /= m;
    off.push({ p, x, y, d: Math.hypot(p.pos.x - player.pos.x, p.pos.z - player.pos.z) });
  });
  off.sort((a, b) => a.d - b.d);
  off.forEach((o, i) => {
    if (i >= 4) { o.p.wp.style.opacity = 0; return; }
    const px = THREE.MathUtils.clamp(W / 2 + o.x * W / 2, 90, W - 130), py = THREE.MathUtils.clamp(H / 2 - o.y * H / 2, 90, H - 190);
    o.p.wp.style.opacity = 1;
    o.p.wp.style.transform = `translate(${px}px, ${py}px)`;
    o.p.wpArrow.style.transform = `rotate(${Math.atan2(-o.y, o.x)}rad)`;
  });

  labels.forEach((l) => {
    const anchor = l.el.classList.contains('is-near') && l.base ? l.base : l.pos;
    tmp.copy(anchor).project(camera);
    const dist = camera.position.distanceTo(anchor);
    const vis = tmp.z < 1 && dist < 70 && started && !panelOpen;
    if (!vis) { l.el.style.opacity = 0; return; }
    const small = l.el.classList.contains('label--small');
    const pd = Math.hypot(l.pos.x - player.pos.x, l.pos.z - player.pos.z);
    l.el.style.opacity = small ? Math.max(0, 1 - pd / 14) : Math.max(0.25, Math.min(1, 1.6 - dist / 45));
    l.el.style.transform = `translate(${(tmp.x * 0.5 + 0.5) * W}px, ${(-tmp.y * 0.5 + 0.5) * H}px)`;
  });

  if (frame++ % 2 === 0) drawMap();
  finalPass.uniforms.uTime.value = t;
  composer.render();
};

/* ---------------------------------------------------------- */
/*  Démarrage                                                  */
/* ---------------------------------------------------------- */
ball.position.copy(player.pos).setY(0.95);
placeCamera(true);
loop();

const goBtn = $('.intro__go');
const shown = { v: 0 };
let loaded = 0;
manager.onProgress = (_u, a, b) => { loaded = a / b; };
const progressTween = gsap.to(shown, {
  v: 100, duration: 30, ease: 'none',
  onUpdate: () => {
    if (shown.v > loaded * 100) shown.v = loaded * 100;
    $('.js-pct').textContent = Math.round(shown.v);
    gsap.set('.intro__bar span', { scaleX: shown.v / 100 });
  }
});
const ready = () => {
  progressTween.kill();
  gsap.set('.intro__bar span', { scaleX: 1 });
  goBtn.disabled = false;
  $('.js-intro-label').textContent = 'Entrer dans le monde';
  goBtn.focus({ preventScroll: true });
};
manager.onLoad = ready;
manager.onError = () => {};
setTimeout(() => { if (goBtn.disabled) ready(); }, 12000);

gsap.from('.intro__title span, .intro__lead, .intro__actions, .intro__keys', { y: 30, autoAlpha: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, delay: 0.2 });

goBtn.addEventListener('click', () => {
  sound.set(true);
  sound.whoosh(false);
  gsap.timeline({
    onComplete: () => {
      $('.intro').remove(); started = true;
      gsap.to(guide, { opacity: 1, duration: 0.8 });
    }
  })
    .to('.intro__mid', { y: -40, autoAlpha: 0, duration: 0.6, ease: 'power2.in' })
    .to('.intro', { autoAlpha: 0, duration: 0.8 }, '-=0.1')
    .to(cam, { dist: 19, pitch: 0.62, duration: reduce ? 0.1 : 3, ease: 'expo.inOut' }, 0.2)
    .from('.hud__top, .dock, .minimap, .zoom', { autoAlpha: 0, y: 16, duration: 1, stagger: 0.06, ease: 'power3.out', clearProps: 'opacity,visibility,transform' }, 1.6);
});
