export interface TabItem<Id extends string> {
  id: Id;
  label: string;
  /** Shown after the label when above zero. */
  count?: number;
}

/** The tab bar of a screen split in parts; the screen shows the panels. */
export default function Tabs<Id extends string>({
  items,
  active,
  onChange,
}: {
  items: ReadonlyArray<TabItem<Id>>;
  active: Id;
  onChange: (id: Id) => void;
}) {
  return (
    <div className="grid w-full grid-cols-3 gap-1 rounded-xl bg-(--gray-50) p-1" role="tablist">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={active === item.id}
          className={[
            "min-h-10 cursor-pointer rounded-[9px] border-0 px-2 text-[0.8rem] font-bold",
            active === item.id
              ? "bg-(--surface) text-(--gray-900) shadow-(--shadow-sm)"
              : "bg-transparent text-(--gray-600)",
          ].join(" ")}
          onClick={() => onChange(item.id)}
        >
          {item.label}
          {item.count ? ` (${item.count})` : ""}
        </button>
      ))}
    </div>
  );
}
