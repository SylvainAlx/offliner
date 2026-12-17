import i18n from "i18next";
import type { ExpeditionReport } from "../models/user";
import { formatResources } from "../models/resources";

function describeExploration(report: ExpeditionReport): string {
  const target = report.targetName;
  const gains = formatResources({ metal: report.cargo.metal, offlinium: report.offlinium });
  switch (report.discovery) {
    case "metal":
    case "offlinium":
    case "wreck":
      return i18n.t(`space:reports.exploration.${report.discovery}`, { target, gains });
    case "survivor":
      return i18n.t("space:reports.exploration.survivor", {
        target,
        name: report.survivorName ?? "?",
      });
    default:
      return i18n.t("space:reports.exploration.nothing", { target });
  }
}

/** What an expedition did on arrival, in a sentence. */
export function describeReport(report: ExpeditionReport): string {
  const target = report.targetName;
  switch (report.outcome) {
    case "founded":
      return i18n.t("space:reports.founded", { target, colonists: report.colonists });
    case "delivered":
      return i18n.t("space:reports.delivered", { target, cargo: formatResources(report.cargo) });
    case "explored":
      return describeExploration(report);
    case "returned":
      return i18n.t("space:reports.returned", { target });
  }
}

export const REPORT_ICONS: Record<ExpeditionReport["outcome"], string> = {
  founded: "🏳️",
  delivered: "📦",
  returned: "↩️",
  explored: "🌌",
};
