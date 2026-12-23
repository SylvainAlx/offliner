# Offliner

<p align="center">
  <img src="./public/icons/logo.svg" alt="Logo Offliner" width="128" />
</p>

<p align="center">
  <strong>Déconnectez-vous. Bâtissez votre planète.</strong>
</p>

Offliner est un jeu de gestion de planète en solo, inspiré des jeux par
navigateur comme OGame, sous forme de progressive web app (PWA). Les bâtiments
se construisent et produisent en temps réel, tandis que l’Offlinium, la
ressource qui fait tout avancer plus vite, ne se gagne qu’en restant hors
ligne.

Le jeu est pensé d’abord pour le mobile, où il s’installe comme une
application, et reste utilisable sur ordinateur. Tout fonctionne sur
l’appareil : pas de serveur, pas de compte, pas de classement. Le jeu existe
en français et en anglais.

*English:* Offliner is a single-player planet management PWA. Buildings work
in real time, while Offlinium, the resource that speeds everything up, is only
earned offline. The game is available in French and English; this README is in
French.

## Le jeu en bref

Chaque partie commence sur une planète vierge de 163 cases, avec un nom et
une apparence générés au hasard, 10 colons et quelques ressources.

- **Deux horloges.** Le temps réel fait tourner la planète en permanence,
  application ouverte ou fermée : constructions, production, population. Le
  temps hors ligne, lui, ne produit que de l’Offlinium.
- **Ressources.** Le métal et l’alimentation sont produits en temps réel et
  plafonnés par le dépôt. L’Offlinium (360 par heure hors ligne au rythme de
  base) n’est jamais plafonné par le dépôt, mais la nuit, entre minuit et 7 h,
  3 h hors ligne au maximum sont comptées. L’énergie est un bilan : produite
  moins consommée.
- **Bâtiments.** Mine de métal, ferme, réacteur, dépôt, laboratoire, habitat,
  spatioport, radar et palais. Seuls la mine, la ferme et le réacteur sont ouverts au
  départ : les autres se débloquent planète par planète (habitat, puis dépôt
  et laboratoire, puis radar et spatioport, enfin le palais).
  Chaque niveau coûte plus cher que le précédent, occupe une case et prend un
  temps réel proportionnel à son coût. Une seule construction à la fois.
- **Palais.** Un seul pour tout l’empire et un seul niveau, payé aussi en
  alimentation. Il n’apporte aucun bonus : il ouvre la section Nation.
- **Accélération.** L’Offlinium permet de terminer une construction plus tôt,
  à raison d’1 Offlinium pour 10 secondes gagnées.
- **Énergie et personnel.** Les bâtiments consomment de l’énergie et ont
  besoin d’habitants pour tourner. S’il en manque, ils tournent au ralenti,
  dans la même proportion, comme dans OGame.
- **Population.** L’habitat fixe le maximum d’habitants, qui augmente à
  chaque niveau. La population grandit en temps réel, mange de
  l’alimentation, et diminue en cas de famine.
- **Habitants célèbres.** Un chef planétaire guide la colonie dès le premier
  jour, puis un nouvel habitant se distingue chaque semaine. Le joueur leur
  donne un nom, un titre et une histoire. Hormis le chef, chacun a une
  spécialité qui donne un bonus. Les places sont limitées (4 pour les habitants
  de la semaine, 3 pour les rescapés) et s’agrandissent en payant de
  l’alimentation.
- **Festin.** Pour écouler l’alimentation en trop, une planète peut servir d’un
  coup 12 h de repas à sa population : elle produit 10 % de métal en plus
  pendant 24 h. Un seul festin à la fois par planète.

Les règles chiffrées sont regroupées dans `src/models/buildings.ts` et
`src/utils/constants.ts`.

## Fonctionnalités

- jeu en français et en anglais, choisi dans l’onglet Compte, la langue de
  l’appareil servant tant qu’aucun choix n’est fait : interface, aide, mentions
  légales et notes de version ;
- suivi automatique du temps passé hors ligne grâce au statut réseau du
  navigateur, avec confirmation des absences que l’application n’a pas pu
  observer (plafonnées à 12 h) ;
- économie en temps réel rattrapée à chaque ouverture, minute par minute ;
- rapport de retour : après plus de 5 minutes d’absence, une fenêtre résume
  la production, les chantiers terminés, les vols arrivés, les nouveaux
  habitants et les succès débloqués. Il n’est pas enregistré : il se calcule en
  comparant la partie avant et après l’absence (`src/models/absenceReport.ts`),
  et attend la réponse à la question sur le temps non observé ;
- neuf bâtiments, dont huit à niveaux, débloqués progressivement, avec tableau détaillé
  des prochains niveaux ;
- accélération et annulation (remboursement complet) de la construction en
  cours, et démolition d’un niveau avec remboursement ;
- comptoir d’échange : de l’Offlinium contre du métal ou de l’alimentation, au
  rythme de production de la planète, sans le bonus d’un festin ;
- festin : un bonus de métal d’une journée payé en alimentation, avec des
  lampions au-dessus de la surface et le temps restant dans l’onglet Empire
  (`src/models/feast.ts`) ;
- bilan de la planète et explications sur la population, avec alertes en clair
  (énergie, personnel, famine, dépôt plein) ;
- planète et bâtiments en pixel art générés en code : la planète dépend d’une
  graine aléatoire, et les bâtiments changent d’apparence avec leur niveau et
  le type de planète. L’image de la planète se tient à côté de son nom, dans
  les vues Surface et Liste, avec sous le nom une pastille du chef planétaire
  qui mène à la section Habitants, et un crayon qui ouvre la fenêtre pour
  renommer la planète ;
- noms au hasard : dans les fenêtres de renommage (planète, étoile, habitant
  célèbre), un dé tire un nom avec les générateurs du jeu
  (`generatePlanetName`, `generateStarName`, `generateInhabitantName`), sans
  jamais redonner le nom actuel (`src/utils/randomName.ts`). Le nom n’est
  enregistré qu’à la validation ;
- habitants qui marchent sur la surface, de un à six selon la population ; on
  touche le chef ou un habitant célèbre pour savoir qui c’est ;
- bâtiments animés, au ralenti quand l’énergie ou le personnel manquent, et
  fusée absente du spatioport tant qu’un vaisseau parti de la planète est en
  vol ;
- sphère de Dyson : un chantier d’empire de l’onglet Système, payé en métal et
  ouvert par un spatioport de niveau 5, en dix paliers qui ajoutent chacun 10 %
  d’énergie aux planètes du système d’origine et se voient autour de leur
  étoile ; la sphère achevée fait de la civilisation un type II sur l’échelle de
  Kardachev ;
- expéditions de colonisation et de cargo depuis le spatioport, vers les
  planètes du système puis les systèmes voisins, avec portée, temps de vol en
  temps réel et sélecteur de planète ;
- page Système en trois volets : carte et colonisation, vols (suivi, cargos,
  explorations), sphère de Dyson ; les étoiles des systèmes ouverts se
  renomment (les planètes libres suivent, les colonies gardent leur nom) ;
- onglet Empire : les stocks, la production et les alertes de toutes les
  planètes sur un seul écran ;
- section Nation, ouverte par le palais : nom, devise, régime sans effet sur le
  jeu, drapeau dessiné en pixel art (24 × 16, 16 couleurs) qui flotte sur le
  palais, et carte de visite en PNG (1200 × 630) à partager ou à télécharger,
  créée sur l’appareil (`src/models/nation.ts`, `src/utils/flag.ts`,
  `src/utils/nationCard.ts`). La nation est conservée, mais masquée, si le
  palais est démoli ;
- score calculé sur ce que possède l’empire ;
- explorations de l’inconnu : un vaisseau à la fois, qui rapporte du métal, de
  l’Offlinium, une épave, un rescapé ou rien du tout ;
- section Habitants : le chef planétaire et la galerie des habitants mis en
  avant chaque semaine, avec une pastille tant qu’un nouveau venu attend
  son histoire ;
- radar : signaux entre joueurs sans serveur, sous forme de code ou de QR code
  à transmettre par le moyen de son choix, et journal des signaux captés ;
- succès regroupés par catégorie : score, planète, exploration spatiale,
  habitants, communauté, temps hors ligne, régularité ; un succès débloqué le
  reste et donne une fois de l’Offlinium à réclamer, de 50 à 1 500 selon son
  palier ;
- historique des périodes hors ligne ;
- interface en français ou en anglais : la langue de l’appareil, ou celle
  choisie dans le compte ;
- thème clair, sombre ou automatique (suit le réglage de l’appareil) ;
- sauvegarde, export et import des données au format JSON, avec un rappel
  après 7 jours sans export ;
- une adresse par onglet (`/#/empire`), compatible avec le bouton « précédent » ;
- section « Contact et soutien » : retours par e-mail, lien vers le code sur GitHub et dons facultatifs par
  PayPal, sans contrepartie dans le jeu (adresse et lien dans
  `src/utils/constants.ts`) ;
- fonctionnement hors ligne et installation sur l’écran d’accueil.

## Fonctionnement des données

La progression est enregistrée dans une base IndexedDB locale, gérée par
[Dexie](https://dexie.org/) : la base `offliner-v1`, enregistrement
`profiles/current`.

La partie est organisée pour accueillir plusieurs planètes : le joueur
(`User`) possède l’Offlinium, les habitants célèbres, le métal versé à la
sphère de Dyson, sa nation et une liste de colonies (`Colony`). Chaque colonie a sa planète, son chantier, son métal,
son alimentation et sa population, et toutes avancent sur la même horloge
temps réel. Les sauvegardes portent un numéro de version (`SAVE_VERSION`) :
une sauvegarde d’une autre version n’est pas chargée, et la partie repart de
zéro.

Depuis l’onglet Système, le spatioport lance des expéditions : colonisation
d’une planète libre depuis la carte (sans limite de nombre), ou cargo de métal
et d’alimentation vers une de vos planètes depuis le volet Vols. Chaque niveau de spatioport porte
0,5 UA plus loin et ajoute 2 000 unités de capacité au cargo ; au-delà du
niveau 6, chaque niveau ouvre un système voisin de plus. Le carburant se paie
en Offlinium. Les vaisseaux sont sous-entendus : on ne les construit
pas, leur prix fait partie de celui de l’expédition. Aucun vaisseau (expédition
ou exploration) ne part d’une planète dont le spatioport est en chantier.

Le radar échange des signaux entre joueurs sans serveur. Seul le chef de la
planète émettrice les signe. Un signal (planète, auteur, message) devient un code `OFFLINER1.<contenu>.<contrôle>` : le
contenu est du JSON encodé en Base64 « url-safe », et une somme de contrôle
détecte un code abîmé. Le code est aussi proposé en QR code (généré avec
`uqr`). À la réception, un QR code photographié est lu par le lecteur du
navigateur quand il existe, sinon par `jsqr`, chargé à la demande. Le code
est encodé, pas chiffré.

L’application enregistre la partie toutes les 30 secondes lorsqu’elle est
ouverte, à chaque action et à chaque construction terminée. Le thème et la
langue sont des préférences d’affichage : ils sont gardés dans le
`localStorage` de l’appareil, hors de la sauvegarde de partie.

La section **Données du compte** permet d’exporter la progression dans un
fichier JSON, pour la conserver ou la transférer sur un autre appareil. Ce
fichier contient vos données de jeu : conservez-le dans un endroit sûr.

## Origine du projet

Offliner a d’abord été développé en React Native avec Expo, dans le dépôt
[offliner-react-native](https://github.com/SylvainAlx/offliner-react-native). Une deuxième version a
exploré une approche web installable (PWA) autour d’un village et de
compagnons à faire évoluer.

La version actuelle (v1 du jeu de planète) repart de cette base technique,
notamment le suivi du temps hors ligne, et la transforme en jeu de gestion à
la manière d’OGame.

## Prérequis

- Node.js récent ;
- pnpm.

## Installation et développement

```bash
git clone https://github.com/SylvainAlx/offliner.git
cd offliner
pnpm install
pnpm dev
```

L’application est ensuite accessible à l’adresse indiquée par Vite, en général
`http://localhost:5173`.

## Scripts disponibles

| Commande          | Description                                                                   |
| ----------------- | ----------------------------------------------------------------------------- |
| `pnpm dev`        | Lance le serveur de développement Vite.                                       |
| `pnpm build`      | Vérifie les types TypeScript et génère la version de production dans `dist/`. |
| `pnpm preview`    | Sert localement la version générée dans `dist/`.                              |
| `pnpm lint`       | Analyse le code avec Oxlint.                                                  |
| `pnpm test`       | Lance une fois la suite de tests Vitest.                                      |
| `pnpm test:watch` | Relance les tests à chaque modification.                                      |
| `pnpm check`      | Enchaîne lint, tests et build : à lancer avant de pousser.                    |

## Traductions

Les textes de l’interface passent par [i18next](https://www.i18next.com/) et
`react-i18next`. Ils sont rangés dans `src/i18n/locales/<langue>/`, un fichier
JSON par domaine du jeu (`buildings.json`, `achievements.json`…), réunis par
`index.ts`. Le français est la langue source : ses clés typent `t()`, si bien
qu’une clé mal écrite fait échouer le build. Toutes les langues sont intégrées
au paquet, pour que le jeu reste traduit hors ligne.

Les modèles (`src/models/`) ne portent que des identifiants : `metalMine`,
`score-ten`, `geologist`… Les noms affichés viennent des fonctions de
`src/i18n/labels.ts`, seul endroit qui construit ces clés. Un succès sans texte
dans `achievements.json` ne compile pas.

Les titres et l’histoire par défaut des habitants sont enregistrés en français
dans la partie, comme dans les versions précédentes, et voyagent ainsi dans
les signaux radar. `src/i18n/notableTexts.ts` les reconnaît mot pour mot et
les affiche dans la langue du joueur ; un texte écrit par le joueur reste tel
quel.

Dans un composant, `useTranslation("domaine")` donne `t()` ; un composant qui
puise aussi dans un autre domaine le déclare (`useTranslation(["planet",
"common"])`) et préfixe ses clés (`t("common:close")`). Une phrase qui contient
du balisage (`<strong>`, une icône) passe par `<Trans>`, sans jamais découper la
phrase en morceaux. Le code hors React (formateurs, messages construits dans
les hooks) appelle `i18n.t("domaine:clé")`. Pourcentages et énumérations
passent par `formatPercent` et `formatList` (`src/utils/format.ts`), qui
suivent les règles de la langue (« 85 % » contre « 85% », « et » contre
« and »).

Tant que le joueur n’a pas choisi, la langue suit à chaque lancement celle de
l’appareil (`fr-CA` donne le français) ; une langue que le jeu ne parle pas
donne l’anglais. Seul un choix fait dans l’onglet Compte est enregistré
(`setLanguage`). Changer de langue redessine toute l’application, pour que les
dates et les nombres suivent aussi.

Pour ajouter une langue :

1. copier `src/i18n/locales/fr/` vers `src/i18n/locales/<code>/` et traduire
   chaque valeur, sans toucher aux clés ni aux `{{variables}}` ;
2. ajouter le code et le nom de la langue, écrit dans cette langue, dans
   `src/i18n/languages.ts` ;
3. importer son dossier dans `src/i18n/resources.ts` ;
4. écrire sa version de l’aide et des mentions légales
   (`src/components/help/`, `src/components/legal/`) et le contenu de chaque
   note de version (`src/data/releaseNotes.ts`) : le build signale chaque
   manque.

Pour ajouter un domaine : créer le fichier JSON dans chaque langue et
l’ajouter à chaque `index.ts`.

Les pluriels suivent les suffixes d’i18next (`_one`, `_other`). Les clés
devant être identiques d’une langue à l’autre, une langue aux autres formes de
pluriel demandera d’assouplir ce contrôle.

Le build refuse une clé manquante, et `tests/i18n/` une clé en trop, un texte
vide ou une variable perdue.

L’aide (`src/components/help/`) et les mentions légales
(`src/components/legal/`) ne sont pas découpées en clés : ce sont des textes
suivis, écrits en entier dans chaque langue (`HelpFr.tsx`, `HelpEn.tsx`…). Leurs
chiffres viennent toujours des constantes du jeu. `Help.tsx` et
`LegalNotice.tsx` choisissent la version de la langue dans un
`Record<Language, …>` : une langue ajoutée sans sa version ne compile pas. Les
mentions légales anglaises précisent que la version française fait foi.

Les notes de version (`src/data/releaseNotes.ts`) portent leur titre et leurs
changements dans chaque langue (`content.fr`, `content.en`…) : une langue
manquante ne compile pas, et un test vérifie que chaque langue annonce autant
de changements.

## Tests

Les tests utilisent [Vitest](https://vitest.dev/) et s’exécutent dans Node,
dans le fuseau horaire `Europe/Paris` (fixé par `vitest.config.ts`) afin que les
changements de jour et d’heure d’été soient vérifiés de façon reproductible.

Tous les tests sont rassemblés dans `tests/`, qui reprend l’organisation de
`src/` :

- `tests/models/` : logique de jeu. Périodes hors ligne et plafond du temps non
  observé, bâtiments et leurs courbes, économie (énergie, personnel,
  alimentation, dépôt, population), festin, palais et nation, constructions et accélération, Offlinium,
  expéditions et explorations, rapport de retour, spécialités, sphère de Dyson, score, signaux
  radar, dessins de la planète et des bâtiments, succès, validation des
  sauvegardes ;
- `tests/i18n/` : cohérence des traductions avec le français, langue
  affichée selon l’appareil, formats de nombres et de durées, noms des
  bâtiments et succès, textes par défaut des habitants ;
- `tests/utils/` : fonctions utilitaires (formats, adresses des onglets,
  contact), drapeau et carte de visite, et vie de la surface (habitants qui marchent, animations) ;
- `tests/stores/` : store utilisateur (mise à jour chaque seconde,
  enregistrements, ordre des écritures, import, réinitialisation), invite
  d’installation et notes de version ;
- `tests/pwa/` : service worker (`public/sw.js`) exécuté dans un environnement
  simulé, et plugin de build `vite-plugins/offlinerServiceWorker.ts` ;
- `tests/services/` : détection de l’appareil, protection du stockage et mesure
  d’audience ;
- `tests/deployment/` : configuration Vercel (`vercel.json`) ;
- `tests/seo/` : métadonnées, données structurées, `robots.txt` et plan du
  site ;
- `tests/helpers/` : utilitaires partagés par les tests.

Leurs types sont vérifiés par `tsconfig.test.json` lors de `pnpm build`. Les
tests s’exécutent en français (`tests/setup/i18n.ts`), quelle que soit la
langue de la machine.

## Référencement

L’adresse publique, `https://offliner.vercel.app/`, est écrite dans
`index.html` (adresse canonique, aperçus de partage, données structurées),
`public/robots.txt`, `public/sitemap.xml` et `SITE_URL`
(`src/utils/constants.ts`, pour la carte de visite de la nation) : en cas de nom de domaine, les
changer ensemble. L’image de partage
est `public/og-image.png` (1200 × 630). Le bloc de chargement d’`index.html`,
lu aussi par les robots sans JavaScript, doit rester cohérent avec la page
d’accueil.

Le site n’a qu’une adresse : `index.html`, le manifeste et les aperçus de
partage restent en français, avec une phrase anglaise dans le bloc sans
JavaScript. Une fois le jeu chargé, la langue de la page (`<html lang>`) et le
titre de l’onglet (`common:documentTitle`) suivent celle du joueur.

## Versions

La version n’est écrite que dans `package.json`. Après la 1.0.0 :

- **correctif** (`1.1.0` → `1.1.1`) : changer la version, rien d’autre ;
- **version mineure ou majeure** (`1.1.1` → `1.2.0` ou `2.0.0`) : changer la
  version et ajouter son entrée dans `src/data/releaseNotes.ts`, rédigée dans
  chaque langue. Les joueurs la voient une fois, dans une fenêtre « Quoi de
  neuf ? », dans leur langue ; un test échoue si elle manque.

Chaque version publiée sur `main` reçoit un tag `vX.Y.Z`.

Le numéro de version de l’application est distinct de `SAVE_VERSION` : ne pas
incrémenter ce dernier sans migration, sous peine d’effacer les parties en
cours.

## Déploiement

L’application est déployée sur Vercel. `vercel.json` remplace la commande de
build du projet par `pnpm test && pnpm build` : un test en échec bloque donc la
mise en ligne. Ce fichier définit aussi les en-têtes HTTP de sécurité
(Content-Security-Policy, `nosniff`, interdiction d’intégration dans une iframe)
et la mise en cache : fichiers de `assets/` conservés indéfiniment (leur nom
change à chaque build), `sw.js` jamais mis en cache.

La Content-Security-Policy interdit les scripts écrits directement dans
`index.html` : tout code doit passer par les modules de `src/`.

## Mesure d’audience

Les visites sont comptées anonymement avec Matomo, auto-hébergé sur
`stats.alx-solutions-numeriques.fr` (site n° 12). L’adresse et l’identifiant
sont dans `src/utils/analyticsConfig.ts`, lue aussi par le plugin de build
pour ouvrir la Content-Security-Policy à cette adresse seulement
(`script-src`, `connect-src`, `img-src`) : `vercel.json` doit rester d’accord,
un test le vérifie.

- le suivi est coupé en développement, quand le navigateur demande de ne pas
  être suivi et quand le joueur le désactive (onglet Compte) ;
- aucun cookie, aucun identifiant : seuls les onglets ouverts et l’adresse des
  liens externes cliqués (`enableLinkTracking`) sont envoyés
  (`src/services/analytics.ts`), jamais de donnée de la partie ;
- côté serveur Matomo, garder l’anonymisation de l’adresse IP et la
  suppression des données brutes au bout de 25 mois, comme l’annoncent les
  mentions légales ;
- le service worker ignore ces requêtes (autre origine) : hors ligne, le
  script ne se charge pas et le jeu n’en souffre pas.

## Stack technique

- [React](https://react.dev/) 19, avec le React Compiler ;
- [TypeScript](https://www.typescriptlang.org/) ;
- [Vite](https://vite.dev/) ;
- [Tailwind CSS](https://tailwindcss.com/) 4, avec des variables CSS pour les
  couleurs : le thème sombre redéfinit ces variables dans
  `src/styles/index.css` ;
- [Zustand](https://zustand.docs.pmnd.rs/) pour l’état applicatif ;
- [i18next](https://www.i18next.com/) et `react-i18next` pour les traductions ;
- [Dexie](https://dexie.org/) pour la persistance locale IndexedDB ;
- service worker et Web App Manifest pour le fonctionnement PWA.

## Structure du projet

```text
src/
├── components/   Composants React et mise en page
│   ├── help/     Aide du jeu, une version par langue
│   ├── home/     Page d’accueil : illustration et guide
│   ├── inhabitants/ Habitants célèbres
│   ├── install/  Installation de l’application
│   ├── layouts/  En-tête, menu, pied de page, sélecteur de planète
│   ├── legal/    Mentions légales, une version par langue
│   ├── nation/   Nation : identité, éditeur de drapeau, carte de visite
│   ├── planet/   Écran de la planète : surface, bâtiments, population, bilan
│   ├── radar/    Signaux entre joueurs
│   ├── release/  Notes de version
│   ├── system/   Système planétaire, carte stellaire, expéditions, sphère de Dyson
│   └── ui/       Composants génériques : cartes, boutons, onglets, fenêtres
├── data/         Contenus rédigés : notes de version
├── hooks/        Logique réutilisable des écrans et interactions
├── i18n/         Langues de l’interface et textes traduits, par domaine
├── models/       Logique de jeu : joueur, colonies, planète, bâtiments, économie, périodes hors ligne, succès
├── services/     Persistance locale, installation, service worker, mesure d’audience
├── stores/       État global Zustand (partie, connexion, installation, thème…)
├── styles/       Feuille de style et variables de thème
└── utils/        Constantes, dessins pixel art, thème et fonctions utilitaires
public/           Service worker, manifeste et ressources statiques
vite-plugins/     Plugin de build du service worker
tests/            Tests Vitest, organisés comme src/
```

## Statut du projet

Le projet est en développement actif. Le dépôt est public pour permettre la
lecture et la revue du code ; il n’accepte pas de contributions (voir
[CONTRIBUTING.md](CONTRIBUTING.md)).

## Licence

© 2026 Sylvain Alexandre. Tous droits réservés.

Offliner n’est pas un logiciel libre. Le code, les textes et les graphismes
sont protégés par le droit d’auteur : vous pouvez les lire et les commenter,
mais pas les copier, les modifier, les redistribuer ni les réutiliser sans
autorisation écrite. Les conditions complètes sont dans le fichier
[LICENSE](LICENSE).
