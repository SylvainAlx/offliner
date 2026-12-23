import type { ReleaseNote } from "../models/release";

/**
 * What players are told after an update: one entry per minor or major version
 * (x.y.0). Patches have none. 1.0.0 is the starting point, so it has none
 * either. A test fails when the current version lacks its entry.
 *
 * Each entry is written in every language: a missing one does not compile, and
 * a test checks that every language lists as many changes.
 *
 * Example:
 * {
 *   version: "1.1.0",
 *   date: "2027-01-15",
 *   content: {
 *     fr: { title: "Titre court de la version", changes: ["Une nouveauté, décrite pour le joueur."] },
 *     en: { title: "Short title of the version", changes: ["A new feature, told for the player."] },
 *   },
 * }
 */
export const RELEASE_NOTES: readonly ReleaseNote[] = [
  {
    version: "1.7.0",
    date: "2026-12-23",
    content: {
      fr: {
        title: "Fondez votre nation, et place au festin",
        changes: [
          "Un nouveau bâtiment, le palais : un seul pour tout l'empire, sur la planète de votre choix, qui devient la capitale.",
          "Le palais ouvre l'onglet Nation : choisissez un nom, une devise et un régime, et dessinez votre drapeau en pixel art. Il flotte ensuite sur le palais.",
          "Partagez votre nation : une carte de visite réunit son drapeau et les chiffres de votre empire dans une image créée sur votre appareil.",
          "Trop d'alimentation ? Donnez un festin depuis la page Planète : pour 12 h de repas de toute la population, la planète produit 10 % de métal en plus pendant 24 h.",
          "Pendant la fête, des lampions flottent au-dessus de la surface, et l'onglet Empire affiche le temps restant.",
        ],
      },
      en: {
        title: "Found your nation, and time for a feast",
        changes: [
          "A new building, the palace: only one for the whole empire, on the planet of your choice, which becomes the capital.",
          "The palace opens the Nation tab: choose a name, a motto and a regime, and draw your flag in pixel art. It then flies over the palace.",
          "Share your nation: a calling card brings together its flag and the figures of your empire in a picture made on your device.",
          "Too much food? Give a feast from the Planet page: for 12 h of meals for the whole population, the planet produces 10% more metal for 24 h.",
          "During the celebration, lanterns float above the surface, and the Empire tab shows the time left.",
        ],
      },
    },
  },
  {
    version: "1.6.0",
    date: "2026-12-17",
    content: {
      fr: {
        title: "Offliner parle anglais, et des noms au hasard",
        changes: [
          "Le jeu est désormais disponible en anglais : interface, aide, mentions légales et notes de version. Choisissez la langue dans l'onglet Compte ; au premier lancement, c'est celle de votre appareil.",
          "Un dé 🎲 dans les fenêtres de renommage tire un nom au hasard pour votre planète, une étoile ou un habitant célèbre. Relancez autant que vous voulez : rien n'est enregistré avant de valider.",
        ],
      },
      en: {
        title: "Offliner speaks English, and random names",
        changes: [
          "The game is now available in English: interface, help, legal notice and release notes. Choose the language in the Account tab; on first launch, it follows your device.",
          "A 🎲 dice in the rename windows draws a random name for your planet, a star or a famous inhabitant. Roll as often as you like: nothing is saved until you confirm.",
        ],
      },
    },
  },
  {
    version: "1.5.0",
    date: "2026-12-12",
    content: {
      fr: {
        title: "Le retour d'absence, la planète acide et des noms à vous",
        changes: [
          "Au retour d'une absence de plus de 5 minutes, une fenêtre « Pendant votre absence » résume la production, les chantiers terminés, les vols arrivés, les nouveaux habitants et les succès débloqués.",
          "Les planètes toxiques deviennent des planètes acides, avec un nouveau visuel jaune soufre.",
          "L'image de la planète se place à côté de son nom, dans les vues Surface et Liste, et le chef planétaire devient une pastille discrète sous le sous-titre.",
          "Renommez votre planète d'un crayon à côté de son nom, et l'étoile d'un système ouvert depuis la page Système : les planètes libres du système prennent le nouveau nom.",
          "Les vols ne peuvent plus partir d'un spatioport en chantier : attendez la fin des travaux ou choisissez une autre planète.",
          "Les emplacements payants d'habitants (rescapés et habitants de la semaine) démarrent à 1 000 d'alimentation au lieu de 400, avec le même facteur par emplacement suivant. Ceux déjà débloqués sont conservés.",
          "Achever la sphère de Dyson fait de votre civilisation une civilisation de type II sur l'échelle de Kardachev : le succès final porte ce nom.",
          "Les pastilles de ressources, de score et d'Offlinium partagent un même style, et le menu mobile n'a plus de coins arrondis.",
        ],
      },
      en: {
        title: "Back from absence, the acid planet and names of your own",
        changes: [
          "When you return from an absence of more than 5 minutes, a “While you were away” window sums up the production, completed constructions, arrived flights, new inhabitants and unlocked achievements.",
          "Toxic planets become acid planets, with a new sulfur-yellow look.",
          "The planet's picture sits next to its name, in the Surface and List views, and the planetary leader becomes a discreet badge under the subtitle.",
          "Rename your planet with a pencil next to its name, and the star of an open system from the System page: the system's free planets take the new name.",
          "Flights can no longer leave from a spaceport under construction: wait for the work to finish or choose another planet.",
          "Paid inhabitant slots (survivors and inhabitants of the week) start at 1,000 food instead of 400, with the same factor for each next slot. Those already unlocked are kept.",
          "Completing the Dyson sphere makes yours a type II civilization on the Kardashev scale: the final achievement bears that name.",
          "The resource, score and Offlinium badges share one style, and the mobile menu no longer has rounded corners.",
        ],
      },
    },
  },
  {
    version: "1.4.0",
    date: "2026-12-08",
    content: {
      fr: {
        title: "L'étoile se couvre, la planète prend vie",
        changes: [
          "Sphère de Dyson : investissez votre métal en surplus autour de votre étoile pour donner plus d'énergie aux planètes de son système.",
          "Page Système en trois volets : carte, vols et sphère de Dyson. Les cargos partent désormais du volet Vols.",
          "Surface animée : vos habitants marchent, les bâtiments bougent et la fusée quitte le spatioport pendant ses vols.",
        ],
      },
      en: {
        title: "The star gets covered, the planet comes to life",
        changes: [
          "Dyson sphere: invest your surplus metal around your star to give more energy to the planets of its system.",
          "System page in three panels: map, flights and Dyson sphere. Cargos now leave from the Flights panel.",
          "Animated surface: your inhabitants walk, buildings move and the rocket leaves the spaceport during its flights.",
        ],
      },
    },
  },
  {
    version: "1.3.0",
    date: "2026-12-06",
    content: {
      fr: {
        title: "Le radar guide les explorations",
        changes: [
          "Le radar guide désormais les explorations qui partent de sa planète : chaque niveau rend les retours à vide plus rares (25 % sans radar, 11,1 % au niveau 5), au profit du métal, de l'Offlinium, des épaves et des rescapés.",
          "Le panneau « Explorer l'inconnu » indique la chance de revenir à vide selon le radar de la planète de départ. Une exploration déjà en route garde ses chances d'origine.",
          "Plus de place pour les rescapés : une fois les 3 emplacements occupés, débloquez-en d'autres avec l'alimentation de la planète de départ, de plus en plus chère (400, puis 720, 1 296…), sans limite de nombre.",
          "Les habitants de la semaine fonctionnent de même : 4 emplacements gratuits, puis des emplacements à débloquer avec l'alimentation, aux mêmes prix. Quand tout est plein, les semaines suivantes attendent, et l'habitant arrive dès qu'un emplacement est libéré. Vos habitants déjà accueillis restent tous.",
          "Le succès « Mémoire de la colonie » demande désormais 12 habitants de la semaine au lieu de 52.",
          "Dans l'onglet Empire, chaque planète indique son chantier en cours et le temps restant, ou « Chantier libre » quand elle ne construit rien.",
          "Une fois la période hors ligne confirmée, le logo du bandeau s'anime pour montrer que l'Offlinium arrive.",
          "Touchez le numéro de version en bas de page pour revoir l'historique des versions et leurs nouveautés.",
          "Le dépôt stocke désormais deux fois moins d'alimentation que de métal, puisqu'elle s'accumule bien plus lentement : 500 sans dépôt, 900 au niveau 1. Une réserve déjà au-dessus de la nouvelle limite est conservée, mais ne grandit plus tant qu'elle la dépasse.",
        ],
      },
      en: {
        title: "The radar guides explorations",
        changes: [
          "The radar now guides the explorations leaving its planet: each level makes empty returns rarer (25% without a radar, 11.1% at level 5), in favor of metal, Offlinium, wrecks and survivors.",
          "The “Explore the unknown” panel shows the chance of coming back empty according to the departure planet's radar. An exploration already under way keeps its original odds.",
          "More room for survivors: once the 3 slots are taken, unlock more with the food of the departure planet, more and more expensive (400, then 720, 1,296…), with no limit on the number.",
          "Inhabitants of the week work the same way: 4 free slots, then slots to unlock with food, at the same prices. When everything is full, the following weeks wait, and the inhabitant arrives as soon as a slot is freed. All the inhabitants you already welcomed stay.",
          "The “Colony's memory” achievement now asks for 12 inhabitants of the week instead of 52.",
          "In the Empire tab, each planet shows its current construction and the time left, or “Construction site free” when it is not building anything.",
          "Once the offline period is confirmed, the banner's logo comes alive to show that Offlinium is coming in.",
          "Tap the version number at the bottom of the page to see the version history and what each one brought.",
          "The depot now stores half as much food as metal, since food builds up much more slowly: 500 without a depot, 900 at level 1. A reserve already above the new limit is kept, but no longer grows while it exceeds it.",
        ],
      },
    },
  },
  {
    version: "1.2.0",
    date: "2026-12-03",
    content: {
      fr: {
        title: "Vue Empire, navigation par onglets et correctifs",
        changes: [
          "Nouvel onglet Empire : le métal, l'alimentation, l'énergie et la population de chacune de vos planètes, leur production à l'heure et le total de l'empire, avec un accès direct à chaque planète.",
          "Chaque onglet a désormais sa propre adresse, et la touche « précédent » de votre téléphone ramène à l'onglet précédent au lieu de quitter l'application.",
          "Un logo animé, dont les barres s'allument une à une jusqu'au point vert, s'affiche pendant les chargements.",
          "Offliner compte désormais anonymement les visites (onglets ouverts et liens externes cliqués, sans cookie ni identifiant, rien de votre partie). Vous pouvez le désactiver dans l'onglet Compte, rubrique « Mesure d'audience ».",
          "Dans la vue en liste de la planète, les bâtiments disposent de plus de place et s'affichent en plus grand.",
          "Le bouton « Partager une sauvegarde » disparaît de l'onglet Compte : utilisez « Exporter mes données ».",
          "L'icône de l'application n'a plus de bords blancs sur certains téléphones Android, comme les Samsung. Pour la voir, retirez l'application de l'écran d'accueil puis réinstallez-la.",
          "Le jeu se charge plus vite : les écrans les moins utilisés ne sont chargés qu'à leur ouverture, et restent disponibles hors ligne.",
        ],
      },
      en: {
        title: "Empire view, tab navigation and fixes",
        changes: [
          "New Empire tab: the metal, food, energy and population of each of your planets, their production per hour and the empire total, with direct access to each planet.",
          "Each tab now has its own address, and your phone's “back” button returns to the previous tab instead of leaving the app.",
          "An animated logo, whose bars light up one by one up to the green dot, shows during loading.",
          "Offliner now counts visits anonymously (tabs opened and external links clicked, without cookies or identifiers, nothing from your game). You can turn this off in the Account tab, under “Audience measurement”.",
          "In the planet's list view, buildings get more room and are shown larger.",
          "The “Share a backup” button leaves the Account tab: use “Export my data”.",
          "The app icon no longer has white edges on some Android phones, such as Samsung. To see it, remove the app from the home screen and install it again.",
          "The game loads faster: the least used screens are only loaded when opened, and remain available offline.",
        ],
      },
    },
  },
  {
    version: "1.1.0",
    date: "2026-12-01",
    content: {
      fr: {
        title: "Récompenses de succès et confort de jeu",
        changes: [
          "Chaque succès donne désormais de l'Offlinium, de 50 à 1 500 selon son palier : bronze, argent, or ou légendaire.",
          "Les succès que vous avez déjà atteints vous attendent : réclamez leurs récompenses dans l'onglet Succès.",
          "Un succès débloqué le reste, même si vous démolissez un bâtiment ou perdez des habitants.",
          "Choisissez la planète affichée dans une liste déroulante, qui indique le chantier de chacune.",
          "Le bilan de la planète est réorganisé : production, fonctionnement et capacité, avec des jauges.",
          "Dans l'onglet Système, la carte d'un système suit directement la carte stellaire : « Explorer l'inconnu » et le suivi des expéditions sont en bas de page.",
          "Seul le chef d'une planète signe désormais les signaux qu'elle émet. Les signaux déjà émis ou reçus ne changent pas.",
          "La page d'accueil explique comment jouer et répond aux questions fréquentes.",
          "Les bâtiments se débloquent progressivement sur chaque planète, à partir de la mine, de la ferme et du réacteur. Vos bâtiments déjà construits restent améliorables.",
        ],
      },
      en: {
        title: "Achievement rewards and comfort of play",
        changes: [
          "Each achievement now gives Offlinium, from 50 to 1,500 depending on its tier: bronze, silver, gold or legendary.",
          "The achievements you have already reached are waiting for you: claim their rewards in the Achievements tab.",
          "An unlocked achievement stays unlocked, even if you demolish a building or lose inhabitants.",
          "Choose the planet shown from a drop-down list, which shows each one's construction.",
          "The planet overview is reorganized: production, operation and capacity, with gauges.",
          "In the System tab, a system's map comes right after the star map: “Explore the unknown” and expedition tracking are at the bottom of the page.",
          "Only a planet's leader now signs the signals it sends. Signals already sent or received do not change.",
          "The home page explains how to play and answers frequently asked questions.",
          "Buildings unlock gradually on each planet, starting with the mine, the farm and the reactor. Your buildings already built can still be upgraded.",
        ],
      },
    },
  },
];
