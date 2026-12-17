import { useTranslation } from "react-i18next";
import { drawNewName } from "../../utils/randomName";

/**
 * The dice next to a name field: it fills the field with a drawn name, which
 * is only kept once the form is confirmed.
 */
export default function RandomNameButton({
  currentName,
  generateName,
  onDraw,
}: {
  currentName: string;
  generateName: () => string;
  onDraw: (name: string) => void;
}) {
  const { t } = useTranslation("common");
  return (
    <button
      type="button"
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-[10px] border border-(--gray-200) bg-(--gray-50) p-0 text-[1.1rem] transition-colors hover:bg-(--gray-100) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)"
      onClick={() => onDraw(drawNewName(generateName, currentName))}
      title={t("randomName")}
      aria-label={t("randomName")}
    >
      <span aria-hidden="true">🎲</span>
    </button>
  );
}
