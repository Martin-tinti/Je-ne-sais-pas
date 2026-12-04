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
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ➜ À personnaliser
const EN_LANG = !!(window.I18N && window.I18N.lang === 'en');
const CFG = window.STUDIO_CONFIG || { name: 'Tintix Studios', email: 'contact@votre-domaine.fr', prices: { lancement: 1490, signature: 3900 }, testimonials: [], rewardCode: 'FORET10', rewardText: '' };
const STUDIO = CFG.name;
const EMAIL = CFG.email;

const SKY = 0x2a2346;
// Direction artistique : forêt mystique au coucher du soleil.
// Le soleil est bas, derrière l'arc des projets : contre-jour, longues ombres, brume rose.
const SUN_DIR = new THREE.Vector3(-0.32, 0.4, -0.86).normalize();   // lumière (un peu plus haute pour éclairer le sol)
const SUN_SKY = new THREE.Vector3(-0.3, 0.07, -0.95).normalize();   // disque du soleil, posé sur l'horizon
const FOG_COL = new THREE.Color(0x9a7584);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const small = Math.min(window.innerWidth, window.innerHeight) < 700;
const params = new URLSearchParams(location.search);
let quality = params.get('q') === 'low' ? 'low' : 'high';
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
$$('.js-brand').forEach((e) => (e.textContent = STUDIO));
document.title = `${STUDIO} — La forêt`;

/* ---------------------------------------------------------- */
/*  Contenu                                                    */
/* ---------------------------------------------------------- */
const PROJECTS = [
  { id: 'noctis', name: 'Noctis', kicker: 'Maison de parfum', sub: 'Site de marque immersif', img: 'assets/img/noctis.webp', color: '#f2a54a', logo: 'serif', nav: ['Collections', 'Maison', 'Boutique'],
    lead: "Une maison de parfum confidentielle qui voulait faire ressentir ses fragrances avant même qu'on les sente.",
    defi: "Vendre une émotion invisible à travers un écran, sans tomber dans les clichés du luxe.",
    idee: "Chaque parfum devient une heure du jour : la lumière du site change selon la fragrance explorée.",
    points: ['Lumière qui suit la fragrance choisie', 'Boutique avec coffret d\'échantillons', 'Histoire de la maison racontée au scroll', 'Site bilingue français / anglais'] },
  { id: 'volta', name: 'Volta', kicker: 'Mobilité électrique', sub: 'Expérience produit en 3D', img: 'assets/img/volta.webp', color: '#46c8ff', logo: 'mono', nav: ['Modèles', 'Recharge', 'Essai'],
    lead: "Une jeune marque de véhicules électriques qui voulait rendre la recharge aussi désirable que la conduite.",
    defi: "Expliquer l'autonomie et la recharge sans tableaux techniques indigestes.",
    idee: "Un configurateur où l'on suit l'énergie, de la borne jusqu'aux roues, d'un seul geste.",
    points: ['Configurateur 3D en temps réel', "Calculateur d'autonomie", "Réservation d'essai en 2 clics", 'Carte des bornes de recharge'] },
  { id: 'brume', name: 'Atelier Brume', kicker: 'Céramiste', sub: 'Boutique en ligne', img: 'assets/img/brume.webp', color: '#e9c9a0', logo: 'serif', nav: ['Boutique', 'Atelier', 'Panier (2)'],
    lead: "Une céramiste qui vend des pièces uniques et voulait que sa boutique ait la douceur de son atelier.",
    defi: "Montrer la matière et le geste, et vendre des pièces qui n'existent qu'en un exemplaire.",
    idee: "Des fiches produits qu'on fait tourner du doigt, comme on tourne un bol entre ses mains.",
    points: ['Pièces uniques avec stock en direct', 'Vues produit à 360°', "Journal de l'atelier", 'Paiement sécurisé Stripe'] },
  { id: 'orbe', name: 'Orbe', kicker: 'Fintech', sub: 'Landing page', img: 'assets/img/orbe.webp', color: '#7cf2a0', logo: 'sans', nav: ['Produit', 'Tarifs', 'Connexion'],
    lead: "Une application d'épargne qui voulait inspirer confiance à ceux qui n'osent pas parler d'argent.",
    defi: "Rassurer, simplifier, et faire passer à l'inscription en moins d'une minute.",
    idee: "Un simulateur : on déplace un curseur et on voit son épargne pousser comme une plante.",
    points: ["Simulateur d'épargne animé", 'Inscription en 3 étapes', 'Preuves de sécurité claires', 'Pensé d\'abord pour le mobile'] },
  { id: 'lumen', name: 'Maison Lumen', kicker: 'Hôtel & spa', sub: 'Site de réservation', img: 'assets/img/lumen.webp', color: '#ffcf8a', logo: 'wide', nav: ['Chambres', 'Spa', 'Réserver'],
    lead: "Un hôtel de bord de mer qui dépendait des plateformes et voulait des réservations en direct.",
    defi: "Donner envie de réserver en direct plutôt que sur les grandes plateformes.",
    idee: "Le site suit la course du soleil : on visite l'hôtel de l'aube au crépuscule, chambre par chambre.",
    points: ['Réservation directe sans commission', 'Visite des chambres en plein écran', 'Séjours et soins du spa', 'Avis des clients mis en avant'] },
  { id: 'ardoise', name: 'Ardoise', kicker: 'Restaurant', sub: 'Réservation en ligne', img: 'assets/img/ardoise.webp', color: '#ff8a6a', logo: 'serif', nav: ['Carte', 'Événements', 'Réserver'],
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
  { id: 'classique', type: 'link', name: 'Version classique', kicker: 'Autre façon de visiter', sub: 'Tout le site sur une seule page', color: '#f2f0ea', pos: new THREE.Vector3(-31, 0, 10), href: 'site.html' },
  { id: 'devis', type: 'quote', name: 'Autel du devis', kicker: 'Estimation immédiate', sub: 'Composez votre projet, voyez le prix', color: '#ffd29a', pos: new THREE.Vector3(33, 0, -14) },
  { id: 'avis', type: 'wish', name: 'Arbre à souhaits', kicker: 'Avis clients', sub: 'Ce que disent ceux qui sont passés par ici', color: '#ffc98a', pos: new THREE.Vector3(-33, 0, -14) },
  { id: 'labo', type: 'lab', name: 'Laboratoire secret', kicker: 'Vous l\'avez trouvé', sub: 'Les expériences du studio', color: '#c28bff', pos: new THREE.Vector3(0, 0, -19.5), secret: true }
);
PLACES.forEach((pl) => {
  const dir = pl.secret ? new THREE.Vector3(0, 0, -1) : PLAZA.clone().sub(pl.pos).setY(0).normalize();
  pl.dir = dir;
  pl.stand = pl.pos.clone().addScaledVector(dir, pl.type === 'project' ? 6 : pl.type === 'about' ? 6.5 : pl.type === 'lab' ? 3.2 : 5.5);
  pl.near = 7.5;
  pl.glowV = 0;
});
const byId = (id) => PLACES.find((p) => p.id === id);
const MUSH = [];
const CRYSTALS = [[-40, 7], [37, -3], [5, 38], [19, -33], [-23, 22]].map(([x, z]) => ({ pos: new THREE.Vector3(x, 0, z), found: false }));
const START = new THREE.Vector3(0, 0, 15);
const GAME_POS = new THREE.Vector3(0, 0, 31); // pierre du défi des lueurs
const RIVER = [[-11, 2], [-15, 0.6], [-19.5, -0.8], [-24, -1.2], [-28.5, -0.4], [-33, 0.6], [-37.5, 0.4], [-41.2, -0.2], [-44.2, -0.4]].map(([x, z]) => new THREE.Vector3(x, 0, z));
const nearRiver = (x, z, d) => RIVER.some((p, i) => i > 0 && (() => { const a = RIVER[i - 1]; const t = Math.max(0, Math.min(1, ((x - a.x) * (p.x - a.x) + (z - a.z) * (p.z - a.z)) / ((p.x - a.x) ** 2 + (p.z - a.z) ** 2))); return Math.hypot(x - (a.x + t * (p.x - a.x)), z - (a.z + t * (p.z - a.z))) < d; })());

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
renderer.toneMappingExposure = 0.98;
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
// 0 = nuit profonde, 1 = crépuscule ; le cycle complet dure environ 4 minutes
const DUSK = { value: 0 };
// Rayon de « réveil » de la forêt : la bioluminescence s'allume du centre vers les bords à l'arrivée
const WAKE = { value: 500 };
const wakeMats = [];
// Runes gravées : glyphes procéduraux projetés selon l'orientation de la surface
const RUNES = `
  float glyph(vec2 p){
    vec2 cell = floor(p); vec2 g = fract(p) - 0.5;
    float h1 = hsh(cell), h2 = hsh(cell + 7.1), h3 = hsh(cell + 3.7);
    if (h1 < 0.78) return 0.0;
    float w = 0.035, r = 0.0;
    r += smoothstep(w, 0.0, abs(g.x - (h2 - 0.5) * 0.4)) * step(abs(g.y), 0.32);
    r += smoothstep(w, 0.0, abs(g.y - (h3 - 0.5) * 0.5)) * step(abs(g.x), 0.25) * step(0.3, h2);
    r += smoothstep(w, 0.0, abs(g.x + g.y * (h3 - 0.5) * 1.6)) * step(abs(g.y), 0.3) * step(0.6, h3);
    return clamp(r, 0.0, 1.0);
  }
  float runes(vec3 p, vec3 n){
    vec3 a = abs(n);
    vec2 uv = a.x > a.z ? p.zy : p.xy;
    if (a.y > 0.7) uv = p.xz;
    return glyph(uv * 2.2) * step(0.25, fract(sin(dot(floor(uv * 0.5), vec2(12.9, 78.2))) * 437.5));
  }
`;
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(FOG_COL.getHex(), 0.0075);
scene.background = new THREE.Color(SKY);
scene.add(new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uTime: TIME, uDusk: DUSK, uSun: { value: SUN_SKY } },
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform float uTime; uniform float uDusk; uniform vec3 uSun; varying vec3 vP;
    ${NOISE}
    float h(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
    void main(){
      vec3 d = normalize(vP); float y = d.y;
      float sd = max(dot(d, uSun), 0.0);
      // dégradé : indigo au zénith, mauve, puis pêche à l'horizon
      vec3 zen = vec3(0.13, 0.12, 0.27), mid = vec3(0.48, 0.32, 0.52), hor = vec3(1.0, 0.62, 0.48);
      vec3 col = mix(hor, mid, smoothstep(0.0, 0.22, y));
      col = mix(col, zen, smoothstep(0.18, 0.75, y));
      // sous l'horizon : la brume rose qui rejoint la mer de nuages
      col = mix(col, vec3(0.72, 0.5, 0.56), smoothstep(0.02, -0.25, y));
      // halo du soleil, très large et chaud
      col += vec3(1.0, 0.55, 0.28) * pow(sd, 6.0) * 0.55 + vec3(1.0, 0.78, 0.5) * pow(sd, 48.0) * 0.9;
      col += vec3(1.0, 0.93, 0.78) * smoothstep(0.9985, 0.9993, sd) * 3.0;
      // longs nuages effilés, éclairés par dessous
      vec2 cp = vec2(atan(d.z, d.x) * 2.2, y * 9.0);
      float cl = fbm(vec2(cp.x * 1.4 + uTime * 0.004, cp.y * 3.2)) * smoothstep(0.02, 0.1, y) * smoothstep(0.42, 0.14, y);
      cl = smoothstep(0.42, 0.75, cl);
      vec3 cloudC = mix(vec3(0.42, 0.27, 0.42), vec3(1.0, 0.66, 0.5), pow(sd, 3.0) * 0.8 + 0.2 * smoothstep(0.25, 0.05, y));
      col = mix(col, cloudC, cl * 0.75);
      // premières étoiles, très discrètes, tout en haut
      vec3 q = floor(d * 260.0); col += vec3(1.0, 0.95, 0.9) * step(0.9986, h(q)) * smoothstep(0.45, 0.8, y) * 0.5;
      gl_FragColor = vec4(col, 1.0);
    }`
})));
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 600);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.55, 0.75, 0.82);
bloom.enabled = quality === 'high';
// Filtre de sécurité : neutralise les valeurs infinies ou invalides avant le halo (sinon le halo les étale en taches noires)
composer.addPass(new ShaderPass({
  uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv);
      c.r = (c.r == c.r) ? c.r : 0.0; c.g = (c.g == c.g) ? c.g : 0.0; c.b = (c.b == c.b) ? c.b : 0.0;
      gl_FragColor = vec4(clamp(c.rgb, 0.0, 12.0), 1.0); }`
}));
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
      col = clamp(col, vec3(0.0), vec3(24.0));
      float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = max(mix(vec3(lum), col, 1.1), vec3(0.0));
      // courbe douce, ombres lavande, lumières dorées
      col = col / (1.0 + col * 0.08);
      vec3 cc = clamp(col, 0.0, 1.0);
      col = mix(col, cc * cc * (3.0 - 2.0 * cc), 0.18);
      col *= mix(vec3(0.94, 0.9, 1.08), vec3(1.07, 1.0, 0.9), smoothstep(0.08, 0.8, lum));
      col += vec3(0.03, 0.015, 0.04) * (1.0 - smoothstep(0.0, 0.3, lum));
      col *= 1.0 - d * 0.9;
      col += (fract(sin(dot(vUv * vec2(1931.0, 1093.0) + fract(uTime), vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.012;
      gl_FragColor = vec4(col, 1.0);
    }`
});
composer.addPass(finalPass);
composer.addPass(new OutputPass());

const U = { uTime: { value: 0 }, uPlayer: { value: new THREE.Vector3() } };
// Matières de la galerie : une porcelaine mate pour tous les objets, une pierre sombre pour l'île
// Pierre ancienne couverte de mousse ; ses runes s'éveillent quand le feu follet approche
const porcelain = new THREE.MeshStandardMaterial({ color: 0x6b6d62, roughness: 0.95 });
const REVEAL = { value: 0 };
porcelain.onBeforeCompile = (sh) => {
  Object.assign(sh.uniforms, { uTime: TIME, uPlayer: U.uPlayer, uReveal: REVEAL });
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform float uTime; uniform vec3 uPlayer; uniform float uReveal;\n' + NOISE + RUNES)
    .replace('#include <color_fragment>', '#include <color_fragment>\n      float moss = smoothstep(0.3, 0.8, vWN.y) * smoothstep(0.25, 0.6, fbm(vWP.xz * 1.3));\n      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.42, 0.24), moss);\n      diffuseColor.rgb *= 0.75 + 0.35 * fbm(vWP.xy * 2.0 + vWP.z);')
    .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      float dn = fbm(vWP.xz * 0.35) * 0.7 + vWP.y * 0.08;
      float rv = uReveal * 1.25 - 0.1;
      if (dn > rv) discard;`)
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      vec3 vd = normalize(vViewPosition);
      float fres = pow(clamp(1.0 - abs(dot(normal, vd)), 0.0, 1.0), 3.0);
      float awake = exp(-distance(vWP, uPlayer) * 0.22);
      float rn = runes(vWP, vWN) * (1.6 * awake * awake) * (0.8 + 0.2 * sin(uTime * 2.0 + vWP.x));
      totalEmissiveRadiance += vec3(0.3, 1.0, 0.85) * rn;
      totalEmissiveRadiance += vec3(1.0, 0.6, 0.45) * fres * 0.1;
      totalEmissiveRadiance += vec3(0.4, 1.0, 0.85) * smoothstep(0.08, 0.0, rv - dn) * 3.0 * step(rv, 1.1);`);
};

/* ---------- Chargement ---------- */
const manager = new THREE.LoadingManager();
const texLoader = new THREE.TextureLoader(manager);
const models = {};
const pebble = (seed) => {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, 4).deleteAttribute('normal').deleteAttribute('uv'));
  const pa = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i); const k = 1 + (fbm(v.x * 1.1 + seed, v.z * 1.1 + v.y) - 0.5) * 0.35; v.multiplyScalar(k); if (v.y < -0.2) v.y = -0.2 + (v.y + 0.2) * 0.3; pa.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, porcelain); m.castShadow = m.receiveShadow = true; return m;
};
let propSeed = 0;
const clone = (id) => {
  // petits menhirs et blocs de runes : de la pierre taillée, jamais de formes parfaites
  if (id === 'pin') { propSeed += 1.7; const m = new THREE.Mesh(roughen(taper(new THREE.CylinderGeometry(0.25, 0.31, 1.4, 9, 6), 1.4, 0.3), 0.05, 2.4, propSeed).translate(0, 0.7, 0), porcelain); m.castShadow = m.receiveShadow = true; return m; }
  if (id === 'cube') { propSeed += 2.3; const m = new THREE.Mesh(roughen(new THREE.BoxGeometry(1.1, 1.1, 1.1, 4, 4, 4), 0.05, 1.9, propSeed).translate(0, 0.55, 0), porcelain); m.castShadow = m.receiveShadow = true; return m; }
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

/* ---------- Reflets : environnement généré à partir du ciel ---------- */
{
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uSun: { value: SUN_SKY } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 uSun; varying vec3 vP; void main(){ float y = vP.y; float sd = max(dot(normalize(vP), uSun), 0.0);
      vec3 c = mix(vec3(1.0, 0.6, 0.45), vec3(0.35, 0.28, 0.5), smoothstep(0.0, 0.5, y)); c = mix(c, vec3(0.3, 0.22, 0.24), smoothstep(0.0, -0.4, y));
      c += vec3(1.0, 0.6, 0.3) * pow(sd, 8.0) * 2.0; gl_FragColor = vec4(c, 1.0); }` })));
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(envScene, 0.04).texture;
  pm.dispose();
}

/* ---------- Lumières ---------- */
const moon = new THREE.DirectionalLight(0xffb27a, 2.6);
moon.position.copy(SUN_DIR).multiplyScalar(80);
moon.castShadow = true;
moon.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
Object.assign(moon.shadow.camera, { left: -52, right: 52, top: 52, bottom: -52, near: 1, far: 180 });
moon.shadow.radius = 4;
moon.shadow.bias = -0.0004; moon.shadow.normalBias = 0.04;
const hemi = new THREE.HemisphereLight(0x9f94d6, 0x2e2a22, 0.95);
scene.add(moon, hemi);
const FOG_NIGHT = new THREE.Color(0x04100f), FOG_DUSK = new THREE.Color(0x1d1220), MOON_NIGHT = new THREE.Color(0xa9d4ff), MOON_DUSK = new THREE.Color(0xffb38a);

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
const fbm2 = (x, y) => fbm(x, y);
const fbm = (x, y) => { let s = 0, a = 0.5; for (let i = 0; i < 4; i++) { s += a * vnoise(x, y); x *= 2.03; y *= 2.03; a *= 0.5; } return s; };
const segDist = (x, z, a, b) => {
  const t = Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z)) / ((b.x - a.x) ** 2 + (b.z - a.z) ** 2)));
  return Math.hypot(x - (a.x + t * (b.x - a.x)), z - (a.z + t * (b.z - a.z)));
};
const onPath = (x, z, w) => PLACES.some((p) => !p.secret && segDist(x, z, PLAZA, p.stand) < w);
const nearPlace = (x, z, d) => PLACES.some((p) => Math.hypot(p.pos.x - x, p.pos.z - z) < d) || Math.hypot(x - PLAZA.x, z - PLAZA.z) < 6 || Math.hypot(x - START.x, z - START.z) < 5;
const islandH = (x, z) => {
  const r = Math.hypot(x, z);
  let h = (fbm(x * 0.07 + 3, z * 0.07) - 0.5) * 0.35;
  if (r > R - 3.5) h -= Math.pow((r - (R - 3.5)) / 3.5, 2) * 1.4;
  return h;
};

/* ---------- L'île : dessus ---------- */
const RIPPLES = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -99, 0));
const TRAIL = Array.from({ length: 20 }, () => new THREE.Vector4(0, 0, -99, 0));
let trailI = 0; const lastTrail = new THREE.Vector3(999, 0, 999);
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
    const pd = Math.min(...PLACES.filter((pl) => !pl.secret).map((pl) => segDist(x, z, PLAZA, pl.stand)));
    const path = Math.max(0, Math.min(1, (1.1 - pd) / 0.5)) * 0.6;
    const moss = [0.13, 0.19, 0.1], sand = [0.2, 0.22, 0.14], v = fbm(x * 0.09 + 2, z * 0.09);
    const m0 = [moss[0] * (0.85 + v * 0.3), moss[1] * (0.88 + v * 0.25), moss[2] * (0.9 + v * 0.2)];
    col.set([0, 1, 2].map((c) => (m0[c] + (sand[c] - m0[c]) * Math.min(1, path * 1.3)) * (1 - r * r * 0.2)), i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, vertexColors: true });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uTime: TIME, uPlayer: U.uPlayer, uRip: { value: RIPPLES }, uWake: WAKE, uTrail: { value: TRAIL }, uRings: { value: RINGS }, uRingCol: { value: RING_COL }, uRingDir: { value: RING_DIR } });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform float uTime; uniform vec3 uPlayer; uniform vec4 uRip[6]; uniform float uWake; uniform vec4 uTrail[20]; uniform vec4 uRings[16]; uniform vec3 uRingCol[16]; uniform vec2 uRingDir[16];\n' + NOISE)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float d = distance(vWP.xz, uPlayer.xz);
        float rr = length(vWP.xz);
        // front de réveil : une seule onde fine qui part du centre
        float wk = smoothstep(uWake, uWake - 8.0, rr);
        float dots = smoothstep(1.0, 0.0, abs(rr - (uWake - 4.0)) * 0.9) * step(uWake, 70.0) * 0.5;
        // cercles des lieux : un trait fin, ouvert vers le chemin, plus vif quand on approche
        vec3 rings = vec3(0.0);
        for (int i = 0; i < 16; i++) {
          vec4 rg = uRings[i]; if (rg.z <= 0.0) continue;
          vec2 dv = vWP.xz - rg.xy; float dl = length(dv);
          float open = smoothstep(0.93, 0.8, dot(dv / max(dl, 1e-3), uRingDir[i]));
          float line = smoothstep(0.05, 0.0, abs(dl - rg.z)) + smoothstep(0.03, 0.0, abs(dl - rg.z - 0.35)) * 0.35;
          rings += uRingCol[i] * line * open * (0.25 + 1.1 * rg.w) * wk;
        }
        totalEmissiveRadiance += rings;
        // bord de l'île souligné d'un fil de lumière
        totalEmissiveRadiance += vec3(1.0, 0.7, 0.5) * smoothstep(0.5, 0.0, abs(rr - 43.3)) * 0.22 * wk;
        float waves = 0.0;
        for (int i = 0; i < 6; i++) {
          vec4 r = uRip[i]; float age = uTime - r.z;
          if (age < 0.0 || age > 3.0) continue;
          float rad = age * 7.0;
          waves += smoothstep(0.45, 0.0, abs(distance(vWP.xz, r.xy) - rad)) * exp(-age * 1.4) * r.w;
        }
        float halo = exp(-d * 0.45);
        float trail = 0.0;
        for (int i = 0; i < 20; i++) { vec4 tr = uTrail[i]; float age = uTime - tr.z; if (age < 0.0 || age > 6.0) continue; trail += smoothstep(0.9, 0.0, distance(vWP.xz, tr.xy)) * exp(-age * 0.7); }
        totalEmissiveRadiance += vec3(0.75, 1.0, 0.9) * min(trail, 1.0) * 0.45;
        totalEmissiveRadiance += vec3(1.0, 0.85, 0.6) * (dots * 0.5 + waves * 0.8) + vec3(0.6, 0.95, 0.85) * halo * 0.16;`);
  };
  const top = new THREE.Mesh(geo, mat);
  top.receiveShadow = true;
  island.add(top);
  topMat = mat;
}
/* ---------- Voile de nuages traversé pendant l'introduction ---------- */
const CLOUDS = { value: 1 };
const cloudLayers = [];
[[46, 0.0], [32, 5.0]].forEach(([y, off]) => {
  const m = new THREE.Mesh(new THREE.CircleGeometry(260, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: { uTime: TIME, uA: CLOUDS, uOff: { value: off } },
    vertexShader: 'varying vec3 vWP; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uTime; uniform float uA; uniform float uOff; varying vec3 vWP; ${NOISE}
      void main(){ vec2 p = vWP.xz * 0.018 + uOff; float f = fbm(p + fbm(p * 1.5 + uTime * 0.02) + uTime * 0.01);
        float d = smoothstep(0.38, 0.8, f); float edge = smoothstep(260.0, 120.0, length(vWP.xz));
        vec3 c = mix(vec3(0.62, 0.42, 0.5), vec3(1.0, 0.8, 0.68), d * d);
        gl_FragColor = vec4(c, d * edge * uA * 0.95); }`
  }));
  m.position.y = y; m.renderOrder = 5; scene.add(m);
  cloudLayers.push(m);
});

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
        vec3 col = mix(vec3(0.5, 0.33, 0.45), vec3(1.0, 0.72, 0.6), dens);
        col += vec3(1.0, 0.8, 0.6) * pow(dens, 3.0) * 0.35;
        float r = length(vWP.xz);
        float a = (0.35 + dens * 0.65) * smoothstep(420.0, 160.0, r);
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
  const mat = new THREE.MeshStandardMaterial({ color: 0x6a5058, roughness: 0.95, side: THREE.DoubleSide });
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
      void main(){ float a = pow(clamp(1.0 - vUv.y, 0.0, 1.0), 2.5) * pow(clamp(vRim, 0.0, 1.0), 3.0);
        gl_FragColor = vec4(uColor * a * (0.035 + 0.22 * uGlow), 1.0); }`
  }));
  m.position.set(pl.pos.x, H / 2, pl.pos.z); scene.add(m);
  pl.beam = m.material.uniforms;
};
const faceY = (pl) => Math.atan2(pl.dir.x, pl.dir.z);
const leavesMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
// Une touffe de feuillage arrondie : sommets fusionnés, bosses douces, dégradé du sombre (dessous) au clair (dessus)
const foliage = (r, cx, cy, cz, seed = 0, tint = 0) => {
  let g = new THREE.IcosahedronGeometry(r, 3);
  g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g);
  const gp = g.attributes.position, cc = new Float32Array(gp.count * 3), c = new THREE.Color();
  for (let j = 0; j < gp.count; j++) {
    const x = gp.getX(j), y = gp.getY(j), z = gp.getZ(j);
    const k = 1 + (vnoise(x * 1.6 / r + seed, (y + z) * 1.6 / r) - 0.5) * 0.32 + (vnoise(x * 4 / r, z * 4 / r + seed) - 0.5) * 0.12;
    gp.setXYZ(j, x * k + cx, y * k * 0.78 + cy, z * k + cz);
    const up = (y / r + 1) / 2;
    c.setHSL(0.47 - up * 0.12 + tint + vnoise(x + seed, z) * 0.05, 0.32 + up * 0.12, 0.09 + up * up * 0.2);
    cc.set([c.r, c.g, c.b], j * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(cc, 3));
  g.computeVertexNormals();
  return g;
};
leavesMat.onBeforeCompile = (sh) => {
  Object.assign(sh.uniforms, { uTime: TIME, uPlayer: U.uPlayer, uSun: { value: SUN_SKY } });
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nuniform float uTime; varying vec3 vWP;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.x += sin(uTime * 0.7 + position.y * 0.5 + position.z * 0.3) * 0.08;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform vec3 uPlayer; uniform vec3 uSun;')
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      vec3 vdir = normalize(vViewPosition);
      float rim = pow(clamp(1.0 - abs(dot(normal, vdir)), 0.0, 1.0), 2.5);
      // contre-jour : quand on regarde vers le soleil, les bords des feuillages s'embrasent
      vec3 wv = normalize(vWP - cameraPosition);
      float back = pow(max(dot(wv, uSun), 0.0), 3.0);
      totalEmissiveRadiance += vec3(1.0, 0.55, 0.3) * rim * (0.12 + 0.9 * back);
      totalEmissiveRadiance += vec3(0.5, 1.0, 0.85) * rim * 0.4 * exp(-distance(vWP, uPlayer) * 0.15);`);
};

// Pierre brute : sommets fusionnés puis déformés par du bruit, sans fissures aux arêtes
const roughen = (geo, amt = 0.12, freq = 1.6, seed = 0) => {
  geo.deleteAttribute('normal'); if (geo.attributes.uv) geo.deleteAttribute('uv');
  geo = mergeVertices(geo); geo.computeVertexNormals();
  const p = geo.attributes.position, n = geo.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = (vnoise(x * freq + seed, z * freq + y * freq * 0.7 + seed) - 0.5) * 2 * amt + (vnoise(x * freq * 3 + 5, y * freq * 3 + z * 2) - 0.5) * amt * 0.6;
    p.setXYZ(i, x + n.getX(i) * k, y + n.getY(i) * k, z + n.getZ(i) * k);
  }
  geo.computeVertexNormals(); return geo;
};
const taper = (geo, h, k) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const f = 1 - Math.max(0, p.getY(i) + h / 2) / h * k; p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); } return geo; };
const stoneMesh = (geo) => { const m = new THREE.Mesh(geo, porcelain); m.castShadow = m.receiveShadow = true; return m; };
const leafClump = (r, x, y, z) => {
  const m = new THREE.Mesh(foliage(r, 0, 0, 0, x * 0.7 + z), leavesMat); m.position.set(x, y, z); m.castShadow = true; return m;
};
const crystalMat = () => new THREE.ShaderMaterial({
  uniforms: { uTime: TIME, uNear: { value: 0 }, uColor: { value: new THREE.Color(0x5affd6) } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
  fragmentShader: `uniform float uTime; uniform float uNear; uniform vec3 uColor; varying vec3 vN; varying vec3 vV; varying vec3 vP; ${NOISE}
    void main(){ float f = pow(clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0), 1.5); float n = fbm(vP.xy * 3.0 + uTime * 0.3);
      vec3 c = mix(uColor * 0.35, vec3(0.9, 1.0, 0.96), f) * (0.9 + n * 0.8) * (1.0 + uNear * 0.9);
      gl_FragColor = vec4(c, 1.0); }`
});
const FAIRY = [];
const RINGS = Array.from({ length: 16 }, () => new THREE.Vector4(0, 0, 0, 0));
const RING_COL = Array.from({ length: 16 }, () => new THREE.Color(0, 0, 0));
const RING_DIR = Array.from({ length: 16 }, () => new THREE.Vector2(0, 1));
let ringN = 0;
const fairyRing = (pl, r) => {
  if (ringN >= RINGS.length) return;
  pl.ringI = ringN; RINGS[ringN].set(pl.pos.x, pl.pos.z, r, 0); RING_COL[ringN].set(pl.color); RING_DIR[ringN].set(pl.dir.x, pl.dir.z); ringN++;
};
const fairyRingOld = (pl, r, gap = 0.55) => {
  const base = Math.atan2(pl.dir.z, pl.dir.x), n = Math.round((Math.PI * 2 * r) / 0.75);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    let da = a - base; da = Math.atan2(Math.sin(da), Math.cos(da));
    if (Math.abs(da) < gap) continue;
    const rr = r + (hash(i, r) - 0.5) * 0.5;
    FAIRY.push([pl.pos.x + Math.cos(a) * rr, pl.pos.z + Math.sin(a) * rr, 0.7 + hash(i * 3, r) * 0.9, new THREE.Color(pl.color).getHex()]);
  }
};
// Voile du portail : l'image flotte dans l'arche, ses bords se dissolvent en brume lumineuse
const veilMat = (tex, w, H, h, color) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide,
  uniforms: { ...U, uSuck: { value: 0 }, uTex: { value: tex }, uImg: { value: new THREE.Vector2(1, 1) }, uSize: { value: new THREE.Vector2(w, H) }, uH: { value: h }, uNear: { value: 0 }, uColor: { value: new THREE.Color(color) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D uTex; uniform vec2 uImg; uniform vec2 uSize; uniform float uH; uniform float uNear; uniform float uTime; uniform vec3 uColor; uniform float uSuck; varying vec2 vUv; ${COVER} ${NOISE}
    void main(){
      vec2 P = (vUv - vec2(0.5, 0.0)) * uSize; float hw = uSize.x * 0.5;
      float sd = P.y < uH ? max(abs(P.x) - hw, -P.y) : length(P - vec2(0.0, uH)) - hw;
      float n = fbm(P * 1.1 + vec2(0.0, -uTime * 0.25));
      float edge = sd + (n - 0.5) * 0.7;
      float alpha = smoothstep(0.05, -0.55, edge);
      vec2 uv = vUv;
      vec2 sc = vec2(0.5, 0.42), sdv = uv - sc; float sr = length(sdv);
      float tw = uSuck * 6.0 * smoothstep(0.8, 0.0, sr);
      sdv = mat2(cos(tw), -sin(tw), sin(tw), cos(tw)) * sdv * (1.0 + uSuck * 1.6);
      uv = sc + sdv;
      uv += vec2(sin(vUv.y * 14.0 + uTime * 1.3), cos(vUv.x * 11.0 + uTime)) * 0.004 * (1.0 - uNear * 0.6);
      float line = uNear * 1.25 - 0.1;
      float wave = smoothstep(0.12, 0.0, abs(vUv.y - line)) * (1.0 - smoothstep(0.85, 1.0, uNear));
      vec2 c = cover((uv - 0.5) * (1.0 - 0.05 * uNear) + 0.5, uSize, uImg);
      vec3 col = texture2D(uTex, c).rgb;
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(l) * vec3(0.55, 0.8, 0.78), col, smoothstep(line + 0.02, line - 0.02, vUv.y));
      col *= 0.45 + 0.6 * uNear;
      col = mix(col, vec3(0.08, 0.22, 0.22), (1.0 - uNear) * 0.35 * n);
      col += uColor * wave * 0.9;
      col += uColor * smoothstep(-0.7, -0.02, edge) * (0.35 + 1.1 * uNear) * (0.6 + 0.4 * n);
      col += uColor * uSuck * (1.5 + 3.0 * smoothstep(0.5, 0.0, sr));
      gl_FragColor = vec4(col, max(alpha * (0.8 + 0.2 * uNear), uSuck * smoothstep(0.1, -0.6, edge)));
    }`
});

function buildPlaces() {
  PLACES.forEach((pl, idx) => {
    const rotY = faceY(pl);
    if (pl.type === 'project') {
      // Arche de pierre ; l'image flotte dans l'ouverture comme un voile magique
      const portrait = pl.project.id === 'noctis';
      const w = portrait ? 3.4 : 4.6, h = portrait ? 4.2 : 3.4, hw = w / 2, H = h + hw;
      const g = new THREE.Group(); g.position.copy(pl.pos); g.rotation.y = rotY; scene.add(g);
      const tex = texLoader.load(pl.project.img, (t) => mat.uniforms.uImg.value.set(t.image.width, t.image.height));
      tex.colorSpace = THREE.SRGBColorSpace;
      const mat = veilMat(tex, w, H, h, pl.color);
      const veil = new THREE.Mesh(new THREE.PlaneGeometry(w, H), mat); veil.position.y = 0.25 + H / 2; veil.renderOrder = 4;
      const pr = 0.4;
      const pillarL = stoneMesh(roughen(taper(new THREE.CylinderGeometry(pr * 0.9, pr * 1.25, h + 0.4, 10, 8), h + 0.4, 0.15), 0.1, 1.8, idx)); pillarL.position.set(-hw - pr, (h + 0.4) / 2 + 0.1, 0);
      const pillarR = stoneMesh(roughen(taper(new THREE.CylinderGeometry(pr * 0.9, pr * 1.25, h + 0.4, 10, 8), h + 0.4, 0.15), 0.1, 1.8, idx + 9)); pillarR.position.set(hw + pr, (h + 0.4) / 2 + 0.1, 0);
      const arc = stoneMesh(roughen(new THREE.TorusGeometry(hw + pr, pr * 1.05, 10, 30, Math.PI), 0.12, 1.5, idx + 3)); arc.position.y = h + 0.25;
      const step = stoneMesh(roughen(new THREE.BoxGeometry(w + 2.6, 0.3, 2.4, 6, 1, 3), 0.08, 1.2, idx + 5)); step.position.y = 0.1;
      const key = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0).scale(1, 1.6, 1), crystalMat()); key.position.y = H + 0.75;
      key.material.uniforms.uColor.value.set(pl.color);
      g.add(veil, pillarL, pillarR, arc, step, key);
      g.add(leafClump(0.9, -hw * 0.7, H + 0.5, 0.1), leafClump(0.7, -hw - pr, h * 0.85, 0.2), leafClump(0.55, hw * 0.4, H + 0.55, -0.1));
      const glow = sprite(pl.color, w * 2.4, 0.05); glow.position.set(0, H / 2, -0.3); g.add(glow);
      g.updateMatrixWorld(true);
      [pillarL, pillarR].forEach((pp) => { const wp = new THREE.Vector3(); pp.getWorldPosition(wp); staticCyl(wp.x, (h + 0.4) / 2, wp.z, pr * 1.15, h + 0.4); });
      staticBox(pl.pos.x, 0.12, pl.pos.z, (w + 2.6) / 2, 0.12, 1.2, rotY);
      fairyRing(pl, 3.6);
      beam(pl, 28, 1.2, 3.2);
      pl.uni = [mat.uniforms, key.material.uniforms];
      pl.focus = new THREE.Vector3(pl.pos.x, H / 2 + 0.25, pl.pos.z);
      pl.arch = { hw, H, rotY, prev: null };
      animated.push((t) => { glow.material.opacity = 0.03 + 0.16 * pl.glowV; key.rotation.y = t * 0.6; key.position.y = H + 0.75 + Math.sin(t * 1.4 + idx) * 0.08; });
      interactive.push({ mesh: veil, place: pl }, { mesh: pillarL, place: pl }, { mesh: pillarR, place: pl }, { mesh: arc, place: pl });
      addLabel(pl, new THREE.Vector3(pl.pos.x, H + 1.8, pl.pos.z), pl.name, pl.project.kicker);
    }

    if (pl.type === 'about') {
      // Cercle de menhirs autour d'un cristal flottant
      const base = Math.atan2(pl.dir.z, pl.dir.x);
      for (let k = 0; k < 8; k++) {
        const a = base + (k + 0.5) * (Math.PI * 2 / 8) + Math.PI / 8;
        let da = a - base; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < 0.45) continue;
        const hh = 1.7 + hash(k, 3) * 1.4;
        const m = stoneMesh(roughen(taper(new THREE.BoxGeometry(0.8, hh, 0.55, 2, 6, 2), hh, 0.4), 0.09, 2.2, k * 4));
        const x = pl.pos.x + Math.cos(a) * 3.6, z = pl.pos.z + Math.sin(a) * 3.6;
        m.position.set(x, hh / 2 - 0.05, z); m.rotation.y = -a + Math.PI / 2; m.rotation.z = (hash(k, 9) - 0.5) * 0.15; scene.add(m);
        staticBox(x, hh / 2, z, 0.4, hh / 2, 0.28, m.rotation.y);
        interactive.push({ mesh: m, place: pl });
      }
      const altar = stoneMesh(roughen(new THREE.CylinderGeometry(1.3, 1.5, 0.5, 18, 1), 0.08, 1.4, 21)); altar.position.set(pl.pos.x, 0.25, pl.pos.z); scene.add(altar);
      staticCyl(pl.pos.x, 0.25, pl.pos.z, 1.5, 0.5);
      const g = new THREE.Group(); g.position.set(pl.pos.x, 2.6, pl.pos.z); scene.add(g);
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0).scale(1, 1.9, 1), crystalMat());
      const shards = [0, 1, 2].map((k) => { const sh = new THREE.Mesh(new THREE.TetrahedronGeometry(0.18, 0), crystal.material); g.add(sh); return sh; });
      const lamp = new THREE.PointLight(0x7affe0, 14, 14, 1.8);
      g.add(crystal, lamp, sprite(0x5affd6, 5, 0.18));
      animated.push((t) => { crystal.rotation.y = t * 0.35; g.position.y = 2.6 + Math.sin(t * 0.9) * 0.15; shards.forEach((sh, k) => { const a = t * 0.7 + k * 2.1; sh.position.set(Math.cos(a) * 1.4, Math.sin(t * 1.3 + k) * 0.4, Math.sin(a) * 1.4); sh.rotation.set(t, t * 1.3, 0); }); });
      const hit = new THREE.Mesh(new THREE.SphereGeometry(1.8, 12, 8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.copy(g.position); scene.add(hit);
      fairyRing(pl, 5.2, 0.4); beam(pl, 24, 1, 2.6);
      pl.uni = [crystal.material.uniforms];
      interactive.push({ mesh: hit, place: pl }, { mesh: altar, place: pl });
      pl.focus = g.position.clone();
      addLabel(pl, new THREE.Vector3(pl.pos.x, 5.4, pl.pos.z), pl.name, pl.kicker);
    }

    if (pl.type === 'offers') {
      // Trois menhirs taillés, une ligne de rune et un cristal sur le plus haut
      const g = new THREE.Group(); g.position.copy(pl.pos); g.rotation.y = rotY; scene.add(g);
      [['Lancement', '1 490 €', 3.0], ['Signature', '3 900 €', 4.6], ['Immersif', 'Sur devis', 3.8]].forEach(([n, price, hh], k) => {
        const m = stoneMesh(roughen(taper(new THREE.BoxGeometry(1.6, hh, 0.95, 3, 8, 2), hh, 0.3), 0.1, 1.8, k * 7 + 2));
        m.position.set((k - 1) * 3.0, hh / 2 - 0.05, -Math.abs(k - 1) * 0.6); m.rotation.y = (k - 1) * -0.25;
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.04, hh * 0.55, 0.04), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x5affd6).multiplyScalar(1.8), toneMapped: false }));
        strip.position.set(0, -hh * 0.05, 0.5); m.add(strip);
        g.add(m);
        if (k === 1) { const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0).scale(1, 1.7, 1), crystalMat()); cr.position.set(0, hh * 0.5 + 0.7, 0); m.add(cr); pl.uni = [cr.material.uniforms]; animated.push((t) => { cr.rotation.y = t * 0.6; cr.position.y = hh * 0.5 + 0.7 + Math.sin(t * 1.2) * 0.1; }); }
        g.updateMatrixWorld(true);
        const wp = new THREE.Vector3(); m.getWorldPosition(wp);
        staticBox(wp.x, hh / 2, wp.z, 0.8, hh / 2, 0.48, rotY + m.rotation.y);
        interactive.push({ mesh: m, place: pl });
        addLabel(pl, wp.clone().setY(hh + 1.0 + (k === 1 ? 1 : 0)), price, n, 'label--small');
      });
      fairyRing(pl, 6.2, 0.45); beam(pl, 24, 2, 5);
      pl.focus = pl.pos.clone().setY(2.4);
      addLabel(pl, pl.pos.clone().setY(8), pl.name, pl.sub);
    }

    if (pl.type === 'method') {
      // Pierres de gué irrégulières, de plus en plus hautes
      const side = new THREE.Vector3(-pl.dir.z, 0, pl.dir.x);
      for (let k = 0; k < 4; k++) {
        const hh = 0.18 + k * 0.1;
        const st = stoneMesh(roughen(new THREE.CylinderGeometry(1.2, 1.35, hh, 16, 1), 0.1, 1.3, k * 11));
        st.position.copy(pl.pos).addScaledVector(side, (k - 1.5) * 3.0).addScaledVector(pl.dir, Math.sin(k * 1.7) * 0.8).setY(hh / 2 - 0.02);
        st.rotation.y = k * 1.3; scene.add(st);
        staticCyl(st.position.x, hh / 2, st.position.z, 1.3, hh);
        const glyph = sprite(0x5affd6, 2.2, 0.22); glyph.position.copy(st.position).setY(hh + 0.15); scene.add(glyph);
        const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.16 + k * 0.03, 0).scale(1, 1.6, 1), crystalMat()); cr.position.copy(st.position).setY(hh + 0.7 + k * 0.1); scene.add(cr);
        animated.push((t) => { cr.rotation.y = t * 0.8 + k; cr.position.y = hh + 0.7 + k * 0.1 + Math.sin(t * 1.5 + k) * 0.08; });
        interactive.push({ mesh: st, place: pl });
        addLabel(pl, st.position.clone().setY(1.6), `0${k + 1}`, ['Écoute', 'Maquettes', 'Code', 'Lancement'][k], 'label--small');
      }
      fairyRing(pl, 7.2, 0.4); beam(pl, 22, 1.6, 4.5);
      pl.focus = pl.pos.clone().setY(1);
      addLabel(pl, pl.pos.clone().setY(4.4), pl.name, pl.sub);
    }

    if (pl.type === 'contact') {
      // Anneau de pierres brutes envahi de feuillage, un tourbillon en son cœur
      const g = new THREE.Group(); g.position.set(pl.pos.x, 3.5, pl.pos.z); g.rotation.y = rotY; scene.add(g);
      const ring = stoneMesh(roughen(new THREE.TorusGeometry(3.0, 0.48, 10, 40), 0.18, 1.2, 33));
      const disc = new THREE.Mesh(new THREE.CircleGeometry(2.75, 64), new THREE.ShaderMaterial({
        transparent: true, side: THREE.DoubleSide, depthWrite: false,
        uniforms: { uTime: U.uTime, uNear: { value: 0 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: `uniform float uTime; uniform float uNear; varying vec2 vUv; ${NOISE}
          void main(){ vec2 p = vUv - 0.5; float r = length(p) * 2.0; float a = atan(p.y, p.x);
            float sw = fbm(vec2(a * 2.0 + r * 4.0 - uTime * (0.6 + 0.8 * uNear), r * 3.0));
            float s = sin(a * 4.0 + r * 10.0 - uTime * (1.5 + 2.0 * uNear) + sw * 4.0) * 0.5 + 0.5;
            vec3 col = mix(vec3(0.01, 0.04, 0.05), mix(vec3(0.3, 1.0, 0.85), vec3(0.65, 0.5, 1.0), s), s * (1.0 - r) * (0.5 + sw));
            col += vec3(0.8, 1.0, 0.95) * pow(clamp(1.0 - r, 0.0, 1.0), 6.0) * (0.5 + uNear);
            gl_FragColor = vec4(col * (0.4 + 0.7 * uNear), smoothstep(1.0, 0.85, r) * 0.9); }`
      }));
      const baseL = stoneMesh(roughen(new THREE.BoxGeometry(1.4, 1.1, 1.3, 3, 2, 3), 0.12, 1.5, 41)); baseL.position.set(-1.6, -3.0, 0);
      const baseR = stoneMesh(roughen(new THREE.BoxGeometry(1.2, 0.9, 1.2, 3, 2, 3), 0.12, 1.5, 47)); baseR.position.set(1.7, -3.1, 0.1);
      g.add(ring, disc, baseL, baseR, leafClump(1.0, -2.2, 2.2, 0.2), leafClump(0.75, 2.6, 1.4, 0), leafClump(0.6, 0.6, 3.2, -0.2));
      const lamp = new THREE.PointLight(0xa58bff, 10, 12, 1.8); g.add(lamp);
      g.updateMatrixWorld(true);
      [baseL, baseR].forEach((b) => { const wp = new THREE.Vector3(); b.getWorldPosition(wp); staticBox(wp.x, 0.5, wp.z, 0.7, 0.55, 0.65, rotY); });
      fairyRing(pl, 4.4); beam(pl, 24, 1.4, 3.6);
      interactive.push({ mesh: disc, place: pl }, { mesh: ring, place: pl });
      pl.uni = [disc.material.uniforms];
      pl.focus = g.position.clone();
      addLabel(pl, new THREE.Vector3(pl.pos.x, 8.2, pl.pos.z), pl.name, pl.kicker);
    }

    if (pl.type === 'quote') {
      // Autel du devis : pierre ronde, anneaux de runes qui tournent, cristal ambré
      const altar = stoneMesh(roughen(new THREE.CylinderGeometry(1.4, 1.7, 1.0, 18, 2), 0.1, 1.4, 61)); altar.position.set(pl.pos.x, 0.5, pl.pos.z); scene.add(altar);
      staticCyl(pl.pos.x, 0.5, pl.pos.z, 1.7, 1.0);
      const g = new THREE.Group(); g.position.set(pl.pos.x, 2.4, pl.pos.z); scene.add(g);
      const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd29a).multiplyScalar(1.6), toneMapped: false });
      const rings = [1.1, 1.45, 1.8].map((r, k) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 8, 120), ringMat); g.add(m); return m; });
      const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0).scale(1, 1.7, 1), crystalMat()); cr.material.uniforms.uColor.value.set(0xffd29a); g.add(cr, sprite(0xffc98a, 4, 0.18));
      animated.push((t) => { rings.forEach((m, k) => { m.rotation.set(t * (0.3 + k * 0.15), t * (0.2 - k * 0.1), k); }); cr.rotation.y = t * 0.7; g.position.y = 2.4 + Math.sin(t * 1.1) * 0.12; });
      [-1, 1].forEach((sd) => { const m = stoneMesh(roughen(taper(new THREE.BoxGeometry(0.7, 2.2, 0.5, 2, 5, 2), 2.2, 0.35), 0.08, 2, 70 + sd)); const side = new THREE.Vector3(-pl.dir.z, 0, pl.dir.x); m.position.copy(pl.pos).addScaledVector(side, sd * 3).setY(1.05); m.rotation.y = rotY; scene.add(m); staticBox(m.position.x, 1.1, m.position.z, 0.35, 1.1, 0.25, rotY); });
      fairyRing(pl, 4.6); beam(pl, 24, 1.2, 3.2);
      pl.uni = [cr.material.uniforms];
      const hit = new THREE.Mesh(new THREE.SphereGeometry(2, 10, 8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.copy(g.position); scene.add(hit);
      interactive.push({ mesh: hit, place: pl }, { mesh: altar, place: pl });
      pl.focus = g.position.clone();
      addLabel(pl, new THREE.Vector3(pl.pos.x, 5.4, pl.pos.z), pl.name, pl.kicker);
    }

    if (pl.type === 'wish') {
      // Arbre à souhaits : un vieil arbre bas, chaque lanterne suspendue porte un avis
      const bark = new THREE.MeshStandardMaterial({ color: 0x4a3433, roughness: 1 });
      const h = 5.5, tg = new THREE.CylinderGeometry(0.35, 0.9, h, 10, 10).translate(0, h / 2, 0); const tp = tg.attributes.position;
      for (let i = 0; i < tp.count; i++) { const k = tp.getY(i) / h; tp.setX(i, tp.getX(i) + Math.sin(k * 2.5) * 0.8 * k); if (tp.getY(i) < 0.8) { const f = 1 + (0.8 - tp.getY(i)) * 1.1; tp.setX(i, tp.getX(i) * f); tp.setZ(i, tp.getZ(i) * f); } }
      tg.computeVertexNormals();
      const trunk = new THREE.Mesh(tg, bark); trunk.position.copy(pl.pos); trunk.castShadow = true; scene.add(trunk);
      staticCyl(pl.pos.x, 2, pl.pos.z, 0.8, 4);
      const crowns = [[0.4, h + 0.6, 0, 2.6], [-1.6, h - 0.2, 0.6, 2.0], [2.2, h - 0.1, -0.5, 2.1], [0.6, h + 0.3, 1.8, 1.8], [-0.4, h + 0.2, -1.8, 1.9]];
      crowns.forEach(([x, y, z, r], k) => scene.add(new THREE.Mesh(foliage(r, pl.pos.x + x, y, pl.pos.z + z, k * 5 + 9, 0.04), leavesMat)));
      const lanterns = [];
      const n = Math.max(6, (CFG.testimonials || []).length * 2);
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + 0.3, r = 1.6 + (k % 3) * 0.6, len = 0.6 + (k % 4) * 0.35;
        const top = new THREE.Vector3(pl.pos.x + 0.4 + Math.cos(a) * r, h - 0.6, pl.pos.z + Math.sin(a) * r);
        const line = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, len, 4), new THREE.MeshBasicMaterial({ color: 0x3a3025 })); line.position.copy(top).setY(top.y - len / 2); scene.add(line);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc98a).multiplyScalar(2.2), toneMapped: false }));
        lamp.position.copy(top).setY(top.y - len - 0.12); scene.add(lamp);
        const gl = sprite(0xffb46a, 1.4, 0.35); gl.position.copy(lamp.position); scene.add(gl);
        lanterns.push({ lamp, gl, base: lamp.position.clone(), ph: k * 1.7 });
        interactive.push({ mesh: lamp, place: pl });
      }
      animated.push((t) => lanterns.forEach((l) => { const sw = Math.sin(t * 1.2 + l.ph) * 0.06; l.lamp.position.set(l.base.x + sw, l.base.y, l.base.z + sw * 0.5); l.gl.position.copy(l.lamp.position); l.gl.material.opacity = 0.3 + 0.1 * Math.sin(t * 3 + l.ph) + 0.25 * pl.glowV; }));
      fairyRing(pl, 4.8); beam(pl, 22, 1.4, 3.6);
      interactive.push({ mesh: trunk, place: pl });
      pl.focus = pl.pos.clone().setY(3.5);
      addLabel(pl, new THREE.Vector3(pl.pos.x, h + 3.4, pl.pos.z), pl.name, pl.kicker);
    }

    if (pl.type === 'lab') {
      // Laboratoire secret : un petit anneau violet entre deux pierres, caché derrière l'arbre-mère
      const g = new THREE.Group(); g.position.set(pl.pos.x, 1.7, pl.pos.z); g.rotation.y = rotY; scene.add(g);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.05, 10, 80), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xc28bff).multiplyScalar(2), toneMapped: false }));
      const disc = new THREE.Mesh(new THREE.CircleGeometry(1.2, 48), new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: { uTime: TIME },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: `uniform float uTime; varying vec2 vUv; ${NOISE} void main(){ vec2 p = vUv - 0.5; float r = length(p) * 2.0; float a = atan(p.y, p.x);
          float s = fbm(vec2(a * 3.0 + uTime * 0.8, r * 5.0 - uTime)); vec3 c = mix(vec3(0.05, 0.02, 0.1), vec3(0.8, 0.5, 1.0), s * (1.0 - r));
          gl_FragColor = vec4(c, smoothstep(1.0, 0.85, r) * 0.9); }` }));
      g.add(ring, disc, sprite(0xc28bff, 4, 0.15));
      [-1, 1].forEach((sd) => { const m = stoneMesh(roughen(taper(new THREE.BoxGeometry(0.5, 2.4, 0.4, 2, 5, 2), 2.4, 0.3), 0.07, 2.2, 90 + sd)); m.position.set(sd * 1.7, -0.5, 0); g.add(m); });
      animated.push((t) => { ring.rotation.z = t * 0.6; g.position.y = 1.7 + Math.sin(t * 1.4) * 0.08; });
      interactive.push({ mesh: disc, place: pl });
      pl.near = 4.5;
      pl.focus = g.position.clone();
      addLabel(pl, new THREE.Vector3(pl.pos.x, 3.8, pl.pos.z), pl.name, pl.kicker);
    }

    if (pl.type === 'link') {
      const slab = stoneMesh(roughen(taper(new THREE.BoxGeometry(2.2, 3.8, 0.55, 3, 6, 2), 3.8, 0.2), 0.1, 1.8, 51));
      slab.position.set(pl.pos.x, 1.85, pl.pos.z); slab.rotation.y = rotY; slab.rotation.z = 0.05;
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 2.6), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xdff7ff).multiplyScalar(1.5), toneMapped: false }));
      glow.position.copy(slab.position).addScaledVector(pl.dir, 0.33); glow.rotation.y = rotY;
      scene.add(slab, glow, leafClump(0.6, pl.pos.x + 0.6, 3.7, pl.pos.z));
      staticBox(pl.pos.x, 1.9, pl.pos.z, 1.1, 1.9, 0.28, rotY);
      fairyRing(pl, 2.8); beam(pl, 20, 0.8, 2.2);
      interactive.push({ mesh: slab, place: pl }, { mesh: glow, place: pl });
      pl.focus = slab.position.clone();
      addLabel(pl, new THREE.Vector3(pl.pos.x, 5.4, pl.pos.z), pl.name, pl.kicker);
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
function buildForest() {
  const free = (x, z, place = 6.5, path = 2.6) => Math.hypot(x, z) < R - 2.5 && !nearPlace(x, z, place) && !onPath(x, z, path) && Math.hypot(x + 11, z - 2) > 6 && Math.hypot(x, z + 12.5) > 4 && !nearRiver(x, z, 2.6) && !CRYSTALS.some((c) => Math.hypot(c.pos.x - x, c.pos.z - z) < 3) && Math.hypot(x, z + 19.5) > 4 && Math.hypot(x - GAME_POS.x, z - GAME_POS.z) > 4.5;

  /* Arbres tordus, feuillage sombre bordé de lumière */
  const trunks = [], crowns = [], lights = [], beads = [];
  const col = new THREE.Color();
  const makeTree = (x, z, s, hOver) => {
    const h = hOver || (5 + Math.random() * 4) * s, ph = Math.random() * 6, bend = 0.4 + Math.random() * 0.6;
    const tg = new THREE.CylinderGeometry(0.16 * s, 0.42 * s, h, 9, 12, false).translate(0, h / 2, 0);
    const tp = tg.attributes.position;
    for (let i = 0; i < tp.count; i++) {
      const y = tp.getY(i), k = y / h;
      tp.setX(i, tp.getX(i) + Math.sin(k * 3 + ph) * bend * k * s);
      tp.setZ(i, tp.getZ(i) + Math.cos(k * 2.3 + ph) * bend * 0.7 * k * s);
    }
    // racines évasées
    for (let i = 0; i < tp.count; i++) { const y = tp.getY(i); if (y < 0.6 * s) { const f = 1 + (0.6 * s - y) * 0.9; tp.setX(i, tp.getX(i) * f); tp.setZ(i, tp.getZ(i) * f); } }
    tg.translate(x, 0, z); tg.computeVertexNormals(); trunks.push(tg);
    const topX = x + Math.sin(3 + ph) * bend * s, topZ = z + Math.cos(2.3 + ph) * bend * 0.7 * s;
    const n = 4 + Math.floor(Math.random() * 4);
    const strands = s > 2 ? 7 : 1;
    for (let i = 0; i < n; i++) {
      const r = (1.2 + Math.random() * 1.2) * s;
      const a = Math.random() * Math.PI * 2, d = Math.random() * 1.5 * s;
      const cx = topX + Math.cos(a) * d, cy = h - 0.2 * s + (Math.random() - 0.3) * 1.3 * s, cz = topZ + Math.sin(a) * d;
      crowns.push(foliage(r, cx, cy, cz, i * 3.7 + x, (Math.random() - 0.5) * 0.04));
      // lumières suspendues sous le feuillage
      if (Math.random() < 0.3) lights.push([cx + (Math.random() - 0.5) * r, cy - r * 0.7 - Math.random() * 0.6 * s, cz + (Math.random() - 0.5) * r]);
      // perles de lumière qui pendent des branches
      for (let k = 0; k < strands; k++) {
        if (Math.random() > 0.4 && s < 2) continue;
        const ang = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * r * 0.8;
        const sx = cx + Math.cos(ang) * rr, sz = cz + Math.sin(ang) * rr, sy = cy - r * 0.55;
        const L = (1 + Math.random() * 2.2) * Math.min(s, 2.4), seed = Math.random(), nb = 8 + Math.floor(L * 2);
        for (let b = 0; b <= nb; b++) beads.push(sx, sy - (L * b) / nb, sz, b / nb, seed);
      }
    }
    staticCyl(x, 2, z, 0.45 * s, 4);
  };
  let made = 0, tries = 0;
  const N = small ? 34 : 52;
  while (made < N && tries < 4000) {
    tries++;
    const edge = Math.random() < 0.65;
    const r = edge ? R - 3 - Math.random() * 8 : 8 + Math.random() * (R - 16);
    const a = Math.random() * Math.PI * 2;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (!free(x, z, 7.5, 3.2)) continue;
    if (Math.abs(x) < 8 && z > 6) continue; // jamais entre la caméra de départ et le feu follet
    makeTree(x, z, 0.8 + Math.random() * 0.6); made++;
  }
  // L'arbre-mère : une canopée haute sous laquelle on voit les arches
  makeTree(0, -12.5, 2.3, 13);
  const bark = new THREE.MeshStandardMaterial({ color: 0x3f2d30, roughness: 1 });
  bark.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(0.2, 0.55, 0.5) * pow(clamp(1.0 - abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 4.0) * 0.18;`);
  };
  const leaves = leavesMat;
  const trunkMesh = new THREE.Mesh(mergeGeometries(trunks), bark); trunkMesh.castShadow = trunkMesh.receiveShadow = true;
  const crownMesh = new THREE.Mesh(mergeGeometries(crowns), leaves); crownMesh.castShadow = true;
  scene.add(trunkMesh, crownMesh);
  {
    const arr = new Float32Array(beads), n = arr.length / 5;
    const pos = new Float32Array(n * 3), tt = new Float32Array(n), sd = new Float32Array(n);
    for (let i = 0; i < n; i++) { pos.set([arr[i * 5], arr[i * 5 + 1], arr[i * 5 + 2]], i * 3); tt[i] = arr[i * 5 + 3]; sd[i] = arr[i * 5 + 4]; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.BufferAttribute(tt, 1)); g.setAttribute('aSeed', new THREE.BufferAttribute(sd, 1));
    const pts = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, uPR: { value: renderer.getPixelRatio() }, uWake: WAKE },
      vertexShader: `attribute float aT; attribute float aSeed; uniform float uTime; uniform float uPR; uniform vec3 uPlayer; uniform float uWake; varying float vA; varying float vT; varying float vS;
        void main(){
          vec3 p = position;
          float sway = sin(uTime * 0.7 + aSeed * 12.0) * 0.35 + sin(uTime * 1.7 + aSeed * 30.0) * 0.08;
          p.x += sway * aT * aT; p.z += cos(uTime * 0.6 + aSeed * 9.0) * 0.2 * aT * aT;
          vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
          float near = exp(-distance(p, uPlayer) * 0.12);
          vT = aT; vS = aSeed;
          vA = (0.35 + 0.65 * aT) * (0.6 + 0.4 * sin(uTime * 1.5 + aSeed * 40.0 - aT * 6.0)) * (0.7 + 1.3 * near) * smoothstep(uWake, uWake - 8.0, length(p.xz));
          gl_PointSize = (1.6 + aT * 3.2) * uPR * (18.0 / max(-mv.z, 1.0));
        }`,
      fragmentShader: `varying float vA; varying float vT; varying float vS;
        void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard;
          vec3 c = mix(vec3(1.0, 0.78, 0.45), vec3(1.0, 0.6, 0.75), step(0.7, vS));
          gl_FragColor = vec4(c * vA * pow(smoothstep(0.5, 0.0, r), 1.6) * 1.6, 1.0); }`
    }));
    pts.frustumCulled = false; scene.add(pts);
  }
  const orbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), lights.length);
  const dm = new THREE.Object3D();
  lights.forEach((l, i) => { dm.position.set(...l); dm.scale.setScalar(0.8 + Math.random()); dm.updateMatrix(); orbs.setMatrixAt(i, dm.matrix); orbs.setColorAt(i, col.set(Math.random() < 0.7 ? 0xffc56e : 0xff9ad0).multiplyScalar(2.2)); });
  scene.add(orbs); wakeMats.push(orbs.material);
  animated.push((t) => { orbs.position.y = Math.sin(t * 0.8) * 0.06; });

  /* Champignons bioluminescents, en petites colonies */
  {
    const stem = new THREE.CylinderGeometry(0.035, 0.05, 0.3, 8).translate(0, 0.15, 0);
    const cap = new THREE.SphereGeometry(0.15, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.6, 1).translate(0, 0.28, 0);
    const mg = mergeGeometries([stem, cap]);
    const spots = [];
    for (let c = 0; c < 18; c++) {
      let x, z, ok = false;
      for (let t = 0; t < 40 && !ok; t++) { const r = 5 + Math.random() * (R - 8), a = Math.random() * Math.PI * 2; x = Math.cos(a) * r; z = Math.sin(a) * r; ok = free(x, z, 4.5, 1.8); }
      if (!ok) continue;
      const n = 3 + Math.floor(Math.random() * 4), hue = Math.random() < 0.75 ? 0x5affd6 : 0xb48cff;
      for (let i = 0; i < n; i++) spots.push([x + (Math.random() - 0.5) * 1.6, z + (Math.random() - 0.5) * 1.6, 0.7 + Math.random() * 1.6, hue]);
    }
    spots.forEach(([x, z]) => MUSH.push([x, z]));
    const mesh = new THREE.InstancedMesh(mg, new THREE.ShaderMaterial({
      uniforms: { ...U, ...THREE.UniformsLib.fog, uWake: WAKE }, fog: true,
      vertexShader: `uniform float uTime; uniform vec3 uPlayer; uniform float uWake; varying float vCap; varying vec3 vCol; varying float vNear; varying float vWake;
        #include <fog_pars_vertex>
        void main(){
          vCap = smoothstep(0.24, 0.27, position.y); vCol = instanceColor;
          vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vNear = exp(-distance(w.xyz, uPlayer) * 0.3);
          vWake = smoothstep(uWake, uWake - 8.0, length(w.xz));
          vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: `uniform float uTime; varying float vCap; varying vec3 vCol; varying float vNear; varying float vWake;
        #include <fog_pars_fragment>
        void main(){
          float pulse = 0.7 + 0.3 * sin(uTime * 1.5 + vCol.r * 20.0);
          vec3 stemC = vec3(0.12, 0.16, 0.15) + vCol * 0.15;
          vec3 c = mix(stemC, vCol * (0.8 + 2.2 * vNear) * pulse * (0.06 + 0.94 * vWake) + vCol * vWake * smoothstep(1.0, 0.0, abs(vWake - 0.5) * 2.0) * 2.0, vCap);
          gl_FragColor = vec4(c, 1.0);
          #include <fog_fragment>
        }`
    }), spots.length);
    spots.forEach(([x, z, sc, hue], i) => { dm.position.set(x, islandH(x, z) * 0.35, z); dm.rotation.set((Math.random() - 0.5) * 0.3, Math.random() * 6, (Math.random() - 0.5) * 0.3); dm.scale.setScalar(sc); dm.updateMatrix(); mesh.setMatrixAt(i, dm.matrix); mesh.setColorAt(i, col.set(hue)); });
    scene.add(mesh);
  }

  /* Herbe sombre aux pointes lumineuses */
  {
    const NB = 0;
    const blade = new THREE.PlaneGeometry(0.06, 0.45, 1, 3).translate(0, 0.225, 0);
    const bp = blade.attributes.position;
    for (let i = 0; i < bp.count; i++) bp.setX(i, bp.getX(i) * (1 - bp.getY(i) / 0.47));
    const mesh = new THREE.InstancedMesh(blade, new THREE.ShaderMaterial({
      side: THREE.DoubleSide, fog: true, uniforms: { ...U, ...THREE.UniformsLib.fog, uWake: WAKE },
      vertexShader: `uniform float uTime; uniform vec3 uPlayer; uniform float uWake; varying float vY; varying float vNear; varying float vSeed; varying float vWake;
        #include <fog_pars_vertex>
        void main(){
          vY = uv.y;
          vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
          w.x += sin(uTime * 1.3 + w.x * 0.3 + w.z * 0.2) * 0.12 * vY * vY;
          float d = distance(w.xz, uPlayer.xz);
          w.xz += normalize(w.xz - uPlayer.xz + 1e-4) * smoothstep(1.5, 0.0, d) * 0.35 * vY;
          vNear = exp(-d * 0.3);
          vWake = smoothstep(uWake, uWake - 8.0, length(w.xz));
          vSeed = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
          vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: `uniform float uTime; varying float vY; varying float vNear; varying float vSeed; varying float vWake;
        #include <fog_pars_fragment>
        void main(){
          vec3 c = mix(vec3(0.01, 0.025, 0.02), vec3(0.03, 0.08, 0.06), vY);
          float tip = smoothstep(0.75, 1.0, vY) * step(0.7, vSeed) * vWake;
          c += vec3(0.3, 1.0, 0.8) * tip * (0.15 + 1.6 * vNear) * (0.7 + 0.3 * sin(uTime * 2.0 + vSeed * 30.0));
          c += vec3(0.2, 0.5, 0.45) * vNear * vY * 0.3;
          gl_FragColor = vec4(c, 1.0);
          #include <fog_fragment>
        }`
    }), NB);
    let k = 0, tries = 0;
    while (k < NB && tries < NB * 6) {
      tries++;
      const r = Math.sqrt(Math.random()) * (R - 4), a = Math.random() * Math.PI * 2;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (!free(x, z, 3.8, 1.7)) continue;
      if (Math.random() > fbm2(x * 0.12, z * 0.12) * 1.6) continue;
      dm.position.set(x, islandH(x, z) * 0.35 - 0.02, z); dm.rotation.set(0, Math.random() * Math.PI, 0);
      const sc = 0.6 + Math.random() * 1.0; dm.scale.set(sc, sc * (0.7 + Math.random() * 0.8), sc);
      dm.updateMatrix(); mesh.setMatrixAt(k++, dm.matrix);
    }
    mesh.count = k; mesh.frustumCulled = false; mesh.geometry.dispose(); // herbe retirée : sol épuré
  }

  /* Fleurs lumineuses, en touffes */
  {
    const fl = [];
    for (let c = 0; c < 16; c++) {
      let x, z, ok = false;
      for (let t = 0; t < 30 && !ok; t++) { const r = 4 + Math.random() * (R - 7), a = Math.random() * Math.PI * 2; x = Math.cos(a) * r; z = Math.sin(a) * r; ok = free(x, z, 4, 1.6); }
      if (!ok) continue;
      const hue = [0x7affe0, 0xb59bff][Math.floor(Math.random() * 2)], n = 3 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) fl.push([x + (Math.random() - 0.5) * 1.4, 0.2 + Math.random() * 0.45, z + (Math.random() - 0.5) * 1.4, hue]);
    }
    const stems = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.008, 0.012, 1, 4).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: 0x163126, roughness: 1 }), fl.length);
    const heads = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.045, 1), new THREE.MeshBasicMaterial({ toneMapped: false }), fl.length);
    fl.forEach(([x, y, z, hue], i) => {
      dm.position.set(x, 0, z); dm.rotation.set(0, 0, 0); dm.scale.set(1, y, 1); dm.updateMatrix(); stems.setMatrixAt(i, dm.matrix);
      dm.position.set(x, y, z); dm.scale.setScalar(0.7 + Math.random() * 0.8); dm.updateMatrix(); heads.setMatrixAt(i, dm.matrix);
      heads.setColorAt(i, col.set(hue).multiplyScalar(1.4 + Math.random()));
    });
    scene.add(stems, heads); wakeMats.push(heads.material);
  }

  /* Spores en suspension : grosses lueurs floues qui montent lentement */
  {
    const D = small ? 30 : 60, pos = new Float32Array(D * 3), sd = new Float32Array(D);
    for (let i = 0; i < D; i++) { const r = Math.sqrt(Math.random()) * (R - 4), a = Math.random() * Math.PI * 2; pos.set([Math.cos(a) * r, Math.random() * 10, Math.sin(a) * r], i * 3); sd[i] = Math.random(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(sd, 1));
    const sp = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: TIME, uPR: { value: renderer.getPixelRatio() } },
      vertexShader: `attribute float aSeed; uniform float uTime; uniform float uPR; varying float vA;
        void main(){ vec3 p = position; p.y = mod(p.y + uTime * (0.15 + aSeed * 0.25), 10.0) + 0.3; p.x += sin(uTime * 0.3 + aSeed * 20.0) * 0.8;
          vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
          vA = smoothstep(0.3, 2.0, p.y) * smoothstep(10.3, 7.0, p.y) * (0.4 + 0.6 * aSeed);
          gl_PointSize = (6.0 + aSeed * 14.0) * uPR * (14.0 / max(-mv.z, 1.0)); }`,
      fragmentShader: `varying float vA; void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(vec3(0.55, 0.95, 0.85) * vA * 0.22 * smoothstep(0.5, 0.05, r), 1.0); }`
    }));
    sp.frustumCulled = false; scene.add(sp);
  }

  /* Rivière lumineuse qui finit en cascade dans le vide */
  {
    const curve = new THREE.CatmullRomCurve3(RIVER.map((p) => p.clone()));
    const N = 160, W = 1.7, pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, p = curve.getPointAt(t), tg = curve.getTangentAt(t), nx = -tg.z, nz = tg.x;
      const w = W * (0.85 + 0.3 * Math.sin(t * 9)) * (t < 0.05 ? 1.6 : 1);
      pos.push(p.x + nx * w, 0.07, p.z + nz * w, p.x - nx * w, 0.07, p.z - nz * w);
      uv.push(t, 0, t, 1);
      if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const waterFrag = `uniform float uTime; uniform vec3 uPlayer; uniform float uLen; varying vec2 vUv; varying vec3 vWP; ${NOISE}
      void main(){
        float flow = vUv.x * uLen - uTime * 1.4;
        float n = fbm(vec2(flow * 0.35, vUv.y * 3.0)) * 0.6 + fbm(vec2(flow * 0.9, vUv.y * 6.0 + 4.0)) * 0.4;
        float edge = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.78, vUv.y);
        vec3 c = mix(vec3(0.02, 0.09, 0.1), vec3(0.15, 0.6, 0.55), smoothstep(0.35, 0.8, n));
        c += vec3(0.4, 1.0, 0.9) * pow(smoothstep(0.6, 0.95, n), 3.0) * 1.2;
        vec2 sp = floor(vec2(flow * 3.0, vUv.y * 8.0));
        c += vec3(0.9, 1.0, 1.0) * step(0.97, hsh(sp)) * (0.5 + 0.5 * sin(uTime * 4.0 + hsh(sp) * 30.0));
        c += vec3(0.4, 1.0, 0.85) * exp(-distance(vWP.xz, uPlayer.xz) * 0.35) * 0.5;
        gl_FragColor = vec4(c, edge * 0.95);
      }`;
    const river = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { ...U, uLen: { value: curve.getLength() } },
      vertexShader: 'varying vec2 vUv; varying vec3 vWP; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: waterFrag
    }));
    river.renderOrder = 1; scene.add(river);
    // cascade : un rideau d'eau lumineuse qui tombe de la falaise
    const end = RIVER[RIVER.length - 1];
    const fall = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 34, 1, 40), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...U, uLen: { value: 20 } },
      vertexShader: 'varying vec2 vUv; varying vec3 vWP; void main(){ vUv = vec2(1.0 - uv.y, uv.x); vec3 p = position; p.z += (1.0 - uv.y) * (1.0 - uv.y) * 2.5; vec4 w = modelMatrix * vec4(p,1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: waterFrag.replace('gl_FragColor = vec4(c, edge * 0.95);', 'gl_FragColor = vec4(c * 0.8, 1.0) * edge * smoothstep(1.0, 0.5, vUv.x);')
    }));
    fall.position.set(end.x - 0.3, -16.5, end.z); fall.rotation.y = Math.PI / 2;
    scene.add(fall);
    const mistG = sprite(0x5affd6, 16, 0.12); mistG.position.set(end.x - 2, -30, end.z); scene.add(mistG);
  }

  /* Étang : une eau calme qui reflète le ciel du couchant (et non un portail) */
  {
    const PC = new THREE.Vector2(-11, 2);
    const pond = new THREE.Mesh(new THREE.CircleGeometry(5.2, 72).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { ...U, uRip: { value: RIPPLES }, uSun: { value: SUN_SKY } },
      vertexShader: 'varying vec3 vWP; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform float uTime; uniform vec3 uPlayer; uniform vec4 uRip[6]; uniform vec3 uSun; varying vec3 vWP; ${NOISE}
        void main(){
          vec2 p = vWP.xz - vec2(${PC.x.toFixed(1)}, ${PC.y.toFixed(1)}); float r = length(p), a = atan(p.y, p.x);
          // rive irrégulière
          float shore = 4.1 + (fbm(vec2(cos(a), sin(a)) * 1.7 + 3.0) - 0.5) * 1.3;
          float inside = smoothstep(shore, shore - 0.35, r);
          if (inside < 0.01) discard;
          // petites vagues : bruit animé + ronds dans l'eau quand le feu follet passe
          vec2 q = vWP.xz * 1.6;
          float hx = fbm(q + vec2(uTime * 0.12, 0.0)) - fbm(q + vec2(0.0, uTime * 0.1) + 0.3);
          float hz = fbm(q * 1.3 - vec2(0.0, uTime * 0.11)) - fbm(q * 1.3 + vec2(uTime * 0.09, 0.0) + 0.7);
          vec3 n = normalize(vec3(hx * 0.16, 1.0, hz * 0.16));
          float rip = 0.0;
          for (int i = 0; i < 6; i++) { vec4 rp = uRip[i]; float age = uTime - rp.z; if (age < 0.0 || age > 3.0) continue;
            float d = distance(vWP.xz, rp.xy) - age * 2.4; rip += sin(d * 9.0) * smoothstep(0.9, 0.0, abs(d)) * exp(-age * 1.3) * rp.w; }
          n = normalize(n + vec3(rip * 0.25, 0.0, rip * 0.25));
          vec3 V = normalize(cameraPosition - vWP);
          vec3 R = reflect(-V, n);
          float fres = 0.08 + 0.92 * pow(1.0 - max(dot(n, V), 0.0), 4.0);
          // reflet du ciel : mauve au-dessus, pêche vers l'horizon
          vec3 sky = mix(vec3(0.85, 0.55, 0.45), vec3(0.3, 0.22, 0.36), smoothstep(0.05, 0.5, R.y));
          vec3 deep = vec3(0.04, 0.06, 0.07);
          vec3 c = mix(deep, sky, clamp(0.12 + fres * 0.7, 0.0, 0.7));
          // scintillement doré du soleil sur l'eau
          c += vec3(1.0, 0.78, 0.5) * pow(max(dot(R, uSun), 0.0), 120.0) * 2.0;
                    // bord sombre et mousseux, l'eau se fond dans la rive
          c = mix(c, vec3(0.16, 0.18, 0.12), smoothstep(shore - 0.9, shore - 0.1, r) * 0.6);
          c += vec3(0.55, 0.95, 0.85) * exp(-distance(vWP.xz, uPlayer.xz) * 0.6) * 0.15;
          gl_FragColor = vec4(c, inside * 0.96);
        }`
    }));
    pond.position.set(PC.x, 0.04, PC.y); pond.renderOrder = 1; scene.add(pond);
    // nénuphars, roseaux et quelques galets sur la rive
    const padMat = new THREE.MeshStandardMaterial({ color: 0x3e5a34, roughness: 0.8, side: THREE.DoubleSide });
    [[-1.2, 0.8, 0.42], [0.9, -1.4, 0.34], [1.8, 0.9, 0.48], [-2.0, -1.1, 0.3], [0.2, 2.1, 0.38]].forEach(([x, z, r], i) => {
      const pad = new THREE.Mesh(new THREE.CircleGeometry(r, 18, 0.35, Math.PI * 2 - 0.35).rotateX(-Math.PI / 2), padMat);
      pad.position.set(PC.x + x, 0.07, PC.y + z); pad.rotation.y = i * 1.9; scene.add(pad);
      if (i % 2 === 0) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc2d6).multiplyScalar(1.6), toneMapped: false })); fl.position.set(PC.x + x, 0.13, PC.y + z); scene.add(fl); }
      animated.push((t) => { pad.position.y = 0.07 + Math.sin(t * 1.1 + i) * 0.01; });
    });
    const reedMat = new THREE.MeshStandardMaterial({ color: 0x4f5a34, roughness: 1 });
    for (let k = 0; k < 26; k++) {
      const a = (k / 26) * Math.PI * 2 + Math.sin(k * 7.1) * 0.2; if (Math.cos(a) > 0.55 && Math.sin(a) > -0.2) continue; // laisse un accès à l'eau
      const rr = 3.9 + Math.sin(k * 3.7) * 0.4, h = 0.6 + (k % 4) * 0.22;
      const reed = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.03, h, 4).translate(0, h / 2, 0), reedMat);
      reed.position.set(PC.x + Math.cos(a) * rr, 0, PC.y + Math.sin(a) * rr); reed.rotation.z = Math.sin(k) * 0.15; scene.add(reed);
    }
    [[3.6, 2.2, 0.5], [-3.9, 1.2, 0.42], [-1.0, -4.0, 0.36], [2.4, -3.3, 0.3]].forEach(([x, z, sc], i) => {
      const st = pebble(30 + i * 2.3); st.scale.set(sc * 1.2, sc * 0.55, sc); st.position.set(PC.x + x, 0, PC.y + z); scene.add(st);
    });
  }

  /* Brume au sol, qui s'écarte autour du feu follet */
  [[0.35, 0.22, 0.0], [1.1, 0.12, 3.0]].forEach(([y, alpha, off]) => {
    const mist = new THREE.Mesh(new THREE.CircleGeometry(R + 6, 96).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { ...U, uA: { value: alpha }, uOff: { value: off } },
      vertexShader: 'varying vec3 vWP; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform float uTime; uniform vec3 uPlayer; uniform float uA; uniform float uOff; varying vec3 vWP; ${NOISE}
        void main(){
          vec2 p = vWP.xz * 0.07 + uOff;
          float f = fbm(p + vec2(uTime * 0.02, uTime * 0.012) + fbm(p * 1.7 - uTime * 0.015));
          float m = smoothstep(0.45, 0.85, f);
          float clear = smoothstep(1.2, 4.5, distance(vWP.xz, uPlayer.xz));
          float edge = smoothstep(${R + 6}.0, ${R - 4}.0, length(vWP.xz));
          vec3 c = mix(vec3(0.62, 0.48, 0.55), vec3(0.98, 0.8, 0.72), m);
          c += vec3(0.5, 0.9, 0.8) * exp(-distance(vWP.xz, uPlayer.xz) * 0.25) * 0.2;
          gl_FragColor = vec4(c, m * uA * clear * edge);
        }`
    }));
    mist.position.y = y; mist.renderOrder = 2; scene.add(mist);
  });

  /* Rayons de lune qui traversent la canopée */
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.5, r = 10 + (i % 3) * 8;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 2.4, 26, 24, 1, true), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uTime: TIME, uS: { value: i * 1.7 } },
      vertexShader: 'varying vec2 vUv; varying float vRim; varying float vD; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vD = -mv.z; vRim = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }',
      fragmentShader: `uniform float uTime; uniform float uS; varying vec2 vUv; varying float vRim; varying float vD; ${NOISE}
        void main(){ float n = fbm(vec2(vUv.x * 6.0, vUv.y * 2.0 - uTime * 0.05 + uS));
          float a = pow(clamp(vRim, 0.0, 1.0), 2.5) * smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.5, vUv.y) * (0.4 + n) * (0.6 + 0.4 * sin(uTime * 0.3 + uS)) * smoothstep(3.0, 12.0, vD);
          gl_FragColor = vec4(vec3(1.0, 0.72, 0.45) * a * 0.12, 1.0); }`
    }));
    shaft.position.set(Math.cos(a) * r, 12, Math.sin(a) * r); shaft.rotation.set(0.35, a, 0.2);
    scene.add(shaft);
  }
}
function buildCrystals() {
  CRYSTALS.forEach((c, i) => {
    const g = new THREE.Group(); g.position.copy(c.pos).setY(0.9); scene.add(g);
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0).scale(1, 1.8, 1), crystalMat()); m.material.uniforms.uColor.value.set([0x5affd6, 0xc28bff, 0x8fd6ff, 0xffd29a, 0xff9ad5][i]);
    const glow = sprite([0x5affd6, 0xc28bff, 0x8fd6ff, 0xffd29a, 0xff9ad5][i], 2.2, 0.35);
    g.add(m, glow); c.g = g; c.m = m; c.glow = glow;
    animated.push((t) => { if (c.found) return; m.rotation.y = t * 1.2 + i; g.position.y = 0.9 + Math.sin(t * 2 + i) * 0.15; });
  });
}
const crystalHud = () => {
  const n = CRYSTALS.filter((c) => c.found).length, el = $('.crystals');
  el.hidden = false; $('.js-crystals', el).textContent = `${n} / ${CRYSTALS.length}`;
  gsap.fromTo(el, { scale: 1.25 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
  return n;
};
const collect = (c) => {
  c.found = true; sound.arpeggio(); ripple(c.pos.x, c.pos.z, 1.4);
  gsap.to(c.g.position, { y: 6, duration: 1.4, ease: 'power2.in' });
  gsap.to(c.g.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 1.4, ease: 'power2.in', onComplete: () => (c.g.visible = false) });
  const n = crystalHud();
  if (n === CRYSTALS.length) setTimeout(showReward, 1200); else toast(`Cristal trouvé ! Encore ${CRYSTALS.length - n} à découvrir`);
};
const showReward = () => {
  const r = $('.reward'); $('.js-code', r).textContent = CFG.rewardCode; $('.js-reward-text', r).textContent = CFG.rewardText || '';
  r.hidden = false; gsap.fromTo(r, { opacity: 0 }, { opacity: 1, duration: 0.6 }); gsap.fromTo($('.reward__card', r), { y: 40, scale: 0.9 }, { y: 0, scale: 1, duration: 0.9, ease: 'expo.out' });
  sound.arpeggio(); setTimeout(() => sound.arpeggio(), 500);
  setTimeout(() => $('.js-reward-copy').focus({ preventScroll: true }), 300);
  WAKE.value = 0; gsap.to(WAKE, { value: 80, duration: 3, ease: 'power2.out' });
};
function buildDecor() {
  const S = 1.5;
  // Pierres levées en triangle, comme des quilles : à renverser !
  const ph = 1.4, pr = 0.3;
  [[0, 0], [-0.5, 1], [0.5, 1], [-1, 2], [0, 2], [1, 2], [-1.5, 3], [-0.5, 3], [0.5, 3], [1.5, 3]].forEach(([i, j]) => {
    addProp('pin', 5.5 + i * (pr * 2 + 0.4), 11 - j * (pr * 2 + 0.3), 0.01, new CANNON.Cylinder(pr * 0.8, pr, ph, 10), ph / 2, 1.4);
  });
  // Blocs de runes empilés
  const cube = 0.55;
  [[0, 0, 0], [1.2, 0, 0], [0.6, 0, 1], [0.3, 1.25, 0], [1.5, 1.3, 0]].forEach(([x, z, lv], i) => addProp('cube', -7.5 + x, 10.5 + z, lv * cube * 2 + 0.02, new CANNON.Box(new CANNON.Vec3(cube, cube, cube)), cube, 1.5, i * 0.15));
  buildForest();
  // Quelques galets sculptés, posés avec parcimonie
  [[-6.5, -1, 1.5], [13, 2, 1.2], [-20, -8, 2.2], [22, -6, 1.6], [9, 19, 1.9], [-27, 22, 2.4]].forEach(([x, z, s], i) => {
    const b = pebble(i * 7.3); b.scale.set(s * 1.3, s * 0.62, s); b.position.set(x, -0.08 * s, z); b.rotation.y = i * 1.7; scene.add(b);
    staticBox(x, 0.3 * s, z, 1.1 * s, 0.32 * s, 0.85 * s, b.rotation.y);
  });
  // Îlots flottants : petites sœurs de l'île, roche, mousse, quelques arbres et une lueur
  {
    const islBark = new THREE.MeshStandardMaterial({ color: 0x3f2d30, roughness: 1 });
    const islTop = new THREE.MeshStandardMaterial({ color: 0x55603a, roughness: 1 });
    const glowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc98a).multiplyScalar(2.2), toneMapped: false });
    const SPOTS = [[0.7, 74, -1, 4.2], [1.9, 86, 4, 3.2], [2.9, 80, 1, 5.4], [3.9, 95, 7, 3.6], [4.8, 72, -3, 2.6], [5.6, 90, 3, 4.6]];
    SPOTS.forEach(([a, d, y, sc], i) => {
      const g = new THREE.Group();
      const pts = []; for (let j = 0; j <= 14; j++) { const t = j / 14; pts.push(new THREE.Vector2(Math.max(sc * Math.pow(1 - t * t, 0.6) * (1 - t * 0.15), 0.05), -t * sc * 1.9)); }
      const rock = new THREE.Mesh(roughen(new THREE.LatheGeometry(pts, 28, 0, Math.PI * 2), sc * 0.07, 0.6, i * 5.1), underMat);
      const topG = roughen(new THREE.CircleGeometry(sc * 1.02, 28, 0, Math.PI * 2).rotateX(-Math.PI / 2), sc * 0.03, 0.9, i * 2.7);
      const top = new THREE.Mesh(topG, islTop); top.position.y = 0.02;
      g.add(rock, top);
      const n = 1 + (i % 3);
      for (let k = 0; k < n; k++) {
        const ang = k * 2.4 + i, rr = k ? sc * 0.45 : sc * 0.1, x = Math.cos(ang) * rr, z = Math.sin(ang) * rr;
        const s2 = (0.55 + ((i + k) % 3) * 0.18) * Math.min(1, sc / 4), h = 4.2 * s2;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s2, 0.34 * s2, h, 7).translate(x, h / 2, z), islBark);
        g.add(trunk);
        for (let c = 0; c < 3; c++) {
          const cr = (1.1 + c * 0.25) * s2 * 1.4;
          g.add(new THREE.Mesh(foliage(cr, x + Math.cos(c * 2.1 + k) * s2 * 0.9, h + (c - 1) * 0.5 * s2, z + Math.sin(c * 2.1 + k) * s2 * 0.9, i * 3 + k + c, 0), leavesMat));
        }
      }
      // une lueur posée dans l'herbe, comme une lanterne oubliée
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), glowMat); glow.position.set(sc * 0.55, 0.35, -sc * 0.2); g.add(glow);
      g.position.set(Math.cos(a) * d, y, Math.sin(a) * d);
      g.rotation.y = i * 1.3;
      scene.add(g);
      const ph = i * 1.3, y0 = y;
      animated.push((t) => { g.position.y = y0 + Math.sin(t * 0.35 + ph) * 0.7; g.rotation.y = i * 1.3 + Math.sin(t * 0.05 + ph) * 0.08; });
    });
  }
  // Lucioles
  {
    const D = small ? 260 : 520, pos = new Float32Array(D * 3), seed = new Float32Array(D);
    for (let i = 0; i < D; i++) { const r = Math.sqrt(Math.random()) * (R - 3), a = Math.random() * Math.PI * 2; pos.set([Math.cos(a) * r, 0.3 + Math.random() * 5, Math.sin(a) * r], i * 3); seed[i] = Math.random(); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { ...U, uPR: { value: renderer.getPixelRatio() } },
      vertexShader: `attribute float aSeed; uniform float uTime; uniform float uPR; uniform vec3 uPlayer; varying float vA; varying float vS;
        void main(){ vec3 p = position; p.y += sin(uTime * 0.6 + aSeed * 30.0) * 0.6; p.x += cos(uTime * 0.35 + aSeed * 20.0) * 0.8; p.z += sin(uTime * 0.3 + aSeed * 11.0) * 0.8;
          vec4 mv = modelViewMatrix * vec4(p,1.0); gl_Position = projectionMatrix * mv;
          vS = aSeed; vA = pow(0.5 + 0.5 * sin(uTime * (1.0 + aSeed * 2.0) + aSeed * 40.0), 3.0) * (0.6 + 1.2 * exp(-distance(p, uPlayer) * 0.15));
          gl_PointSize = (2.0 + aSeed * 2.5) * uPR * (22.0 / max(-mv.z, 1.0)); }`,
      fragmentShader: `varying float vA; varying float vS; void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; vec3 c = vS > 0.35 ? vec3(1.0, 0.78, 0.42) : vec3(0.55, 1.0, 0.85); gl_FragColor = vec4(c * vA * 1.6 * pow(smoothstep(0.5, 0.0, r), 1.5), 1.0); }`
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
    void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalMatrix * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform float uTime; uniform float uSpeed; varying vec3 vN; varying vec3 vV; varying vec3 vP; ${NOISE}
    void main(){
      float f = pow(clamp(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 0.0, 1.0), 2.2);
      float n = fbm(vP.xy * 4.0 + vec2(uTime * 0.6, -uTime * 0.4)) * 0.6 + fbm(vP.yz * 5.0 - uTime * 0.5) * 0.4;
      float core = pow(clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 3.0);
      vec3 col = mix(vec3(0.15, 0.7, 0.6), vec3(0.95, 1.0, 0.92), core * (0.6 + 0.6 * n)) * (0.55 + n * 0.7 + uSpeed * 0.02);
      col += vec3(0.3, 1.0, 0.82) * f * 1.1;
      if (!(col.r == col.r) || !(col.g == col.g) || !(col.b == col.b) || col.r > 50.0) col = vec3(1.6, 2.0, 1.9);
      gl_FragColor = vec4(col, 1.0);
    }`
}));
const inner = new THREE.Group();
// Halo : une sphère de lumière douce (dégradé exponentiel, volutes animées), toujours face à la caméra
const haloMat = (size, color, power, wisp) => { const hole = (BALL_R * 2 / size).toFixed(3); return new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: TIME, uColor: { value: new THREE.Color(color) }, uSpeed: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); mv.xy += position.xy; gl_Position = projectionMatrix * mv; }',
  fragmentShader: `uniform float uTime; uniform vec3 uColor; uniform float uSpeed; varying vec2 vUv; ${NOISE}
    void main(){
      vec2 p = vUv - 0.5; float r = length(p) * 2.0; float a = atan(p.y, p.x);
      float glow = exp(-r * ${power.toFixed(1)}) - exp(-${power.toFixed(1)});
      float w = ${wisp.toFixed(2)} * fbm(vec2(a * 2.0 + uTime * 0.6, r * 3.0 - uTime * 1.2));
      float i = max(glow * (1.0 + w), 0.0) * (1.0 + uSpeed * 0.03) * mix(0.35, 1.0, smoothstep(${hole} * 0.7, ${hole} * 1.15, r));
      gl_FragColor = vec4(uColor * i, 1.0);
    }`
}); };
const halo1 = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), haloMat(3.2, 0x8fffe4, 4.2, 0.7));
const halo2 = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), haloMat(9, 0x2fd1b0, 3.2, 0.9));
halo1.material.uniforms.uColor.value.multiplyScalar(0.9); halo2.material.uniforms.uColor.value.multiplyScalar(0.3);
halo1.renderOrder = halo2.renderOrder = 3;
halo1.material.depthTest = false; halo2.material.depthTest = false;
// petites étincelles qui gravitent autour
const sparks = (() => {
  const N = 14, pos = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) seed[i] = Math.random();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: TIME, uPR: { value: renderer.getPixelRatio() } },
    vertexShader: `attribute float aSeed; uniform float uTime; uniform float uPR; varying float vA;
      void main(){ float t = uTime * (0.6 + aSeed * 1.2) + aSeed * 30.0; float rad = 0.8 + aSeed * 0.7;
        vec3 p = position + vec3(cos(t) * rad, sin(t * 1.7) * 0.5 + 0.2, sin(t) * rad);
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        vA = 0.5 + 0.5 * sin(uTime * 4.0 + aSeed * 50.0); gl_PointSize = (2.0 + aSeed * 3.0) * uPR * (16.0 / max(-mv.z, 1.0)); }`,
    fragmentShader: `varying float vA; void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(vec3(0.7, 1.0, 0.92) * vA * 2.0 * pow(smoothstep(0.5, 0.0, r), 2.0), 1.0); }`
  }));
  pts.frustumCulled = false; return pts;
})();
const plight = new THREE.PointLight(0xbffff0, 15, 20, 1.6); plight.position.y = 1.2;
ball.add(core, inner, halo2, halo1, sparks, plight);
scene.add(ball);
const shadowBlob = new THREE.Object3D();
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
    fragmentShader: `varying float vA; void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(vec3(0.5, 1.0, 0.88) * vA * 0.35 * smoothstep(0.5, 0.0, r), 1.0); }`
  }));
  pts.frustumCulled = false; scene.add(pts);
  const hist = Array.from({ length: N }, () => new THREE.Vector3(START.x, 1, START.z));
  return { update(p) { hist.unshift(p.clone()); hist.pop(); hist.forEach((h, i) => pos.set([h.x, h.y, h.z], i * 3)); g.attributes.position.needsUpdate = true; } };
})();

/* ---------- Essaim de lucioles qui suit le feu follet ---------- */
const swarm = (() => {
  const N = 36, pos = new Float32Array(N * 3), seed = new Float32Array(N), st = [];
  for (let i = 0; i < N; i++) { seed[i] = Math.random(); st.push({ p: new THREE.Vector3(START.x, 1.5, START.z), lag: 0.015 + Math.random() * 0.05, r: 0.8 + Math.random() * 1.6, sp: 0.4 + Math.random() * 1.2, ph: Math.random() * 6, h: 0.4 + Math.random() * 1.8 }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: TIME, uPR: { value: renderer.getPixelRatio() } },
    vertexShader: `attribute float aSeed; uniform float uTime; uniform float uPR; varying float vA; varying float vS;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vS = aSeed;
        vA = pow(0.5 + 0.5 * sin(uTime * (2.0 + aSeed * 3.0) + aSeed * 50.0), 2.0); gl_PointSize = (2.0 + aSeed * 2.5) * uPR * (18.0 / max(-mv.z, 1.0)); }`,
    fragmentShader: `varying float vA; varying float vS; void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard;
      vec3 c = vS > 0.5 ? vec3(1.0, 0.85, 0.45) : vec3(0.5, 1.0, 0.8); gl_FragColor = vec4(c * vA * 2.0 * pow(smoothstep(0.5, 0.0, r), 1.6), 1.0); }`
  }));
  pts.frustumCulled = false; scene.add(pts);
  const tgt = new THREE.Vector3();
  return { update(t, b) { st.forEach((s, i) => { const a = t * s.sp + s.ph; tgt.set(b.x + Math.cos(a) * s.r, b.y + s.h + Math.sin(t * 1.3 + s.ph) * 0.4, b.z + Math.sin(a) * s.r); s.p.lerp(tgt, s.lag); pos.set([s.p.x, s.p.y, s.p.z], i * 3); }); g.attributes.position.needsUpdate = true; } };
})();

/* ---------- Papillons de lumière ---------- */
const butterflies = (() => {
  const list = [];
  const wingGeo = new THREE.PlaneGeometry(0.42, 0.32).translate(0.21, 0, 0);
  for (let i = 0; i < 12; i++) {
    const color = [0x7affe0, 0xb59bff, 0x8fd6ff, 0xffd29a][i % 4];
    const mat = new THREE.MeshBasicMaterial({ map: glowTex, color: new THREE.Color(color).multiplyScalar(1.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    const g = new THREE.Group(), l = new THREE.Mesh(wingGeo, mat), r = new THREE.Mesh(wingGeo, mat);
    r.scale.x = -1; g.add(l, r); scene.add(g);
    const a = Math.random() * Math.PI * 2, d = 6 + Math.random() * 30;
    list.push({ g, l, r, home: new THREE.Vector3(Math.cos(a) * d, 1.5 + Math.random() * 2, Math.sin(a) * d), ph: Math.random() * 10, sp: 0.15 + Math.random() * 0.2 });
  }
  const prev = new THREE.Vector3();
  return { update(t) { list.forEach((b) => {
    prev.copy(b.g.position);
    const u = t * b.sp + b.ph;
    b.g.position.set(b.home.x + Math.sin(u) * 4 + Math.sin(u * 2.3) * 1.2, b.home.y + Math.sin(u * 3.1) * 0.6, b.home.z + Math.sin(u * 0.7) * 4 + Math.cos(u * 1.9) * 1.2);
    b.g.lookAt(prev.lerp(b.g.position, 2)); b.g.rotateY(Math.PI / 2);
    const f = Math.sin(t * 14 + b.ph) * 0.9; b.l.rotation.x = 0; b.l.rotation.y = f; b.r.rotation.y = -f;
  }); } };
})();

/* ---------- Étoiles filantes ---------- */
const shooting = (() => {
  const mat = new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(0xdffcff).multiplyScalar(2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const s = new THREE.Sprite(mat); s.scale.set(18, 0.35, 1); scene.add(s);
  let next = 8, life = -1; const from = new THREE.Vector3(), dir = new THREE.Vector3();
  return { update(t, dt) {
    if (life < 0 && t > next) { life = 0; const a = Math.random() * Math.PI * 2; from.set(Math.cos(a) * 260, 90 + Math.random() * 70, Math.sin(a) * 260); dir.set(-Math.sin(a), -0.35, Math.cos(a)).multiplyScalar(220); mat.rotation = -0.35 * Math.sign(Math.random() - 0.5); sound.blip(1568, 0.012, 1.2); }
    if (life >= 0) { life += dt; const k = life / 1.1; s.position.copy(from).addScaledVector(dir, k); mat.opacity = Math.sin(Math.min(k, 1) * Math.PI); if (k >= 1) { life = -1; mat.opacity = 0; next = t + 14 + Math.random() * 22; } }
  } };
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
  let ctx, master, filter, hum, water, fx, amb, rollG, rollF, vol, on = false;
  let volume = 0.8; try { const v = parseFloat(localStorage.getItem('tintix-volume')); if (v >= 0 && v <= 1) volume = v; } catch (e) { /* stockage indisponible */ }
  // petit bruit blanc stéréo réutilisable
  const noise = (sec, ch = 1) => { const b = ctx.createBuffer(ch, ctx.sampleRate * sec, ctx.sampleRate); for (let c = 0; c < ch; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return b; };
  const pan = (v) => { const pn = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(); if (pn.pan) pn.pan.value = v; pn.connect(amb); return pn; };
  const start = () => {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    // tout passe par un compresseur doux : pas de saturation, un ensemble homogène
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.3;
    // volume général réglé par le curseur (mémorisé)
    vol = ctx.createGain(); vol.gain.value = volume * volume; comp.connect(vol); vol.connect(ctx.destination);
    master = ctx.createGain(); master.gain.value = 0; master.connect(comp);
    // bus des effets : même réverbération de clairière pour tous les sons du monde
    fx = ctx.createGain(); fx.gain.value = 0; fx.connect(comp);
    const fxVerb = ctx.createConvolver(), fl = ctx.sampleRate * 2.6, fir = ctx.createBuffer(2, fl, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = fir.getChannelData(c); for (let i = 0; i < fl; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / fl, 3.6); }
    fxVerb.buffer = fir; const fxSend = ctx.createGain(); fxSend.gain.value = 0.32; fx.connect(fxSend).connect(fxVerb).connect(comp);
    amb = ctx.createGain(); amb.gain.value = 1; amb.connect(fx);
    filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 500; filter.Q.value = 3; filter.connect(master);
    // nappe grave discrète, ouverte par la vitesse du feu follet
    [[73.4, 'sine', 0.1], [110, 'triangle', 0.03]].forEach(([f, type, g], i) => {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = (i - 1) * 4;
      const gn = ctx.createGain(); gn.gain.value = g; o.connect(gn).connect(filter); o.start();
    });
    music();
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05;
    const lg = ctx.createGain(); lg.gain.value = 180; lfo.connect(lg).connect(filter.frequency); lfo.start();
    // bourdonnement des pierres et murmure de l'eau, dosés selon la position
    hum = ctx.createGain(); hum.gain.value = 0; hum.connect(amb);
    [[98, 1], [147, 0.5], [196.5, 0.25]].forEach(([f, g]) => { const o = ctx.createOscillator(); o.frequency.value = f; const gg = ctx.createGain(); gg.gain.value = g; o.connect(gg).connect(hum); o.start(); });
    water = ctx.createGain(); water.gain.value = 0;
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const ns = ctx.createBufferSource(); ns.buffer = nb; ns.loop = true;
    const wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 1100; wf.Q.value = 0.5;
    ns.connect(wf).connect(water).connect(amb); ns.start();
    // vent du soir : souffle grave, en rafales lentes
    const wsrc = ctx.createBufferSource(); wsrc.buffer = noise(4, 2); wsrc.loop = true;
    const wlp = ctx.createBiquadFilter(); wlp.type = 'lowpass'; wlp.frequency.value = 420; wlp.Q.value = 0.7;
    const wg = ctx.createGain(); wg.gain.value = 0.085;
    const wl1 = ctx.createOscillator(); wl1.frequency.value = 0.06; const wl1g = ctx.createGain(); wl1g.gain.value = 260; wl1.connect(wl1g).connect(wlp.frequency); wl1.start();
    const wl2 = ctx.createOscillator(); wl2.frequency.value = 0.11; const wl2g = ctx.createGain(); wl2g.gain.value = 0.045; wl2.connect(wl2g).connect(wg.gain); wl2.start();
    wsrc.connect(wlp).connect(wg).connect(amb); wsrc.start();
    // souffle du feu follet quand il roule
    const rsrc = ctx.createBufferSource(); rsrc.buffer = noise(2); rsrc.loop = true;
    rollF = ctx.createBiquadFilter(); rollF.type = 'bandpass'; rollF.frequency.value = 900; rollF.Q.value = 0.8;
    rollG = ctx.createGain(); rollG.gain.value = 0; rsrc.connect(rollF).connect(rollG).connect(fx); rsrc.start();
    // la forêt vit : grillons du crépuscule et oiseaux lointains, joués au hasard
    setInterval(() => {
      if (!on || document.hidden) return;
      if (Math.random() < 0.09) crickets();
      if (Math.random() < 0.02) bird();
    }, 250);
  };
  const crickets = () => {
    const out = pan(Math.random() * 1.6 - 0.8), f = 4200 + Math.random() * 600, n = 4 + Math.floor(Math.random() * 5), t0 = ctx.currentTime + 0.02;
    for (let k = 0; k < n; k++) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + k * 0.075; o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.006, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      o.connect(g).connect(out); o.start(t); o.stop(t + 0.05);
    }
  };
  const bird = () => {
    const out = pan(Math.random() * 1.4 - 0.7), base = 2300 + Math.random() * 1200, n = 2 + Math.floor(Math.random() * 3);
    let t = ctx.currentTime + 0.05;
    for (let k = 0; k < n; k++) {
      const o = ctx.createOscillator(), g = ctx.createGain(), up = k % 2 === 0, d = 0.08 + Math.random() * 0.06;
      o.type = 'sine'; o.frequency.setValueAtTime(base * (up ? 0.85 : 1.25), t); o.frequency.exponentialRampToValueAtTime(base * (up ? 1.3 : 0.9), t + d);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.016, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.02); t += d + 0.05 + Math.random() * 0.08;
    }
  };
  // Musique originale, jouée en direct par le code (donc libre de droits) :
  // quatre accords rêveurs de 8 secondes, une nappe, une basse et une petite mélodie de cloches.
  const music = () => {
    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const bus = ctx.createGain(); bus.gain.value = 0.55; bus.connect(master);
    // réverbération : réponse impulsionnelle générée (bruit qui s'éteint en 4,5 s)
    const verb = ctx.createConvolver(), len = ctx.sampleRate * 4.5, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    verb.buffer = ir; const wet = ctx.createGain(); wet.gain.value = 0.9; verb.connect(wet).connect(bus);
    const dry = ctx.createGain(); dry.gain.value = 0.45; dry.connect(bus);
    const send = (node) => { node.connect(dry); node.connect(verb); };
    const padF = ctx.createBiquadFilter(); padF.type = 'lowpass'; padF.frequency.value = 900; padF.Q.value = 0.4; send(padF);
    const CHORDS = [[50, 57, 60, 64, 65], [46, 53, 57, 62, 69], [41, 53, 60, 64, 67], [48, 55, 62, 64, 69]];
    const MEL = [[0, 81], [1.5, 77], [3, 76], [4.5, 74], [8, 74], [9, 77], [10.5, 81], [12, 79], [16, 76], [17.5, 79], [19, 81], [20.5, 84], [24, 81], [26, 79], [27.5, 76], [29, 74]];
    const BAR = 8, LOOP = 32;
    const pad = (m, t, dur) => {
      [-6, 6].forEach((det) => {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = det;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.012, t + 2.6); g.gain.setValueAtTime(0.012, t + dur - 0.5); g.gain.linearRampToValueAtTime(0, t + dur + 3);
        o.connect(g).connect(padF); o.start(t); o.stop(t + dur + 3.1);
      });
    };
    const bass = (m, t, dur) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = mtof(m - 12);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.07, t + 1.5); g.gain.linearRampToValueAtTime(0, t + dur + 1);
      o.connect(g).connect(dry); o.start(t); o.stop(t + dur + 1.1);
    };
    const bell = (m, t, v) => {
      [[1, 1], [2.01, 0.25], [3.98, 0.08]].forEach(([r, a]) => {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = mtof(m) * r;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.03 * v * a, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2 / r);
        o.connect(g); send(g); o.start(t); o.stop(t + 3.3 / r);
      });
    };
    let loopStart = ctx.currentTime + 0.3, n = 0, scheduled = -1;
    const tick = () => {
      if (!on) { loopStart = ctx.currentTime + 0.3; scheduled = -1; return; }
      while (loopStart + (scheduled + 1) * BAR < ctx.currentTime + 2) {
        scheduled++;
        const bar = scheduled % 4, t0 = loopStart + scheduled * BAR, cycle = Math.floor(scheduled / 4);
        CHORDS[bar].forEach((m) => pad(m, t0, BAR));
        bass(CHORDS[bar][0], t0, BAR);
        // la mélodie entre au deuxième tour, puis varie un peu à chaque passage
        if (cycle >= 1) MEL.filter(([tt]) => tt >= bar * BAR && tt < (bar + 1) * BAR).forEach(([tt, m]) => {
          if (cycle % 3 === 2 && Math.random() < 0.4) return;
          bell(m + (cycle % 4 === 3 ? 12 : 0), loopStart + (scheduled - bar) * BAR + tt + (Math.random() - 0.5) * 0.06, 0.7 + Math.random() * 0.3);
        });
      }
      n++;
    };
    setInterval(tick, 400); tick();
  };
  const btn = $('.js-sound');
  const set = (v) => {
    if (!ctx) start();
    on = v; ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(on ? 0.22 : 0, ctx.currentTime + (on ? 2 : 0.4));
    fx.gain.cancelScheduledValues(ctx.currentTime); fx.gain.setValueAtTime(fx.gain.value, ctx.currentTime);
    fx.gain.linearRampToValueAtTime(on ? 1 : 0, ctx.currentTime + (on ? 1 : 0.3));
    btn.setAttribute('aria-pressed', on); document.body.classList.toggle('has-sound', on);
    $('.js-sound-txt').textContent = on ? 'Son activé' : 'Son coupé';
  };
  btn.addEventListener('click', () => set(!on));
  const slider = $('.js-vol');
  if (slider) {
    slider.value = Math.round(volume * 100);
    slider.addEventListener('input', () => {
      volume = slider.value / 100; slider.style.setProperty('--v', slider.value + '%');
      try { localStorage.setItem('tintix-volume', String(volume)); } catch (e) { /* rien */ }
      if (vol) vol.gain.setTargetAtTime(volume * volume, ctx.currentTime, 0.05);
      if (!on && volume > 0) set(true);
    });
    slider.style.setProperty('--v', slider.value + '%');
  }
  return {
    set,
    speed(v) { if (!on) return; filter.frequency.setTargetAtTime(500 + v * 90, ctx.currentTime, 0.2); rollG.gain.setTargetAtTime(Math.min(v / 9, 1) * 0.03, ctx.currentTime, 0.15); rollF.frequency.setTargetAtTime(700 + v * 160, ctx.currentTime, 0.2); },
    jump() {
      if (!on) return;
      const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(760, t + 0.2);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.035, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.connect(g).connect(fx); o.start(t); o.stop(t + 0.4);
    },
    blip(f = 880, vol = 0.04, dur = 0.15) {
      if (!on) return; vol *= 0.7;
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(vol, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      o.connect(g).connect(fx); o.start(); o.stop(ctx.currentTime + dur + 0.02);
    },
    ambient(h, w) { if (!ctx || !hum) return; hum.gain.setTargetAtTime(on ? h * 0.06 : 0, ctx.currentTime, 0.4); water.gain.setTargetAtTime(on ? w * 0.11 : 0, ctx.currentTime, 0.4); },
    chime() {
      if (!on) return;
      const f = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093][Math.floor(Math.random() * 6)];
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.018, ctx.currentTime + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.4);
      o.connect(g).connect(fx); o.start(); o.stop(ctx.currentTime + 1.5);
    },
    splash(v = 0.5) {
      if (!on) return;
      const len = 0.35, buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.5);
      const src = ctx.createBufferSource(); src.buffer = buf; const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1400;
      const g = ctx.createGain(); g.gain.value = 0.1 * v; src.connect(hp).connect(g).connect(fx); src.start();
    },
    arpeggio() {
      if (!on) return;
      [523.25, 659.3, 784, 1046.5, 1318.5].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(), t0 = ctx.currentTime + i * 0.09; o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.035, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.2); o.connect(g).connect(fx); o.start(t0); o.stop(t0 + 1.3); });
    },
    knock(v = 0.5) {
      if (!on) return;
      const len = 0.12, buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4);
      const src = ctx.createBufferSource(); src.buffer = buf;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500 + v * 900;
      const g = ctx.createGain(); g.gain.value = 0.14 * v;
      src.connect(lp).connect(g).connect(fx); src.start();
    },
    whoosh(up = true) {
      if (!on) return;
      const len = 1.3, buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(); src.buffer = buf;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
      bp.frequency.setValueAtTime(up ? 200 : 3000, ctx.currentTime); bp.frequency.exponentialRampToValueAtTime(up ? 3500 : 180, ctx.currentTime + len);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + len * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + len);
      src.connect(bp).connect(g).connect(fx); src.start();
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
  } else if (id === 'defi') {
    const to = GAME_POS.clone().add(new THREE.Vector3(0, 0, -3.6));
    goTo(to);
    // la caméra se place derrière le feu follet, face à la pierre du défi
    let d = Math.atan2(-(to.x - ballPos.x), -(to.z - ballPos.z)) - cam.targetYaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    if (Math.hypot(to.x - ballPos.x, to.z - ballPos.z) > 3) cam.targetYaw += d;
  }
  else { const pl = byId(id); goTo(pl.stand, pl); }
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
  if (pl.secret) { pl.wp = document.createElement('div'); pl.wpArrow = document.createElement('i'); return; }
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
    ballBody.applyImpulse(new CANNON.Vec3(0, 26, 0)); sound.jump(); ripple(ballBody.position.x, ballBody.position.z, 0.6);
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
  if (k === 'escape' && !$('.reward').hidden) { $('.reward').hidden = true; canvas.focus({ preventScroll: true }); return; }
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
    return `
      <div class="pp-frame">
        <iframe src="projets/${esc(p.id)}.html?embed" title="Site ${esc(p.name)}" loading="eager"></iframe>
        <div class="pp-tools">
          <button class="pp-tool js-about" type="button">Le concept</button>
          <button class="pp-tool" type="button" data-go="${esc(next.id)}">Projet suivant : ${esc(next.name)} →</button>
          <button class="pp-tool pp-tool--cta" type="button" data-go="contact">Je veux un site comme ça ↗</button>
        </div>
        <aside class="pp-about" hidden>
          <p class="mono" style="color:${esc(p.color)}">Projet ${String(i + 1).padStart(2, '0')} · ${esc(p.kicker)} · concept fictif</p>
          <h2>${esc(p.name)}</h2>
          <p>${esc(p.lead)}</p>
          <p><b>Le défi.</b> ${esc(p.defi)}</p>
          <p><b>L'idée.</b> ${esc(p.idee)}</p>
          <ul>${p.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          <a class="pp-tool" href="projets/${esc(p.id)}.html" target="_blank" rel="noopener">Ouvrir le site dans un nouvel onglet ↗</a>
        </aside>
      </div>`;
  },
  quote() {
    const P = CFG.prices || { lancement: 1490, signature: 3900 };
    const types = [['landing', 'Landing page', P.lancement, 1, 2], ['vitrine', 'Site vitrine', P.signature, 6, 5], ['shop', 'E-commerce', Math.round(P.signature * 1.5 / 100) * 100, 8, 7], ['immersif', 'Expérience 3D', Math.round(P.signature * 2.5 / 100) * 100, 4, 9]];
    const opts = [['textes', 'Rédaction des textes', 600], ['logo', 'Logo & identité', 1200], ['langues', 'Version anglaise', 900], ['motion', 'Animations avancées', 1100], ['seo', 'Référencement poussé', 700]];
    return `
      <div class="p-wrap">
        <header class="p-head"><p class="p-kicker mono">Autel du devis</p><h1 class="p-title">Composez votre site, <em>voyez le prix.</em></h1><p class="p-lead">Une estimation immédiate et honnête. Le devis final est confirmé après un premier échange gratuit.</p></header>
        <form class="quote js-quote">
          <fieldset class="pills field--full"><legend class="mono">Type de site</legend>
            ${types.map(([v, n, price, pages, weeks], k) => `<label><input type="radio" name="type" value="${v}" data-price="${price}" data-pages="${pages}" data-weeks="${weeks}" ${k === 1 ? 'checked' : ''} /><span>${n}</span></label>`).join('')}
          </fieldset>
          <div class="field--full quote__range"><label class="mono" for="q-pages">Nombre de pages <b class="js-qpages">6</b></label><input id="q-pages" type="range" min="1" max="20" value="6" class="js-qrange" /></div>
          <fieldset class="pills field--full"><legend class="mono">Options</legend>
            ${opts.map(([v, n, price]) => `<label><input type="checkbox" name="opt" value="${v}" data-price="${price}" /><span>${n} · +${price.toLocaleString('fr-FR')} €</span></label>`).join('')}
          </fieldset>
          <fieldset class="pills field--full"><legend class="mono">Délai</legend>
            <label><input type="radio" name="delay" value="1" checked /><span>Standard</span></label><label><input type="radio" name="delay" value="1.2" /><span>Express · +20 %</span></label>
          </fieldset>
          <div class="quote__result field--full"><div><p class="mono" style="color:var(--muted)">Estimation</p><p class="quote__price js-qprice">—</p><p class="js-qweeks" style="color:var(--muted)"></p></div>
            <button type="button" class="btn js-qsend">Recevoir ce devis <b>↗</b></button></div>
        </form>
      </div>`;
  },
  wish() {
    const list = CFG.testimonials || [];
    return `
      <div class="p-wrap">
        <header class="p-head"><p class="p-kicker mono">Arbre à souhaits</p><h1 class="p-title">Ils sont passés <em>par ici.</em></h1></header>
        ${list.length ? `<div class="wishes">${list.map((t) => `<figure class="wish">${t.example ? '<span class="wish__ex mono">Exemple à remplacer</span>' : ''}<blockquote>« ${esc(t.text)} »</blockquote><figcaption><b>${esc(t.name)}</b><span>${esc(t.role || '')}</span></figcaption></figure>`).join('')}</div>`
          : `<p class="p-lead">Les premières lanternes s'allumeront bientôt. Votre projet pourrait être le premier.</p>`}
        <div class="p-actions"><button class="btn" data-go="contact">Être le prochain <b>↗</b></button></div>
      </div>`;
  },
  lab() {
    return `
      <div class="p-wrap">
        <header class="p-head"><p class="p-kicker mono">Laboratoire secret</p><h1 class="p-title">Bienvenue dans <em>l'atelier.</em></h1><p class="p-lead">Ici, le studio teste des idées avant de les mettre dans vos sites. Bougez la souris ou le doigt sur les expériences.</p></header>
        <div class="lab">
          <figure><canvas class="js-lab1" width="900" height="520"></canvas><figcaption><b>Nuée</b><span>Mille lucioles qui suivent le curseur.</span></figcaption></figure>
          <figure><canvas class="js-lab2" width="900" height="520"></canvas><figcaption><b>Typographie en poussière</b><span>Approchez : les lettres s'envolent puis se reforment.</span></figcaption></figure>
        </div>
      </div>`;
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

let pendingQuote = '';
const initQuote = () => {
  const f = $('.js-quote', content); if (!f) return;
  const eur = (n) => Math.round(n / 50) * 50;
  const calc = () => {
    const ty = $('input[name=type]:checked', f), pages = +$('.js-qrange', f).value;
    let total = +ty.dataset.price + Math.max(0, pages - +ty.dataset.pages) * 250;
    $$('input[name=opt]:checked', f).forEach((o) => (total += +o.dataset.price));
    total *= +$('input[name=delay]:checked', f).value;
    const lo = eur(total * 0.92), hi = eur(total * 1.15), weeks = +ty.dataset.weeks + Math.floor(pages / 6);
    $('.js-qpages', f).textContent = pages;
    $('.js-qprice', f).textContent = `${lo.toLocaleString('fr-FR')} – ${hi.toLocaleString('fr-FR')} €`;
    $('.js-qweeks', f).textContent = `Environ ${$('input[name=delay]:checked', f).value === '1.2' ? Math.max(1, Math.round(weeks * 0.7)) : weeks} semaines de réalisation`;
    const optsTxt = $$('input[name=opt]:checked', f).map((o) => o.nextElementSibling.textContent.split(' · ')[0]).join(', ');
    pendingQuote = EN_LANG
      ? `Hello, I built my project on the quote altar:\n- ${ty.nextElementSibling.textContent}, ${pages} page(s)\n- Options: ${optsTxt || 'none'}\n- Estimate: €${lo.toLocaleString('en-GB')} – €${hi.toLocaleString('en-GB')}\n\nMy project: `
      : `Bonjour, j'ai composé mon projet sur l'autel du devis :\n- ${ty.nextElementSibling.textContent}, ${pages} page(s)\n- Options : ${optsTxt || 'aucune'}\n- Estimation : ${lo.toLocaleString('fr-FR')} – ${hi.toLocaleString('fr-FR')} €\n\nMon projet : `;
  };
  f.addEventListener('input', calc); calc();
  $('.js-qsend', f).addEventListener('click', () => { const pl = byId('contact'); gsap.to(content, { opacity: 0, duration: 0.3, onComplete: () => { renderPage(pl); currentPlace = pl; teleportBall(pl.stand); gsap.fromTo(content, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6 }); } }); });
};
const initLab = () => {
  // Expérience 1 : nuée de lucioles
  const c1 = $('.js-lab1', content), c2 = $('.js-lab2', content); if (!c1 || !c2) return;
  const x1 = c1.getContext('2d'), x2 = c2.getContext('2d');
  const pts = Array.from({ length: 900 }, () => ({ x: Math.random() * 900, y: Math.random() * 520, vx: 0, vy: 0, s: Math.random() }));
  const m1 = { x: 450, y: 260 }, m2 = { x: -999, y: -999 };
  const track = (c, m) => c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); m.x = (e.clientX - r.left) / r.width * c.width; m.y = (e.clientY - r.top) / r.height * c.height; });
  track(c1, m1); track(c2, m2); c2.addEventListener('pointerleave', () => { m2.x = m2.y = -999; });
  // Expérience 2 : lettres en poussière
  const off = document.createElement('canvas'); off.width = 900; off.height = 520; const ox = off.getContext('2d');
  ox.fillStyle = '#fff'; ox.font = 'italic 150px "Instrument Serif", Georgia, serif'; ox.textAlign = 'center'; ox.textBaseline = 'middle'; ox.fillText(STUDIO, 450, 260);
  const data = ox.getImageData(0, 0, 900, 520).data, dust = [];
  for (let y = 0; y < 520; y += 5) for (let x = 0; x < 900; x += 5) if (data[(y * 900 + x) * 4 + 3] > 128) dust.push({ hx: x, hy: y, x: Math.random() * 900, y: Math.random() * 520, vx: 0, vy: 0 });
  const tick = () => {
    if (!panelOpen || !document.body.contains(c1)) return;
    x1.fillStyle = 'rgba(4,11,13,0.22)'; x1.fillRect(0, 0, 900, 520);
    pts.forEach((p, k) => { const dx = m1.x - p.x, dy = m1.y - p.y, d = Math.hypot(dx, dy) + 1, ring = 40 + p.s * 160, pull = (d - ring) / d * 0.012, sw = (k % 2 ? 1 : -1) * (0.5 + p.s) * 0.9 / Math.sqrt(d / 60 + 1);
      p.vx += dx * pull - dy / d * sw + (Math.random() - 0.5) * 0.3; p.vy += dy * pull + dx / d * sw + (Math.random() - 0.5) * 0.3; p.vx *= 0.95; p.vy *= 0.95; p.x += p.vx; p.y += p.vy;
      x1.fillStyle = p.s > 0.7 ? 'rgba(255,214,140,.9)' : 'rgba(90,255,214,.8)'; x1.fillRect(p.x, p.y, 1.6 + p.s * 1.6, 1.6 + p.s * 1.6); });
    x2.fillStyle = 'rgba(4,11,13,0.35)'; x2.fillRect(0, 0, 900, 520); x2.fillStyle = '#c9b6ff';
    dust.forEach((p) => { const dx = p.x - m2.x, dy = p.y - m2.y, d = Math.hypot(dx, dy); if (d < 90) { p.vx += dx / d * 3; p.vy += dy / d * 3; }
      p.vx += (p.hx - p.x) * 0.012; p.vy += (p.hy - p.y) * 0.012; p.vx *= 0.88; p.vy *= 0.88; p.x += p.vx; p.y += p.vy; x2.fillRect(p.x, p.y, 2.2, 2.2); });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
const renderPage = (place) => {
  content.innerHTML = place.type === 'project' ? pages.project(place.project) : pages[{ about: 'about', offers: 'offers', method: 'method', contact: 'contact', quote: 'quote', wish: 'wish', lab: 'lab' }[place.type]]();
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
  if (CFG.apply) CFG.apply(content);
  if (place.type === 'quote') initQuote();
  if (place.type === 'lab') { initLab(); toast('Laboratoire secret découvert !'); }
  if (place.type === 'contact' && pendingQuote) { const ta = $('textarea', content); if (ta) ta.value = pendingQuote; }
  const about = $('.js-about', content);
  if (about) about.addEventListener('click', () => { const a = $('.pp-about', content); a.hidden = !a.hidden; about.textContent = a.hidden ? 'Le concept' : 'Fermer'; });
  panel.classList.toggle('panel--site', place.type === 'project');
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
    const btn = $('button[type=submit]', form); btn.disabled = true; status.textContent = 'Envoi en cours…';
    window.STUDIO_SEND({ Nom: f.get('name'), Email: f.get('email'), Projet: f.get('type'), Budget: f.get('budget'), Message: f.get('message') })
      .then((how) => { status.textContent = how === 'sent' ? 'Merci ! Votre message est bien parti, réponse sous 48 h.' : `Votre logiciel mail va s'ouvrir avec le message prêt. Sinon, écrivez à ${EMAIL}.`; if (how === 'sent') form.reset(); sound.blip(880, 0.05, 0.4); })
      .catch(() => { status.textContent = `L'envoi n'a pas abouti. Écrivez directement à ${EMAIL}.`; })
      .finally(() => { btn.disabled = false; });
  });
  const copy = $('.js-copy', content);
  if (copy) copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(EMAIL); toast('Adresse copiée'); }
    catch { const a = $('.mailbox a', content); const r = document.createRange(); r.selectNodeContents(a); const s = getSelection(); s.removeAllRanges(); s.addRange(r); toast('Adresse sélectionnée'); }
  });
};


let currentPlace = null;
function teleportBall(p) { PLACES.forEach((q) => { if (q.arch) q.arch.prev = null; }); ballBody.position.set(p.x, BALL_R + 0.05, p.z); ballBody.velocity.setZero(); ballBody.angularVelocity.setZero(); target.p = null; ballPos.copy(ballBody.position); }
function enter(place) {
  if (busy || panelOpen) return;
  lastFocus = document.activeElement;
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
      if (place.arch) place.uni[0].uSuck.value = 0;
      $('.panel__back').focus({ preventScroll: true });
      busy = false;
    }
  })
    .to(cam, { targetYaw: cam.yaw + dy, yaw: cam.yaw + dy, duration: 0.6, ease: 'power2.inOut' }, 0)
    .to(cam, { dist: 6, targetDist: 6, pitch: 0.3, duration: 1.1, ease: 'power3.in' }, 0)
    .to(camera, { fov: baseFov + 45, duration: 1.1, ease: 'power3.in', onUpdate: () => camera.updateProjectionMatrix() }, 0)
    .to(finalPass.uniforms.uWarp, { value: 1, duration: 1.1, ease: 'power3.in' }, 0)
    .to(place.arch ? place.uni[0].uSuck : {}, { value: 1, duration: 1.1, ease: 'power2.in' }, 0)
    .to(finalPass.uniforms.uPortal, { value: 1, duration: 1.0, ease: 'power2.in' }, place.arch ? 0.45 : 0.25)
    .to(portal, { opacity: 1, duration: 0.35, ease: 'power1.in' }, 1.0);
}
let lastFocus = null;
// le clavier reste dans la page ouverte (Tab ne repart pas dans le monde)
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Tab') return;
  const box = panelOpen ? panel : !$('.reward').hidden ? $('.reward') : null; if (!box) return;
  const f = $$('a[href], button:not([disabled]), input:not([disabled]), textarea, select, iframe, [tabindex]:not([tabindex="-1"])', box).filter((el) => el.offsetParent !== null);
  if (!f.length) return;
  if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
  else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
});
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
    .add(() => { panel.hidden = true; panelOpen = false; if (lastFocus && document.contains(lastFocus) && lastFocus !== document.body) lastFocus.focus({ preventScroll: true }); else canvas.focus({ preventScroll: true }); }, 0.3)
    .to(portal, { opacity: 0, duration: 0.4 }, 0.3)
    .to(finalPass.uniforms.uPortal, { value: 0, duration: 1.1, ease: 'power3.out' }, 0.35)
    .fromTo(cam, { dist: 6, pitch: 0.3 }, { dist: savedDist, targetDist: savedDist, pitch: 0.46, duration: 1.4, ease: 'expo.out' }, 0.3)
    .fromTo(camera, { fov: baseFov + 45 }, { fov: baseFov, duration: 1.4, ease: 'expo.out', onUpdate: () => camera.updateProjectionMatrix() }, 0.3)
    .to(finalPass.uniforms.uWarp, { value: 0, duration: 1.2, ease: 'expo.out' }, 0.3);
}
$('.panel__back').addEventListener('click', exit);
// le dock défile sur mobile : un fondu sur le bord indique qu'il y a d'autres lieux
{ const d = $('.dock'); const upd = () => d.classList.toggle('is-end', d.scrollLeft + d.clientWidth >= d.scrollWidth - 4); d.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd(); }
// Rendez-vous : lien de réservation réglé dans js/config.js, sinon la page contact
$('.js-booking').addEventListener('click', (e) => { e.preventDefault(); if (CFG.bookingUrl) window.open(CFG.bookingUrl, '_blank', 'noopener'); else if (!panelOpen && started) enter(byId('contact')); });
if (CFG.bookingUrl) $('.js-booking').href = CFG.bookingUrl;
// Récompense des cristaux
$('.js-reward-close').addEventListener('click', () => ($('.reward').hidden = true));
$('.js-reward-copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(CFG.rewardCode); toast('Code copié'); } catch { toast(CFG.rewardCode); } });
$('.js-reward-go').addEventListener('click', () => { $('.reward').hidden = true; pendingQuote = EN_LANG ? `Hello, I found all 5 crystals (code ${CFG.rewardCode}). My project: ` : `Bonjour, j'ai trouvé les 5 cristaux (code ${CFG.rewardCode}). Mon projet : `; enter(byId('contact')); });

/* ---------------------------------------------------------- */
/*  Boucle                                                     */
/* ---------------------------------------------------------- */
const clock = new THREE.Clock();
const tmp = new THREE.Vector3();
const force = new CANNON.Vec3();
let frame = 0, fallen = false, lastChime = 0, lastSplash = 0;
const loop = () => {
  requestAnimationFrame(loop);
  if (document.hidden || paused) { clock.getDelta(); return; }
  const dt = Math.min(clock.getDelta(), 0.1);
  const t = clock.elapsedTime;
  U.uTime.value = t; TIME.value = t;
  cloudLayers.forEach((m) => (m.visible = CLOUDS.value > 0.01));
  moon.intensity = 2.6 + Math.sin(t * 0.21) * 0.12;
  const wk = Math.min(1, WAKE.value / 46); wakeMats.forEach((m) => m.color.setScalar(wk));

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
  const breath = 1 + Math.sin(t * 2.2) * 0.06 + speed * 0.012;
  halo1.scale.setScalar(breath); halo2.scale.setScalar(1 + Math.sin(t * 1.3) * 0.08);
  halo1.material.uniforms.uSpeed.value = speed;
  core.material.uniforms.uSpeed.value = speed;
  plight.intensity = 24 + Math.sin(t * 3.1) * 2 + Math.sin(t * 7.3) * 1;
  U.uPlayer.value.copy(ballPos);
  trail.update(ballPos);
  swarm.update(t, ballPos); butterflies.update(t); shooting.update(t, dt);
  PLACES.forEach((pl) => { if (pl.ringI !== undefined) RINGS[pl.ringI].w = THREE.MathUtils.lerp(RINGS[pl.ringI].w, Math.max(0, 1 - Math.hypot(pl.pos.x - ballPos.x, pl.pos.z - ballPos.z) / 10), 0.08); });
  if (started && !busy) {
    CRYSTALS.forEach((c) => { if (!c.found && c.g && Math.hypot(c.pos.x - ballPos.x, c.pos.z - ballPos.z) < 1.6) collect(c); });
    if (speed > 0.6 && Math.hypot(ballPos.x - lastTrail.x, ballPos.z - lastTrail.z) > 0.9 && ballPos.y < 1.2) { TRAIL[trailI].set(ballPos.x, ballPos.z, t, 1); trailI = (trailI + 1) % TRAIL.length; lastTrail.copy(ballPos); }
    if (frame % 5 === 0) {
      if (speed > 1 && t - lastChime > 0.22 && MUSH.some(([x, z]) => Math.hypot(x - ballPos.x, z - ballPos.z) < 0.9)) { sound.chime(); lastChime = t; }
      const inPond = Math.hypot(ballPos.x + 11, ballPos.z - 2) < 4.4, inRiver = nearRiver(ballPos.x, ballPos.z, 1.5);
      if ((inPond || inRiver) && speed > 1.5 && t - lastSplash > 0.45) { sound.splash(Math.min(1, speed / 8)); ripple(ballPos.x, ballPos.z, 0.6); lastSplash = t; }
      const stones = Math.min(...['manifeste', 'offres', 'devis'].map((id) => { const q = byId(id); return Math.hypot(q.pos.x - ballPos.x, q.pos.z - ballPos.z); }));
      const wd = Math.min(Math.hypot(ballPos.x + 11, ballPos.z - 2), ...RIVER.map((p) => Math.hypot(p.x - ballPos.x, p.z - ballPos.z)));
      sound.ambient(Math.max(0, 1 - stones / 9), Math.max(0, 1 - wd / 10));
    }
  }
  sound.speed(speed);

  // caméra
  cam.dist += (cam.targetDist - cam.dist) * 0.08;
  cam.yaw += (cam.targetYaw - cam.yaw) * 0.1;
  placeCamera(false);

  animated.forEach((f) => f(t));
  marker.rotation.y = t;

  // traverser une arche en roulant fait entrer dans le projet
  if (started && !busy && !panelOpen) {
    for (const p of PLACES) {
      if (!p.arch) continue;
      const dx = ballPos.x - p.pos.x, dz = ballPos.z - p.pos.z;
      const c = Math.cos(p.arch.rotY), s2 = Math.sin(p.arch.rotY);
      const lx = dx * c - dz * s2, lz = dx * s2 + dz * c;
      if (p.arch.prev !== null && p.arch.prev > 0 && lz <= 0 && Math.abs(lx) < p.arch.hw - 0.2 && ballPos.y < p.arch.H && speed > 0.8) { p.arch.prev = lz; enter(p); break; }
      p.arch.prev = Math.abs(lx) < p.arch.hw + 2 ? lz : null;
    }
  }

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
    if (i >= (W < 860 ? 1 : 3)) { o.p.wp.style.opacity = 0; return; }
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
    l.el.style.opacity = smallL ? Math.max(0, 1 - pd / 14) : l.place && l.place.secret ? Math.max(0, Math.min(1, (9 - pd) / 3)) : Math.max(0, Math.min(1, (26 - pd) / 8));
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
if (params.has('debug')) window.__island = { scene, CLOUDS, get game() { return game; }, CRYSTALS, teleportBall, goTo, cam, placeCamera, byId, PLACES, setLow, enter, ripple, finalPass, bloom, renderer, get ball() { return ballPos; } };


/* ---------------------------------------------------------- */
/*  Mini-jeu : le défi des lueurs                              */
/*  45 secondes pour attraper le plus de lueurs possible.      */
/* ---------------------------------------------------------- */
const game = { on: false, n: 0, left: 0, best: 0, orb: null, last: 0 };
try { game.best = +localStorage.getItem('studio-lueurs-best') || 0; } catch (e) { /* stockage indisponible */ }
const GAME_TIME = 45;
const gameCard = $('.game'), gameHud = $('.game-hud'), gameArrow = $('.game-arrow');
const gameMsg = (title, txt) => { $('.js-game-title').textContent = title; $('.js-game-txt').textContent = txt; $('.js-game-best').textContent = game.best ? `Record : ${game.best} lueur${game.best > 1 ? 's' : ''}` : 'Pas encore de record'; };
function buildGame() {
  // l'autel : une dalle ronde, quatre petites pierres et une lueur qui attend
  const slab = stoneMesh(roughen(new THREE.CylinderGeometry(1.6, 1.8, 0.4, 20, 1), 0.07, 1.4, 81)); slab.position.set(GAME_POS.x, 0.2, GAME_POS.z); scene.add(slab);
  staticBox(GAME_POS.x, 0.2, GAME_POS.z, 1.6, 0.2, 1.6, 0);
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 + Math.PI / 4, m = stoneMesh(roughen(taper(new THREE.BoxGeometry(0.45, 1.3, 0.35, 2, 4, 2), 1.3, 0.35), 0.06, 2.2, 90 + k));
    m.position.set(GAME_POS.x + Math.cos(a) * 2.6, 0.6, GAME_POS.z + Math.sin(a) * 2.6); m.rotation.y = -a; scene.add(m);
  }
  const idle = makeOrb(0.8, false); idle.position.set(GAME_POS.x, 1.9, GAME_POS.z); scene.add(idle);
  animated.push((t) => { idle.position.y = 1.9 + Math.sin(t * 1.6) * 0.15; idle.visible = !game.on; idle.children[0].scale.setScalar(1 + Math.sin(t * 3) * 0.08); });
  addLabel(null, GAME_POS.clone().setY(3.2), 'Défi des lueurs', 'Mini-jeu · 45 s', 'label--small');
  // la lueur à attraper
  game.orb = makeOrb(1); game.orb.visible = false; scene.add(game.orb);
  animated.push(gameTick);
}
// une lueur : cœur doré, halo et colonne de lumière visible de loin
function makeOrb(size, withBeam = true) {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.32 * size, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd7a0).multiplyScalar(2.6), toneMapped: false }));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.75 * size, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffb070, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * size, 0.5 * size, 16, 16, 1, true).translate(0, 8, 0), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uTime: TIME },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform float uTime; varying vec2 vUv; void main(){ float a = pow(1.0 - vUv.y, 2.2) * (0.4 + 0.2 * sin(uTime * 4.0 + vUv.y * 12.0)); gl_FragColor = vec4(vec3(1.0, 0.72, 0.42) * a, a); }'
  }));
  beam.position.y = -0.3;
  g.add(core, halo); if (withBeam) g.add(beam);
  return g;
}
const spawnOrb = () => {
  for (let k = 0; k < 80; k++) {
    const a = Math.random() * Math.PI * 2, r = 6 + Math.random() * (R - 12), x = Math.cos(a) * r, z = Math.sin(a) * r;
    const d = Math.hypot(x - ballPos.x, z - ballPos.z);
    if (d < 8 || d > 24) continue;
    if (nearRiver(x, z, 2.2) || Math.hypot(x + 11, z - 2) < 5.5) continue;
    if (PLACES.some((pl) => Math.hypot(pl.pos.x - x, pl.pos.z - z) < 5)) continue;
    game.orb.position.set(x, islandH(x, z) * 0.35 + 1.1, z);
    game.orb.scale.setScalar(0.01);
    gsap.to(game.orb.scale, { x: 1, y: 1, z: 1, duration: 0.6, ease: 'back.out(2)' });
    return;
  }
  game.orb.position.set(-ballPos.x * 0.5, 1.1, -ballPos.z * 0.5);
};
const fmt = (sec) => `${Math.floor(sec / 60)}:${String(Math.max(0, Math.floor(sec % 60))).padStart(2, '0')}`;
const gameStart = () => {
  if (game.on || busy || panelOpen) return;
  game.on = true; game.n = 0; game.left = GAME_TIME; game.last = 0;
  gameCard.hidden = true; gameHud.hidden = false; document.body.classList.add('is-game');
  $('.js-game-n').textContent = '0'; $('.js-game-time').textContent = fmt(GAME_TIME);
  game.orb.visible = true; spawnOrb();
  sound.arpeggio(); toast('Attrapez les lueurs !');
  canvas.focus({ preventScroll: true });
};
const gameEnd = () => {
  game.on = false; game.orb.visible = false; gameHud.hidden = true; gameArrow.hidden = true; document.body.classList.remove('is-game');
  const record = game.n > game.best;
  if (record) { game.best = game.n; try { localStorage.setItem('studio-lueurs-best', String(game.best)); } catch (e) { /* stockage indisponible */ } }
  sound.arpeggio(); if (record) setTimeout(() => sound.arpeggio(), 450);
  gameMsg(record ? 'Nouveau record !' : 'Bien joué !', `${game.n} lueur${game.n > 1 ? 's' : ''} attrapée${game.n > 1 ? 's' : ''} en ${GAME_TIME} secondes.`);
  $('.js-game-play').textContent = 'Rejouer';
  gameCard.hidden = false; gameCard.classList.add('is-result'); game.resAt = ballPos.clone();
};
function gameTick(t) {
  const dt = Math.min(0.1, game.last ? t - game.last : 0); game.last = t;
  const nearStone = started && !busy && !panelOpen && Math.hypot(ballPos.x - GAME_POS.x, ballPos.z - GAME_POS.z) < 5;
  if (!game.on) {
    if (nearStone && gameCard.hidden) { gameMsg('Défi des lueurs', `Attrapez le plus de lueurs possible en ${GAME_TIME} secondes. Roulez dessus pour les prendre.`); $('.js-game-play').textContent = 'Jouer'; gameCard.classList.remove('is-result'); gameCard.hidden = false; }
    else if (!nearStone && !gameCard.hidden && !gameCard.classList.contains('is-result')) gameCard.hidden = true;
    else if (!nearStone && gameCard.classList.contains('is-result') && game.resAt && ballPos.distanceTo(game.resAt) > 6) { gameCard.hidden = true; gameCard.classList.remove('is-result'); }
    document.body.classList.toggle('has-game-card', !gameCard.hidden);
    return;
  }
  if (panelOpen || busy) return;
  game.left -= dt;
  $('.js-game-time').textContent = fmt(Math.ceil(game.left));
  gameHud.classList.toggle('is-hurry', game.left < 10);
  const o = game.orb; o.position.y += Math.sin(t * 2.4) * 0.004; o.children[0].scale.setScalar(1 + Math.sin(t * 6) * 0.1);
  if (Math.hypot(o.position.x - ballPos.x, o.position.z - ballPos.z) < 1.7 && ballPos.y < o.position.y + 2) {
    game.n++; $('.js-game-n').textContent = game.n;
    gsap.fromTo(gameHud, { scale: 1.15 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' });
    sound.blip(660 + Math.min(game.n, 20) * 45, 0.05, 0.5); sound.chime();
    ripple(o.position.x, o.position.z, 1.1);
    spawnOrb();
  }
  // flèche vers la lueur quand elle est hors de l'écran
  tmp.copy(o.position).project(camera);
  const inside = tmp.z < 1 && Math.abs(tmp.x) < 0.9 && Math.abs(tmp.y) < 0.85;
  gameArrow.hidden = inside;
  if (!inside) {
    let x = tmp.x, y = tmp.y; if (tmp.z > 1) { x = -x; y = -y; }
    const a = Math.atan2(y, x), k = 0.82 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)) * 1.05);
    gameArrow.style.transform = `translate(${(Math.cos(a) * k * 0.5 + 0.5) * window.innerWidth}px, ${(-Math.sin(a) * k * 0.5 + 0.5) * window.innerHeight}px) rotate(${-a}rad)`;
  }
  if (game.left <= 0) gameEnd();
}
$('.js-game-play').addEventListener('click', gameStart);
$('.js-game-share').addEventListener('click', async () => {
  const n = game.n, url = (CFG.siteUrl || location.origin + location.pathname.replace(/[^/]*$/, '')).replace(/\/?$/, '/');
  const text = EN_LANG ? `I caught ${n} glow${n > 1 ? 's' : ''} in ${GAME_TIME} seconds on the ${CFG.name} island. Can you beat that?`
    : `J'ai attrapé ${n} lueur${n > 1 ? 's' : ''} en ${GAME_TIME} secondes sur l'île de ${CFG.name}. Tu fais mieux ?`;
  if (navigator.share) { try { await navigator.share({ title: CFG.name, text, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(`${text} ${url}`); toast(EN_LANG ? 'Copied — paste it wherever you like' : 'Copié — collez-le où vous voulez'); }
  catch (e) { toast(url); }
});
$('.js-game-close').addEventListener('click', () => { gameCard.hidden = true; gameCard.classList.remove('is-result'); });

/* ---------------------------------------------------------- */
/*  Démarrage                                                  */
/* ---------------------------------------------------------- */
const goBtn = $('.intro__go');
const shown = { v: 0 };
const seedEl = $('.seed');
let loaded = 0;
manager.onProgress = (_u, a, b) => { loaded = a / b; };
const progressTween = gsap.to(shown, {
  v: 100, duration: 60, ease: 'none',
  onUpdate: () => { if (shown.v > loaded * 100) shown.v = loaded * 100; $('.js-pct').textContent = Math.round(shown.v); gsap.set('.intro__bar span', { scaleX: shown.v / 100 }); seedEl.style.setProperty('--g', shown.v / 100); }
});
gsap.from('.intro__title span, .intro__lead, .intro__actions, .intro__keys', { y: 30, autoAlpha: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, delay: 0.2 });

// Page d'arrivée : on flotte au-dessus de la mer de nuages, face au soleil couchant
Object.assign(cam, { dist: 150, targetDist: 150, pitch: 0.3, yaw: 0, targetYaw: 0 });
const FOG_D = scene.fog.density; scene.fog.density = FOG_D * 0.45; // plus de lointain vu d'en haut
const drift = reduce ? null : gsap.to(cam, { targetYaw: 0.22, duration: 16, ease: 'sine.inOut', yoyo: true, repeat: -1 });
Promise.resolve().then(() => {
  buildPlaces();
  buildCrystals();
  if (CFG.apply) CFG.apply(labelsBox);
  buildDecor();
  buildGame();
  ballPos.copy(ballBody.position);
  placeCamera(true);
  loop();
  requestAnimationFrame(() => requestAnimationFrame(() => $('.intro').classList.add('is-sky')));
});
const ready = () => {
  progressTween.kill();
  gsap.set('.intro__bar span', { scaleX: 1 });
  goBtn.disabled = false;
  gsap.to(seedEl, { '--g': 1, duration: 0.8, ease: 'power2.out' }); $('.intro').classList.add('is-ready');
  $('.js-intro-label').textContent = "Visiter l'île";
  goBtn.focus({ preventScroll: true });
};
manager.onLoad = () => setTimeout(ready, 200);
setTimeout(() => { if (goBtn.disabled) ready(); }, 25000);

const lightTitle = (() => {
  const el = $('.light-title');
  el.innerHTML = '';
  [...STUDIO].forEach((ch, i) => { const sp = document.createElement('span'); sp.textContent = ch === ' ' ? '\u00a0' : ch; sp.style.setProperty('--i', i); el.appendChild(sp); });
  return el;
})();
const tour = $('.tour');
let tourTl = null;
goBtn.addEventListener('click', () => {
  if (tourTl) return;
  sound.set(true); sound.whoosh(false);
  if (drift) drift.kill();
  WAKE.value = 0; CLOUDS.value = 1;
  tour.hidden = false;
  const cards = $$('.tour__card', tour);
  const fast = reduce ? 0.02 : 1;
  const tl = tourTl = gsap.timeline({ onComplete: () => {
    tour.remove(); started = true; gsap.to(guide, { opacity: 1, duration: 0.8 }); watchPerf();
  } });
  // la page d'arrivée s'efface
  tl.to('.intro__mid, .intro__foot, .intro__top', { y: -30, autoAlpha: 0, duration: 0.7, ease: 'power2.in', stagger: 0.05 }, 0)
    .to('.intro', { autoAlpha: 0, duration: 0.9, onComplete: () => $('.intro').remove() }, 0.4)
    // 1. on s'élève : le nom du studio s'écrit en lumière au-dessus des nuages
    .add(() => { if (!reduce) { lightTitle.classList.add('is-on'); sound.blip(587, 0.04, 2); setTimeout(() => sound.blip(880, 0.03, 2.4), 300); } }, 0.6)
    .to(cam, { dist: 120, targetDist: 120, pitch: 0.62, yaw: 0, targetYaw: 0, duration: 3.4 * fast, ease: 'sine.inOut' }, 0.2)
    .add(() => lightTitle.classList.add('is-off'), 3.0 * fast)
    // 2. on plonge vers la couche de nuages : « vous êtes le feu follet »
    .to(cam, { dist: 70, targetDist: 70, pitch: 0.98, duration: 4 * fast, ease: 'sine.inOut' }, 3.4 * fast)
    .to(scene.fog, { density: FOG_D, duration: 6 * fast, ease: 'sine.inOut' }, 3.4 * fast)
    .fromTo(cards[0], { autoAlpha: 0, y: 24, filter: 'blur(10px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out' }, 3.7 * fast)
    .to(cards[0], { autoAlpha: 0, y: -20, filter: 'blur(8px)', duration: 0.7, ease: 'power2.in' }, 6.6 * fast)
    .add(() => sound.whoosh(true), 6.9 * fast)
    // 3. on traverse les nuages : « chaque arche est un projet »
    .to(cam, { dist: 16, targetDist: 16, pitch: 0.46, duration: 4.6 * fast, ease: 'power2.inOut' }, 7.3 * fast)
    .to(CLOUDS, { value: 0, duration: 2.6 * fast, ease: 'power1.in' }, 7.6 * fast)
    .fromTo(cards[1], { autoAlpha: 0, y: 24, filter: 'blur(10px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out' }, 8.2 * fast)
    .to(REVEAL, { value: 1.2, duration: 3.2 * fast, ease: 'power2.inOut' }, 9.0 * fast)
    .to(WAKE, { value: 80, duration: 5 * fast, ease: 'power2.inOut' }, 9.6 * fast)
    .add(() => ripple(START.x, START.z, 1.4), 10.4 * fast)
    .to(cards[1], { autoAlpha: 0, y: -20, filter: 'blur(8px)', duration: 0.7, ease: 'power2.in' }, 11.2 * fast)
    .to('.tour__skip', { autoAlpha: 0, duration: 0.4 }, 11.2 * fast)
    .add(() => document.body.classList.remove('is-intro'), 11.4 * fast)
    .from('.hud__top, .dock', { autoAlpha: 0, y: 16, duration: 1, stagger: 0.06, ease: 'power3.out', clearProps: 'opacity,visibility,transform' }, 11.4 * fast);
});
$('.tour__skip').addEventListener('click', () => {
  if (!tourTl) return;
  lightTitle.classList.add('is-off');
  gsap.to($$('.tour__card'), { autoAlpha: 0, duration: 0.3 });
  tourTl.timeScale(5);
});

/* ---------- Curseur sur mesure (souris uniquement) ---------- */
if (matchMedia('(pointer: fine)').matches && !reduce) {
  const cur = document.createElement('div'); cur.className = 'cursor'; cur.setAttribute('aria-hidden', 'true'); cur.innerHTML = '<i></i><b></b>';
  document.body.appendChild(cur); document.body.classList.add('has-cursor');
  let x = -100, y = -100, cx = x, cy = y, hot = false;
  addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
  addEventListener('pointerover', (e) => { hot = !!(e.target.closest && e.target.closest('a, button, label, input, .label')); });
  addEventListener('pointerdown', () => cur.classList.add('is-down'));
  addEventListener('pointerup', () => cur.classList.remove('is-down'));
  document.documentElement.addEventListener('pointerleave', () => { x = y = -100; });
  gsap.ticker.add(() => {
    cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
    cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    cur.querySelector('b').style.transform = `translate3d(${x - cx}px, ${y - cy}px, 0)`;
    cur.classList.toggle('is-hot', hot || !!hoverP);
    cur.classList.toggle('is-hidden', panelOpen);
    document.body.classList.toggle('cursor-native', panelOpen);
  });
}
