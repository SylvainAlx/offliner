import type { ReactNode } from "react";
import { BUILDINGS, BUILDING_TYPES, describeRequirement, emptyLevels, getRequirements } from "../../models/buildings";
import { buildingDescription, buildingLabel } from "../../i18n/labels";
import { list } from "./styles";

export function HelpSection({
  icon,
  title,
  defaultOpen = false,
  children,
}: {
  icon: string;
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      className="group rounded-2xl border border-(--gray-200) bg-(--surface) open:border-(--accent-border) open:shadow-(--shadow-sm)"
      open={defaultOpen}
    >
      <summary className="flex min-h-13 cursor-pointer list-none items-center gap-3 rounded-2xl px-3.5 py-2.5 select-none hover:bg-(--gray-50) focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--accent) [&::-webkit-details-marker]:hidden">
        <span
          className="grid size-8.5 shrink-0 place-items-center rounded-[10px] bg-(--gray-50) text-[1.05rem]"
          aria-hidden="true"
        >
          {icon}
        </span>
        <strong className="flex-1 text-[0.92rem] text-(--gray-900)">{title}</strong>
        <span
          className="text-[0.8rem] text-(--gray-500) transition-transform duration-200 group-open:rotate-180"
          aria-hidden="true"
        >
          ▼
        </span>
      </summary>
      <div className="flex flex-col gap-2.5 px-3.5 pt-1 pb-4">{children}</div>
    </details>
  );
}

export function HelpGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex w-full flex-col gap-2" aria-label={title}>
      <h3 className="m-0 px-1 text-[0.7rem] font-black tracking-widest text-(--gray-500) uppercase">
        {title}
      </h3>
      {children}
    </section>
  );
}

/** Every building, its role and what it needs first. */
export function BuildingList({ requiresLabel }: { requiresLabel: string }) {
  return (
    <ul className={list}>
      {BUILDING_TYPES.map((type) => (
        <li key={type} className="flex gap-2.5 text-[0.84rem] leading-snug text-(--gray-600)">
          <span className="w-6 shrink-0 text-center text-[1rem]" aria-hidden="true">
            {BUILDINGS[type].icon}
          </span>
          <span>
            <strong className="text-(--gray-900)">{buildingLabel(type)}</strong> —{" "}
            {buildingDescription(type)}
            {getRequirements(type, emptyLevels()).length > 0 && (
              <span className="mt-0.5 block text-[0.76rem] text-(--gray-500)">
                🔒 {requiresLabel}{" "}
                {getRequirements(type, emptyLevels()).map(describeRequirement).join(", ")}
              </span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
