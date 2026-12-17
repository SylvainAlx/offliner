import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Button from "./Button";
import Modal from "./Modal";
import RandomNameButton from "./RandomNameButton";
import { MAX_NAME_LENGTH } from "../../utils/constants";
import { useTranslation } from "react-i18next";

interface RenameButtonProps {
  /** What is renamed, as the button and the dialog say it: "Renommer la planète". */
  label: string;
  /** Names the thing in the dialog's sentence, for instance "la planète". */
  currentName: string;
  /** Returns whether the name was accepted. */
  onRename: (name: string) => boolean;
  /** Draws a name: when given, a dice fills the field with one. */
  generateName?: () => string;
}

function RenameForm({
  label,
  initialName,
  onRename,
  onDone,
  onCancel,
  generateName,
}: {
  label: string;
  initialName: string;
  onRename: (name: string) => boolean;
  onDone: () => void;
  onCancel: () => void;
  generateName?: () => string;
}) {
  const { t } = useTranslation();
  const inputId = useId();
  const [name, setName] = useState(initialName);
  const inputRef = useRef<HTMLInputElement>(null);
  const isEmpty = name.trim() === "";

  // The current name is selected: typing replaces it.
  useEffect(() => {
    inputRef.current?.select();
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isEmpty && onRename(name.trim())) onDone();
  }

  return (
    <form className="mt-4 flex flex-col gap-4" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor={inputId}>
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={inputId}
          ref={inputRef}
          className="min-h-11 w-full min-w-0 rounded-[10px] border border-(--gray-200) bg-white px-3 py-2.5 font-inherit text-[0.9rem] text-(--gray-900) outline-offset-1 focus:outline-2 focus:outline-(--accent-border)"
          type="text"
          value={name}
          maxLength={MAX_NAME_LENGTH}
          onChange={(event) => setName(event.target.value)}
          autoFocus
          required
        />
        {generateName && (
          <RandomNameButton
            currentName={name}
            generateName={generateName}
            onDraw={setName}
          />
        )}
      </div>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          className="min-h-11 cursor-pointer rounded-[10px] border border-gray-200 bg-gray-50 px-3.5 py-2 text-[0.8rem] font-bold text-gray-700 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)"
          onClick={onCancel}
        >
          {t("common:cancel")}
        </button>
        <Button type="submit" disabled={isEmpty} onClick={() => {}}>
          {t("common:rename")}
        </Button>
      </div>
    </form>
  );
}

/** A pencil that opens a dialog to rename something (a planet, a star). */
export default function RenameButton({
  label,
  currentName,
  onRename,
  generateName,
}: RenameButtonProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // The dialog does not give the focus back: it returns to the pencil.
  const close = useCallback(() => {
    setIsOpen(false);
    buttonRef.current?.focus();
  }, []);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 text-[0.95rem] transition-colors hover:bg-(--gray-100) focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--accent)"
        onClick={() => setIsOpen(true)}
        title={label}
        aria-label={label}
        aria-haspopup="dialog"
      >
        <span aria-hidden="true">✏️</span>
      </button>
      <Modal
        isOpen={isOpen}
        title={label}
        message={t("common:renameMessage", { name: currentName })}
        onClose={close}
      >
        <RenameForm
          label={label}
          initialName={currentName}
          onRename={onRename}
          onDone={close}
          onCancel={close}
          generateName={generateName}
        />
      </Modal>
    </>
  );
}
