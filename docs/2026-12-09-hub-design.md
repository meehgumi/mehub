# Le Hub — design

## Intention
Un site perso unique, ouvert depuis n'importe quel appareil, qui regroupe révisions, projets et routine quotidienne. Même style partout (style affiche, inspiré du reel _theproductlab sur les palettes complémentaires). Ajouter une matière, un projet ou une tâche doit rester trivial.

## Objectifs
- Navigation fluide type appli : pas de rechargement, transitions entre vues.
- Tâches du jour (Wordle NYT, Wordle FR, …) cochées en un clic, remises à zéro à minuit, avec série et historique, synchronisées entre appareils.
- Révisions : une page par matière, liste des TD, le TD Haskell existant intégré et restylé.
- Projets : une carte par projet avec liens.

## Non-objectifs
- Pas d'éditeur de fiches dans le site.
- Pas de détection automatique du Wordle (impossible depuis une page web : données d'un autre site).
- Pas de recherche, pas de multi-utilisateur.

## Anti-objectifs
- Garder le look actuel du TD Haskell (refusé).
- Tout sur une seule page qui défile (refusé : il faut une structure).

## Approches considérées
1. **Vue 3 + Vite, publié en page privée claude.ai, données dans le `db` du runtime** — choisi. Fluide, privé, synchro entre appareils sans backend à monter.
2. React + Vite sur Vercel + Supabase — plus de contrôle, mais base + auth à configurer.
3. HTML sans framework + View Transitions — léger mais pénible dès qu'il y a de l'état.

## Décisions
- **Vue 3 + Vite**, build `base: './'`, publié avec `publish_files` (index.html + assets).
- **Routage** : pas de vue-router. La plateforme ne transmet que `#nom` (pas `#/chemin`). Une ref `route` lit `location.hash` (`#accueil`, `#revisions`, `#haskell`, `#haskell-td3`, `#haskell-arbres`, `#projets`) ; `<Transition>` entre vues.
- **Layout** : barre latérale marine (colonne ≥ 900px, barre du haut en dessous), fil d'Ariane, en-têtes de page en Anton majuscule.
- **Thème** : crème `#f4ecdc`, sable `#e9dcc0`, marine `#1b2a4a`, accent mandarine `#f28a2e` (Haskell) ; autres accents par matière (violet+or, forêt+corail). Polices Anton / DM Sans / DM Serif Display italique / JetBrains Mono via Google Fonts, avec repli.
- **Tâches du jour** : liste éditable dans le site (ajouter, retirer). Bouton « Jouer » ouvre le lien ; au retour sur l'onglet, la carte demande « Fait ? ». Série = jours consécutifs où toutes les tâches sont faites. Calendrier des 5 dernières semaines.
- **Stockage** : `db` du runtime, chemin privé `data/users/<id>/` (tâches, un doc par jour). Repli `localStorage` si `db` indisponible (aperçu local, déconnecté).
- **TD Haskell** : fichier HTML existant gardé tel quel côté contenu et JS, CSS réécrite au thème, servi comme fichier de l'artefact et affiché dans une `<iframe>` de la vue TD. Sa progression reste en `localStorage` (par appareil) — limite connue.
- **Données statiques** (matières, TD, projets) dans `src/data.js` : ajouter une entrée = une ligne.

## Laissé au constructeur
- Détails des formes décoratives (soleil, vinyle, vagues).
- Libellés exacts.

## Refonte « menu de jeu » (2026-12-09, demandée après la v1 jugée trop basique)
Référence : un portfolio perso au style menu de jeu vidéo (fourni par l'utilisateur). On garde l'énergie, pas l'identité du jeu (pas de jaune/noir TV, pas de termes ou libellés du jeu).
- **Accueil = menu** : liste géante penchée (Aujourd'hui, Révisions, une entrée par matière, Projets), curseur mandarine qui glisse, aperçu vivant à droite (tâches du jour cochables, TD, projets). Clavier : ↑ ↓, Entrée, 1-9 ; Échap ramène au menu.
- **Transition** : bande penchée plein écran (marine puis mandarine) avec le nom de la section ; la vue change au milieu (300 ms) ; 640 ms au total. Coupée sous `prefers-reduced-motion`.
- **Sections** : en-tête avec gros numéro en contour, titre penché avec ombre mandarine ; contenus qui entrent en cascade ; cartes avec ombre décalée.
- **Aujourd'hui** devient une section (`#aujourdhui`) ; le menu (`#accueil`) en montre l'aperçu.
- **Couleurs** : on garde le crème (choix de l'utilisateur), marine et mandarine ; trame de points légère en fond ; bandeau défilant marine.
- Barre du haut conservée (demande précédente).
