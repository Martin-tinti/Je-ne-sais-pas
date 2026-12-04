/* ==========================================================
   Tintix Studios — version classique
   ========================================================== */

// ➜ Remplacez par votre adresse (elle est aussi dans index.html)
const CONTACT_EMAIL = (window.STUDIO_CONFIG && window.STUDIO_CONFIG.email) || 'contact@votre-domaine.fr';

// Couleurs de chaque ambiance de section
const THEMES = {
  blue:  { '--bg': '#05050a', '--fg': '#f2f0ea', '--muted': 'rgba(242,240,234,0.68)', '--line': 'rgba(242,240,234,0.16)', '--surface': 'rgba(255,255,255,0.06)', '--accent': '#f2f0ea', '--accent-fg': '#05050a' },
  cream: { '--bg': '#0b0b13', '--fg': '#f2f0ea', '--muted': 'rgba(242,240,234,0.66)', '--line': 'rgba(242,240,234,0.14)', '--surface': 'rgba(255,255,255,0.06)', '--accent': '#dfe6ff', '--accent-fg': '#05050a' },
  ink:   { '--bg': '#05050a', '--fg': '#f2f0ea', '--muted': 'rgba(242,240,234,0.66)', '--line': 'rgba(242,240,234,0.16)', '--surface': 'rgba(255,255,255,0.06)', '--accent': '#f2f0ea', '--accent-fg': '#05050a' }
};

// Toujours démarrer en haut de la page
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (!location.hash) window.scrollTo(0, 0);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const root = document.documentElement;

/* ---------- Petits détails ---------- */
$$('.js-year').forEach((el) => (el.textContent = new Date().getFullYear()));
const BOOKING = window.STUDIO_CONFIG && window.STUDIO_CONFIG.bookingUrl;
$$('.js-booking').forEach((el) => { if (BOOKING) { el.href = BOOKING; el.target = '_blank'; el.rel = 'noopener'; } else if (el.closest('.cta')) el.parentElement.hidden = true; });
$$('.js-mail').forEach((el) => { el.href = `mailto:${CONTACT_EMAIL}`; el.textContent = CONTACT_EMAIL; });
const tick = () => $$('.js-clock').forEach((el) => {
  el.textContent = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(new Date());
});
tick(); setInterval(tick, 15000);

const toast = (msg) => {
  const t = $('.toast'); t.textContent = msg; t.classList.add('is-on');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('is-on'), 2400);
};
$$('.js-copy').forEach((b) => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(CONTACT_EMAIL); toast('Adresse copiée'); }
  catch { const a = $('.footer__mail'); const r = document.createRange(); r.selectNodeContents(a); const s = getSelection(); s.removeAllRanges(); s.addRange(r); toast('Adresse sélectionnée, faites Ctrl+C'); }
}));

/* Texte qui se brouille au survol */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const scramble = (el, text = el.dataset.text || el.textContent) => {
  el.dataset.text = text;
  let f = 0; const total = 16;
  clearInterval(el._s);
  el._s = setInterval(() => {
    f++;
    el.textContent = [...text].map((c, i) => (c === ' ' || i < (f / total) * text.length) ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]).join('');
    if (f >= total) { clearInterval(el._s); el.textContent = text; }
  }, 28);
};
if (finePointer && !reduce) $$('[data-scramble]').forEach((el) => el.addEventListener('pointerenter', () => scramble(el)));

/* ---------- Son d'ambiance (généré, aucun fichier) ---------- */
const sound = (() => {
  let ctx, master, filter, on = false;
  const start = () => {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 600; filter.Q.value = 4; filter.connect(master);
    [[110, 'triangle', 0.1], [164.81, 'sine', 0.08], [220, 'sine', 0.06], [329.63, 'sine', 0.025]].forEach(([fq, type, g], i) => {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = fq; o.detune.value = (i - 1.5) * 4;
      const gn = ctx.createGain(); gn.gain.value = g; o.connect(gn).connect(filter); o.start();
    });
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
    const lg = ctx.createGain(); lg.gain.value = 240; lfo.connect(lg).connect(filter.frequency); lfo.start();
  };
  return {
    toggle() {
      if (!ctx) start();
      on = !on; ctx.resume();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(on ? 0.2 : 0, ctx.currentTime + (on ? 1.5 : 0.5));
      return on;
    },
    velocity(v) { if (on) filter.frequency.setTargetAtTime(600 + Math.min(Math.abs(v), 1) * 1400, ctx.currentTime, 0.25); },
    blip(freq = 880, vol = 0.04) {
      if (!on) return;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = freq; o.type = 'sine';
      g.gain.setValueAtTime(vol, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.16);
      o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.18);
    }
  };
})();
$('.hdr__sound').addEventListener('click', (e) => {
  const on = sound.toggle();
  e.currentTarget.setAttribute('aria-pressed', on);
  e.currentTarget.setAttribute('aria-label', on ? 'Couper le son d\'ambiance' : 'Activer le son d\'ambiance');
  $('.hdr__sound-txt').textContent = on ? 'Son activé' : 'Son';
  toast(on ? 'Son activé' : 'Son coupé');
});

/* ---------- Sans GSAP : on affiche tout simplement ---------- */
if (!window.gsap) {
  $('.loader').remove();
  document.body.classList.remove('is-loading');
  throw new Error('GSAP non chargé');
}
gsap.registerPlugin(ScrollTrigger);

/* ---------- Préchargeur ---------- */
const pct = { v: 0 };
let loadRatio = 0;
const flash = $$('.loader__flash img');
let flashI = 0;
const flashTimer = setInterval(() => { flash.forEach((im, i) => (im.style.opacity = i === flashI % flash.length ? 1 : 0)); flashI++; }, 160);
const showPct = () => { $('.js-pct').textContent = Math.round(pct.v); gsap.set('.loader__bar span', { scaleX: pct.v / 100 }); };
const creeping = gsap.to(pct, { v: 85, duration: 4, ease: 'power2.out', onUpdate: showPct });

/* ---------- Shaders ---------- */
let gl = null;
const glPromise = (async () => {
  try {
    const { createGL } = await import('./gl.js');
    gl = await createGL($('.gl'), { reduce, onProgress: (r) => { loadRatio = r; } });
  } catch (err) {
    console.warn('WebGL indisponible : version sans shaders.', err);
    $('.gl').remove();
  }
})();

/* ---------- Défilement fluide ---------- */
let lenis = null;
if (!reduce && window.Lenis) {
  lenis = new Lenis({ lerp: 0.085 });
  lenis.on('scroll', (e) => {
    ScrollTrigger.update();
    const v = e.velocity / 40;
    gl && gl.setVelocity(v);
    sound.velocity(v);
  });
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}
const scrollTo = (target) => lenis ? lenis.scrollTo(target, { duration: 1.6 }) : (target === 0 ? window.scrollTo({ top: 0, behavior: 'smooth' }) : target.scrollIntoView({ behavior: 'smooth' }));

/* ---------- Menu ---------- */
const menuBtn = $('.hdr__menu');
const setMenu = (open) => {
  root.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', open);
  $('.hdr__menu-txt').textContent = open ? 'Fermer' : 'Menu';
  if (lenis) open ? lenis.stop() : lenis.start();
  if (open) gsap.from('.menu__links a', { yPercent: 100, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.05, delay: 0.25 });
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

/* ---------- Entrée ---------- */
gsap.set('.hero__title .line > span', { yPercent: 110 });
gsap.set('.hero__labels > *, .hero__row > *, .hdr', { autoAlpha: 0, y: 20 });
gsap.set('.reel', { autoAlpha: 0, y: 60, scale: 0.96 });

const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
const minTime = new Promise((r) => setTimeout(r, reduce ? 200 : 1200));
const watch = setInterval(() => { if (pct.v < loadRatio * 95) pct.v = loadRatio * 95, showPct(); }, 100);

Promise.all([fontsReady, minTime, glPromise]).then(() => {
  creeping.kill(); clearInterval(watch);
  gsap.timeline({
    onComplete: () => {
      clearInterval(flashTimer);
      $('.loader').remove();
      document.body.classList.remove('is-loading');
      lenis && lenis.start();
      if (!location.hash) { lenis ? lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0); }
      ScrollTrigger.refresh();
      startReel();
    }
  })
    .to(pct, { v: 100, duration: 0.5, ease: 'power2.inOut', onUpdate: showPct })
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '+=0.1')
    .to('.hero__title .line > span', { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.08 }, '-=0.45')
    .to('.hero__labels > *, .hero__row > *, .hdr', { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.05 }, '<0.3')
    .to('.reel', { autoAlpha: 1, y: 0, scale: 1, duration: 1.4, ease: 'expo.out' }, '<0.15');
});

/* ---------- Vitrine du hero : transition liquide entre projets ---------- */
function startReel() {
  const reel = $('.reel');
  const names = reel.dataset.names.split('|');
  const cats = reel.dataset.cats.split('|');
  const imgs = reel.dataset.images.split(',');
  const dots = $$('.reel__dots i');
  const item = gl && gl.get(reel);
  let i = 0;
  const DUR = 4.2;

  const fill = () => {
    dots.forEach((d, k) => d.style.setProperty('--p', k < i ? 1 : 0));
    gsap.fromTo(dots[i], { '--p': 0 }, { '--p': 1, duration: DUR, ease: 'none' });
  };
  const go = () => {
    const next = (i + 1) % names.length;
    if (item) {
      const t = reel._textures;
      item.u.uTex2.value = t[next]; item.u.uImg2.value.set(t[next].image.width, t[next].image.height);
      gsap.fromTo(item.u.uProgress, { value: 0 }, {
        value: 1, duration: 1.6, ease: 'power2.inOut',
        onComplete: () => {
          item.u.uTex1.value = t[next]; item.u.uImg1.value.copy(item.u.uImg2.value); item.u.uProgress.value = 0;
        }
      });
    } else {
      $('.reel__fallback').src = imgs[next];
    }
    i = next;
    const name = $('.js-reel-name'), cat = $('.js-reel-cat');
    setTimeout(() => { scramble(name, names[i]); scramble(cat, cats[i]); $('.js-reel-i').textContent = String(i + 1).padStart(2, '0'); }, 350);
    sound.blip(520 + i * 60, 0.03);
    fill();
  };
  fill();
  if (reduce) return;
  let timer = setInterval(go, DUR * 1000);
  // Pause quand la vitrine n'est pas visible
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting) timer = setInterval(go, DUR * 1000);
  }).observe(reel);
  reel.addEventListener('click', () => { clearInterval(timer); go(); timer = setInterval(go, DUR * 1000); });
}

/* ---------- Ambiances de section ---------- */
const applyTheme = (name, instant) => {
  const t = THEMES[name]; if (!t) return;
  gsap.to(root, { ...t, duration: instant ? 0 : 0.8, ease: 'power2.out', overwrite: 'auto' });
  const meta = $('meta[name="theme-color"]'); meta && meta.setAttribute('content', t['--bg']);
};
$$('[data-theme]').forEach((sec) => {
  ScrollTrigger.create({
    trigger: sec, start: 'top 50%', end: 'bottom 50%',
    onEnter: () => applyTheme(sec.dataset.theme), onEnterBack: () => applyTheme(sec.dataset.theme)
  });
});
applyTheme('blue', true);

/* ---------- Lien actif dans la navigation ---------- */
$$('.hdr__nav a').forEach((a) => {
  const sec = $(a.getAttribute('href'));
  sec && ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => a.classList.toggle('is-current', s.isActive) });
});

if (!reduce) {
  gsap.to('.hero__title', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* Déclaration mot à mot */
  $$('[data-words]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, k) => {
      const s = document.createElement('span'); s.className = 'w'; s.textContent = w; el.appendChild(s);
      if (k < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
    gsap.fromTo($$('.w', el), { opacity: 0.18 }, {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 50%', scrub: true }
    });
  });

  /* Chiffres qui comptent */
  $$('.fact b').forEach((b) => {
    const m = b.textContent.match(/^(\d+)(.*)$/); if (!m) return;
    const o = { v: 0 };
    gsap.to(o, { v: +m[1], duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: b, start: 'top 90%' }, onUpdate: () => (b.textContent = Math.round(o.v) + m[2]) });
  });

  /* Bandes : défilement infini qui accélère avec le scroll */
  const b1 = gsap.to('.band--1 .band__track', { xPercent: -50, duration: 32, ease: 'none', repeat: -1 });
  const b2 = gsap.fromTo('.band--2 .band__track', { xPercent: -50 }, { xPercent: 0, duration: 36, ease: 'none', repeat: -1 });
  ScrollTrigger.create({
    onUpdate: (self) => {
      const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 300, 6);
      gsap.to([b1, b2], { timeScale: boost * self.direction, duration: 0.4, overwrite: true });
    }
  });

  /* Titres et blocs qui apparaissent */
  $$('.h2, .cta__title, .statement__text').forEach((h) => {
    gsap.from(h, { y: 50, autoAlpha: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
  });
  $$('.label, .guarantees li, .compare__row, .faq details, .case__info, .fact, .work__intro').forEach((el) => {
    gsap.from(el, { y: 24, autoAlpha: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } });
  });
  gsap.from('.offer', { y: 70, autoAlpha: 0, duration: 1.3, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.offers__grid', start: 'top 82%' } });
  gsap.from('.cta__form', { y: 50, autoAlpha: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.cta__form', start: 'top 90%' } });

  /* Projets : apparition en pixels (shader) + légère parallaxe */
  $$('.case').forEach((c) => {
    const media = $('.case__media', c);
    ScrollTrigger.create({
      trigger: media, start: 'top 88%', once: true,
      onEnter: async () => {
        await glPromise;
        const it = gl && gl.get(media);
        if (it) gsap.to(it.u.uReveal, { value: 1, duration: 1.6, ease: 'power2.out' });
        else gsap.from(media, { autoAlpha: 0, y: 40, duration: 1.2, ease: 'expo.out' });
      }
    });
    const speed = parseFloat(c.dataset.speed || 0);
    if (speed && innerWidth > 760) gsap.to(c, { yPercent: speed * 100, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* Services : la carte précédente recule */
  const cards = innerWidth > 860 ? $$('.stack__card') : [];
  cards.forEach((card, k) => {
    const next = cards[k + 1]; if (!next) return;
    gsap.to(card, { scale: 0.92 + k * 0.015, ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 25%', scrub: true } });
  });

  gsap.from('.footer__word', { yPercent: 35, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}

/* ---------- Méthode pilotée par le scroll ---------- */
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
    steps.forEach((s, k) => s.classList.toggle('is-active', k === idx));
    digits.style.transform = `translateY(${-idx * 100 / steps.length}%)`;
    sound.blip(440 + idx * 110);
  }
});

/* ---------- Barre de progression + en-tête qui se cache ---------- */
let lastY = 0;
ScrollTrigger.create({
  start: 0, end: 'max',
  onUpdate: (self) => {
    gsap.set('.progress span', { scaleX: self.progress });
    const y = self.scroll();
    $('.hdr').classList.toggle('is-hidden', y > lastY + 2 && y > 500 && !root.classList.contains('menu-open'));
    if (y < lastY - 2) $('.hdr').classList.remove('is-hidden');
    lastY = y;
  }
});

/* ---------- Curseur, aimants, cartes en relief ---------- */
if (finePointer) {
  const cur = $('.cursor');
  const label = $('.cursor__label');
  const dx = gsap.quickTo('.cursor__dot', 'x', { duration: 0.06 }), dy = gsap.quickTo('.cursor__dot', 'y', { duration: 0.06 });
  const rx = gsap.quickTo('.cursor__ring', 'x', { duration: 0.4, ease: 'power3' }), ry = gsap.quickTo('.cursor__ring', 'y', { duration: 0.4, ease: 'power3' });
  window.addEventListener('pointermove', (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
  window.addEventListener('pointerdown', () => cur.classList.add('is-down'));
  window.addEventListener('pointerup', () => cur.classList.remove('is-down'));

  $$('[data-hover], a, button, summary, .pills label').forEach((el) => {
    el.addEventListener('pointerenter', () => {
      const text = el.dataset.hover;
      if (text) { label.textContent = text; cur.classList.add('is-label'); } else cur.classList.add('is-hover');
      sound.blip(text ? 660 : 1320, 0.025);
    });
    el.addEventListener('pointerleave', () => cur.classList.remove('is-hover', 'is-label'));
  });

  $$('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.6, ease: 'power3.out' });
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.35)' }));
  });

  $$('.tilt').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      gsap.to(card, { rotateY: (px - 0.5) * 10, rotateX: (0.5 - py) * 10, duration: 0.6, ease: 'power3.out' });
      card.style.setProperty('--gx', `${px * 100}%`); card.style.setProperty('--gy', `${py * 100}%`);
    });
    card.addEventListener('pointerleave', () => gsap.to(card, { rotateY: 0, rotateX: 0, duration: 1.2, ease: 'elastic.out(1, 0.4)' }));
  });
}

/* ---------- FAQ : ouverture animée ---------- */
$$('.faq details').forEach((d) => {
  const sum = $('summary', d), body = $('.faq__a', d);
  sum.addEventListener('click', (e) => {
    if (reduce) return;
    e.preventDefault();
    if (d.open) {
      gsap.to(body, { height: 0, duration: 0.5, ease: 'power3.inOut', onComplete: () => { d.open = false; body.style.height = ''; } });
    } else {
      d.open = true;
      gsap.fromTo(body, { height: 0 }, { height: 'auto', duration: 0.7, ease: 'expo.out' });
    }
  });
});

/* ---------- Formulaire ---------- */
$('.cta__form').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.currentTarget, status = $('.cta__status');
  $$('.field', form).forEach((f) => f.classList.remove('is-invalid'));
  const bad = [...form.querySelectorAll('input[required], textarea[required]')].filter((i) => !i.checkValidity());
  if (bad.length) {
    bad.forEach((i) => i.closest('.field').classList.add('is-invalid'));
    status.textContent = bad[0].type === 'email' && bad[0].value ? 'Cette adresse email ne semble pas valide.' : 'Il manque votre nom, votre email ou quelques mots sur le projet.';
    bad[0].focus();
    gsap.fromTo(form, { x: -8 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' });
    return;
  }
  const f = new FormData(form);
  const body = `Nom : ${f.get('name')}\nEmail : ${f.get('email')}\nProjet : ${f.get('type')}\nBudget : ${f.get('budget')}\n\n${f.get('message')}`;
  const btn = form.querySelector('button[type=submit]'); btn.disabled = true; status.textContent = 'Envoi en cours…';
  window.STUDIO_SEND({ Nom: f.get('name'), Email: f.get('email'), Projet: f.get('type'), Budget: f.get('budget'), Message: f.get('message') })
    .then((how) => { status.textContent = how === 'sent' ? 'Merci ! Votre message est bien parti, réponse sous 48 h.' : `Votre logiciel mail va s'ouvrir avec le message prêt. Sinon, écrivez à ${CONTACT_EMAIL}.`; if (how === 'sent') form.reset(); })
    .catch(() => { status.textContent = `L'envoi n'a pas abouti. Écrivez directement à ${CONTACT_EMAIL}.`; })
    .finally(() => { btn.disabled = false; });
});
