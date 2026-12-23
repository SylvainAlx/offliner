import {
  RESOURCE_ICONS,
  formatAmount,
  nonZeroResources,
  type ResourceAmounts,
} from "../models/resources";
import Button from "./ui/Button";
import { resourceLabel } from "../i18n/labels";
import { useTranslation } from "react-i18next";
import i18n from "i18next";
import { formatList } from "../utils/format";

interface CraftTileProps {
  elementName: string;
  /** The picture across the top of the tile. */
  illustration: React.ReactNode;
  /** Short line under the name: a level, a state… */
  status: React.ReactNode;
  /** What is needed first, for a locked element. */
  requirement?: string;
  cost: ResourceAmounts;
  /** Resources still missing: shown in red in the cost. */
  missing: ResourceAmounts;
  /** Nothing left to build: neither cost nor time to show. */
  isCostHidden?: boolean;
  craftTime: string;
  canBuild: boolean;
  onClick: () => void;
  actionLabel: string;
  onDetail: () => void;
}

function describeCost(cost: ResourceAmounts): string {
  const parts = nonZeroResources(cost).map(
    ([type, value]) =>
      i18n.t("planet:tile.costPart", { amount: formatAmount(value), resource: resourceLabel(type) }),
  );
  return parts.length > 0 ? formatList(parts) : i18n.t("planet:tile.nothing");
}

/** A compact tile: the details are in the modal opened by "?". */
export function CraftTile({
  elementName,
  illustration,
  status,
  requirement,
  cost,
  missing,
  isCostHidden = false,
  craftTime,
  canBuild,
  onClick,
  actionLabel,
  onDetail,
}: CraftTileProps) {
  const { t } = useTranslation("planet");
  const costParts = nonZeroResources(cost);

  return (
    <div className="flex w-full flex-col gap-2 rounded-xl border border-dashed border-(--accent-border) bg-(--gray-50) p-2.5 text-left text-(--gray-900)">
      {illustration}
      <div className="flex items-center gap-2">
        <div className="min-w-0">
          <strong className="block text-[0.8rem] leading-tight [overflow-wrap:anywhere] hyphens-auto sm:text-[0.85rem]">
            {elementName}
          </strong>
          <span className="block truncate font-(--mono) text-[0.68rem] text-(--gray-600)">
            {status}
          </span>
        </div>
      </div>

      {requirement && (
        <p className="m-0 text-[0.7rem] leading-snug text-(--gray-700)">{requirement}</p>
      )}

      {!isCostHidden && <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-(--mono) text-[0.7rem]">
        {costParts.map(([type, value]) => (
          <span
            key={type}
            className={missing[type] ? "text-(--red-dark)" : "text-(--accent)"}
            title={resourceLabel(type)}
          >
            {formatAmount(value)} {RESOURCE_ICONS[type]}
          </span>
        ))}
        <span className="text-(--gray-500)">⏱️ {craftTime}</span>
      </div>}

      <div className="mt-auto flex gap-1.5">
        <button
          type="button"
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-[10px] border border-(--gray-200) bg-white text-[0.85rem] font-extrabold text-(--gray-700) hover:bg-(--gray-100) focus-visible:outline-2 focus-visible:outline-(--accent) focus-visible:outline-offset-1"
          onClick={onDetail}
          aria-label={t("tile.detailAria", { name: elementName })}
          title={t("tile.detail")}
        >
          ?
        </button>
        <Button
          className="min-h-9! min-w-0 flex-1 truncate px-2! py-1.5! text-[0.78rem]!"
          disabled={!canBuild}
          onClick={onClick}
          ariaLabel={
            requirement
              ? t("tile.lockedAria", { name: elementName, requirement })
              : t("tile.actionAria", {
                  action: actionLabel,
                  name: elementName,
                  cost: describeCost(cost),
                })
          }
        >
          {actionLabel}
        </Button>
      </div>
    </div>
  );
}
