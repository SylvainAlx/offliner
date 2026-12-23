import i18n from "i18next";
import { DEFAULT_FLAG } from "../../models/nation";
import { formatAmount } from "../../models/resources";
import { regimeLabel } from "../../i18n/labels";
import { SITE_URL } from "../../utils/constants";
import type { NationCardContent } from "../../utils/nationCard";

/** A made-up nation, to show what the palace opens. */
export function exampleCard(): NationCardContent {
  return {
    flag: DEFAULT_FLAG,
    name: "Velora",
    regime: regimeLabel("federation"),
    motto: i18n.t("nation:form.mottoPlaceholder"),
    facts: [
      { label: i18n.t("nation:card.capital"), value: "Velora II" },
      { label: i18n.t("nation:card.leader"), value: "Orane Kessler" },
      { label: i18n.t("nation:card.planets"), value: formatAmount(4) },
      { label: i18n.t("nation:card.population"), value: formatAmount(1250) },
      { label: i18n.t("nation:card.score"), value: formatAmount(342) },
    ],
    footer: i18n.t("nation:card.footer", { site: new URL(SITE_URL).host }),
    planetSeed: "velora",
    planetKind: "ocean",
  };
}
