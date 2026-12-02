# Je-ne-sais-pas — Studio Tinti

Site d'un studio de création web : goutte de chrome liquide en 3D (Three.js) qui accompagne la visite,
ambiances de couleur qui changent au scroll, projets en carrousel 3D, cartes empilées, méthode pilotée
par le scroll, son d'ambiance généré, menu plein écran, curseur personnalisé.

## Voir le site en local

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000

## À personnaliser

- **Email de contact** : `js/main.js` (`CONTACT_EMAIL`) et le pied de page de `index.html`
- **Nom du studio, textes, prix** : `index.html`
- **Couleurs** : `THEMES` en haut de `js/main.js` et variables en haut de `css/style.css`
- **Position de la goutte 3D** : attributs `data-blob="x,y,taille"` sur chaque section de `index.html`
- **Projets** : les 4 cartes sont des concepts, à remplacer par de vrais projets

## Structure

- `index.html` — contenu
- `css/style.css` — styles
- `js/main.js` — animations, son, formulaire
- `js/scene.js` — scène 3D (goutte de chrome + poussière)
- `js/vendor/` — Three.js 0.160, GSAP 3.12.5 et Lenis 1.1.13
