import type { ReactNode } from "react";

interface Choice<T extends string> {
  value: T;
  label: ReactNode;
  icon?: string;
  /** The language of the label, when it differs from the page's. */
  lang?: string;
}

interface ChoiceGroupProps<T extends string> {
  ariaLabel: string;
  choices: readonly Choice<T>[];
  selected: T;
  onSelect: (value: T) => void;
}

/** A row of buttons of which exactly one is chosen, read as radio buttons. */
export default function ChoiceGroup<T extends string>({
  ariaLabel,
  choices,
  selected,
  onSelect,
}: ChoiceGroupProps<T>) {
  return (
    <div
      className="grid w-full auto-cols-fr grid-flow-col gap-2"
      role="radiogroup"
      aria-label={ariaLabel}
    >
      {choices.map((choice) => {
        const isSelected = choice.value === selected;
        return (
          <button
            key={choice.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            lang={choice.lang}
            className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border text-[0.85rem] font-bold focus-visible:outline-2 focus-visible:outline-(--accent) focus-visible:outline-offset-1 ${
              isSelected
                ? "border-(--accent-solid) bg-(--accent-solid) text-(--on-color)"
                : "border-(--gray-200) bg-(--surface) text-(--gray-700) hover:bg-(--gray-100)"
            }`}
            onClick={() => onSelect(choice.value)}
          >
            {choice.icon && <span aria-hidden="true">{choice.icon}</span>}
            {choice.label}
          </button>
        );
      })}
    </div>
  );
}
