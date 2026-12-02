# Je-ne-sais-pas — Studio Nuit

Site d'un studio de création web en deux versions :

- **`index.html` — le monde 3D** : on dirige une boule de lumière dans une galerie sombre en cliquant
  ou en touchant le sol (comme sur une carte). Les projets sont des écrans lumineux ; près d'un lieu,
  un bouton « Entrer » ouvre un portail vers la page du lieu (projet, offres, méthode, contact, manifeste).
  Mini-carte, liste des destinations, zoom, rotation de la vue, son d'ambiance.
- **`site.html` — la version classique** : tout le site sur une page, avec shaders sur les photos.

## Voir le site en local

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000

## À personnaliser

- **Nom du studio** (provisoire : « Studio Nuit ») : `STUDIO` dans `js/world.js`, et les textes de `site.html` et `index.html`
- **Email de contact** : `EMAIL` dans `js/world.js`, `CONTACT_EMAIL` dans `js/main.js` et les liens `mailto:` de `site.html`
- **Textes, prix, garanties** : `site.html`, et `PROJECTS` / `pages` dans `js/world.js`
- **Couleurs** : `THEMES` en haut de `js/main.js` et variables en haut de `css/style.css`
- **Projets** : les 6 projets sont des concepts ; remplacez images et textes par vos vrais projets

## Structure

- `index.html`, `css/world.css`, `js/world.js` — le monde 3D
- `site.html` — la version classique
- `css/style.css` — styles
- `js/main.js` — animations, vitrine, son, formulaire
- `js/gl.js` — shaders WebGL synchronisés avec les images de la page
- `js/vendor/` — Three.js 0.160, GSAP 3.12.5, Lenis 1.1.13
- `assets/img/` — photos

## Crédits photos

Photos issues d'[Unsplash](https://unsplash.com), utilisables gratuitement, y compris pour un usage
commercial, selon la [licence Unsplash](https://unsplash.com/license) :

| Fichier | Source |
| --- | --- |
| noctis.jpg | https://images.unsplash.com/photo-1588405748880-12d1d2a59f75 |
| volta.jpg | https://images.unsplash.com/photo-1593941707882-a5bba14938c7 |
| brume.jpg | https://images.unsplash.com/photo-1610701596007-11502861dcfa |
| brume-vase.jpg | https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c |
| orbe.jpg | https://images.unsplash.com/photo-1579621970563-ebec7560ff3e |
| lumen.jpg | https://images.unsplash.com/photo-1566073771259-6a8506099945 |
| ardoise.jpg | https://images.unsplash.com/photo-1517248135467-4c7edcad34c4 |
| forme.jpg | https://images.unsplash.com/photo-1600585154340-be6161a56a0c |
