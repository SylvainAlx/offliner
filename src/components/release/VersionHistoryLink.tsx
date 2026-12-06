import { useState } from "react";
import Modal from "../ui/Modal";
import ReleaseNoteList from "./ReleaseNoteList";
import { RELEASE_NOTES } from "../../data/releaseNotes";
import { FIRST_VERSION, getReleaseHistory } from "../../models/release";
import { OFFLINER_VERSION } from "../../utils/constants";

/** The app's version, for the footer: it opens the history of the versions. */
export default function VersionHistoryLink() {
  const [isOpen, setIsOpen] = useState(false);
  const notes = getReleaseHistory(RELEASE_NOTES, OFFLINER_VERSION);

  return (
    <>
      <button
        type="button"
        // The padding widens the touch area without moving the text.
        className="-mx-1 -my-2 cursor-pointer border-0 bg-transparent px-1 py-2 font-[inherit] text-inherit underline underline-offset-2 hover:text-(--gray-900)"
        aria-label={`Version ${OFFLINER_VERSION} : voir l'historique des versions`}
        onClick={() => setIsOpen(true)}
      >
        v{OFFLINER_VERSION}
      </button>
      <Modal
        isOpen={isOpen}
        title="Historique des versions"
        message={`Vous utilisez la version ${OFFLINER_VERSION}.`}
        onClose={() => setIsOpen(false)}
        size="lg"
      >
        <ReleaseNoteList notes={notes} />
        <p className="m-0 mt-4 text-[0.74rem] text-(--gray-600)">
          Version {FIRST_VERSION} : lancement d&apos;Offliner.
        </p>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            className="min-h-10 cursor-pointer rounded-[10px] border-0 bg-(--accent-solid) px-4 text-[0.8rem] font-bold text-(--on-color)"
            onClick={() => setIsOpen(false)}
          >
            Fermer
          </button>
        </div>
      </Modal>
    </>
  );
}
