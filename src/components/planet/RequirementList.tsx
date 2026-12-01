import { BUILDINGS, describeRequirement, type BuildingRequirement } from "../../models/buildings";

/** The prerequisites of a building, each one met or still missing. */
export default function RequirementList({
  requirements,
}: {
  requirements: BuildingRequirement[];
}) {
  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[0.78rem]">
      {requirements.map((requirement) => (
        <li
          key={requirement.type}
          className={requirement.isMet ? "text-(--green-dark)" : "text-(--gray-900)"}
        >
          <span aria-hidden="true">
            {requirement.isMet ? "✅" : "🔒"} {BUILDINGS[requirement.type].icon}{" "}
          </span>
          {describeRequirement(requirement)}
          <span className="sr-only">{requirement.isMet ? " : rempli" : " : manquant"}</span>
        </li>
      ))}
    </ul>
  );
}
