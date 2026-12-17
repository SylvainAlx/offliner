import { useState } from "react";
import Modal from "../ui/Modal";
import InstallSteps from "./InstallSteps";
import { useInstall } from "../../stores/installStore";
import { useTranslation } from "react-i18next";

const DISMISSED_KEY = "offliner:install-banner-dismissed";

/** Reminder shown in the app while it runs in a browser tab. */
export default function InstallBanner() {
  const { t } = useTranslation(["install", "common"]);
  const isStandalone = useInstall((state) => state.isStandalone);
  const platform = useInstall((state) => state.platform);
  const [isOpen, setIsOpen] = useState(false);
  const [isDismissed, setIsDismissed] = useState(
    () => sessionStorage.getItem(DISMISSED_KEY) === "1",
  );

  if (isStandalone || isDismissed) return null;

  const isDesktop = platform === "desktop";

  return (
    <>
      <div
        className="mx-auto mb-4 flex w-[min(calc(100%-32px),1080px)] items-center gap-3 rounded-[14px] border border-[rgba(170,59,255,0.25)] bg-white/90 px-3.5 py-2.5 text-[0.84rem] text-(--gray-700) shadow-(--shadow-sm)"
        role="region"
        aria-label={t("banner.aria")}
      >
        <img
          className="size-8 shrink-0 rounded-lg"
          src="/icons/logo.svg"
          alt=""
        />
        <p className="m-0 flex-1">
          {isDesktop
            ? t("banner.desktop")
            : t("banner.browser")}
        </p>
        <button
          type="button"
          className="min-h-11 shrink-0 cursor-pointer rounded-[10px] border-0 bg-(--accent-solid) px-3.5 text-[0.82rem] font-bold text-(--on-color)"
          onClick={() => setIsOpen(true)}
        >
          {isDesktop ? t("banner.openOnMobile") : t("banner.install")}
        </button>
        <button
          type="button"
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-[10px] border-0 bg-transparent text-[1.3rem] text-(--gray-600) hover:bg-(--gray-50)"
          aria-label={t("banner.dismiss")}
          onClick={() => {
            sessionStorage.setItem(DISMISSED_KEY, "1");
            setIsDismissed(true);
          }}
        >
          ×
        </button>
      </div>
      <Modal
        isOpen={isOpen}
        title={
          isDesktop ? t("banner.desktopTitle") : t("banner.installTitle")
        }
        message={t("banner.quick")}
        onClose={() => setIsOpen(false)}
      >
        <div className="mt-4">
          <InstallSteps />
        </div>
        <button
          type="button"
          className="mt-4 min-h-10 w-full cursor-pointer rounded-[10px] border border-(--gray-200) bg-(--gray-50) text-[0.82rem] font-bold text-(--gray-700)"
          onClick={() => setIsOpen(false)}
        >
          {t("common:close")}
        </button>
      </Modal>
    </>
  );
}
