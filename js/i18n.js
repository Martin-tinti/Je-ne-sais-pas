/* ==========================================================
   Version anglaise : traduit le site à la volée.
   - ?lang=en ou ?lang=fr dans l'adresse, sinon le choix mémorisé,
     sinon la langue du navigateur (français → FR, autre → EN).
   - Les textes français servent de clés : modifier un texte français
     sans mettre à jour sa traduction le laisse simplement en français.
   - {name}, {email} et {€} sont remplacés par les réglages de js/config.js.
   ========================================================== */
(() => {
  const q = new URLSearchParams(location.search).get('lang');
  let saved = null; try { saved = localStorage.getItem('lang'); } catch (e) { /* stockage indisponible */ }
  const nav = (navigator.language || 'fr').toLowerCase();
  const lang = q === 'en' || q === 'fr' ? q : saved || (nav.startsWith('fr') ? 'fr' : 'en');
  if (q) { try { localStorage.setItem('lang', q); } catch (e) { /* rien */ } }
  const C = window.STUDIO_CONFIG || {};

  const EN = {
    // ---------- Monde : interface
    '{name} — La forêt': '{name} — The forest',
    'Aller à la version classique, sans 3D': 'Go to the classic version, without 3D',
    'Entrer': 'Enter', 'Ouvrir': 'Open',
    'Son': 'Sound', 'Son activé': 'Sound on', 'Son coupé': 'Sound off',
    'Prendre rendez-vous': 'Book a call', 'Mentions légales': 'Legal notice',
    'Version classique': 'Classic version', 'Autre façon de visiter': 'Another way to visit',
    'Tout le site sur une seule page': 'The whole site on a single page',
    'Cristaux': 'Crystals',
    'Cliquez sur le sol pour rouler': 'Click the ground to roll', 'Touchez le sol pour rouler': 'Tap the ground to roll',
    'Approchez-vous d\'une lumière': 'Get close to a light',
    'Appuyez sur « Entrer » ou traversez l’arche': 'Press “Enter” or roll through the arch',
    'Projets': 'Projects', 'Studio': 'Studio', 'Offres': 'Offers', 'Devis': 'Quote', 'Avis': 'Reviews', 'Méthode': 'Process', 'Contact': 'Contact',
    'Retour au monde': 'Back to the world',
    'Studio de création web ·': 'Web design studio ·', 'Studio de création web': 'Web design studio',
    'Un studio web.': 'A web studio.', 'Une forêt': 'A forest', 'à explorer.': 'to explore.',
    'Guidez le feu follet, réveillez les runes et entrez dans les projets.': 'Guide the will-o’-the-wisp, wake the runes and step into the projects.',
    'Entrer dans la forêt': 'Enter the forest',
    "Visiter l'île": 'Visit the island', 'Une île': 'An island', 'Studio de création web': 'Web design studio',
    "Sites sur mesure, identités et expériences 3D, pour les marques qui veulent qu'on se souvienne d'elles.": 'Custom websites, identities and 3D experiences, for brands that want to be remembered.',
    '6 projets · 1 manifeste · des offres claires': '6 projects · 1 manifesto · clear offers', "Avec le son, c'est mieux": "It's better with sound",
    'Vous êtes': 'You are', 'le feu follet.': 'the will-o’-the-wisp.', 'Chaque arche': 'Every arch', 'est un projet.': 'is a project.',
    'Touchez le sol pour rouler jusque-là. Glissez pour tourner la vue.': 'Tap the ground to roll there. Drag to turn the view.',
    'Cliquez sur le sol pour rouler jusque-là, ou utilisez les flèches. Espace pour sauter.': 'Click the ground to roll there, or use the arrow keys. Space to jump.',
    "Approchez-vous d'un lieu pour y entrer. Le menu en bas vous y emmène aussi.": 'Get close to a place to enter it. The menu at the bottom takes you there too.',
    "Passer l'intro": 'Skip intro',
    'Défi': 'Challenge', 'Défi des lueurs': 'Glow challenge', 'Mini-jeu': 'Mini-game', 'Mini-jeu · 45 s': 'Mini-game · 45 s',
    'Jouer': 'Play', 'Rejouer': 'Play again', 'Partager mon score': 'Share my score', 'Partager': 'Share', 'Plus tard': 'Later', 'lueurs': 'glows', 'Pas encore de record': 'No record yet',
    'Nouveau record !': 'New record!', 'Bien joué !': 'Well played!', 'Attrapez les lueurs !': 'Catch the glows!',
    'Attrapez le plus de lueurs possible en 45 secondes.': 'Catch as many glows as you can in 45 seconds.',
    'Attrapez le plus de lueurs possible en 45 secondes. Roulez dessus pour les prendre.': 'Catch as many glows as you can in 45 seconds. Roll over them to take them.', '1 / 2': '1 / 2', '2 / 2': '2 / 2', 'Voir la version classique': 'See the classic version',
    'Chargement…': 'Loading…', 'Votre navigateur ne gère pas la 3D': 'Your browser does not support 3D',
    'Clic / toucher': 'Click / tap', 'se déplacer': 'move', 'Pincer': 'Pinch', 'zoomer': 'zoom',
    'Flèches / ZQSD': 'Arrows / WASD', 'rouler': 'roll', 'Espace': 'Space', 'sauter': 'jump',
    'Glisser': 'Drag', 'tourner la vue': 'turn the view', 'Molette / pincer': 'Wheel / pinch',
    'Les 5 cristaux sont réunis': 'All 5 crystals found', 'La forêt vous remercie.': 'The forest thanks you.',
    'Voici votre code :': 'Here is your code:', 'Copier le code': 'Copy the code', 'Démarrer un projet': 'Start a project',
    'Continuer d\'explorer': 'Keep exploring', '−10 % sur votre devis': '10% off your quote',
    'Code copié': 'Code copied', 'Laboratoire secret découvert !': 'Secret lab discovered!', 'Oups ! Retour sur l\'île': 'Oops! Back to the island',
    'Adresse copiée': 'Address copied', 'Adresse sélectionnée': 'Address selected', 'Adresse sélectionnée, faites Ctrl+C': 'Address selected, press Ctrl+C',
    'Comment visiter': 'How to visit', 'Destinations': 'Destinations', 'Lieu': 'Place', 'Récompense': 'Reward',
    'Monde 3D du studio. Flèches pour rouler, Entrée pour entrer dans un lieu proche. Le menu en bas mène directement à chaque lieu.':
      'The studio’s 3D world. Arrow keys to roll, Enter to step into a nearby place. The menu at the bottom leads straight to each place.',
    'Studio de création de sites web sur mesure. Explorez le studio comme un monde en 3D : projets, offres, méthode et contact.':
      'Bespoke web design studio. Explore the studio as a 3D world: projects, offers, process and contact.',
    '{name} — Un studio web, un monde à explorer': '{name} — A web studio, a world to explore',
    'Sites web sur mesure, immersifs et rapides. Entrez dans le monde.': 'Bespoke, immersive and fast websites. Step into the world.',

    // ---------- Lieux
    'Manifeste': 'Manifesto', 'Le studio': 'The studio', 'Qui je suis et ce que je fais': 'Who I am and what I do',
    'Tarifs': 'Pricing', 'De {€} au projet sur mesure': 'From {€} to fully bespoke',
    'Comment on travaille': 'How we work', '4 étapes, zéro surprise': '4 steps, zero surprises',
    'Réponse sous 48 h, devis gratuit': 'Reply within 48 h, free quote',
    'Autel du devis': 'Quote altar', 'Estimation immédiate': 'Instant estimate', 'Composez votre projet, voyez le prix': 'Build your project, see the price',
    'Arbre à souhaits': 'Wishing tree', 'Avis clients': 'Client reviews', 'Ce que disent ceux qui sont passés par ici': 'What people who came this way say',
    'Laboratoire secret': 'Secret lab', 'Vous l\'avez trouvé': 'You found it', 'Les expériences du studio': 'The studio’s experiments',
    'Lancement': 'Launch', 'Signature': 'Signature', 'Sur devis': 'On quote', 'Immersif': 'Immersive',
    'Écoute': 'Listening', 'Maquettes': 'Mockups', 'Code': 'Code',

    // ---------- Projets
    'Maison de parfum': 'Perfume house', 'Mobilité électrique': 'Electric mobility', 'Céramiste': 'Ceramicist', 'Fintech': 'Fintech',
    'Hôtel & spa': 'Hotel & spa', 'Restaurant': 'Restaurant',
    'Site de marque': 'Brand website', 'Expérience 3D': '3D experience', 'Boutique en ligne': 'Online shop', 'Landing page': 'Landing page',
    'Site de réservation': 'Booking website', 'Réservation en ligne': 'Online booking',
    'Le concept': 'The concept', 'Je veux un site comme ça ↗': 'I want a site like this ↗', 'Ouvrir le site dans un nouvel onglet ↗': 'Open the site in a new tab ↗',
    'Le défi.': 'The challenge.', 'L\'idée.': 'The idea.',
    'Une maison de parfum confidentielle qui voulait faire ressentir ses fragrances avant même qu\'on les sente.': 'A confidential perfume house that wanted people to feel its fragrances before even smelling them.',
    'Vendre une émotion invisible à travers un écran, sans tomber dans les clichés du luxe.': 'Selling an invisible emotion through a screen, without falling into luxury clichés.',
    'Chaque parfum devient une heure du jour : la lumière du site change selon la fragrance explorée.': 'Each perfume becomes a time of day: the site’s light changes with the fragrance you explore.',
    'Lumière qui suit la fragrance choisie': 'Light that follows the chosen fragrance', 'Boutique avec coffret d\'échantillons': 'Shop with a sample box',
    'Histoire de la maison racontée au scroll': 'The house’s story told on scroll', 'Site bilingue français / anglais': 'Bilingual French / English site',
    'Une jeune marque de véhicules électriques qui voulait rendre la recharge aussi désirable que la conduite.': 'A young electric vehicle brand that wanted charging to feel as desirable as driving.',
    'Expliquer l\'autonomie et la recharge sans tableaux techniques indigestes.': 'Explaining range and charging without indigestible spec tables.',
    'Un configurateur où l\'on suit l\'énergie, de la borne jusqu\'aux roues, d\'un seul geste.': 'A configurator where you follow the energy from the charger to the wheels, in one gesture.',
    'Configurateur 3D en temps réel': 'Real-time 3D configurator', 'Calculateur d\'autonomie': 'Range calculator',
    'Réservation d\'essai en 2 clics': 'Test drive booking in 2 clicks', 'Carte des bornes de recharge': 'Charging station map',
    'Une céramiste qui vend des pièces uniques et voulait que sa boutique ait la douceur de son atelier.': 'A ceramicist selling one-of-a-kind pieces who wanted her shop to feel as gentle as her studio.',
    'Montrer la matière et le geste, et vendre des pièces qui n\'existent qu\'en un exemplaire.': 'Showing the material and the gesture, and selling pieces that exist only once.',
    'Des fiches produits qu\'on fait tourner du doigt, comme on tourne un bol entre ses mains.': 'Product pages you spin with a finger, the way you turn a bowl in your hands.',
    'Pièces uniques avec stock en direct': 'Unique pieces with live stock', 'Vues produit à 360°': '360° product views',
    'Journal de l\'atelier': 'Studio journal', 'Paiement sécurisé Stripe': 'Secure Stripe payment',
    'Une application d\'épargne qui voulait inspirer confiance à ceux qui n\'osent pas parler d\'argent.': 'A savings app that wanted to earn the trust of people who don’t dare talk about money.',
    'Rassurer, simplifier, et faire passer à l\'inscription en moins d\'une minute.': 'Reassure, simplify, and get people signed up in under a minute.',
    'Un simulateur : on déplace un curseur et on voit son épargne pousser comme une plante.': 'A simulator: move a slider and watch your savings grow like a plant.',
    'Simulateur d\'épargne animé': 'Animated savings simulator', 'Inscription en 3 étapes': '3-step sign-up',
    'Preuves de sécurité claires': 'Clear security proof', 'Pensé d\'abord pour le mobile': 'Mobile first',
    'Un hôtel de bord de mer qui dépendait des plateformes et voulait des réservations en direct.': 'A seaside hotel that depended on booking platforms and wanted direct bookings.',
    'Donner envie de réserver en direct plutôt que sur les grandes plateformes.': 'Making people want to book direct rather than on the big platforms.',
    'Le site suit la course du soleil : on visite l\'hôtel de l\'aube au crépuscule, chambre par chambre.': 'The site follows the sun: you visit the hotel from dawn to dusk, room by room.',
    'Réservation directe sans commission': 'Commission-free direct booking', 'Visite des chambres en plein écran': 'Full-screen room tours',
    'Séjours et soins du spa': 'Stays and spa treatments', 'Avis des clients mis en avant': 'Guest reviews in the spotlight',
    'Un restaurant de quartier dont la carte change chaque semaine et dont le téléphone sonnait sans arrêt.': 'A neighbourhood restaurant whose menu changes every week and whose phone never stopped ringing.',
    'Faire vivre une carte qui change sans cesse et libérer le téléphone.': 'Bringing an ever-changing menu to life and freeing up the phone.',
    'Une ardoise numérique que le chef met à jour depuis son téléphone, et une réservation en 20 secondes.': 'A digital chalkboard the chef updates from his phone, and booking in 20 seconds.',
    'Carte modifiable par le chef': 'Menu the chef can edit', 'Privatisations et événements': 'Private hire and events', 'Fiche Google optimisée': 'Optimised Google listing',

    // ---------- Pages du monde
    'Des sites qu\'on': 'Websites people', 'visite': 'visit', ', pas qu\'on survole.': ', not just skim.',
    '{name} est un studio indépendant de création web. Je conçois et développe des sites sur mesure qui captent l\'attention, inspirent confiance et transforment vos visiteurs en clients.':
      '{name} is an independent web design studio. I design and build bespoke websites that grab attention, inspire trust and turn your visitors into clients.',
    '3 s': '3 s', '{€}': '{€}', 'pour convaincre un visiteur de rester': 'to convince a visitor to stay',
    'des visites sur mobile abandonnées après 3 s de chargement (Google)': 'of mobile visits abandoned after 3 s of loading (Google)',
    'des visites sur mobile sont abandonnées après 3 s de chargement (Google)': 'of mobile visits are abandoned after 3 s of loading (Google)',
    'sur mesure : aucun template, aucun site identique au vôtre': 'bespoke: no templates, no site identical to yours',
    '2 à 4 semaines': '2 to 4 weeks', '6 à 10 semaines': '6 to 10 weeks', '4 à 8 semaines': '4 to 8 weeks', '1 à 3 semaines': '1 to 3 weeks',
    'Site vitrine & landing page': 'Showcase site & landing page',
    'Un message clair et un parcours qui mène à l\'action : contact, devis, réservation.': 'A clear message and a journey that leads to action: contact, quote, booking.',
    'Expérience immersive': 'Immersive experience', '3D, shaders, monde à explorer comme celui-ci : le site dont on parle.': '3D, shaders, a world to explore like this one: the site people talk about.',
    'E-commerce': 'E-commerce', 'Des fiches produits qui donnent envie et un paiement fluide et sécurisé.': 'Product pages that make people want to buy, and smooth, secure checkout.',
    'Identité & direction artistique': 'Identity & art direction', 'Logo, couleurs, typographies : une marque cohérente partout.': 'Logo, colours, typefaces: a consistent brand everywhere.',
    'Voir les projets': 'See the projects', 'Me contacter': 'Contact me',
    'Un investissement, pas une': 'An investment, not an', 'Un investissement,': 'An investment,', 'pas une': 'not an', 'dépense': 'expense',
    'à partir de': 'from', 'Une landing page qui présente votre offre et déclenche des demandes.': 'A landing page that presents your offer and brings in enquiries.',
    '1 page sur mesure': '1 bespoke page', 'Animations soignées': 'Polished animations', 'Responsive & SEO de base': 'Responsive & basic SEO',
    'Livrée en 2 semaines': 'Delivered in 2 weeks', 'Choisir Lancement': 'Choose Launch',
    'Signature · le plus choisi': 'Signature · most popular', 'Le plus choisi': 'Most popular',
    'Le site complet qui installe votre marque comme une référence.': 'The complete site that establishes your brand as a reference.',
    'Jusqu\'à 6 pages': 'Up to 6 pages', 'Direction artistique complète': 'Full art direction', 'Motion design & micro-interactions': 'Motion design & micro-interactions',
    'Contenu modifiable par vous': 'Content you can edit', 'Choisir Signature': 'Choose Signature', 'projet dédié': 'dedicated project',
    'Un monde 3D comme celui-ci, pensé pour votre marque.': 'A 3D world like this one, designed for your brand.',
    'Concept créatif dédié': 'Dedicated creative concept', '3D & shaders temps réel': 'Real-time 3D & shaders', 'Sound design en option': 'Optional sound design',
    'Pensé pour Awwwards': 'Built for Awwwards', 'En parler': 'Let’s talk',
    'Paiement en 3 fois': 'Pay in 3 instalments', 'Sans frais, étalé sur le projet': 'Interest-free, spread over the project',
    'Maquettes validées': 'Approved mockups', 'Rien n\'est codé sans votre accord': 'Nothing is coded without your approval',
    'Formation incluse': 'Training included', 'Vous gérez votre site seul': 'You run your site on your own',
    '30 jours de support': '30 days of support', 'Après la mise en ligne': 'After launch',
    'Quatre étapes,': 'Four steps,', 'zéro': 'zero', 'surprise.': 'surprises.',
    'Semaine 1': 'Week 1', 'Semaines 1 à 3': 'Weeks 1 to 3', 'Semaines 3 à 6': 'Weeks 3 to 6',
    'Un appel de 45 minutes pour comprendre votre activité, vos clients et vos objectifs. Brief et devis clairs sous 48 h.': 'A 45-minute call to understand your business, your clients and your goals. A clear brief and quote within 48 h.',
    'Direction artistique': 'Art direction', 'Moodboard puis maquettes animées. Vous validez chaque écran avant la moindre ligne de code.': 'A moodboard, then animated mockups. You approve every screen before a single line of code.',
    'Développement': 'Development', 'Code sur mesure, rapide, accessible et optimisé pour Google. Vous suivez l\'avancement sur un lien privé.': 'Bespoke code: fast, accessible and optimised for Google. You follow progress on a private link.',
    'Mise en ligne': 'Launch', 'Lancement & suivi': 'Launch & follow-up',
    'Mise en ligne, formation pour gérer votre contenu, puis 30 jours de support pour tout ajuster.': 'Go-live, training to manage your content, then 30 days of support to fine-tune everything.',
    'Démarrer l\'étape 1': 'Start step 1',
    'Prêt à laisser vos concurrents': 'Ready to leave your competitors', 'derrière vous ?': 'behind?',
    'Décrivez votre projet en quelques mots. Réponse sous 48 h, devis gratuit.': 'Describe your project in a few words. Reply within 48 h, free quote.',
    'Votre nom': 'Your name', 'Votre email': 'Your email', 'Votre projet': 'Your project', 'Site vitrine': 'Showcase site', 'Identité': 'Identity',
    'Budget': 'Budget', '< 2 k€': '< €2k', '2 – 5 k€': '€2–5k', '5 – 10 k€': '€5–10k', '10 k€ +': '€10k +',
    'Parlez-moi de votre projet': 'Tell me about your project', 'Envoyer la demande': 'Send the request', 'Ou écrivez à': 'Or write to',
    'Copier l\'adresse': 'Copy the address',
    'Envoi en cours…': 'Sending…', 'Merci ! Votre message est bien parti, réponse sous 48 h.': 'Thank you! Your message is on its way, reply within 48 h.',
    'Cette adresse email ne semble pas valide.': 'This email address does not look valid.',
    'Il manque votre nom, votre email ou quelques mots sur le projet.': 'Your name, your email or a few words about the project are missing.',
    'Composez votre site,': 'Build your site,', 'voyez le prix.': 'see the price.',
    'Une estimation immédiate et honnête. Le devis final est confirmé après un premier échange gratuit.': 'An instant, honest estimate. The final quote is confirmed after a first free call.',
    'Type de site': 'Type of site', 'Nombre de pages': 'Number of pages', 'Options': 'Options',
    'Rédaction des textes · +{€}': 'Copywriting · +{€}', 'Logo & identité · +{€}': 'Logo & identity · +{€}', 'Version anglaise · +{€}': 'English version · +{€}',
    'Animations avancées · +{€}': 'Advanced animations · +{€}', 'Référencement poussé · +{€}': 'Advanced SEO · +{€}',
    'Délai': 'Timeline', 'Standard': 'Standard', 'Express · +20 %': 'Express · +20%', 'Estimation': 'Estimate', 'Recevoir ce devis': 'Get this quote',
    'Ils sont passés': 'They came', 'par ici.': 'this way.', 'Exemple à remplacer': 'Example to replace',
    '« Remplacez ce texte par un vrai avis client. »': '“Replace this text with a real client review.”',
    '« Un deuxième avis à remplacer. »': '“A second review to replace.”', '« Un troisième avis à remplacer. »': '“A third review to replace.”',
    'Exemple — Prénom N.': 'Example — First name L.', 'Votre client': 'Your client', 'Être le prochain': 'Be the next one',
    'Les premières lanternes s\'allumeront bientôt. Votre projet pourrait être le premier.': 'The first lanterns will light up soon. Your project could be the first.',
    'Bienvenue dans': 'Welcome to', 'l\'atelier.': 'the workshop.',
    'Ici, le studio teste des idées avant de les mettre dans vos sites. Bougez la souris ou le doigt sur les expériences.': 'This is where the studio tests ideas before putting them into your sites. Move your mouse or finger over the experiments.',
    'Nuée': 'Swarm', 'Mille lucioles qui suivent le curseur.': 'A thousand fireflies following the cursor.',
    'Typographie en poussière': 'Dust typography', 'Approchez : les lettres s\'envolent puis se reforment.': 'Come closer: the letters scatter, then re-form.',

    // ---------- Version classique
    '{name} — Sites web sur mesure qui vendent': '{name} — Bespoke websites that sell',
    'Chargement des projets': 'Loading projects', 'Travaux': 'Work', 'Services': 'Services', 'FAQ': 'FAQ', 'Monde 3D': '3D world', 'Menu': 'Menu',
    'Ouvert aux projets — 2027': 'Open for projects — 2027', 'Design · Développement · WebGL': 'Design · Development · WebGL',
    'Des sites web qui': 'Websites that', 'vendent': 'sell', 'votre': 'your', 'savoir-faire.': 'expertise.',
    'Studio indépendant. Je conçois et développe des sites sur mesure qui captent l\'attention, inspirent confiance et transforment vos visiteurs en clients.':
      'Independent studio. I design and build bespoke websites that grab attention, inspire trust and turn your visitors into clients.',
    'Sélection — concepts 2026': 'Selection — 2026 concepts', 'Le constat': 'The reality',
    'Un site qui ressemble à tous les autres vous coûte des clients, chaque jour, sans bruit. Le vôtre doit se remarquer, rassurer en quelques secondes et donner envie d\'acheter.':
      'A site that looks like all the others quietly costs you clients, every single day. Yours has to stand out, reassure within seconds and make people want to buy.',
    'Développement sur mesure': 'Bespoke development', 'WebGL & shaders': 'WebGL & shaders', 'Motion design': 'Motion design', 'SEO technique': 'Technical SEO',
    'rapide': 'fast', 'unique': 'unique', 'mémorable': 'memorable', 'rentable': 'profitable',
    'Travaux — concepts': 'Work — concepts', 'Six marques,': 'Six brands,', 'six': 'six', 'univers': 'worlds',
    'Des explorations créatives pour montrer ce que votre marque pourrait devenir en ligne. Survolez les images.': 'Creative explorations showing what your brand could become online. Hover over the images.',
    'Collections': 'Collections', 'Maison': 'House', 'Boutique': 'Shop', 'Voir le site ↗': 'See the site ↗',
    'Maison de parfum · Site de marque': 'Perfume house · Brand website', 'Concept': 'Concept', 'Modèles': 'Models', 'Recharge': 'Charging', 'Essai': 'Test drive',
    'Mobilité électrique · Expérience 3D': 'Electric mobility · 3D experience', 'Atelier': 'Studio', 'Panier (2)': 'Cart (2)', 'Céramiste · E-commerce': 'Ceramicist · E-commerce',
    'Chambres': 'Rooms', 'Spa': 'Spa', 'Réserver': 'Book', 'Hôtel & spa · Site de réservation': 'Hotel & spa · Booking website',
    'Produit': 'Product', 'Connexion': 'Log in', 'Fintech · Landing page': 'Fintech · Landing page', 'Carte': 'Menu', 'Événements': 'Events',
    'Restaurant · Réservation en ligne': 'Restaurant · Online booking',
    'Tout ce qu\'il faut pour': 'Everything you need to', 'marquer': 'leave', 'les esprits.': 'a lasting impression.',
    '01 — Vitrine': '01 — Showcase', 'Un message clair, une mise en scène soignée et un parcours qui mène à l\'action : prise de contact, devis, réservation.': 'A clear message, careful staging and a journey that leads to action: enquiry, quote, booking.',
    'Stratégie de contenu': 'Content strategy', 'Design sur mesure': 'Bespoke design', 'Formulaires & prise de RDV': 'Forms & booking', 'SEO de base': 'Basic SEO',
    '02 — Immersif': '02 — Immersive', 'Shaders, 3D temps réel, animations au scroll et son. Le type de site que l\'on partage et dont on parle.': 'Shaders, real-time 3D, scroll animations and sound. The kind of site people share and talk about.',
    'Animations au scroll': 'Scroll animations', 'Sound design': 'Sound design', 'Optimisé mobile': 'Mobile-optimised',
    '03 — Boutique': '03 — Shop', 'Des fiches produits qui donnent envie, un tunnel de commande fluide et un paiement sécurisé.': 'Product pages that make people want to buy, a smooth checkout and secure payment.',
    'Shopify ou sur mesure': 'Shopify or bespoke', 'Paiement Stripe': 'Stripe payment', 'Gestion des stocks': 'Stock management', 'Emails de commande': 'Order emails',
    '04 — Marque': '04 — Brand', 'Logo, typographies, couleurs, ton de voix : une marque cohérente du site jusqu\'aux réseaux sociaux.': 'Logo, typefaces, colours, tone of voice: a consistent brand from the site to social media.',
    'Logo & déclinaisons': 'Logo & variations', 'Charte graphique': 'Brand guidelines', 'Templates réseaux': 'Social templates', 'Guide de marque': 'Brand book',
    'Pourquoi le sur mesure': 'Why bespoke', 'Un template vous fait exister.': 'A template makes you exist.', 'Un site sur mesure vous fait': 'A bespoke site gets you', 'choisir': 'chosen',
    'Critère': 'Criterion', 'Template': 'Template', 'Design': 'Design', 'Partagé avec des milliers de sites': 'Shared with thousands of sites', 'Unique, construit autour de votre marque': 'Unique, built around your brand',
    'Vitesse': 'Speed', 'Alourdi par des fonctions inutiles': 'Weighed down by useless features', 'Seulement le code nécessaire': 'Only the code it needs',
    'Conversion': 'Conversion', 'Structure générique': 'Generic structure', 'Parcours pensé pour vos clients': 'A journey designed for your clients',
    'Souvenir': 'Memory', 'Oublié après la visite': 'Forgotten after the visit', 'Une expérience dont on parle': 'An experience people talk about',
    'Accompagnement': 'Support', 'Vous êtes seul': 'You are on your own', 'Formation, support et évolutions': 'Training, support and updates',
    'Faites défiler': 'Scroll',
    'Un appel de 45 minutes pour comprendre votre activité, vos clients et vos objectifs. Vous recevez un brief et un devis clairs sous 48 h.': 'A 45-minute call to understand your business, your clients and your goals. You get a clear brief and quote within 48 h.',
    'Moodboard puis maquettes animées. Vous voyez et validez chaque écran avant la moindre ligne de code.': 'A moodboard, then animated mockups. You see and approve every screen before a single line of code.',
    'Mise en ligne & suivi': 'Launch & follow-up', 'L\'expérience WebGL qui fait parler de vous et vise les prix du web.': 'The WebGL experience that gets you talked about and aims for web awards.',
    'Shaders & 3D temps réel': 'Shaders & real-time 3D', 'Vous gérez votre site en autonomie': 'You run your site independently',
    'Questions fréquentes': 'FAQ', 'Vous vous demandez': 'You may be', 'peut-être': 'wondering',
    'Une autre question ? Écrivez-moi, je réponds sous 48 h.': 'Another question? Write to me, I reply within 48 h.',
    'Combien de temps faut-il pour créer mon site ?': 'How long does it take to build my site?',
    'De 2 semaines pour une landing page à 6–10 semaines pour une expérience immersive. Un planning précis vous est donné avant de commencer.': 'From 2 weeks for a landing page to 6–10 weeks for an immersive experience. You get a precise schedule before we start.',
    'Pourrai-je modifier le contenu moi-même ?': 'Can I edit the content myself?',
    'Oui. Textes, images et articles se gèrent depuis une interface simple, et une formation est incluse dans chaque offre.': 'Yes. Text, images and articles are managed from a simple interface, and training is included in every offer.',
    'Les effets visuels ralentissent-ils le site ?': 'Do the visual effects slow the site down?',
    'Non, s\'ils sont bien construits. Le contenu reste du vrai texte lisible par Google, les effets se chargent après le contenu et une version allégée est servie aux appareils modestes.': 'Not if they are built well. The content stays real text that Google can read, effects load after the content and a lighter version is served to modest devices.',
    'Comment se passe le paiement ?': 'How does payment work?',
    'En trois fois sans frais : 40 % au lancement, 30 % à la validation des maquettes, 30 % à la mise en ligne.': 'In three interest-free instalments: 40% at kick-off, 30% when the mockups are approved, 30% at launch.',
    'Et si le résultat ne me plaît pas ?': 'What if I don’t like the result?',
    'Les maquettes sont validées avec vous avant le développement et ajustées jusqu\'à ce qu\'elles vous ressemblent. Vous ne payez pas pour une surprise.': 'The mockups are approved with you before development and adjusted until they feel like you. You don’t pay for a surprise.',
    'Ou réservez un appel de 20 min ↗': 'Or book a 20-min call ↗', 'Réponse sous 48 h · Devis gratuit': 'Reply within 48 h · Free quote',
    'Écrire': 'Write', 'Suivre': 'Follow', 'Haut de page ↑': 'Back to top ↑',
    'Studio de création de sites web sur mesure : direction artistique, développement, animations et WebGL. Des sites qui impressionnent et qui vendent.': 'Bespoke web design studio: art direction, development, animation and WebGL. Sites that impress and sell.',
    'Direction artistique, développement et animations pour les marques qui veulent se démarquer.': 'Art direction, development and animation for brands that want to stand out.',
    '{name}, retour en haut': '{name}, back to top', 'Navigation principale': 'Main navigation', 'Activer le son d\'ambiance': 'Turn on ambient sound',
    'Aperçu des projets du studio': 'Preview of the studio’s projects',
    'Flacon de parfum ambré dans un rayon de lumière': 'Amber perfume bottle in a ray of light', 'Voiture électrique en charge': 'Electric car charging',
    'Tasses en céramique artisanale': 'Handmade ceramic cups', 'Piscine et terrasse d\'un hôtel au coucher du soleil': 'Hotel pool and terrace at sunset',
    'Jeune pousse sur un tas de pièces de monnaie': 'Young sprout on a pile of coins', 'Salle de restaurant chaleureuse': 'Warm restaurant dining room',
    'Maison d\'architecte éclairée au crépuscule': 'Architect house lit at dusk', 'Vase en céramique blanc sur un socle en marbre': 'White ceramic vase on a marble plinth',
    'Comparatif entre un template et un site sur mesure': 'Comparison between a template and a bespoke site'
  };
  const RULES = [
    [/^Record : (\d+) lueurs?$/, (m) => `Record: ${m[1]} glow${m[1] === '1' ? '' : 's'}`],
    [/^(\d+) lueurs? attrapées? en (\d+) secondes\.$/, (m) => `${m[1]} glow${m[1] === '1' ? '' : 's'} caught in ${m[2]} seconds.`],
    [/^Cristal trouvé ! Encore (\d+) à découvrir$/, (m) => `Crystal found! ${m[1]} left to discover`],
    [/^Environ (\d+) semaines de réalisation$/, (m) => `About ${m[1]} weeks of work`],
    [/^Projet suivant : (.+) →$/, (m) => `Next project: ${m[1]} →`],
    [/^Projet (\d+) · (.+?)( · concept fictif)?$/, (m) => `Project ${m[1]} · ${t(m[2])}${m[3] ? ' · fictional concept' : ''}`],
    [/^Entrer dans (.+)$/, (m) => `Enter ${t(m[1])}`],
    [/^Ouvrir ([A-Z].+)$/, (m) => `Open ${t(m[1])}`],
    [/^Site ([A-Z].+)$/, (m) => `${m[1]} website`],
    [/^Votre logiciel mail va s'ouvrir avec le message prêt\. Sinon, écrivez à (.+)\.$/, (m) => `Your email app will open with the message ready. Otherwise, write to ${m[1]}.`],
    [/^L'envoi n'a pas abouti\. Écrivez directement à (.+)\.$/, (m) => `Sending failed. Please write directly to ${m[1]}.`],
    [/^([\d\s]+) – ([\d\s]+) €$/, (m) => `${eur(m[1])} – ${eur(m[2])}`],
    [/^(.+) ·$/, (m) => (EN_N[norm(m[1])] ? `${t(m[1])} ·` : null)]
  ];
  const norm = (s) => s.replace(/[  ]/g, ' ');
  const eur = (d) => '€' + Number(d.replace(/\s/g, '')).toLocaleString('en-GB');
  const PRICE = /(\d{1,3}(?:\s\d{3})*)\s?€/g;
  const name = C.name || 'Tintix Studios', email = C.email || '';
  // les clés sont normalisées une fois : espaces insécables → espaces
  const EN_N = {}; Object.keys(EN).forEach((k) => (EN_N[norm(k)] = EN[k]));
  const fill = (s, prices) => { let i = 0; return s.split('{name}').join(name).split('{email}').join(email).replace(/\{€\}/g, () => eur(prices[i++] || '0')); };
  function t(src) {
    if (lang !== 'en' || !src) return src;
    const s = norm(src.trim());
    if (!s || (!/[a-zàâçéèêëîïôûùüÿœ]/i.test(s) && !s.includes('€'))) return src;
    const prices = []; const key = s.split(name).join('{name}').split(email || '\u0000').join('{email}').replace(PRICE, (_, d) => { prices.push(d); return '{€}'; });
    let out = EN_N[key] !== undefined ? fill(EN_N[key], prices) : null;
    if (out === null) for (const [re, fn] of RULES) { const m = s.match(re); if (m) { out = fn(m); if (out) break; } }
    if (out === null || out === undefined) return src;
    const lead = src.match(/^\s*/)[0], trail = src.match(/\s*$/)[0];
    return lead + out + trail;
  }
  const ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];
  const doEl = (el) => ATTRS.forEach((a) => { const v = el.getAttribute && el.getAttribute(a); if (v) { const n = t(v); if (n !== v) el.setAttribute(a, n); } });
  const doText = (n) => { const p = n.parentElement; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)) return; const v = n.nodeValue, r = t(v); if (r !== v) n.nodeValue = r; };
  function apply(root) {
    if (lang !== 'en' || !root) return;
    if (C.apply && root.nodeType === 1) C.apply(root);
    if (root.nodeType === 3) { doText(root); return; }
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) doText(n);
    if (root.querySelectorAll) { doEl(root); root.querySelectorAll('[aria-label],[placeholder],[title],[alt]').forEach(doEl); }
  }
  function start() {
    document.documentElement.lang = lang;
    document.querySelectorAll('.js-lang').forEach((b) => { b.textContent = lang === 'en' ? 'FR' : 'EN'; b.setAttribute('aria-label', lang === 'en' ? 'Passer en français' : 'Switch to English'); b.setAttribute('lang', lang === 'en' ? 'fr' : 'en');
      b.addEventListener('click', (e) => { e.preventDefault(); const u = new URL(location.href); u.searchParams.set('lang', lang === 'en' ? 'fr' : 'en'); location.href = u.toString(); }); });
    if (lang !== 'en') return;
    document.title = t(document.title);
    document.querySelectorAll('meta[name="description"], meta[property="og:title"], meta[property="og:description"], meta[name="twitter:title"], meta[name="twitter:description"]').forEach((m) => m.setAttribute('content', t(m.getAttribute('content'))));
    const og = document.querySelector('meta[property="og:locale"]'); if (og) og.setAttribute('content', 'en_GB');
    apply(document.body);
    new MutationObserver((list) => list.forEach((m) => {
      if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doEl(m.target);
      else m.addedNodes.forEach((n) => (n.nodeType === 3 ? doText(n) : n.nodeType === 1 && apply(n)));
    })).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  window.I18N = { lang, t, apply };
  // le script est placé en fin de page : on traduit tout de suite, avant les animations qui découpent les textes
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
