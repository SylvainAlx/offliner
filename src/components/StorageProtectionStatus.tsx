import { useEffect, useState } from "react";
import { useBackup } from "../stores/backupStore";
import { useInstall } from "../stores/installStore";
import { useUser } from "../stores/userStore";
import { isBackupReminderDue } from "../models/backup";
import { formatDaysAgo } from "../utils/format";
import { Trans, useTranslation } from "react-i18next";

/** Whether the browser keeps the save, and how old the last backup is. */
export default function StorageProtectionStatus() {
  const { t } = useTranslation("account");
  const protection = useBackup((state) => state.protection);
  const lastBackupAt = useBackup((state) => state.lastBackupAt);
  const refreshProtection = useBackup((state) => state.refreshProtection);
  const requestProtection = useBackup((state) => state.requestProtection);
  const createdAt = useUser((state) => state.user.createdAt);
  const isStandalone = useInstall((state) => state.isStandalone);
  const [now] = useState(() => Date.now());
  const [isRequesting, setIsRequesting] = useState(false);
  const [wasRefused, setWasRefused] = useState(false);

  useEffect(() => {
    void refreshProtection();
  }, [refreshProtection]);

  const isBackupDue = isBackupReminderDue(
    { lastBackupAt, createdAt, snoozedUntil: null },
    now,
  );

  return (
    <div className="grid gap-2">
      {protection === "protected" && (
        <p className="m-0 rounded-[12px] border border-green-200 bg-(--green-bg) px-3.5 py-2.5 text-[0.8rem] leading-normal text-(--green-dark)">
          <Trans t={t} i18nKey="protection.protected" components={{ strong: <strong /> }} />
        </p>
      )}
      {protection === "unprotected" && (
        <div className="grid gap-2 rounded-[12px] border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[0.8rem] leading-normal text-amber-900">
          <p className="m-0">
            <Trans
              t={t}
              i18nKey={isStandalone ? "protection.unprotectedInstalled" : "protection.unprotectedBrowser"}
              components={{ strong: <strong /> }}
            />
          </p>
          <button
            type="button"
            className="min-h-10 w-fit cursor-pointer rounded-[10px] border border-amber-200 bg-transparent px-3 text-[0.78rem] font-bold text-amber-900 disabled:cursor-default disabled:opacity-60"
            disabled={isRequesting}
            onClick={async () => {
              setIsRequesting(true);
              const result = await requestProtection(true);
              setWasRefused(result !== "protected");
              setIsRequesting(false);
            }}
          >
            {t("protection.request")}
          </button>
          {wasRefused && (
            <p className="m-0" role="status">
              {t("protection.refused")}
            </p>
          )}
        </div>
      )}
      {protection === "unsupported" && (
        <p className="m-0 rounded-[12px] border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[0.8rem] leading-normal text-amber-900">
          <Trans t={t} i18nKey="protection.unsupported" components={{ strong: <strong /> }} />
        </p>
      )}

      <p
        className={`m-0 text-[0.8rem] leading-normal ${
          isBackupDue ? "font-bold text-(--red-dark)" : "text-(--gray-600)"
        }`}
      >
        {t("protection.lastBackup", {
          when: lastBackupAt === null ? t("protection.never") : formatDaysAgo(lastBackupAt, now),
        })}
        {isBackupDue && t("protection.due")}
      </p>
    </div>
  );
}
