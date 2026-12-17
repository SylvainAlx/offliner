import { Fragment, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

/**
 * Renders the app again from scratch when the language changes. Components
 * that format dates or numbers without useTranslation() then follow too.
 * Changing language is rare: losing an open form or modal is acceptable.
 */
export default function LanguageBoundary({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  return <Fragment key={i18n.resolvedLanguage}>{children}</Fragment>;
}
