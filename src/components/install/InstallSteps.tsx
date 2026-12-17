import type { ReactNode } from "react";
import Button from "../ui/Button";
import QrCode from "./QrCode";
import {
  AddToHomeIcon,
  CheckIcon,
  MoreHorizontalIcon,
  MoreVerticalIcon,
  ShareIcon,
} from "./icons";
import { useInstallGuide } from "../../hooks/useInstallGuide";
import { Trans, useTranslation } from "react-i18next";

function Steps({ children }: { children: ReactNode }) {
  return <ol className="m-0 grid list-none gap-2.5 p-0">{children}</ol>;
}

function Step({ index, children }: { index: number; children: ReactNode }) {
  return (
    <li className="flex items-start gap-3 rounded-[14px] border border-(--gray-100) bg-white p-3 text-[0.86rem] leading-normal text-(--gray-700)">
      <span
        className="grid size-7 shrink-0 place-items-center rounded-full bg-(--accent-solid) text-[0.8rem] font-extrabold text-(--on-color)"
        aria-hidden="true"
      >
        {index}
      </span>
      <span className="pt-0.5">{children}</span>
    </li>
  );
}

function Key({ children }: { children?: ReactNode }) {
  return (
    <strong className="inline-flex items-center gap-1 rounded-md bg-(--gray-100) px-1.5 py-px font-semibold text-(--gray-900)">
      {children}
    </strong>
  );
}

/** Platform-specific instructions to install Offliner as an app. */
export default function InstallSteps() {
  const { t } = useTranslation("install");
  const {
    platform,
    canPrompt,
    justInstalled,
    hasProgress,
    appUrl,
    feedback,
    install,
    copyLink,
    exportProgress,
  } = useInstallGuide();

  if (justInstalled) {
    return (
      <div
        className="flex items-start gap-3 rounded-[14px] border border-green-200 bg-(--green-bg) p-4 text-(--green-dark)"
        role="status"
      >
        <CheckIcon />
        <div>
          <p className="m-0 font-extrabold">{t("steps.installed")}</p>
          <p className="m-0 mt-1 text-[0.84rem] text-(--gray-700)">
            {t("steps.openFromHome")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {platform === "android" &&
        (canPrompt ? (
          <div className="grid gap-2">
            <Button onClick={() => void install()} className="w-full">
              {t("steps.install")}
            </Button>
            <p className="m-0 text-center text-[0.76rem] text-(--gray-600)">
              {t("steps.free")}
            </p>
          </div>
        ) : (
          <Steps>
            <Step index={1}>
              <Trans
                t={t}
                i18nKey="steps.android1"
                components={{ menu: <Key><MoreVerticalIcon /></Key> }}
              />
            </Step>
            <Step index={2}>
              <Trans t={t} i18nKey="steps.android2" components={{ key: <Key /> }} />
            </Step>
            <Step index={3}>
              {t("steps.android3")}
            </Step>
          </Steps>
        ))}

      {platform === "ios" && (
        <Steps>
          <Step index={1}>
            <Trans
              t={t}
              i18nKey="steps.ios1"
              components={{
                share: <Key><ShareIcon /> {t("steps.iosShare")}</Key>,
                more: <Key><MoreHorizontalIcon /></Key>,
              }}
            />
          </Step>
          <Step index={2}>
            <Trans
              t={t}
              i18nKey="steps.ios2"
              components={{ home: <Key><AddToHomeIcon /> {t("steps.iosHome")}</Key> }}
            />
          </Step>
          <Step index={3}>
            <Trans t={t} i18nKey="steps.ios3" components={{ key: <Key /> }} />
          </Step>
        </Steps>
      )}

      {platform === "in-app" && (
        <>
          <p className="m-0 text-[0.86rem] leading-normal text-(--gray-700)">
            {t("steps.inApp")}
          </p>
          <Steps>
            <Step index={1}>
              <Trans
                t={t}
                i18nKey="steps.inApp1"
                components={{
                  more: <Key><MoreHorizontalIcon /></Key>,
                  menu: <Key><MoreVerticalIcon /></Key>,
                }}
              />
            </Step>
            <Step index={2}>
              <Trans t={t} i18nKey="steps.inApp2" components={{ key: <Key /> }} />
            </Step>
            <Step index={3}>{t("steps.inApp3")}</Step>
          </Steps>
          <Button onClick={() => void copyLink()} color="var(--green-solid)" className="w-full">
            {t("steps.copyLink")}
          </Button>
        </>
      )}

      {platform === "desktop" && (
        <div className="@container">
        <div className="flex items-center gap-5 @max-md:flex-col @max-md:text-center">
          <div className="shrink-0 rounded-[18px] border border-(--gray-100) bg-white p-2.5 shadow-(--shadow-md)">
            <QrCode value={appUrl} />
          </div>
          <div className="grid gap-2 text-[0.86rem] leading-normal text-(--gray-700)">
            <p className="m-0">
              {t("steps.scan")}
            </p>
            <p className="m-0 font-mono text-[0.78rem] break-all text-(--gray-600)">
              {appUrl}
            </p>
            {canPrompt && (
              <Button onClick={() => void install()} color="var(--green-solid)">
                {t("steps.installDesktop")}
              </Button>
            )}
          </div>
        </div>
        </div>
      )}

      {platform === "ios" && hasProgress && (
        <div className="grid gap-2 rounded-[14px] border border-amber-200 bg-amber-50 p-3.5 text-[0.8rem] leading-normal text-amber-900">
          <p className="m-0">
            {t("steps.iosProgress")}
          </p>
          <Button onClick={() => void exportProgress()} color="var(--warning-solid)">
            {t("steps.exportProgress")}
          </Button>
        </div>
      )}

      {feedback && (
        <p
          className={`m-0 text-center text-[0.8rem] ${
            feedback.kind === "success" ? "text-(--green-dark)" : "text-(--red-dark)"
          }`}
          role={feedback.kind === "error" ? "alert" : "status"}
        >
          {feedback.message}
        </p>
      )}
    </div>
  );
}
