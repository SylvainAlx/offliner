import { useState, type ComponentType } from "react";
import { useTranslation } from "react-i18next";
import Modal from "../ui/Modal";
import type { Language } from "../../i18n/languages";
import { getLanguage } from "../../i18n/locale";
import LegalNoticeEn from "./LegalNoticeEn";
import LegalNoticeFr from "./LegalNoticeFr";

/**
 * The legal notice, written out in each language rather than cut into keys:
 * it is read as a whole. A language without its version does not compile.
 */
const CONTENT: Record<Language, ComponentType> = { fr: LegalNoticeFr, en: LegalNoticeEn };

/** A link that opens the legal notice, for the footer and the home page. */
export default function LegalNoticeLink({ className = "" }: { className?: string }) {
  const { t } = useTranslation("common");
  const [isOpen, setIsOpen] = useState(false);
  const Content = CONTENT[getLanguage()];
  return (
    <>
      <button
        type="button"
        className={`cursor-pointer border-0 bg-transparent p-0 font-[inherit] text-inherit underline underline-offset-2 hover:text-(--gray-900) ${className}`}
        onClick={() => setIsOpen(true)}
      >
        {t("legal.link")}
      </button>
      <Modal
        isOpen={isOpen}
        title={t("legal.title")}
        message={t("legal.message")}
        onClose={() => setIsOpen(false)}
        size="lg"
      >
        <Content />
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            className="min-h-10 cursor-pointer rounded-[10px] border-0 bg-(--accent-solid) px-4 text-[0.8rem] font-bold text-(--on-color)"
            onClick={() => setIsOpen(false)}
          >
            {t("close")}
          </button>
        </div>
      </Modal>
    </>
  );
}
