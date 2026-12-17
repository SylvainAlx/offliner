import Card from "./ui/Card";
import Button from "./ui/Button";
import { useDataBackup } from "../hooks/useDataBackup";
import ConfirmModal from "./ui/ConfirmModal";
import StorageProtectionStatus from "./StorageProtectionStatus";
import { useTranslation } from "react-i18next";

export default function DataBackup() {
  const { t } = useTranslation("account");
  const {
    handleExport,
    handleImport,
    handleClearAll,
    fileInputRef,
    feedback,
    isResetModalOpen,
    setIsResetModalOpen,
    isImportModalOpen,
    setIsImportModalOpen,
    isExportModalOpen,
    setIsExportModalOpen,
  } = useDataBackup();

  return (
    <Card
      ariaLabel={t("data.title")}
      title={t("data.title")}
      subtitle={t("data.subtitle")}
    >
      <div className="w-full">
        <StorageProtectionStatus />

        <p className="mt-4 text-[0.85rem] leading-[1.55] text-(--gray-600)">
          {t("data.intro")}
        </p>

        <div className="mt-4 grid gap-2.25 [&>button]:w-full">
          <Button
            onClick={() => setIsExportModalOpen(true)}
            color="var(--accent-solid)"
          >
            {t("data.export")}
          </Button>
          <Button
            onClick={() => setIsImportModalOpen(true)}
            color="var(--green-solid)"
          >
            {t("data.import")}
          </Button>
          <Button
            onClick={() => setIsResetModalOpen(true)}
            color="var(--red-solid)"
          >
            {t("data.clear")}
          </Button>
          <input
            ref={fileInputRef}
            className="absolute h-px w-px overflow-hidden [clip:rect(0_0_0_0)] [clip-path:inset(50%)] whitespace-nowrap"
            type="file"
            accept="application/json,.json,text/plain,.txt"
            onChange={handleImport}
            aria-label={t("data.fileLabel")}
          />
        </div>

        {feedback && (
          <p
            className={`mt-2.75 text-[0.8rem] leading-[1.45] ${
              feedback.kind === "success"
                ? "text-(--green-dark)"
                : "text-(--red-dark)"
            }`}
            role={feedback.kind === "error" ? "alert" : "status"}
          >
            {feedback.message}
          </p>
        )}
      </div>
      <ConfirmModal
        isOpen={isResetModalOpen}
        title={t("data.clearConfirm.title")}
        message={t("data.clearConfirm.message")}
        confirmLabel={t("data.clearConfirm.confirm")}
        onCancel={() => setIsResetModalOpen(false)}
        onConfirm={() => {
          handleClearAll();
          setIsResetModalOpen(false);
        }}
      />
      <ConfirmModal
        isOpen={isImportModalOpen}
        title={t("data.importConfirm.title")}
        message={t("data.importConfirm.message")}
        confirmLabel={t("data.importConfirm.confirm")}
        onCancel={() => setIsImportModalOpen(false)}
        onConfirm={() => {
          setIsImportModalOpen(false);
          fileInputRef.current?.click();
        }}
      />
      <ConfirmModal
        isOpen={isExportModalOpen}
        title={t("data.exportConfirm.title")}
        message={t("data.exportConfirm.message")}
        confirmLabel={t("data.exportConfirm.confirm")}
        onCancel={() => setIsExportModalOpen(false)}
        onConfirm={() => {
          handleExport();
          setIsExportModalOpen(false);
        }}
      />
    </Card>
  );
}
