import CardHeader from "./CardHeader";

interface CardProps {
  children: React.ReactNode;
  ariaLabel?: string;
  title: string;
  /** Shown right after the title (see CardHeader). */
  titleAction?: React.ReactNode;
  subtitle?: string;
  /** Shown at the right of the title (see CardHeader). */
  headerAside?: React.ReactNode;
  /** Shown under the subtitle (see CardHeader). */
  headerExtra?: React.ReactNode;
  className?: string;
}

export default function Card({
  children,
  ariaLabel,
  title,
  titleAction,
  subtitle,
  headerAside,
  headerExtra,
  className = "",
}: CardProps) {
  return (
    <section
      className={`bg-(--bg) rounded-[20px] px-6 py-8 shadow-lg flex flex-col items-center gap-6 ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <CardHeader
        title={title}
        titleAction={titleAction}
        subtitle={subtitle}
        aside={headerAside}
        extra={headerExtra}
      />
      {children}
    </section>
  );
}
