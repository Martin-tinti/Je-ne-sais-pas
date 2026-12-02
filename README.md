# Je-ne-sais-pas — Studio Tinti

Site d'un studio de création web : vitrine du hero avec transition liquide entre les projets (shader),
photos des projets en WebGL (ondulation et aberration chromatique au survol, courbure selon la vitesse
de scroll, apparition en pixels), fond fluide animé derrière le formulaire, ambiances de couleur au scroll,
cartes de services empilées, méthode pilotée par le scroll, son d'ambiance généré, curseur personnalisé.

## Voir le site en local

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000

## À personnaliser

- **Email de contact** : `CONTACT_EMAIL` dans `js/main.js` (et les liens `mailto:` de `index.html`)
- **Nom du studio, textes, prix, garanties** : `index.html`
- **Couleurs** : `THEMES` en haut de `js/main.js` et variables en haut de `css/style.css`
- **Projets** : les 6 projets sont des concepts ; remplacez images et textes par vos vrais projets

## Structure

- `index.html` — contenu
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
