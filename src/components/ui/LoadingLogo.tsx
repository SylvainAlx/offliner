import i18n from "i18next";
/**
 * The Offliner logo whose bars light up one after the other, from the green
 * dot upwards, like a signal being picked up. Same markup as the loading block
 * of index.html; the animation lives in index.css.
 */
export default function LoadingLogo({
  size = 72,
  delayed = false,
  decorative = false,
}: {
  size?: number;
  /** Fades in after a short pause, so that a quick load shows no flash. */
  delayed?: boolean;
  /** Only an image (the header while offline): not announced as a loading. */
  decorative?: boolean;
}) {
  return (
    <svg
      className={`loading-logo${delayed ? " loading-delayed" : ""}`}
      viewBox="0 0 100 100"
      width={size}
      height={size}
      {...(decorative
        ? { "aria-hidden": true }
        : { role: "status", "aria-label": i18n.t("common:loading") })}
    >
      <rect width="100" height="100" rx="22" fill="#1A1033" />
      <g
        transform="translate(11 12.17) scale(0.78)"
        fill="none"
        stroke="#C9A2FF"
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path className="loading-bar loading-bar-3" opacity="0.4" d="M17 41 L50 15 L83 41" />
        <path className="loading-bar loading-bar-2" opacity="0.7" d="M28 54 L50 36.5 L72 54" />
        <path className="loading-bar loading-bar-1" d="M39 66 L50 57.5 L61 66" />
        <circle className="loading-bar loading-dot" cx="50" cy="79" r="6.5" fill="#4ADE80" stroke="none" />
      </g>
    </svg>
  );
}
