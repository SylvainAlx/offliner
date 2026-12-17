import type { ReactNode } from "react";

const heading = "m-0 mt-4 mb-1 text-[0.88rem] font-extrabold text-(--gray-900)";

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className={heading}>{title}</h3>
      <div className="flex flex-col gap-1.5">{children}</div>
    </section>
  );
}
