import type { ReactNode } from "react";
import Modal from "./ui/Modal";
import { useUser } from "../stores/userStore";
import { BUILDINGS } from "../models/buildings";
import {
  POPULATION_ICON,
  RESOURCE_ICONS,
  RESOURCE_TYPES,
} from "../models/resources";
import { REPORT_ICONS, describeReport } from "../utils/expeditionReport";
import { formatDateTime, formatLength, formatSigned } from "../utils/format";
import { achievementTitle, buildingLevelLabel, resourceLabel } from "../i18n/labels";
import { useTranslation } from "react-i18next";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-4">
      <h3 className="m-0 text-[0.9rem] font-bold text-(--gray-700)">{title}</h3>
      <ul className="m-0 mt-1.5 grid list-none gap-1 p-0 text-[0.82rem] leading-snug text-(--gray-600)">
        {children}
      </ul>
    </section>
  );
}

/**
 * Tells the player what happened while they were away: levels reached, ships
 * landed, new inhabitants, achievements and what the planets produced.
 */
export default function AbsenceReportModal() {
  const { t } = useTranslation();
  const report = useUser((state) => state.absenceReport);
  const dismiss = useUser((state) => state.dismissAbsenceReport);
  // The question about unobserved time comes first: one dialog at a time.
  const hasUnconfirmedGaps = useUser(
    (state) => state.user.periodList.unconfirmedGaps.length > 0,
  );

  const gains = report
    ? RESOURCE_TYPES.filter((type) => report.gains[type] !== undefined)
    : [];
  const hasPopulation = report !== null && Math.abs(report.population) >= 1;

  return (
    <Modal
      isOpen={report !== null && !hasUnconfirmedGaps}
      title={t("common:absence.title")}
      message={
        report
          ? t("common:absence.message", {
              duration: formatLength(report.to - report.from),
              date: formatDateTime(report.from),
            })
          : ""
      }
      onClose={dismiss}
      size="lg"
    >
      {report && (
        <>
          {(gains.length > 0 || hasPopulation) && (
            <Section title={t("common:absence.production")}>
              {gains.map((type) => (
                <li key={type}>
                  <span aria-hidden="true">{RESOURCE_ICONS[type]}</span> {t("common:absence.resource", { label: resourceLabel(type) })}{" "}
                  <strong className="font-(--mono) text-(--gray-900)">
                    {formatSigned(report.gains[type] ?? 0)}
                  </strong>
                </li>
              ))}
              {hasPopulation && (
                <li>
                  <span aria-hidden="true">{POPULATION_ICON}</span> {t("common:absence.population")}{" "}
                  <strong className="font-(--mono) text-(--gray-900)">
                    {formatSigned(report.population)}
                  </strong>
                </li>
              )}
            </Section>
          )}
          {report.constructions.length > 0 && (
            <Section title={t("common:absence.constructions")}>
              {report.constructions.map((item) => (
                <li key={`${item.planetName}-${item.type}-${item.level}`}>
                  <span aria-hidden="true">{BUILDINGS[item.type].icon}</span>{" "}
                  {t("common:absence.construction", {
                    building: buildingLevelLabel(item.type, item.level),
                    planet: item.planetName,
                  })}
                </li>
              ))}
            </Section>
          )}
          {report.flights.length > 0 && (
            <Section title={t("common:absence.flights")}>
              {report.flights.map((flight) => (
                <li key={flight.id}>
                  <span aria-hidden="true">{REPORT_ICONS[flight.outcome]}</span>{" "}
                  {describeReport(flight)}
                </li>
              ))}
            </Section>
          )}
          {report.inhabitants.length > 0 && (
            <Section title={t("common:absence.inhabitants")}>
              {report.inhabitants.map((inhabitant) => (
                <li key={`${inhabitant.planetName}-${inhabitant.name}`}>
                  <span aria-hidden="true">👤</span>{" "}
                  {t("common:absence.settled", {
                    name: inhabitant.name,
                    planet: inhabitant.planetName,
                  })}
                </li>
              ))}
            </Section>
          )}
          {report.achievements.length > 0 && (
            <Section title={t("common:absence.achievements")}>
              {report.achievements.map((id) => (
                <li key={id}>
                  <span aria-hidden="true">🏆</span> {achievementTitle(id)}
                </li>
              ))}
            </Section>
          )}
        </>
      )}
      <div className="mt-5 grid">
        <button
          type="button"
          className="min-h-11 cursor-pointer rounded-[10px] border-0 bg-(--accent-solid) px-3.5 text-[0.86rem] font-bold text-(--on-color)"
          onClick={dismiss}
          autoFocus
        >
          {t("common:gotIt")}
        </button>
      </div>
    </Modal>
  );
}
