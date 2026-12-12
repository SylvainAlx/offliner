/**
 * The look of a chip: a small rounded pill that holds a figure and its icon
 * (resources, score…). The border is always there, transparent by default, so
 * a tone can color it without moving anything by a pixel.
 */
const BASE =
  "relative inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-(--mono) text-[0.8rem] transition-[background-color,border-color,color] duration-300";

const TONES = {
  default: "border-transparent bg-white text-(--gray-900) shadow-(--shadow-sm)",
  warning:
    "border-(--warning-border) bg-(--warning-bg) text-(--warning-text) shadow-(--shadow-sm)",
  danger: "border-transparent bg-white text-(--red-dark) shadow-(--shadow-sm)",
  gold: "border-transparent bg-yellow-50 text-yellow-700 shadow-(--shadow-sm)",
  accent: "border-(--accent-border) bg-(--accent-bg) text-(--gray-900)",
  accentDashed:
    "border-dashed border-(--accent-border) bg-(--accent-bg) text-(--gray-900)",
  solid: "border-transparent bg-(--accent-solid) font-bold text-(--on-color)",
} as const;

export type ChipTone = keyof typeof TONES;

type ChipProps = React.ComponentPropsWithoutRef<"span"> & {
  tone?: ChipTone;
};

export default function Chip({
  tone = "default",
  className = "",
  children,
  ...rest
}: ChipProps) {
  return (
    <span className={`${BASE} ${TONES[tone]} ${className}`.trim()} {...rest}>
      {children}
    </span>
  );
}
