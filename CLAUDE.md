# Jazzette : consignes de travail

Appli mobile ludique pour apprendre à lire les grilles de jazz, pour adultes débutants.
Critère de simplicité : un enfant de 8 ans qui sait seulement lire la clé de sol doit tout comprendre.
Projet indépendant de Loops (autre dépôt). Fichiers statiques sans build : `index.html`, `app.js`, `style.css`.

## Décisions déjà prises (ne pas redemander)
- Web app mobile-first (390 px), sans backend, progression en `localStorage`. Stack simple, sans dépendance.
- Apprentissage « tables de multiplication » : courtes séries, répétition. Pas d'écoute d'accords : on joue à l'œil (seule exception : l'écoute du palier 0).
- Design (direction graphique d'Eva, nov. 2026) : noir et blanc rétro (esprit jazz), Poppins partout, on joue sur les graisses (400 à 800 ; noms de tonalités en 800, interligne -1px). Fond `#FAFAF7`, texte `#2B2B33`.
  Cartes blanches, sans filet, ombre portée légère ; filet noir 2,5px uniquement quand on clique/sélectionne. ☀ `#FFDD55` et ☾ `#9090C3` en SVG à plat, centrés en hauteur, tout à droite de la carte. Toutes les cartes d'un même jeu ont le même format (Duo : 8 cartes de 76px).
  Jeux : nom du jeu en haut à gauche ; l'énoncé est sur fond neutre sans cerclage ; seules les cartes cliquables (réponses) sont blanches avec ombre ; l'ensemble est ferré en bas de l'écran. Clé de sol toute en arrondi.
  Icône de l'appli : fond noir, graphisme blanc et bleu vif ; la note sur la portée est un J écrit comme une croche. Leçons et félicitations en plein écran, centrées en hauteur, avec un petit perso noir en SVG. Bleu `#1F4FE0` en 2e couleur pour les illustrations (félicitations, perte, entre les séries). Bonne réponse `#CDEBD3`, erreur `#F7D0D0`.
- Pictos (☀ ☾, boutons) toujours en SVG, jamais en symbole texte (emoji sur Android).
- Notation des tonalités partout (cartes, messages, bilan) : `M` = majeur, `m` = mineur, collé au nom : FaM, Fam, Si♭M, Sol♯m. Pas de « majeur » / « mineur » écrits.
- Textes : français, tutoiement, phrases courtes, peu de texte. Jamais « c'est parti », « manche » ni « objectif » à l'écran.
- Chapitre 5 : 5 cycles, 20 paliers, 4 jeux, dans cet ordre à chaque cycle : Les cousines, Trouve l'armure, Trouve la tonalité, Duo (on commence par les relatives : fa♯ do♯ à la clé = RéM et Sim).
  Début de chaque cycle : micro-leçon des relatives, puis on écoute 2 nouvelles gammes (☀ puis sa ☾ relative) sur un clavier de piano avec les touches noires toujours visibles. Les micro-leçons sont dans le parcours (cerclées de noir) pour y revenir. ☀ et ☾ sont mêlés dès le palier 1.
  Duo (ex-Paires) : 8 cartes, grandes, picto sous le texte centré, ferrées en bas ; 4 cartes à gauche, 4 à droite (toujours une tonalité face à une armure ou à des ♯ ♭ écrits, la tonalité à gauche ou à droite ; majeur et mineur brassés ; pas d’armure face à ♯ ♭ écrits) ; paire juste = les 2 cartes sont remplacées ; solo = 12 paires justes.
  Tonalité : dès le cycle 2, la question est parfois donnée en ♯ ♭ écrits (au lieu de la portée).
  Déroulé : échauffement (dès le cycle 2), tuto (4 tours, sans erreur possible), solo (4 tours, 2 erreurs = écran « Tu peux le faire ! » avec perso bleu, puis on refait seulement les questions ratées).
- Mémoire par famille d'armure (Do ☀ et La ☾ ensemble) : fragile après erreur, solide après 3 réussites du premier coup dont une un autre jour.

## Chapitre 6 : Les accords (prototype, `ch6.js`)
- Accueil avec sélecteur « Chapitre 5 / Chapitre 6 » (noir plein = chapitre affiché). Progression à part (`jazzette-ch6-v1`).
- Notation anglo-saxonne (C D E F G A B) dans ce chapitre seulement. Tonique = note de la tonalité (cœur, 1er degré) ; fondamentale = « la maison » ; dominante = « la montagne » (5 pas) ; ☀ ou ☾ au milieu ; 7e = « la sensible » (nuage).
- Pictos pleins sans forme colorée autour ; ☀ et ☾ = ceux du chapitre 5. Seule la note de la maison (ou la note demandée) a un contour noir. Couleurs : maison #DBBFEE, ☀ #FFDD55, ☾ #9090C3, montagne #B4E67E, nuage #FFBBD1. Clé de sol du chapitre 5. Jamais d'extra-gras (≤ 700).
- 5 leçons plein écran (tonique, maison, montagne, ☀ ou ☾, 7e), 3 jeux (Trouve la montagne, Écoute l'accord, Les pictos), 4 paliers (le 4e mélange tout). 2 erreurs = « Tu peux le faire ! » puis on refait les ratées.
- À faire : distinguer ☀/☾ autrement qu'à l'oreille (demi-tons ?), F7 / « doux ou tendu », lecture FM7 / F7 / Fm7 en pictos (Duo), accord posé hors tonique.

## À faire ensuite
Bilan « cercle muet » (fin des cycles 3 et 5), alias Fa♯/Sol♭, chapitres suivants (le II-V-I).

## Règles
- Réponses et textes de l'interface en français.
- Ne jamais committer de clés ni de jetons.

- Chapitre 6, palier « Sur les points » : on pose l'accord sur la ligne de demi-pas (tierce, montagne, nuage) ; en G le nuage doux F♯ = le ♯ de la clé. Prototype limité aux tonalités F, C, G ; à étendre (D, A, bémols) pour l'armure complète.
- Chapitre 6, palier « Les ♭ » : le nuage tendu (7e un demi-pas plus bas) est le dernier ♭ de la tonalité où l'accord veut aller (C7 → F, F7 → B♭, B♭7 → E♭). Leçon « Où il veut aller », jeux « Où il va » et « Pose les points » en ♭. Tonalités B♭ (2 ♭) et E♭ (3 ♭) ajoutées pour ça (`KB`).
- Chapitre 6, son des leçons à points : 1) l'accord entier, 2) le découpage (petit son à chaque pas ; chaque note de l'accord reste allumée quand son rond arrive, la tierce, la montagne et le nuage s'empilent), 3) l'accord entier. L'animation des points attend la fin du 1er accord.
- Chapitre 6, tous les jeux : chaque note qui se dessine sur la portée sonne en même temps (elle reste allumée, l'accord se construit), puis l'accord entier. À l'affichage pour Trouve la montagne et Les pictos ; après la réponse (bonne ou mauvaise) pour Écoute l'accord, Monte ou descend, Le nuage, Doux ou tendu. « Construis » et « Pose les points » jouent chaque note à chaque tap.
