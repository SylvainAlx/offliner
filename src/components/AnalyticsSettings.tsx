import { useState } from "react";
import { isAnalyticsEnabled, setAnalyticsEnabled } from "../services/analytics";
import Card from "./ui/Card";
import { useTranslation } from "react-i18next";

/** The player can turn the anonymous audience measurement off at any time. */
export default function AnalyticsSettings() {
  const { t } = useTranslation("account");
  const [enabled, setEnabled] = useState(isAnalyticsEnabled);

  function toggle() {
    setAnalyticsEnabled(!enabled);
    setEnabled(!enabled);
  }

  return (
    <Card
      ariaLabel={t("analytics.title")}
      title={t("analytics.title")}
      subtitle={t("analytics.subtitle")}
    >
      <div className="flex w-full flex-col gap-3">
        <p className="m-0 text-[0.85rem] leading-[1.55] text-(--gray-600)">
          {t("analytics.details")}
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
          {enabled ? t("analytics.enabled") : t("analytics.disabled")}
        </button>
      </div>
    </Card>
  );
}
