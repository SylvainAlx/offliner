import Modal from "./ui/Modal";
import { useUnobservedGapPrompt } from "../hooks/useUnobservedGapPrompt";
import { useTranslation } from "react-i18next";

/**
 * Asks the player, after the app could not observe the device for a while,
 * whether they stayed offline. Nothing of that time is credited without a yes.
 */
export default function UnobservedGapPrompt() {
  const { t } = useTranslation();
  const { isOpen, sinceLabel, durationLabel, capLabel, isCapped, answer } =
    useUnobservedGapPrompt();

  return (
    <Modal
      isOpen={isOpen}
      title={t("common:gap.title")}
      message={t("common:gap.message", { since: sinceLabel, duration: durationLabel })}
      // An answer is required: closing the dialog would leave the time pending.
      onClose={() => undefined}
    >
      <p className="m-0 mt-3 text-[0.8rem] leading-normal text-(--gray-600)">
        {isCapped
          ? t("common:gap.capped", { cap: capLabel })
          : t("common:gap.honest")}
      </p>
      <div className="mt-5 grid gap-2">
        <button
          type="button"
          className="min-h-11 cursor-pointer rounded-[10px] border-0 bg-(--green-solid) px-3.5 text-[0.86rem] font-bold text-(--on-color)"
          onClick={() => answer(true)}
        >
          {t("common:gap.yes")}
        </button>
        <button
          type="button"
          className="min-h-11 cursor-pointer rounded-[10px] border border-(--gray-200) bg-(--gray-50) px-3.5 text-[0.86rem] font-bold text-(--gray-700)"
          onClick={() => answer(false)}
        >
          {t("common:gap.no")}
        </button>
      </div>
    </Modal>
  );
}
