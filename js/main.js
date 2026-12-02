/* ==========================================================
   Studio Tinti — orchestration des interactions
   ========================================================== */

// ➜ Remplacez par votre adresse (elle est aussi dans index.html)
const CONTACT_EMAIL = 'contact@votre-domaine.fr';

// Couleurs de chaque ambiance de section
const THEMES = {
  blue:  { '--bg': '#2133ff', '--fg': '#efe9dc', '--muted': 'rgba(239,233,220,0.72)', '--line': 'rgba(239,233,220,0.28)', '--surface': 'rgba(255,255,255,0.08)', '--accent': '#efe9dc', '--accent-fg': '#2133ff' },
  cream: { '--bg': '#efe9dc', '--fg': '#0c0c11', '--muted': 'rgba(12,12,17,0.6)',     '--line': 'rgba(12,12,17,0.16)',    '--surface': 'rgba(12,12,17,0.04)',    '--accent': '#2133ff', '--accent-fg': '#efe9dc' },
  ink:   { '--bg': '#0c0c11', '--fg': '#efe9dc', '--muted': 'rgba(239,233,220,0.58)', '--line': 'rgba(239,233,220,0.16)', '--surface': 'rgba(255,255,255,0.06)', '--accent': '#efe9dc', '--accent-fg': '#0c0c11' }
};

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const root = document.documentElement;

/* ---------- Petits détails ---------- */
$$('.js-year').forEach((el) => (el.textContent = new Date().getFullYear()));
$$('.js-mail').forEach((el) => { el.href = `mailto:${CONTACT_EMAIL}`; el.textContent = CONTACT_EMAIL; });
const tick = () => $$('.js-clock').forEach((el) => {
  el.textContent = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(new Date());
});
tick(); setInterval(tick, 15000);

/* ---------- Scène 3D ---------- */
let scene = null;
try {
  const { createScene } = await import('./scene.js');
  scene = createScene($('.webgl'), { reduce });
} catch (err) {
  console.warn('WebGL indisponible, version simplifiée.', err);
  root.classList.add('no-webgl');
  $('.webgl').remove();
}
const blob = scene ? scene.state : { x: 0, y: 0, s: 0, amp: 0.22, velocity: 0 };

/* ---------- Sans GSAP : on affiche tout ---------- */
if (!window.gsap) {
  $('.loader').remove();
  document.body.classList.remove('is-loading');
  blob.s = 1;
  throw new Error('GSAP non chargé');
}
gsap.registerPlugin(ScrollTrigger);

/* ---------- Son d'ambiance (généré, aucun fichier) ---------- */
const sound = (() => {
  let ctx, master, filter, on = false;
  const start = () => {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 520; filter.Q.value = 6; filter.connect(master);
    [[55, 'sawtooth', 0.05], [82.41, 'triangle', 0.12], [110, 'sine', 0.12], [164.81, 'sine', 0.06], [220.5, 'sine', 0.03]].forEach(([f, type, g], i) => {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = (i - 2) * 5;
      const gn = ctx.createGain(); gn.gain.value = g; o.connect(gn).connect(filter); o.start();
    });
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.06;
    const lg = ctx.createGain(); lg.gain.value = 260; lfo.connect(lg).connect(filter.frequency); lfo.start();
  };
  return {
    toggle() {
      if (!ctx) start();
      on = !on;
      ctx.resume();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(on ? 0.22 : 0, ctx.currentTime + (on ? 2 : 0.6));
      return on;
    },
    velocity(v) { if (on) filter.frequency.setTargetAtTime(520 + Math.min(Math.abs(v), 3000) * 0.5, ctx.currentTime, 0.2); },
    blip(freq = 880) {
      if (!on) return;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = freq; o.type = 'sine';
      g.gain.setValueAtTime(0.05, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
      o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.2);
    }
  };
})();
$('.hdr__sound').addEventListener('click', (e) => {
  const on = sound.toggle();
  e.currentTarget.setAttribute('aria-pressed', on);
  $('.js-sound-label').textContent = on ? 'Son activé' : 'Son';
});

/* ---------- Défilement fluide ---------- */
let lenis = null;
if (!reduce && window.Lenis) {
  lenis = new Lenis({ lerp: 0.08 });
  lenis.on('scroll', (e) => {
    ScrollTrigger.update();
    blob.velocity = e.velocity * 60;
    sound.velocity(blob.velocity);
  });
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}
const scrollTo = (target) => lenis ? lenis.scrollTo(target, { duration: 1.8 }) : (target === 0 ? window.scrollTo(0, 0) : target.scrollIntoView());

/* ---------- Menu ---------- */
const menuBtn = $('.hdr__menu');
const setMenu = (open) => {
  root.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', open);
  $('.hdr__menu-label').textContent = open ? 'Fermer' : 'Menu';
  if (lenis) open ? lenis.stop() : lenis.start();
};
menuBtn.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  const target = id === '#top' ? 0 : $(id);
  if (target === null) return;
  e.preventDefault();
  setMenu(false);
  scrollTo(target);
}));

/* ---------- Découpage du titre en lettres ---------- */
$$('.hero__title .row').forEach((row) => {
  const walk = (node) => [...node.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      [...n.textContent].forEach((ch) => {
        if (ch === ' ') { frag.appendChild(document.createTextNode(' ')); return; }
        const s = document.createElement('span'); s.className = 'char'; s.textContent = ch; frag.appendChild(s);
      });
      n.replaceWith(frag);
    } else walk(n);
  });
  walk(row);
  row.style.overflow = 'hidden';
  row.style.paddingBottom = '0.06em';
});

/* ---------- Préchargeur ---------- */
const pct = { v: 0 };
gsap.set('.hero__title .char', { yPercent: 110, rotate: 8 });
gsap.set('.hero__labels > *, .hero__bottom > *, .hdr', { autoAlpha: 0, y: 24 });

const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
const minTime = new Promise((r) => setTimeout(r, reduce ? 200 : 1400));
const loading = gsap.to(pct, {
  v: 90, duration: 3, ease: 'power2.out',
  onUpdate: () => { $('.js-pct').textContent = Math.round(pct.v); gsap.set('.loader__bar span', { scaleX: pct.v / 100 }); }
});

Promise.all([fontsReady, minTime]).then(() => {
  loading.kill();
  gsap.timeline({
    onComplete: () => {
      $('.loader').remove();
      document.body.classList.remove('is-loading');
      lenis && lenis.start();
      ScrollTrigger.refresh();
    }
  })
    .to(pct, {
      v: 100, duration: 0.5, ease: 'power2.inOut',
      onUpdate: () => { $('.js-pct').textContent = Math.round(pct.v); gsap.set('.loader__bar span', { scaleX: pct.v / 100 }); }
    })
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1.2, ease: 'expo.inOut' }, '+=0.1')
    
    .add(() => moveBlob($('.hero')), '<')
    .to(blob, { s: window.innerWidth < 760 ? 0.6 : 1, duration: 2.2, ease: 'elastic.out(1, 0.55)' }, '-=0.5')
    .to('.hero__title .char', { yPercent: 0, rotate: 0, duration: 1.4, ease: 'expo.out', stagger: { each: 0.025, from: 'start' } }, '<0.1')
    .to('.hero__labels > *, .hero__bottom > *, .hdr', { autoAlpha: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.06 }, '<0.5');
});

/* ---------- Ambiances de section + position de la goutte ---------- */
const applyTheme = (name, instant) => {
  const t = THEMES[name]; if (!t) return;
  gsap.to(root, { ...t, duration: instant ? 0 : 0.9, ease: 'power2.out', overwrite: 'auto' });
  scene && scene.setDustColor(t['--fg']);
  const meta = document.querySelector('meta[name="theme-color"]'); meta && meta.setAttribute('content', t['--bg']);
};
const moveBlob = (el) => {
  const mobile = window.innerWidth < 760;
  let [x, y, sc] = ((mobile && el.dataset.blobM) || el.dataset.blob || '0,0,1').split(',').map(Number);
  if (mobile && !el.dataset.blobM) { x = Math.sign(x) * Math.max(Math.abs(x), 0.5); sc *= 0.55; }
  gsap.to(blob, { x, y, s: sc, duration: 1.8, ease: 'expo.out', overwrite: 'auto' });
};

/* ---------- Travaux : défilement horizontal en 3D (créé avant les autres déclencheurs) ---------- */
const mm = gsap.matchMedia();
mm.add('(min-width: 900px)', () => {
  const track = $('.work__track');
  const cards = $$('.proj, .work__next', track);
  const dist = () => track.scrollWidth - window.innerWidth;
  const tilt = () => {
    const cx = window.innerWidth / 2;
    cards.forEach((c) => {
      const r = c.getBoundingClientRect();
      const d = (r.left + r.width / 2 - cx) / window.innerWidth;
      gsap.set(c, { rotateY: gsap.utils.clamp(-28, 28, d * -38), z: -Math.abs(d) * 220, opacity: 1 - Math.min(Math.abs(d) * 0.5, 0.45) });
    });
  };
  gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: { trigger: '.work', pin: true, scrub: 1, end: () => '+=' + dist(), invalidateOnRefresh: true, onUpdate: tilt, onRefresh: tilt }
  });
  return () => gsap.set(cards, { clearProps: 'all' });
});

$$('[data-theme]').forEach((sec) => {
  ScrollTrigger.create({
    trigger: sec, start: 'top 55%', end: 'bottom 55%',
    onEnter: () => { applyTheme(sec.dataset.theme); sec.dataset.blob && moveBlob(sec); },
    onEnterBack: () => { applyTheme(sec.dataset.theme); sec.dataset.blob && moveBlob(sec); }
  });
});
applyTheme('blue', true);

if (!reduce) {
  /* Le hero s'écarte quand on descend */
  gsap.to('.hero__title', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.row--a', { xPercent: -8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.row--b', { xPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* Déclaration mot à mot */
  $$('[data-words]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, i) => {
      const s = document.createElement('span'); s.className = 'w'; s.textContent = w; el.appendChild(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
    gsap.fromTo($$('.w', el), { opacity: 0.14, filter: 'blur(6px)' }, {
      opacity: 1, filter: 'blur(0px)', stagger: 0.12, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true }
    });
  });

  /* Bandes : défilement infini qui réagit à la vitesse */
  const b1 = gsap.to('.band--1 .band__track', { xPercent: -50, duration: 30, ease: 'none', repeat: -1 });
  const b2 = gsap.fromTo('.band--2 .band__track', { xPercent: -50 }, { xPercent: 0, duration: 34, ease: 'none', repeat: -1 });
  ScrollTrigger.create({
    onUpdate: (self) => {
      const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 300, 6);
      gsap.to([b1, b2], { timeScale: boost * self.direction, duration: 0.4, overwrite: true });
    }
  });

  /* Titres de section */
  $$('.h2, .cta__title').forEach((h) => {
    gsap.from(h, { yPercent: 30, autoAlpha: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
  });
  $$('.eyebrow, .guarantees li, .compare__row, .faq details, .proj__meta').forEach((el) => {
    gsap.from(el, { y: 30, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } });
  });
  gsap.from('.offer', { y: 80, autoAlpha: 0, rotateX: -12, duration: 1.4, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.offers__grid', start: 'top 82%' } });
  gsap.from('.cta__form', { y: 60, autoAlpha: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.cta__form', start: 'top 88%' } });

  /* Services : la carte précédente recule quand la suivante arrive */
  const cards = $$('.stack__card');
  cards.forEach((card, i) => {
    const next = cards[i + 1];
    if (!next) return;
    gsap.to(card, {
      scale: 0.9 + i * 0.02, filter: 'brightness(0.72)', ease: 'none',
      scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 20%', scrub: true }
    });
  });

  /* Mot géant du pied de page */
  gsap.from('.footer__word', { yPercent: 40, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}

/* ---------- Méthode : étapes pilotées par le scroll ---------- */
const steps = $$('.process__steps li');
const digits = $('.process__digits');
let current = 0;
ScrollTrigger.create({
  trigger: '.process', start: 'top top', end: 'bottom bottom',
  onUpdate: (self) => {
    gsap.set('.process__bar span', { scaleX: self.progress });
    const idx = Math.min(steps.length - 1, Math.floor(self.progress * steps.length));
    if (idx === current) return;
    current = idx;
    steps.forEach((s, i) => s.classList.toggle('is-active', i === idx));
    digits.style.transform = `translateY(${-idx * 100 / steps.length}%)`;
    blob.amp = 0.16 + idx * 0.025;
    sound.blip(440 + idx * 110);
  },
  onLeave: () => { blob.amp = 0.16; },
  onLeaveBack: () => { blob.amp = 0.16; }
});

/* ---------- Barre de progression + en-tête qui se cache ---------- */
let lastY = 0;
ScrollTrigger.create({
  start: 0, end: 'max',
  onUpdate: (self) => {
    gsap.set('.progress span', { scaleX: self.progress });
    const y = self.scroll();
    $('.hdr').classList.toggle('is-hidden', y > lastY && y > 400 && !root.classList.contains('menu-open'));
    lastY = y;
  }
});

/* ---------- Curseur, aimants et cartes en relief ---------- */
if (finePointer) {
  const cur = $('.cursor');
  const label = $('.cursor__label');
  const dx = gsap.quickTo('.cursor__dot', 'x', { duration: 0.08 }), dy = gsap.quickTo('.cursor__dot', 'y', { duration: 0.08 });
  const rx = gsap.quickTo('.cursor__ring', 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo('.cursor__ring', 'y', { duration: 0.45, ease: 'power3' });
  window.addEventListener('pointermove', (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });

  const bindHover = (el) => {
    el.addEventListener('pointerenter', () => {
      const text = el.dataset.hover;
      if (text) { label.textContent = text; cur.classList.add('is-label'); } else cur.classList.add('is-hover');
      sound.blip(text ? 660 : 1320);
    });
    el.addEventListener('pointerleave', () => cur.classList.remove('is-hover', 'is-label'));
  };
  $$('[data-hover], a, button, summary, .pills label').forEach(bindHover);

  $$('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      gsap.to(el, { x: x * 0.3, y: y * 0.4, duration: 0.6, ease: 'power3.out' });
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, 0.35)' }));
  });

  $$('.tilt').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      gsap.to(card, { rotateY: (px - 0.5) * 14, rotateX: (0.5 - py) * 14, duration: 0.6, ease: 'power3.out' });
      card.style.setProperty('--gx', `${px * 100}%`);
      card.style.setProperty('--gy', `${py * 100}%`);
    });
    card.addEventListener('pointerleave', () => gsap.to(card, { rotateY: 0, rotateX: 0, duration: 1.2, ease: 'elastic.out(1, 0.4)' }));
  });
}

/* ---------- Formulaire ---------- */
$('.cta__form').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const status = $('.cta__status');
  if (!form.checkValidity()) {
    const bad = form.querySelector(':invalid');
    status.textContent = bad && bad.type === 'email' ? 'Cette adresse email ne semble pas valide.' : 'Merci de remplir votre nom, votre email et quelques mots sur le projet.';
    bad && bad.focus();
    return;
  }
  const f = new FormData(form);
  const body = `Nom : ${f.get('name')}\nEmail : ${f.get('email')}\nProjet : ${f.get('type')}\nBudget : ${f.get('budget')}\n\n${f.get('message')}`;
  status.textContent = `Votre logiciel mail va s'ouvrir avec le message prêt. S'il ne s'ouvre pas, écrivez à ${CONTACT_EMAIL}.`;
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Nouveau projet — ' + f.get('name'))}&body=${encodeURIComponent(body)}`;
});
