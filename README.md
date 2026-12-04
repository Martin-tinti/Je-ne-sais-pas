# Je-ne-sais-pas — Tintix Studios

Site d'un studio de création web en deux versions :

- **`index.html` — la forêt enchantée** : une île flottante couverte d'une forêt mystique au coucher du soleil
  (ciel indigo et pêche, contre-jour doré sur les feuillages, brume rosée).
  On guide un feu follet (vraie physique) : clic / toucher pour s'y rendre, flèches ou ZQSD, Espace pour sauter.
  Arbres tordus au feuillage bordé de lumière, champignons bioluminescents,
  brume qui s'écarte devant le feu follet, étang étoilé, rayons de soleil dorés, pierres à runes qui
  s'éveillent à son approche. Les projets sont des arches de pierre où l'image flotte comme un voile ;
  les traverser en roulant (ou appuyer sur « Entrer ») ouvre un vortex vers leur page. Chaque lieu est
  entouré d'un cercle de fées. Autour, des îlots flottants boisés.
- **`projets/` — six sites concepts complets** (Noctis, Volta, Atelier Brume, Orbe, Maison Lumen, Ardoise),
  chacun avec sa propre identité et des fonctions qui marchent (panier, configurateur, simulateurs,
  réservation), illustrés de vraies photos libres de droits. Ils s'ouvrent depuis l'île et depuis la version classique.
- **`site.html` — la version classique** : tout le site sur une page, avec shaders sur les photos.

## Voir le site en local

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000

## Le monde en bref

- **Page d'arrivée** : le vrai ciel du couchant, en 3D et en direct, avec l'île qui flotte au loin dans la mer de nuages.
- **Intro** : au clic sur « Visiter l'île », descente dans les nuages en trois temps (le nom du studio écrit en lumière,
  « Vous êtes le feu follet », « Chaque arche est un projet »), avec un bouton « Passer l'intro ».
- **Mini-jeu « Défi des lueurs »** : une pierre au sud de l'île (ou le bouton « Défi » du menu) lance une partie de 45 s ;
  il faut attraper le plus de lueurs possible en roulant dessus. Une flèche indique la lueur, le record est gardé dans le navigateur.
- **Son** : musique originale générée par le code, vent du soir, grillons, oiseaux lointains, souffle du feu follet,
  eau, pierres qui bourdonnent ; tous les effets partagent la même réverbération de clairière.
- **Monde vivant** : cycle crépuscule, rivière lumineuse et cascade, essaim de lucioles, papillons, étoiles filantes.
- **Le jeu** : 5 cristaux cachés sur l'île (compteur en haut, récompense = code promo), un **laboratoire secret**
  caché derrière l'arbre-mère, sons d'interaction (champignons qui tintent, éclaboussures, pierres qui bourdonnent),
  traînée lumineuse derrière le feu follet.
- **Vendre** : l'**Autel du devis** (estimation en direct, envoyée pré-remplie dans le formulaire de contact),
  l'**Arbre à souhaits** (avis clients), bouton **Prendre rendez-vous**.
- **Épuré** : sol lisse, cercles de lumière fins autour des lieux, décor allégé, étiquettes visibles seulement de près.
- **Musique originale** composée et jouée en direct par le code (accords, nappe, cloches, réverbération) : aucun droit à payer.
- **Chargement** : une graine qui germe au rythme du chargement, puis fleurit.
- **Français / anglais** : bouton FR/EN, détection de la langue du navigateur, `?lang=en` dans l'adresse.
- **Accessibilité** : navigation complète au clavier, focus gardé dans les pages ouvertes, lien d'évitement vers la version sans 3D,
  curseur sur mesure uniquement à la souris, animations réduites si le système le demande.

## À personnaliser : un seul fichier, `js/config.js`

Tout ce qui change d'un client à l'autre est réglé là, et s'applique partout (île, version classique, sites concepts) :

| Réglage | Rôle |
| --- | --- |
| `name` | Nom du studio (provisoire : « Tintix Studios ») |
| `email` | Adresse de contact |
| `siteUrl` | Adresse finale du site |
| `prices.lancement`, `prices.signature` | Prix des deux offres ; le devis s'en sert aussi |
| `web3formsKey` | Clé gratuite pour recevoir les messages par email (voir plus bas) |
| `bookingUrl` | Lien de prise de rendez-vous (Calendly, Cal.com…) ; vide = renvoie au formulaire |
| `rewardCode`, `rewardText` | Code offert à qui trouve les 5 cristaux |
| `testimonials` | Avis clients ; retirez `example: true` sur les vrais avis |
| `legal` | Vos informations pour les mentions légales (nom, statut, SIRET, adresse) |
| `analytics` | Statistiques sans cookie : domaine Plausible ou identifiant Umami (vide = aucune mesure) |

### Recevoir les messages du formulaire

1. Créer une clé gratuite sur https://web3forms.com avec votre email.
2. La coller dans `web3formsKey`.

Sans clé, le formulaire ouvre le logiciel mail du visiteur avec le message prêt.

### Avant la mise en ligne

- Le site est réglé pour `martin-tinti.github.io/je-ne-sais-pas` : avec un nom de domaine à vous, remplacez cette adresse dans `index.html`, `site.html`, `sitemap.xml`, `robots.txt` et `js/config.js`
  (balises `canonical`, `og:url`, `og:image`).
- Remplacer les 6 projets concepts par vos vrais projets quand vous en aurez (`PROJECTS` dans `js/world.js`).
- Textes des pages : objet `pages` dans `js/world.js` et `site.html`.
- Remplir `legal` dans `js/config.js` : la page `mentions-legales.html` signale en orange ce qui reste à compléter.
- Traductions anglaises : `js/i18n.js`. Si vous modifiez un texte français, mettez à jour sa traduction
  (sinon il reste simplement en français dans la version anglaise).

## Poids et vitesse

Environ 2 Mo d'images, polices et éclairage au total (contre ~10 Mo auparavant) : photos en WebP, éclairage calculé à partir du ciel (aucun fichier HDR),
galets générés par le code au lieu d'un modèle 3D, polices hébergées sur le site (aucune requête vers Google, conforme RGPD).

## Mettre en ligne gratuitement (GitHub Pages)

Le site est déjà sur la branche `main`. Il reste un seul réglage, à faire une fois :

1. Sur GitHub, dans le dépôt : **Settings → Pages**.
2. **Source : Deploy from a branch**, branche **`main`**, dossier **`/ (root)`**, puis **Save**.
3. Une à deux minutes plus tard, le site est en ligne sur `https://martin-tinti.github.io/je-ne-sais-pas/`.
   Chaque envoi sur `main` le met à jour. Pour un nom de domaine à vous : **Settings → Pages → Custom domain**.

## Raccourcis utiles

- `?q=low` force la qualité basse (vieux ordinateurs) ; la qualité baisse aussi toute seule si ça rame.
- `?debug` expose `window.__island` pour les tests.

## Structure

- `js/config.js` — tous les réglages (nom, email, prix, clés, avis)
- `index.html`, `css/world.css`, `js/world.js` — l'île 3D
- `assets/og.jpg` — image de partage (réseaux sociaux)
- `404.html`, `robots.txt`, `sitemap.xml` — pages et fichiers pour Google
- `assets/fonts/` — polices libres (OFL)
- `js/i18n.js` — version anglaise ; `mentions-legales.html` — mentions légales et confidentialité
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
| noctis.webp | https://images.unsplash.com/photo-1588405748880-12d1d2a59f75 |
| volta.webp | https://images.unsplash.com/photo-1593941707882-a5bba14938c7 |
| brume.webp | https://images.unsplash.com/photo-1610701596007-11502861dcfa |
| brume-vase.webp | https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c |
| orbe.webp | https://images.unsplash.com/photo-1579621970563-ebec7560ff3e |
| lumen.webp | https://images.unsplash.com/photo-1566073771259-6a8506099945 |
| ardoise.webp | https://images.unsplash.com/photo-1517248135467-4c7edcad34c4 |
| forme.webp | https://images.unsplash.com/photo-1600585154340-be6161a56a0c |
| brume-plats.webp | https://images.unsplash.com/photo-1578749556568-bc2c40e68b61 |
| brume-vases.webp | https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261 |
| orbe-carte.webp | https://images.unsplash.com/photo-1563013544-824ae1b704d3 |
| orbe-ecran.webp | https://images.unsplash.com/photo-1551288049-bebda4e38f71 |
| noctis-doree.webp | https://images.unsplash.com/photo-1622618991746-fe6004db3a47 |
| noctis-bleue.webp | https://images.unsplash.com/photo-1615160460367-dcccd27e11ad |
| noctis-minuit.webp | https://images.unsplash.com/photo-1608571423902-eed4a5ad8108 |
| noctis-coffret.webp | https://images.unsplash.com/photo-1615634260167-c8cdede054de |
| noctis-maison.webp | https://images.unsplash.com/photo-1605651202774-7d573fd3f12d |
| brume-bol.webp | https://images.unsplash.com/photo-1610701596061-2ecf227e85b2 |
| brume-tasse.webp | https://images.unsplash.com/photo-1610701596295-4dc5d6289214 |
| brume-vasenuit.webp | https://images.unsplash.com/photo-1581783342308-f792dbdd27c5 |
| brume-coupe.webp | https://images.unsplash.com/photo-1490312278390-ab64016e0aa9 |
| brume-tour.webp | https://images.unsplash.com/photo-1493106641515-6b5631de4bb9 |
| lumen-dune.webp | https://images.unsplash.com/photo-1582719478250-c89cae4dc85b |
| lumen-horizon.webp | https://images.unsplash.com/photo-1584132967334-10e028bd69f7 |
| lumen-phare.webp | https://images.unsplash.com/photo-1596394516093-501ba68a0ba6 |
| lumen-spa.webp | https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2 |
| ardoise-table.webp | https://images.unsplash.com/photo-1414235077428-338989a2e8c0 |
| ardoise-salle.webp | https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c |
| ardoise-plat1.webp | https://images.unsplash.com/photo-1504674900247-0877df9cc836 |
| ardoise-plat2.webp | https://images.unsplash.com/photo-1600891964092-4316c288032e |
| ardoise-plat3.webp | https://images.unsplash.com/photo-1565958011703-44f9829ba187 |
| volta-route.webp | https://images.unsplash.com/photo-1449965408869-eaa3f722e40d |

## Crédits 3D

Aucun modèle 3D ni fichier d'éclairage externe : tout est généré par le code.

Ciel, lumière du couchant, arbres, galets, champignons, effets et musique : générés par le code.

Polices : Geist, Geist Mono, Instrument Serif et celles des sites concepts, licence SIL Open Font License.
