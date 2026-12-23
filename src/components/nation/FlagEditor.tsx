import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useTranslation } from "react-i18next";
import {
  FLAG_HEIGHT,
  FLAG_PALETTE,
  FLAG_PATTERN_NAMES,
  FLAG_WIDTH,
  drawFlagPattern,
  fillFlag,
  generateFlag,
  paintFlagLine,
  type FlagCell,
} from "../../utils/flag";
import ChoiceGroup from "../ui/ChoiceGroup";
import Flag from "./Flag";

type Tool = "pencil" | "fill";

const MAX_UNDO = 50;
/** The colors of the flags to start from: they show the pattern. */
const PATTERN_COLORS = [12, 6, 0] as const;

const buttonClass =
  "min-h-10 cursor-pointer rounded-[10px] border border-(--gray-200) bg-(--surface) px-3 text-[0.78rem] font-bold text-(--gray-700) hover:bg-(--gray-100) disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--accent)";

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

const clamp = (value: number, max: number) => Math.max(0, Math.min(max, value));

/** The cell under the pointer, kept on the flag. */
function cellAt(event: PointerEvent<HTMLElement>): FlagCell {
  const box = event.currentTarget.getBoundingClientRect();
  return {
    x: clamp(Math.floor(((event.clientX - box.left) / box.width) * FLAG_WIDTH), FLAG_WIDTH - 1),
    y: clamp(Math.floor(((event.clientY - box.top) / box.height) * FLAG_HEIGHT), FLAG_HEIGHT - 1),
  };
}

/** Draws a flag pixel by pixel, with a finger, a mouse or the keyboard. */
export default function FlagEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (flag: string) => void;
}) {
  const { t } = useTranslation("nation");
  const [tool, setTool] = useState<Tool>("pencil");
  const [color, setColor] = useState(4);
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState<FlagCell>({ x: 0, y: 0 });
  const [hasFocus, setHasFocus] = useState(false);
  /** The stroke under way: several moves can come before the next render. */
  const stroke = useRef<{ flag: string; last: FlagCell } | null>(null);

  /** Replaces the flag in one undoable step. */
  function replace(next: string) {
    if (next === value) return;
    setHistory((items) => [...items, value].slice(-MAX_UNDO));
    onChange(next);
  }

  function applyTool(cell: FlagCell): string {
    return tool === "fill" ? fillFlag(value, cell, color) : paintFlagLine(value, cell, cell, color);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    const cell = cellAt(event);
    const next = applyTool(cell);
    setCursor(cell);
    replace(next);
    if (tool === "pencil") {
      event.currentTarget.setPointerCapture(event.pointerId);
      // A stroke starting on a pixel of its own color is undone as a whole too.
      if (next === value) setHistory((items) => [...items, value].slice(-MAX_UNDO));
      stroke.current = { flag: next, last: cell };
    }
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!stroke.current) return;
    const cell = cellAt(event);
    const next = paintFlagLine(stroke.current.flag, stroke.current.last, cell, color);
    stroke.current = { flag: next, last: cell };
    onChange(next);
  }

  function endStroke() {
    stroke.current = null;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const arrow = ARROWS[event.key];
    if (arrow) {
      event.preventDefault();
      setCursor(({ x, y }) => ({
        x: clamp(x + arrow[0], FLAG_WIDTH - 1),
        y: clamp(y + arrow[1], FLAG_HEIGHT - 1),
      }));
    } else if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      replace(applyTool(cursor));
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        className="relative w-full cursor-crosshair touch-none overflow-hidden rounded-lg border border-(--gray-200) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)"
        role="application"
        tabIndex={0}
        aria-label={t("flag.canvas", {
          x: cursor.x + 1,
          y: cursor.y + 1,
          width: FLAG_WIDTH,
          height: FLAG_HEIGHT,
        })}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endStroke}
        onPointerCancel={endStroke}
        onKeyDown={handleKeyDown}
        onFocus={(event) => setHasFocus(event.currentTarget.matches(":focus-visible"))}
        onBlur={() => setHasFocus(false)}
      >
        <Flag flag={value} />
        <svg
          className="pointer-events-none absolute inset-0 size-full"
          viewBox={`0 0 ${FLAG_WIDTH} ${FLAG_HEIGHT}`}
          aria-hidden="true"
        >
          <g stroke="#64748b" strokeOpacity={0.35} strokeWidth={0.04}>
            {Array.from({ length: FLAG_WIDTH - 1 }, (_, index) => (
              <line key={`x${index}`} x1={index + 1} x2={index + 1} y1={0} y2={FLAG_HEIGHT} />
            ))}
            {Array.from({ length: FLAG_HEIGHT - 1 }, (_, index) => (
              <line key={`y${index}`} y1={index + 1} y2={index + 1} x1={0} x2={FLAG_WIDTH} />
            ))}
          </g>
          {hasFocus && (
            <g fill="none">
              <rect x={cursor.x} y={cursor.y} width={1} height={1} stroke="#000000" strokeWidth={0.25} />
              <rect x={cursor.x} y={cursor.y} width={1} height={1} stroke="#ffffff" strokeWidth={0.1} />
            </g>
          )}
        </svg>
      </div>

      <div className="grid grid-cols-8 gap-1.5" role="radiogroup" aria-label={t("flag.colors")}>
        {FLAG_PALETTE.map((hex, index) => (
          <button
            key={hex}
            type="button"
            role="radio"
            aria-checked={index === color}
            aria-label={t(`flag.palette.c${index as 0}`)}
            title={t(`flag.palette.c${index as 0}`)}
            className={`h-9 cursor-pointer rounded-lg border border-(--gray-200) p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent) ${
              index === color ? "ring-3 ring-(--accent)" : ""
            }`}
            style={{ background: hex }}
            onClick={() => setColor(index)}
          />
        ))}
      </div>

      <ChoiceGroup
        ariaLabel={t("flag.tools")}
        choices={[
          { value: "pencil", label: t("flag.pencil"), icon: "✏️" },
          { value: "fill", label: t("flag.fill"), icon: "🪣" },
        ]}
        selected={tool}
        onSelect={setTool}
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={buttonClass}
          disabled={history.length === 0}
          onClick={() => {
            onChange(history[history.length - 1]);
            setHistory(history.slice(0, -1));
          }}
        >
          <span aria-hidden="true">↩️</span> {t("flag.undo")}
        </button>
        <button type="button" className={buttonClass} onClick={() => replace(generateFlag())}>
          <span aria-hidden="true">🎲</span> {t("flag.random")}
        </button>
      </div>

      <div>
        <p className="m-0 mb-1.5 text-[0.74rem] font-bold text-(--gray-700)">{t("flag.patterns")}</p>
        <div className="grid grid-cols-4 gap-2">
          {FLAG_PATTERN_NAMES.map((pattern) => {
            const flag = drawFlagPattern(pattern, ...PATTERN_COLORS);
            return (
              <button
                key={pattern}
                type="button"
                className="cursor-pointer overflow-hidden rounded-md border border-(--gray-200) bg-transparent p-0 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)"
                aria-label={t(`flag.pattern.${pattern}`)}
                title={t(`flag.pattern.${pattern}`)}
                onClick={() => replace(flag)}
              >
                <Flag flag={flag} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
