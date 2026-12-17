import { useState, type FormEvent } from "react";
import { useUser } from "../../stores/userStore";
import { generateInhabitantName, type Notable } from "../../models/notable";
import { MAX_DESCRIPTION_LENGTH, MAX_NAME_LENGTH } from "../../utils/constants";
import { SPECIALTIES, describeSpecialtyBonus, getSpecialty } from "../../models/specialty";
import CompanionSprite from "../CompanionSprite";
import Modal from "../ui/Modal";
import RandomNameButton from "../ui/RandomNameButton";
import { specialtyLabel } from "../../i18n/labels";
import { notableDescription, notableTitle, toStoredNotableTexts } from "../../i18n/notableTexts";
import { Trans, useTranslation } from "react-i18next";

const inputClass =
  "min-h-11 w-full min-w-0 rounded-[10px] border border-(--gray-200) bg-(--surface) px-3 py-2.5 font-inherit text-[0.9rem] text-(--gray-900) outline-offset-1 focus:outline-2 focus:outline-(--accent-border)";
const labelClass = "mb-1 block text-[0.78rem] font-bold text-(--gray-700)";

/** Lets the player give an inhabitant the name, title and story they want. */
export default function NotableEditModal({
  notable,
  onClose,
}: {
  notable: Notable;
  onClose: () => void;
}) {
  const { t } = useTranslation(["inhabitants", "common"]);
  const updateNotable = useUser((state) => state.updateNotable);
  const assignNotable = useUser((state) => state.assignNotable);
  const colonies = useUser((state) => state.user.colonies);
  const specialty = getSpecialty(notable);
  const [name, setName] = useState(notable.name);
  // Default texts show in the player's language, and are saved back as they were.
  const [title, setTitle] = useState(() => notableTitle(notable.title));
  const [description, setDescription] = useState(() => notableDescription(notable.description));
  const isLeader = notable.role === "leader";
  const isRescued = notable.origin === "rescued";
  const idPrefix = `notable-${notable.id}`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (updateNotable(notable.id, toStoredNotableTexts(notable, { name, title, description }))) {
      onClose();
    }
  }

  return (
    <Modal
      isOpen
      title={
        isLeader
          ? t("edit.leaderTitle")
          : isRescued
            ? t("edit.rescuedTitle")
            : t("edit.weeklyTitle")
      }
      message={t("edit.message")}
      onClose={onClose}
    >
      <div className="mt-4 grid place-items-center">
        <div className="grid size-20 place-items-center rounded-xl bg-(--gray-50)">
          <CompanionSprite
            id={notable.seed}
            className="block size-17 [image-rendering:pixelated] [shape-rendering:crispEdges]"
          />
        </div>
      </div>
      {isLeader && (
        <p className="m-0 mt-3 rounded-xl border border-(--accent-border) bg-(--accent-bg) p-3 text-[0.8rem] text-(--gray-800)">
          <Trans t={t} i18nKey="edit.leaderNote" components={{ strong: <strong /> }} />
        </p>
      )}
      {specialty && (
        <div className="mt-3 rounded-xl border border-(--accent-border) bg-(--accent-bg) p-3 text-[0.8rem] text-(--gray-800)">
          <p className="m-0">
            <Trans
              t={t}
              i18nKey={SPECIALTIES[specialty].isEmpireWide ? "edit.specialty" : "edit.specialtyLocal"}
              values={{
                icon: SPECIALTIES[specialty].icon,
                specialty: specialtyLabel(specialty),
                bonus: describeSpecialtyBonus(specialty),
              }}
              components={{ strong: <strong /> }}
            />
          </p>
          {colonies.length > 1 && (
            <div className="mt-2.5">
              <label className={labelClass} htmlFor={`${idPrefix}-colony`}>
                {t("edit.planet")}
              </label>
              <select
                id={`${idPrefix}-colony`}
                className={inputClass}
                value={notable.colonyId}
                onChange={(event) => assignNotable(notable.id, event.target.value)}
              >
                {colonies.map((colony) => (
                  <option key={colony.id} value={colony.id}>
                    {colony.planet.name}
                  </option>
                ))}
              </select>
              <span className="mt-1 block text-[0.7rem] text-(--gray-600)">
                {t("edit.moveNote")}
              </span>
            </div>
          )}
        </div>
      )}
      <form className="mt-3 flex flex-col gap-3" onSubmit={handleSubmit}>
        <div>
          <label className={labelClass} htmlFor={`${idPrefix}-name`}>
            {t("edit.name")}
          </label>
          <div className="flex gap-2">
            <input
              id={`${idPrefix}-name`}
              className={inputClass}
              value={name}
              maxLength={MAX_NAME_LENGTH}
              onChange={(event) => setName(event.target.value)}
              required
            />
            <RandomNameButton
              currentName={name}
              generateName={generateInhabitantName}
              onDraw={setName}
            />
          </div>
        </div>
        <div>
          <label className={labelClass} htmlFor={`${idPrefix}-title`}>
            {t("edit.titleLabel")}
          </label>
          <input
            id={`${idPrefix}-title`}
            className={inputClass}
            value={title}
            maxLength={MAX_NAME_LENGTH}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelClass} htmlFor={`${idPrefix}-description`}>
            {t("edit.description")}
          </label>
          <textarea
            id={`${idPrefix}-description`}
            className={`${inputClass} min-h-24 resize-y`}
            value={description}
            maxLength={MAX_DESCRIPTION_LENGTH}
            placeholder={
              isLeader
                ? t("edit.leaderPlaceholder")
                : isRescued
                  ? t("edit.rescuedPlaceholder")
                  : t("edit.weeklyPlaceholder")
            }
            onChange={(event) => setDescription(event.target.value)}
          />
          <span className="mt-1 block text-right font-(--mono) text-[0.68rem] text-(--gray-500)">
            {description.length} / {MAX_DESCRIPTION_LENGTH}
          </span>
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className="min-h-10 cursor-pointer rounded-[10px] border border-(--gray-200) bg-(--gray-50) px-3.5 py-2 text-[0.8rem] font-bold text-(--gray-700) hover:bg-(--gray-100)"
            onClick={onClose}
          >
            {t("common:cancel")}
          </button>
          <button
            type="submit"
            className="min-h-10 cursor-pointer rounded-[10px] border-0 bg-(--accent-solid) px-4 py-2 text-[0.8rem] font-bold text-(--on-color)"
          >
            {t("common:save")}
          </button>
        </div>
      </form>
    </Modal>
  );
}
