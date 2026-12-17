import { useRef, useState, type ChangeEvent } from "react";
import { useBackup } from "../stores/backupStore";
import { useOnlineStatus } from "../stores/onlineStatusStore";
import { useUser } from "../stores/userStore";
import { userRepository } from "../services/userRepository";
import { SAVE_VERSION } from "../models/user";
import { MAX_BACKUP_FILE_BYTES } from "../utils/constants";
import { downloadJson, getBackupFileName } from "../utils/download";
import { useTranslation } from "react-i18next";

export function useDataBackup() {
  const { t } = useTranslation("account");
  const saveUser = useUser((state) => state.saveUser);
  const importFromSnapshot = useUser((state) => state.importFromSnapshot);
  const resetAll = useUser((state) => state.resetAll);
  const refreshOnlineStatus = useOnlineStatus((state) => state.refreshFromUser);
  const markBackedUp = useBackup((state) => state.markBackedUp);
  const clearBackupHistory = useBackup((state) => state.clearBackupHistory);
  const requestProtection = useBackup((state) => state.requestProtection);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  type Feedback = {
    kind: "success" | "error";
    message: string;
  };

  function isBackupData(value: unknown): value is Record<string, unknown> {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      return false;
    }

    const record = value as Record<string, unknown>;
    const isObject = (item: unknown): item is Record<string, unknown> =>
      typeof item === "object" && item !== null && !Array.isArray(item);

    return (
      typeof record.name === "string" &&
      typeof record.createdAt === "number" &&
      Number.isFinite(record.createdAt) &&
      isObject(record.periodList) &&
      Array.isArray(record.periodList.days) &&
      record.saveVersion === SAVE_VERSION &&
      Array.isArray(record.colonies) &&
      record.colonies.length > 0
    );
  }

  async function handleExport() {
    if (typeof window === "undefined") return;

    await saveUser();
    const data = await userRepository.exportSnapshot();

    if (!data) {
      setFeedback({
        kind: "error",
        message: t("data.feedback.readError"),
      });
      return;
    }

    downloadJson(data, getBackupFileName());
    markBackedUp(Date.now());
    void requestProtection();

    setFeedback({
      kind: "success",
      message: t("data.feedback.exported"),
    });
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (file.size > MAX_BACKUP_FILE_BYTES) {
      setFeedback({
        kind: "error",
        message: t("data.feedback.tooLarge"),
      });
      return;
    }

    try {
      const parsedData: unknown = JSON.parse(await file.text());

      if (!isBackupData(parsedData)) {
        throw new Error("format");
      }

      await saveUser();
      await importFromSnapshot(parsedData);
      refreshOnlineStatus();
      markBackedUp(Date.now());
      setFeedback({
        kind: "success",
        message: t("data.feedback.restored"),
      });
    } catch (error) {
      if (error instanceof Error && error.message === "format") {
        setFeedback({
          kind: "error",
          message: t("data.feedback.notBackup"),
        });
        return;
      }

      setFeedback({
        kind: "error",
        message: t("data.feedback.importError"),
      });
    }
  }

  async function handleClearAll() {
    if (typeof window === "undefined") return;

    await resetAll();
    refreshOnlineStatus();
    clearBackupHistory();
    setFeedback({
      kind: "success",
      message: t("data.feedback.cleared"),
    });
  }

  return {
    feedback,
    fileInputRef,
    handleExport,
    handleImport,
    handleClearAll,
    isResetModalOpen,
    setIsResetModalOpen,
    isImportModalOpen,
    setIsImportModalOpen,
    isExportModalOpen,
    setIsExportModalOpen,
  };
}
