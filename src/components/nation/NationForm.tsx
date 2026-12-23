import { useId, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useUser } from "../../stores/userStore";
import {
  DEFAULT_FLAG,
  REGIMES,
  REGIME_ICONS,
  generateNationName,
  type Nation,
  type NationIdentity,
} from "../../models/nation";
import { regimeDescription, regimeLabel } from "../../i18n/labels";
import { MAX_MOTTO_LENGTH, MAX_NAME_LENGTH } from "../../utils/constants";
import Button from "../ui/Button";
import RandomNameButton from "../ui/RandomNameButton";
import FlagEditor from "./FlagEditor";

const labelClass = "mb-1 block text-[0.78rem] font-bold text-(--gray-700)";
const inputClass =
  "min-h-11 w-full rounded-[10px] border border-(--gray-200) bg-(--surface) px-3 text-[0.9rem] text-(--gray-900) outline-offset-1 focus:outline-2 focus:outline-(--accent-border)";

/** Founds the nation, or changes its name, motto, regime and flag. */
export default function NationForm({
  nation,
  onDone,
}: {
  /** Null when it is about to be founded. */
  nation: Nation | null;
  onDone: () => void;
}) {
  const { t } = useTranslation(["nation", "common"]);
  const updateNation = useUser((state) => state.updateNation);
  const idPrefix = useId();
  const [draft, setDraft] = useState<NationIdentity>(
    () => nation ?? { name: generateNationName(), motto: "", regime: "republic", flag: DEFAULT_FLAG },
  );
  const change = (changes: Partial<NationIdentity>) =>
    setDraft((current) => ({ ...current, ...changes }));

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (updateNation(draft)) onDone();
  }

  return (
    <form className="flex w-full flex-col gap-5" onSubmit={handleSubmit}>
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-name`}>
          {t("form.name")}
        </label>
        <div className="flex gap-2">
          <input
            id={`${idPrefix}-name`}
            className={inputClass}
            value={draft.name}
            maxLength={MAX_NAME_LENGTH}
            onChange={(event) => change({ name: event.target.value })}
            required
          />
          <RandomNameButton
            currentName={draft.name}
            generateName={generateNationName}
            onDraw={(name) => change({ name })}
          />
        </div>
      </div>
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-motto`}>
          {t("form.motto")}
        </label>
        <input
          id={`${idPrefix}-motto`}
          className={inputClass}
          value={draft.motto}
          maxLength={MAX_MOTTO_LENGTH}
          placeholder={t("form.mottoPlaceholder")}
          onChange={(event) => change({ motto: event.target.value })}
        />
      </div>
      <fieldset className="m-0 border-0 p-0">
        <legend className={labelClass}>{t("form.regime")}</legend>
        <p className="m-0 mb-2 text-[0.74rem] text-(--gray-600)">{t("form.regimeNote")}</p>
        <div className="grid grid-cols-2 gap-2 max-[420px]:grid-cols-1">
          {REGIMES.map((regime) => (
            <label
              key={regime}
              className="flex cursor-pointer items-start gap-2 rounded-xl border border-(--gray-200) bg-(--surface) p-2.5 has-checked:border-(--accent) has-checked:bg-(--accent-bg) has-focus-visible:outline-2 has-focus-visible:outline-(--accent)"
            >
              <input
                type="radio"
                className="sr-only"
                name={`${idPrefix}-regime`}
                checked={draft.regime === regime}
                onChange={() => change({ regime })}
              />
              <span aria-hidden="true">{REGIME_ICONS[regime]}</span>
              <span className="min-w-0">
                <strong className="block text-[0.8rem] text-(--gray-900)">{regimeLabel(regime)}</strong>
                <small className="block text-[0.7rem] leading-snug text-(--gray-600)">
                  {regimeDescription(regime)}
                </small>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <p className={`${labelClass} m-0`}>{t("form.flag")}</p>
        <FlagEditor value={draft.flag} onChange={(flag) => change({ flag })} />
      </div>
      <div className="flex justify-end gap-2">
        {nation && (
          <button
            type="button"
            className="min-h-11 cursor-pointer rounded-[10px] border border-(--gray-200) bg-(--gray-50) px-3.5 text-[0.85rem] font-bold text-(--gray-700)"
            onClick={onDone}
          >
            {t("common:cancel")}
          </button>
        )}
        <Button type="submit" onClick={() => {}} disabled={draft.name.trim() === ""}>
          {nation ? t("form.save") : t("form.found")}
        </Button>
      </div>
    </form>
  );
}
