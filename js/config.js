/* ==========================================================
   RÉGLAGES DU SITE — c'est le seul fichier à modifier pour
   mettre vos vraies informations. Elles s'appliquent partout :
   l'île 3D, la version classique et les sites concepts.
   ========================================================== */
window.STUDIO_CONFIG = {
  // Nom du studio, tel qu'il s'affiche partout
  name: 'Tintix Studios',
  // Adresse email de contact
  email: 'contact@votre-domaine.fr',
  // Ville affichée (et fuseau horaire de l'horloge)
  city: 'Paris',
  timeZone: 'Europe/Paris',
  // Adresse du site une fois en ligne (sert au référencement et aux aperçus de partage)
  siteUrl: 'https://martin-tinti.github.io/Je-ne-sais-pas',

  // Envoi réel du formulaire de contact (gratuit) :
  //   1. créez une clé sur https://web3forms.com (il suffit de votre email)
  //   2. collez-la ci-dessous. Sans clé, le formulaire ouvre le logiciel mail.
  web3formsKey: '',

  // Réseaux sociaux : collez l'adresse de votre profil. Vide = le lien est masqué.
  social: { instagram: '', linkedin: '' },

  // Lien de prise de rendez-vous (Calendly, Cal.com, Google Agenda…). Vide = renvoie vers le contact.
  bookingUrl: '',

  // Mentions légales (obligatoires en France pour un site professionnel)
  legal: {
    owner: 'Prénom Nom',                                  // vous, ou le nom de votre société
    status: 'Entrepreneur individuel (micro-entreprise)', // ou SASU, EURL…
    siret: '000 000 000 00000',
    address: 'Adresse postale, code postal, ville',
    phone: ''                                             // facultatif
  },

  // Statistiques de visite respectueuses de la vie privée (sans cookie, sans bandeau).
  // Laissez vide pour ne rien mesurer. Plausible : votre domaine. Umami : l'identifiant du site.
  analytics: { plausibleDomain: '', umamiWebsiteId: '', umamiSrc: 'https://cloud.umami.is/script.js' },

  // Prix affichés
  prices: { lancement: 1490, signature: 3900 },

  // Code offert à qui trouve les 5 cristaux cachés dans la forêt
  rewardCode: 'FORET10',
  rewardText: '−10 % sur votre devis',

  // Avis clients affichés dans l'arbre à souhaits de l'île.
  // ⚠️ Ce sont des EXEMPLES : remplacez-les par de vrais avis (ou laissez la liste vide).
  testimonials: [
    { name: 'Exemple — Prénom N.', role: 'Votre client', text: 'Remplacez ce texte par un vrai avis client.', example: true },
    { name: 'Exemple — Prénom N.', role: 'Votre client', text: 'Un deuxième avis à remplacer.', example: true },
    { name: 'Exemple — Prénom N.', role: 'Votre client', text: 'Un troisième avis à remplacer.', example: true }
  ]
};

/* Remplace automatiquement les valeurs par défaut écrites dans les pages */
(() => {
  const c = window.STUDIO_CONFIG;
  const fmt = (n) => n.toLocaleString('fr-FR').replace(/ /g, ' ') + ' €';
  const map = [
    ['Tintix Studios', c.name],
    ['contact@votre-domaine.fr', c.email],
    ['1 490 €', fmt(c.prices.lancement)],
    ['3 900 €', fmt(c.prices.signature)]
  ].filter(([a, b]) => a !== b);
  c.fmtPrice = fmt;
  const socials = () => document.querySelectorAll('[data-social]').forEach((a) => { const u = (c.social || {})[a.dataset.social]; if (u) { a.href = u; a.target = '_blank'; a.rel = 'noopener'; } else a.remove(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', socials); else socials();
  if (!map.length) return;
  const apply = (root) => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) { let t = n.nodeValue; map.forEach(([a, b]) => { t = t.split(a).join(b); }); if (t !== n.nodeValue) n.nodeValue = t; }
    root.querySelectorAll && root.querySelectorAll('a[href^="mailto:"]').forEach((a) => (a.href = 'mailto:' + c.email));
    document.title = map.reduce((t, [a, b]) => t.split(a).join(b), document.title);
  };
  c.apply = apply;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => apply(document.body)); else apply(document.body);
})();

/* Envoi du formulaire : Web3Forms si une clé est réglée, sinon le logiciel mail */
// Statistiques (si configurées)
(() => {
  const a = (window.STUDIO_CONFIG || {}).analytics || {};
  const add = (src, attrs) => { const sc = document.createElement('script'); sc.defer = true; sc.src = src; Object.entries(attrs).forEach(([k, v]) => sc.setAttribute(k, v)); document.head.appendChild(sc); };
  if (a.plausibleDomain) add('https://plausible.io/js/script.js', { 'data-domain': a.plausibleDomain });
  else if (a.umamiWebsiteId) add(a.umamiSrc || 'https://cloud.umami.is/script.js', { 'data-website-id': a.umamiWebsiteId });
})();
window.STUDIO_SEND = async (fields) => {
  const c = window.STUDIO_CONFIG;
  const body = Object.entries(fields).map(([k, v]) => `${k} : ${v}`).join('\n');
  if (c.web3formsKey) {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: c.web3formsKey, subject: `Nouveau projet — ${fields.Nom || ''}`, from_name: c.name, ...fields })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.success === false) throw new Error('envoi');
    return 'sent';
  }
  window.location.href = `mailto:${c.email}?subject=${encodeURIComponent('Nouveau projet — ' + (fields.Nom || ''))}&body=${encodeURIComponent(body)}`;
  return 'mailto';
};
