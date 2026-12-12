import type { ExpeditionReport } from "../models/user";
import { formatResources } from "../models/resources";

function describeExploration(report: ExpeditionReport): string {
  const back = `Exploration de retour sur ${report.targetName}`;
  const gains = formatResources({ metal: report.cargo.metal, offlinium: report.offlinium });
  switch (report.discovery) {
    case "metal":
      return `${back} avec un gisement à la dérive : ${gains}.`;
    case "offlinium":
      return `${back} avec une poche d'Offlinium : ${gains}.`;
    case "wreck":
      return `${back} : une épave a été récupérée, ${gains}.`;
    case "survivor":
      return `${back} avec une personne rescapée à bord : ${report.survivorName ?? "?"}. Rendez-vous dans la section Habitants.`;
    default:
      return `${back} : vos explorateurs n'ont trouvé que du vide.`;
  }
}

/** What an expedition did on arrival, in a sentence. */
export function describeReport(report: ExpeditionReport): string {
  switch (report.outcome) {
    case "founded":
      return `${report.targetName} colonisée par ${report.colonists} colons.`;
    case "delivered":
      return `Cargo livré sur ${report.targetName} : ${formatResources(report.cargo)}.`;
    case "explored":
      return describeExploration(report);
    case "returned":
      return `Impossible de se poser sur ${report.targetName} : tout est revenu au point de départ.`;
  }
}

export const REPORT_ICONS: Record<ExpeditionReport["outcome"], string> = {
  founded: "🏳️",
  delivered: "📦",
  returned: "↩️",
  explored: "🌌",
};
