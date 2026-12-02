/* ==========================================================
   Studio Tinti — interactions
   ========================================================== */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = typeof window.gsap !== 'undefined';

  /* ---------- Petites choses utiles ---------- */
  document.querySelector('.js-year').textContent = new Date().getFullYear();

  const clock = document.querySelector('.js-clock');
  const tick = () => {
    clock.textContent = new Intl.DateTimeFormat('fr-FR', {
      hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris'
    }).format(new Date());
  };
  tick(); setInterval(tick, 10000);

  // Formulaire : ouvre le logiciel mail avec le message pré-rempli
  // ➜ Remplacez l'adresse ci-dessous par la vôtre (et dans index.html, pied de page).
  const CONTACT_EMAIL = 'contact@votre-domaine.fr';
  document.querySelector('.contact__form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const subject = `Nouveau projet — ${f.get('name')}`;
    const body = `Nom : ${f.get('name')}\nEmail : ${f.get('email')}\nBudget : ${f.get('budget')}\n\n${f.get('message')}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  /* ---------- Fond WebGL du hero ---------- */
  initHeroGL();

  // Sans GSAP (CDN bloqué), on affiche simplement tout.
  if (!hasGsap) {
    document.querySelector('.loader').remove();
    document.body.classList.remove('is-loading');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Défilement fluide ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();

    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        const target = id === '#top' ? 0 : document.querySelector(id);
        if (target === null) return;
        e.preventDefault();
        lenis.scrollTo(target, { duration: 1.6, offset: 0 });
      });
    });
  }

  /* ---------- Préchargeur + entrée du hero ---------- */
  const count = document.querySelector('.loader__count');
  const progress = { v: 0 };
  gsap.set('.hero__title .line > span, .hero__kicker .line > span', { yPercent: 115 });
  gsap.set('.hero__meta > *, .nav', { autoAlpha: 0, y: 20 });

  gsap.timeline({
    onComplete: () => {
      document.body.classList.remove('is-loading');
      document.querySelector('.loader').remove();
      lenis && lenis.start();
      ScrollTrigger.refresh();
    }
  })
    .to(progress, {
      v: 100, duration: reduce ? 0.3 : 2, ease: 'power3.inOut',
      onUpdate: () => { count.textContent = String(Math.round(progress.v)).padStart(3, '0'); }
    })
    .to('.loader__bar span', { scaleX: 1, duration: reduce ? 0.3 : 2, ease: 'power3.inOut' }, 0)
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '+=0.15')
    .to('.hero__kicker .line > span', { yPercent: 0, duration: 1, ease: 'expo.out' }, '-=0.5')
    .to('.hero__title .line > span', { yPercent: 0, duration: 1.4, stagger: 0.09, ease: 'expo.out' }, '<0.05')
    .to('.hero__meta > *, .nav', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08, ease: 'power3.out' }, '-=1');

  if (reduce) return; // pas d'animations de scroll pour les personnes qui préfèrent moins de mouvement

  /* ---------- Hero : parallaxe à la sortie ---------- */
  gsap.to('.hero__inner', {
    yPercent: 25, opacity: 0.2, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });

  /* ---------- Marquee qui réagit au scroll ---------- */
  const marquee = gsap.to('.marquee__track', { xPercent: -50, duration: 22, ease: 'none', repeat: -1 });
  let skewTo = gsap.quickTo('.marquee__track', 'skewX', { duration: 0.4, ease: 'power3' });
  ScrollTrigger.create({
    onUpdate: (self) => {
      const v = self.getVelocity();
      gsap.to(marquee, { timeScale: self.direction * Math.min(4, 1 + Math.abs(v) / 400), duration: 0.3, overwrite: true });
      skewTo(gsap.utils.clamp(-12, 12, v / -150));
    }
  });
  ScrollTrigger.addEventListener('scrollEnd', () => skewTo(0));

  /* ---------- Titres en lignes ---------- */
  document.querySelectorAll('.split').forEach((el) => {
    gsap.from(el.querySelectorAll('.line > span'), {
      yPercent: 115, duration: 1.3, stagger: 0.1, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 85%' }
    });
  });

  /* ---------- Apparitions ---------- */
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 60, autoAlpha: 0, duration: 1.2, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 90%' }
    });
  });

  /* ---------- Manifeste mot à mot ---------- */
  document.querySelectorAll('[data-words]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, i) => {
      const s = document.createElement('span');
      s.className = 'w';
      s.textContent = w;
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
    gsap.fromTo(el.querySelectorAll('.w'), { opacity: 0.12 }, {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 50%', scrub: true }
    });
  });

  /* ---------- Compteurs ---------- */
  document.querySelectorAll('[data-count]').forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, {
      v: +el.dataset.count, duration: 2, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%' },
      onUpdate: () => { el.textContent = Math.round(o.v); }
    });
  });

  /* ---------- Projets : défilement horizontal ---------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const track = document.querySelector('.work__track');
    const dist = () => track.scrollWidth - window.innerWidth;
    const tween = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '.work', pin: true, scrub: 1,
        end: () => '+=' + dist(), invalidateOnRefresh: true
      }
    });
    gsap.utils.toArray('.card__word').forEach((w) => {
      gsap.fromTo(w, { xPercent: 30 }, {
        xPercent: -30, ease: 'none',
        scrollTrigger: { trigger: w.closest('.card'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true }
      });
    });
  });

  /* ---------- Curseur ---------- */
  if (finePointer) {
    const cursor = document.querySelector('.cursor');
    const label = cursor.querySelector('.cursor__label');
    const xTo = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3' });
    window.addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); });

    document.querySelectorAll('[data-cursor]').forEach((el) => {
      const text = el.dataset.cursor;
      el.addEventListener('pointerenter', () => {
        if (text) { label.textContent = text; cursor.classList.add('is-label'); }
        else cursor.classList.add('is-hover');
      });
      el.addEventListener('pointerleave', () => cursor.classList.remove('is-hover', 'is-label'));
    });

    /* Boutons magnétiques */
    document.querySelectorAll('.magnetic').forEach((el) => {
      const inner = el.querySelector('span');
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        gsap.to(el, { x: x * 0.35, y: y * 0.35, duration: 0.6, ease: 'power3.out' });
        inner && gsap.to(inner, { x: x * 0.15, y: y * 0.15, duration: 0.6, ease: 'power3.out' });
      });
      el.addEventListener('pointerleave', () => {
        gsap.to([el, inner], { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.35)' });
      });
    });
  }

  /* ==========================================================
     Shader du hero : fluide organique qui réagit à la souris
     ========================================================== */
  function initHeroGL() {
    const canvas = document.querySelector('.hero__gl');
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) { canvas.classList.add('is-fallback'); return; }

    const vert = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
    const frag = `
      precision highp float;
      uniform vec2 r; uniform float t; uniform vec2 m;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){
        vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
        return mix(mix(h(i), h(i+vec2(1,0)), u.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), u.x), u.y);
      }
      float fbm(vec2 p){
        float v = 0.0, a = 0.5; mat2 R = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 5; i++){ v += a*n(p); p = R*p*2.0; a *= 0.5; }
        return v;
      }
      void main(){
        vec2 uv = (gl_FragCoord.xy - 0.5*r) / r.y;
        vec2 mm = (m - 0.5*r) / r.y;
        float d = length(uv - mm);
        vec2 q = vec2(fbm(uv*1.5 + t*0.05), fbm(uv*1.5 + vec2(5.2, 1.3) - t*0.04));
        vec2 w = uv*1.3 + 2.2*q + (uv - mm) * 0.9 * exp(-d*2.5);
        float f = fbm(w + t*0.03);
        vec3 col = vec3(0.043, 0.043, 0.047);
        col = mix(col, vec3(0.30, 0.06, 0.02), smoothstep(0.35, 0.65, f));
        col = mix(col, vec3(1.0, 0.30, 0.12), smoothstep(0.55, 0.85, f));
        col = mix(col, vec3(0.93, 0.91, 0.88), smoothstep(0.80, 1.05, f + q.x*0.25) * 0.7);
        col += vec3(1.0, 0.35, 0.15) * 0.12 * exp(-d*4.0);
        col *= 0.55 + 0.45*smoothstep(1.5, 0.1, length(uv - vec2(0.3, 0.1)));
        col += (h(gl_FragCoord.xy + fract(t)) - 0.5) * 0.035;
        gl_FragColor = vec4(col, 1.0);
      }`;

    const sh = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
      return s;
    };
    const vs = sh(gl.VERTEX_SHADER, vert), fs = sh(gl.FRAGMENT_SHADER, frag);
    if (!vs || !fs) { canvas.classList.add('is-fallback'); return; }
    const prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog); gl.useProgram(prog);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uR = gl.getUniformLocation(prog, 'r');
    const uT = gl.getUniformLocation(prog, 't');
    const uM = gl.getUniformLocation(prog, 'm');

    const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.6; // rendu allégé, le grain masque la différence
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const resize = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      mouse.tx = mouse.x = canvas.width * 0.7; mouse.ty = mouse.y = canvas.height * 0.55;
    };
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.tx = (e.clientX - rect.left) * scale;
      mouse.ty = (rect.height - (e.clientY - rect.top)) * scale;
    });

    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);

    const start = performance.now();
    const frame = (now) => {
      requestAnimationFrame(frame);
      if (!visible) return;
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      gl.uniform2f(uR, canvas.width, canvas.height);
      gl.uniform1f(uT, reduce ? 10 : (now - start) / 1000);
      gl.uniform2f(uM, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    requestAnimationFrame(frame);
  }
})();
