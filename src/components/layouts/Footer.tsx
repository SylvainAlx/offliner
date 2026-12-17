import LegalNoticeLink from "../legal/LegalNotice";
import VersionHistoryLink from "../release/VersionHistoryLink";
import { useTranslation } from "react-i18next";

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer({ onOpenSupport }: { onOpenSupport: () => void }) {
  const { t } = useTranslation("layout");
  return (
    <footer className="text-center px-4 pt-5 pb-8">
      <p className="m-0 text-(--gray-600) text-[0.8rem] font-medium">
        Offliner <VersionHistoryLink /> &copy; {CURRENT_YEAR} Sylvain Alexandre ·{" "}
        <LegalNoticeLink /> ·{" "}
        <button
          type="button"
          className="cursor-pointer border-0 bg-transparent p-0 font-[inherit] text-inherit underline underline-offset-2 hover:text-(--gray-900)"
          onClick={onOpenSupport}
        >
          {t("sections.support.label")}
        </button>
      </p>
    </footer>
  );
}
