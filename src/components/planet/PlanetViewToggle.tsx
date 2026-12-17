import type { PlanetView } from "./planetView";
import { useTranslation } from "react-i18next";

const OPTIONS: Array<{ view: PlanetView; icon: string }> = [
  { view: "surface", icon: "🪐" },
  { view: "list", icon: "☰" },
];

export default function PlanetViewToggle({
  view,
  onChange,
}: {
  view: PlanetView;
  onChange: (view: PlanetView) => void;
}) {
  const { t } = useTranslation("planet");
  return (
    <div
      className="ml-auto inline-flex rounded-full border border-(--gray-200) bg-(--surface) p-0.5"
      role="radiogroup"
      aria-label={t("view.group")}
    >
      {OPTIONS.map((option) => {
        const selected = option.view === view;
        return (
          <button
            key={option.view}
            type="button"
            role="radio"
            aria-checked={selected}
            className={`min-h-8 cursor-pointer rounded-full px-3 text-[0.75rem] font-bold focus-visible:outline-2 focus-visible:outline-(--accent) focus-visible:outline-offset-1 ${
              selected
                ? "bg-(--accent-solid) text-(--on-color)"
                : "text-(--gray-700) hover:bg-(--gray-100)"
            }`}
            onClick={() => onChange(option.view)}
          >
            <span aria-hidden="true">{option.icon}</span> {t(`view.${option.view}`)}
          </button>
        );
      })}
    </div>
  );
}
