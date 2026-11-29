# Jazzette : consignes de travail

Appli mobile ludique pour apprendre à lire les grilles de jazz, pour adultes débutants.
Critère de simplicité : un enfant de 8 ans qui sait seulement lire la clé de sol doit tout comprendre.
Projet indépendant de Loops (autre dépôt). Fichiers statiques sans build : `index.html`, `app.js`, `style.css`.

## Décisions déjà prises (ne pas redemander)
- Web app mobile-first (390 px), sans backend, progression en `localStorage`. Stack simple, sans dépendance.
- Apprentissage « tables de multiplication » : courtes séries, répétition. Pas d'écoute d'accords : on joue à l'œil (seule exception : l'écoute du palier 0).
- Design : police Poppins partout (noms de tonalités en 700, interligne -1px), filets fins 1px, carte choisie/illuminée = filet noir 2,5px (plus de halo doré), ☀ ☾ centrés sous le nom, pas de trait vert entre les cartes. Fond `#FAFAF7`, texte `#2B2B33`, majeur ☀ `#FFE9A8`, mineur ☾ `#C9D8F5`, bonne réponse `#CDEBD3`, erreur `#F7D0D0`.
  Cartes arrondies à ombre légère, carte « illuminée » = halo doux. Aucune illustration enfantine ni mascotte dans les jeux.
- Pictos (☀ ☾, boutons) toujours en SVG, jamais en symbole texte (emoji sur Android).
- Notation des tonalités partout (cartes, messages, bilan) : `M` = majeur, `m` = mineur, collé au nom : FaM, Fam, Si♭M, Sol♯m. Pas de « majeur » / « mineur » écrits.
- Textes : français, tutoiement, phrases courtes, peu de texte. Jamais « c'est parti », « manche » ni « objectif » à l'écran.
- Chapitre 5 : 5 cycles, 20 paliers, 4 jeux, dans cet ordre à chaque cycle : Les cousines, Trouve l'armure, Trouve la tonalité, Paires (on commence par les relatives : fa♯ do♯ à la clé = RéM et Sim).
  Palier 0 (une fois, avant le palier 1) : on écoute la même gamme posée sur Do ☀ puis sur La ☾, puis le mot « relatives ». ☀ et ☾ sont mêlés dès le palier 1.
  Paires : 4 cartes à gauche, 4 à droite (toujours une tonalité face à une armure ou à des ♯ ♭ écrits, la tonalité à gauche ou à droite ; majeur et mineur brassés ; pas d’armure face à ♯ ♭ écrits) ; paire juste = les 2 cartes sont remplacées ; solo = 12 paires justes.
  Tonalité : dès le cycle 2, la question est parfois donnée en ♯ ♭ écrits (au lieu de la portée).
  Déroulé : échauffement (dès le cycle 2), tuto (4 tours, sans erreur possible), solo (4 tours, 2 erreurs = palier rejoué).
- Mémoire par famille d'armure (Do ☀ et La ☾ ensemble) : fragile après erreur, solide après 3 réussites du premier coup dont une un autre jour.

## À faire ensuite
Bilan « cercle muet » (fin des cycles 3 et 5), alias Fa♯/Sol♭, chapitres suivants (le II-V-I).

## Règles
- Réponses et textes de l'interface en français.
- Ne jamais committer de clés ni de jetons.
