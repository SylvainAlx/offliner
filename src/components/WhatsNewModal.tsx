import Modal from "./ui/Modal";
import ReleaseNoteList from "./release/ReleaseNoteList";
import { useRelease } from "../stores/releaseStore";
import { useUser } from "../stores/userStore";
import { OFFLINER_VERSION } from "../utils/constants";
import { useTranslation } from "react-i18next";

/** Tells the player, once, what the last minor or major versions brought. */
export default function WhatsNewModal() {
  const { t } = useTranslation();
  const notes = useRelease((state) => state.unseenNotes);
  const markSeen = useRelease((state) => state.markSeen);
  // The question about unobserved time, then the report of the absence, come
  // first: one dialog at a time.
  const hasUnconfirmedGaps = useUser(
    (state) => state.user.periodList.unconfirmedGaps.length > 0,
  );
  const hasAbsenceReport = useUser((state) => state.absenceReport !== null);

  return (
    <Modal
      isOpen={notes.length > 0 && !hasUnconfirmedGaps && !hasAbsenceReport}
      title={t("common:release.whatsNew")}
      message={t("common:release.updated", { version: OFFLINER_VERSION })}
      onClose={markSeen}
    >
      <ReleaseNoteList notes={notes} />
      <div className="mt-5 grid">
        <button
          type="button"
          className="min-h-11 cursor-pointer rounded-[10px] border-0 bg-(--accent-solid) px-3.5 text-[0.86rem] font-bold text-(--on-color)"
          onClick={markSeen}
          autoFocus
        >
          {t("common:gotIt")}
        </button>
      </div>
    </Modal>
  );
}
