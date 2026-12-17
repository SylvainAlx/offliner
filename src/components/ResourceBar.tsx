import { useUser } from "../stores/userStore";
import OffliniumChip from "./OffliniumChip";
import Chip from "./ui/Chip";
import {
  ENERGY_ICON,
  POPULATION_ICON,
  RESOURCE_ICONS,
  RESOURCE_TYPES,
  formatAmount,
} from "../models/resources";
import { resourceLabel } from "../i18n/labels";
import { useTranslation } from "react-i18next";

/** Stocks, energy balance and population, always in sight. */
export default function ResourceBar() {
  const { t } = useTranslation("planet");
  const user = useUser((state) => state.user);
  // Metal, food, energy and population are the planet's; Offlinium, the player's.
  const colony = user.activeColony;
  const resources = user.getResources(colony);
  const economy = colony.economy;
  const energyBalance = economy.energyProduced - economy.energyConsumed;

  return (
    <div
      className="flex flex-wrap justify-start gap-1.5"
      aria-label={t("resourceBar.aria")}
    >
      {RESOURCE_TYPES.map((type) => {
        // Offlinium has its own chip, which comes alive offline.
        if (type === "offlinium") return <OffliniumChip key={type} />;
        // Metal and food stop at the depot's capacity.
        const isFull = resources[type] >= economy.storageCapacity[type];
        const amount = formatAmount(resources[type]);
        const capacity = formatAmount(economy.storageCapacity[type]);
        return (
          <Chip
            key={type}
            tone={isFull ? "warning" : "default"}
            title={t(isFull ? "resourceBar.titleFull" : "resourceBar.title", {
              resource: resourceLabel(type),
              amount,
              capacity,
            })}
            aria-label={t(isFull ? "resourceBar.chipAriaFull" : "resourceBar.chipAria", {
              resource: resourceLabel(type),
              amount,
              capacity,
            })}
          >
            <span aria-hidden="true">{RESOURCE_ICONS[type]}</span>
            {amount}
            {isFull && <span aria-hidden="true">·max</span>}
          </Chip>
        );
      })}
      <Chip
        tone={energyBalance < 0 ? "danger" : "default"}
        title={t("resourceBar.energyTitle")}
        aria-label={t("resourceBar.energyAria", { amount: formatAmount(energyBalance) })}
      >
        <span aria-hidden="true">{ENERGY_ICON}</span>
        {energyBalance < 0 ? "−" : ""}
        {formatAmount(Math.abs(energyBalance))}
      </Chip>
      <Chip
        title={t("resourceBar.populationTitle")}
        aria-label={t("resourceBar.populationAria", {
          population: Math.floor(colony.population),
          max: formatAmount(economy.populationMax),
        })}
      >
        <span aria-hidden="true">{POPULATION_ICON}</span>
        {Math.floor(colony.population)}/{formatAmount(economy.populationMax)}
      </Chip>
    </div>
  );
}
