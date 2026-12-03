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
