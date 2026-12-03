// Dans l'île 3D, le site est affiché avec ?embed : on masque le bandeau du studio.
(() => {
  const q = new URLSearchParams(location.search);
  if (q.has('embed')) document.documentElement.classList.add('embed');
  const back = document.querySelector('.cb-back');
  if (back && q.get('from') === 'site') back.href = '../site.html#travaux';
  // petit utilitaire : message éphémère
  window.conceptToast = (msg) => {
    let t = document.querySelector('.c-toast');
    if (!t) { t = document.createElement('div'); t.className = 'c-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t);
      Object.assign(t.style, { position: 'fixed', left: '50%', bottom: '24px', transform: 'translateX(-50%)', padding: '12px 18px', borderRadius: '999px', background: '#111', color: '#fff', font: '500 14px system-ui', zIndex: 2000, transition: 'opacity .3s', opacity: 0 }); }
    t.textContent = msg; t.style.opacity = 1; clearTimeout(t._h); t._h = setTimeout(() => (t.style.opacity = 0), 2400);
  };
})();
