import type { ReleaseNote } from "../models/release";

/**
 * What players are told after an update: one entry per minor or major version
 * (x.y.0). Patches have none. 1.0.0 is the starting point, so it has none
 * either. A test fails when the current version lacks its entry.
 *
 * Example:
 * {
 *   version: "1.1.0",
 *   date: "2027-01-15",
 *   title: "Titre court de la version",
 *   changes: ["Une nouveauté, décrite pour le joueur."],
 * }
 */
export const RELEASE_NOTES: readonly ReleaseNote[] = [
  {
    version: "1.5.0",
    date: "2026-12-12",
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
  {
    version: "1.4.0",
    date: "2026-12-08",
    title: "L'étoile se couvre, la planète prend vie",
    changes: [
      "Sphère de Dyson : investissez votre métal en surplus autour de votre étoile pour donner plus d'énergie aux planètes de son système.",
      "Page Système en trois volets : carte, vols et sphère de Dyson. Les cargos partent désormais du volet Vols.",
      "Surface animée : vos habitants marchent, les bâtiments bougent et la fusée quitte le spatioport pendant ses vols.",
    ],
  },
  {
    version: "1.3.0",
    date: "2026-12-06",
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
  {
    version: "1.2.0",
    date: "2026-12-03",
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
  {
    version: "1.1.0",
    date: "2026-12-01",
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
];
