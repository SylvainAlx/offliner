import { useState } from "react";
import { useInstall } from "../stores/installStore";
import { useUser } from "../stores/userStore";
import { userRepository } from "../services/userRepository";
import { downloadJson, getBackupFileName } from "../utils/download";
import i18n from "i18next";

export type InstallFeedback = { kind: "success" | "error"; message: string };

export function useInstallGuide() {
  const platform = useInstall((state) => state.platform);
  const canPrompt = useInstall((state) => state.canPrompt);
  const justInstalled = useInstall((state) => state.justInstalled);
  const promptInstall = useInstall((state) => state.promptInstall);
  const hasProgress = useUser((state) => {
    const { user } = state;
    return (
      user.colonies.some(
        (colony) => colony.planet.totalLevels > 0 || colony.planet.construction !== null,
      ) ||
      user.periodList.days.length > 0 ||
      user.periodList.openPeriodStart !== null
    );
  });
  const [feedback, setFeedback] = useState<InstallFeedback | null>(null);

  const appUrl =
    typeof window === "undefined" ? "" : `${window.location.origin}/`;

  async function install() {
    const outcome = await promptInstall();
    if (outcome === "dismissed") {
      setFeedback({
        kind: "error",
        message: i18n.t("install:feedback.dismissed"),
      });
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(appUrl);
      setFeedback({ kind: "success", message: i18n.t("install:feedback.copied") });
    } catch {
      setFeedback({ kind: "error", message: i18n.t("install:feedback.copyThis", { url: appUrl }) });
    }
  }

  // On iPhone, an app added to the home screen may not share the storage of
  // Safari: progress made in the browser has to be carried over by a backup.
  async function exportProgress() {
    await useUser.getState().saveUser();
    const data = await userRepository.exportSnapshot();
    if (!data) {
      setFeedback({ kind: "error", message: i18n.t("install:feedback.nothing") });
      return;
    }
    downloadJson(data, getBackupFileName());
    setFeedback({
      kind: "success",
      message: i18n.t("install:feedback.exported"),
    });
  }

  return {
    platform,
    canPrompt,
    justInstalled,
    hasProgress,
    appUrl,
    feedback,
    install,
    copyLink,
    exportProgress,
  };
}
