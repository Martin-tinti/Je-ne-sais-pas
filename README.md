# Je-ne-sais-pas — Studio Nuit

Site d'un studio de création web en deux versions :

- **`index.html` — la forêt enchantée** : une île flottante couverte d'une forêt magique la nuit.
  On guide un feu follet (vraie physique) : clic / toucher pour s'y rendre, flèches ou ZQSD, Espace pour sauter.
  Arbres tordus au feuillage bordé de lumière, champignons bioluminescents, herbe aux pointes lumineuses,
  brume qui s'écarte devant le feu follet, étang étoilé, rayons de lune, aurore, pierres à runes qui
  s'éveillent à son approche. Les projets sont des arches de pierre où l'image flotte comme un voile ;
  les traverser en roulant (ou appuyer sur « Entrer ») ouvre un vortex vers leur page. Chaque lieu est
  entouré d'un cercle de fées.
- **`projets/` — six sites concepts complets** (Noctis, Volta, Atelier Brume, Orbe, Maison Lumen, Ardoise),
  chacun avec sa propre identité et des fonctions qui marchent (panier, configurateur, simulateurs,
  réservation). Ils s'ouvrent depuis l'île et depuis la version classique.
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

- `index.html`, `css/world.css`, `js/world.js` — l'île 3D
- `assets/3d/`, `assets/hdr/` — modèles et éclairage 3D
- `site.html` — la version classique
- `css/style.css` — styles
- `js/main.js` — animations, vitrine, son, formulaire
- `js/gl.js` — shaders WebGL synchronisés avec les images de la page
- `js/vendor/` — Three.js 0.160 (+ chargeurs et post-traitement), cannon-es 0.20 (physique), GSAP 3.12.5, Lenis 1.1.13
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
| brume-plats.jpg | https://images.unsplash.com/photo-1578749556568-bc2c40e68b61 |
| brume-vases.jpg | https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261 |
| orbe-carte.jpg | https://images.unsplash.com/photo-1563013544-824ae1b704d3 |
| orbe-ecran.jpg | https://images.unsplash.com/photo-1551288049-bebda4e38f71 |
| ardoise-cafe.jpg | https://images.unsplash.com/photo-1495474472287-4d71bcdd2085 |

## Crédits 3D

Modèles 3D et éclairage HDRI : [Poly Haven](https://polyhaven.com), licence
[CC0](https://polyhaven.com/license) (domaine public, usage commercial libre). Les rochers sont affichés dans une matière de pierre à runes.

Modèle : namaqualand_boulder_02. HDRI : kloppenheim_07_puresky. Arbres, champignons et effets : générés par le code.
