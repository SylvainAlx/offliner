import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useUser } from "../../stores/userStore";
import { getPlanetKind } from "../../models/planet";
import type { Nation } from "../../models/nation";
import type { User } from "../../models/user";
import { formatAmount } from "../../models/resources";
import { regimeLabel } from "../../i18n/labels";
import { SITE_URL } from "../../utils/constants";
import { formatCalendarDate } from "../../utils/format";
import type { NationCardContent } from "../../utils/nationCard";
import i18n from "i18next";
import Card from "../ui/Card";
import Button from "../ui/Button";
import BuildingLocked from "../BuildingLocked";
import NationCard from "./NationCard";
import NationForm from "./NationForm";
import { exampleCard } from "./exampleCard";

function getCardContent(user: User, nation: Nation): NationCardContent | null {
  const capital = user.capital;
  if (!capital) return null;
  const fact = (key: "capital" | "leader" | "founded" | "planets" | "population" | "score", value: string) => ({
    label: i18n.t(`nation:card.${key}`),
    value,
  });
  return {
    flag: nation.flag,
    name: nation.name,
    regime: regimeLabel(nation.regime),
    motto: nation.motto,
    facts: [
      fact("capital", capital.planet.name),
      fact("leader", user.getLeader(capital.id)?.name ?? "—"),
      fact("founded", formatCalendarDate(nation.foundedAt)),
      fact("planets", formatAmount(user.colonies.length)),
      fact("population", formatAmount(user.sumOverColonies((colony) => Math.floor(colony.population)))),
      fact("score", formatAmount(user.score)),
    ],
    footer: i18n.t("nation:card.footer", { site: new URL(SITE_URL).host }),
    planetSeed: capital.planet.seed,
    planetKind: getPlanetKind(capital.planet),
  };
}

/** The nation led from the palace: its identity, its flag and its calling card. */
export default function NationSection({ onGoToPlanet }: { onGoToPlanet: () => void }) {
  const { t } = useTranslation(["nation", "layout"]);
  const user = useUser((state) => state.user);
  const [isEditing, setIsEditing] = useState(false);
  const { nation, capital } = user;

  if (!capital) {
    return (
      <BuildingLocked
        type="palace"
        title={t("title")}
        subtitle={t("locked.subtitle")}
        purpose={t("locked.purpose")}
        onGoToPlanet={onGoToPlanet}
      >
        <div className="flex w-full flex-col gap-2">
          <p className="m-0 text-center text-[0.8rem] font-bold text-(--gray-700)">
            {t("locked.example")}
          </p>
          <NationCard content={exampleCard()} canSend={false} />
        </div>
      </BuildingLocked>
    );
  }

  const content = nation && getCardContent(user, nation);
  return (
    <Card
      ariaLabel={t("title")}
      title={nation?.name ?? t("title")}
      subtitle={
        nation
          ? t("subtitle", { regime: regimeLabel(nation.regime), capital: capital.planet.name })
          : t("foundSubtitle", { capital: capital.planet.name })
      }
    >
      {isEditing || !content ? (
        <NationForm nation={nation} onDone={() => setIsEditing(false)} />
      ) : (
        <>
          <NationCard content={content} />
          <Button onClick={() => setIsEditing(true)}>{t("edit")}</Button>
          <p className="m-0 text-center text-[0.74rem] text-(--gray-600)">{t("card.private")}</p>
        </>
      )}
    </Card>
  );
}
