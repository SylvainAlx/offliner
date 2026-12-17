import { useState } from "react";
import Card from "./ui/Card";
import { useOnlineStatus } from "../stores/onlineStatusStore";
import {
  CONTACT_EMAIL,
  DONATION_URL,
  REPOSITORY_URL,
} from "../utils/constants";
import { getFeedbackUrl } from "../utils/contact";
import i18n from "i18next";

const text = "m-0 text-[0.86rem] leading-normal text-(--gray-600)";
const action =
  "flex min-h-11 items-center justify-center rounded-[10px] px-3.5 text-center text-[0.86rem] font-bold no-underline focus-visible:outline-2 focus-visible:outline-(--accent) focus-visible:outline-offset-2";
const primary = `${action} bg-(--accent-solid) text-(--on-color)`;
const secondary = `${action} border border-(--gray-200) bg-(--gray-50) text-(--gray-700)`;

type CopyState = "idle" | "copied" | "failed";

/** Feedback by mail, the code on GitHub and optional donations. */
export default function Support() {
  const isOnline = useOnlineStatus((state) => state.isOnline);
  const [copyState, setCopyState] = useState<CopyState>("idle");

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopyState("copied");
    } catch {
      // The address stays on screen, to be copied by hand.
      setCopyState("failed");
    }
  }

  return (
    <>
      <Card
        ariaLabel={i18n.t("account:support.feedbackTitle")}
        title={i18n.t("account:support.feedbackTitle")}
        subtitle={i18n.t("account:support.feedbackSubtitle")}
      >
        <div className="grid w-full gap-3">
          <a className={primary} href={getFeedbackUrl()}>
            {i18n.t("account:support.send")}
          </a>
          <button
            type="button"
            className={`${secondary} cursor-pointer`}
            onClick={() => void copyEmail()}
          >
            {i18n.t("account:support.copy")}
          </button>
          <p className={`${text} text-center wrap-anywhere select-all`}>
            {CONTACT_EMAIL}
          </p>
          <p className={`${text} text-center`} role="status">
            {copyState === "copied" && i18n.t("account:support.copied")}
            {copyState === "failed" &&
              i18n.t("account:support.copyFailed")}
          </p>
          <a
            className={secondary}
            href={REPOSITORY_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            {i18n.t("account:support.code")}
          </a>
        </div>
      </Card>

      <Card ariaLabel={i18n.t("account:support.supportTitle")} title={i18n.t("account:support.supportTitle")}>
        <div className="grid w-full gap-3">
          <p className={text}>
            {i18n.t("account:support.donationText")}
          </p>
          {isOnline ? (
            <a
              className={primary}
              href={DONATION_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              {i18n.t("account:support.donate")}
            </a>
          ) : (
            <>
              <button type="button" className={`${primary} border-0 opacity-40`} disabled>
                {i18n.t("account:support.donateOffline")}
              </button>
              <p className={`${text} text-center`}>
                {i18n.t("account:support.offline")}
              </p>
            </>
          )}
        </div>
      </Card>
    </>
  );
}
