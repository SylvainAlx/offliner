import { useState } from "react";
import { isAnalyticsEnabled, setAnalyticsEnabled } from "../services/analytics";
import Card from "./ui/Card";

/** The player can turn the anonymous audience measurement off at any time. */
export default function AnalyticsSettings() {
  const [enabled, setEnabled] = useState(isAnalyticsEnabled);

  function toggle() {
    setAnalyticsEnabled(!enabled);
    setEnabled(!enabled);
  }

  return (
    <Card
      ariaLabel="Mesure d'audience"
      title="Mesure d'audience"
      subtitle="Offliner compte anonymement les onglets ouverts et les liens externes cliqués, pour savoir ce qui sert."
    >
      <div className="flex w-full flex-col gap-3">
        <p className="m-0 text-[0.85rem] leading-[1.55] text-(--gray-600)">
          Sans cookie ni identifiant, et sans rien de votre partie : seulement
          la page ouverte, les liens externes sur lesquels vous cliquez
          (GitHub, don…), le type d&apos;appareil et une localisation approximative. Le navigateur qui demande de ne pas être suivi est
          respecté.
        </p>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[10px] border text-[0.85rem] font-bold focus-visible:outline-2 focus-visible:outline-(--accent) focus-visible:outline-offset-1 ${
            enabled
              ? "border-(--accent-solid) bg-(--accent-solid) text-(--on-color)"
              : "border-(--gray-200) bg-(--surface) text-(--gray-700) hover:bg-(--gray-100)"
          }`}
          onClick={toggle}
        >
          {enabled ? "Mesure d'audience activée" : "Mesure d'audience désactivée"}
        </button>
      </div>
    </Card>
  );
}
