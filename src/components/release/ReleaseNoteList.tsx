import type { ReleaseNote } from "../../models/release";
import { getLanguage } from "../../i18n/locale";

/** Release notes, newest first: title, version, date and what changed. */
export default function ReleaseNoteList({ notes }: { notes: readonly ReleaseNote[] }) {
  return (
    <>
      {notes.map((note) => (
        <section key={note.version} className="mt-4">
          <h3 className="m-0 text-[0.9rem] font-bold text-(--gray-700)">{note.title}</h3>
          <p className="m-0 text-[0.74rem] text-(--gray-600)">
            Version {note.version} ·{" "}
            <time dateTime={note.date}>
              {new Date(note.date).toLocaleDateString(getLanguage(), { dateStyle: "long" })}
            </time>
          </p>
          <ul className="m-0 mt-2 grid list-disc gap-1.5 pl-5 text-[0.84rem] leading-normal text-(--gray-600)">
            {note.changes.map((change) => (
              <li key={change}>{change}</li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
