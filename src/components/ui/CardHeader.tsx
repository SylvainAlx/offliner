interface CardHeaderProps {
  title: string;
  /** Shown right after the title, on the same line (a button, for instance). */
  titleAction?: React.ReactNode;
  subtitle?: string;
  /** Shown at the right of the title, on the same line. */
  aside?: React.ReactNode;
  /** Shown under the subtitle. */
  extra?: React.ReactNode;
  className?: string;
}

export default function CardHeader({
  title,
  titleAction,
  subtitle,
  aside,
  extra,
  className = "",
}: CardHeaderProps) {
  const text = (
    <>
      <div className="mb-1.25 flex items-center gap-1.5">
        <h2 className="m-0 min-w-0 text-gray-900 text-[1.28rem] font-extrabold wrap-break-word">
          {title}
        </h2>
        {titleAction}
      </div>
      {subtitle && (
        <p className="m-0 text-gray-600 text-[0.82rem] leading-[1.4]">
          {subtitle}
        </p>
      )}
      {extra}
    </>
  );

  return (
    <div
      className={`w-full flex flex-col justify-between items-start gap-1.5 pt-5.5 px-5 pb-5 border-b border-gray-100 ${className}`.trim()}
    >
      {aside ? (
        <div className="flex w-full items-center justify-between gap-4">
          <div className="min-w-0">{text}</div>
          <div className="shrink-0">{aside}</div>
        </div>
      ) : (
        text
      )}
    </div>
  );
}
