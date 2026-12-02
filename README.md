# Je-ne-sais-pas — Studio Tinti

Site vitrine d'un studio de création web : préchargeur animé, fond WebGL qui réagit à la souris,
défilement fluide, défilement horizontal des projets, curseur personnalisé, boutons magnétiques.

## Voir le site en local

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000

## À personnaliser

- **Email de contact** : `js/main.js` (`CONTACT_EMAIL`) et le pied de page de `index.html`
- **Nom du studio, textes, prix** : `index.html`
- **Couleurs et polices** : variables en haut de `css/style.css`
- **Projets** : les 4 cartes sont des concepts, à remplacer par de vrais projets

## Structure

- `index.html` — contenu
- `css/style.css` — styles
- `js/main.js` — animations et shader WebGL
- `js/vendor/` — GSAP 3.12.5 et Lenis 1.1.13
