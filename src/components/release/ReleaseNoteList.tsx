import type { ReleaseNote } from "../../models/release";
import { getLanguage } from "../../i18n/locale";
import { useTranslation } from "react-i18next";

/** Release notes, newest first: title, version, date and what changed. */
export default function ReleaseNoteList({ notes }: { notes: readonly ReleaseNote[] }) {
  const { t } = useTranslation();
  const language = getLanguage();
  return (
    <>
      {notes.map((note) => (
        <section key={note.version} className="mt-4">
          <h3 className="m-0 text-[0.9rem] font-bold text-(--gray-700)">{note.content[language].title}</h3>
          <p className="m-0 text-[0.74rem] text-(--gray-600)">
            {t("common:release.version", { version: note.version })} ·{" "}
            <time dateTime={note.date}>
              {new Date(note.date).toLocaleDateString(getLanguage(), { dateStyle: "long" })}
            </time>
          </p>
          <ul className="m-0 mt-2 grid list-disc gap-1.5 pl-5 text-[0.84rem] leading-normal text-(--gray-600)">
            {note.content[language].changes.map((change) => (
              <li key={change}>{change}</li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
