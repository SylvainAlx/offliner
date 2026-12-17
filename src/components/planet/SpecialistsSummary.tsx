import type { Colony } from "../../models/colony";
import {
  SPECIALTIES,
  SPECIALTY_TYPES,
  describeSpecialtyBonus,
} from "../../models/specialty";
import { specialtyLabel } from "../../i18n/labels";
import { useTranslation } from "react-i18next";

/** The notable inhabitants' bonuses on a planet. */
export default function SpecialistsSummary({ colony }: { colony: Colony }) {
  const { t } = useTranslation("planet");
  const present = SPECIALTY_TYPES.filter((type) => colony.specialists[type] > 0);

  return (
    <div className="rounded-lg border border-(--accent-border) bg-(--accent-bg) px-2.5 py-2 text-[0.76rem] text-(--gray-800)">
      <strong className="block text-(--gray-900)">{t("specialists.title")}</strong>
      {present.length === 0 ? (
        <p className="m-0 mt-1 text-(--gray-600)">
          {t("specialists.none")}
        </p>
      ) : (
        <ul className="m-0 mt-1 grid list-none gap-0.5 p-0">
          {present.map((type) => (
            <li key={type}>
              {t("specialists.item", {
                icon: SPECIALTIES[type].icon,
                specialty: specialtyLabel(type),
                times: colony.specialists[type] > 1 ? ` ×${colony.specialists[type]}` : "",
                bonus: describeSpecialtyBonus(type, colony.specialists[type]),
              })}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
