import type { ReactNode } from "react";

export function TransactionSection({
  children,
  number,
  title,
  actions,
  className = "",
}: {
  children: ReactNode;
  number: number;
  title: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`min-w-0 overflow-hidden rounded-md border border-darknavy/10 bg-white p-3 shadow-sm shadow-darknavy/5 sm:p-4 ${className}`}>
      <header className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-darknavy/8 pb-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-skyblue text-center text-sm font-bold leading-none text-white">{number}</span>
          <h2 className="text-sm font-bold text-darknavy">{title}</h2>
        </div>
        {actions ? <div className="flex flex-wrap items-center justify-end gap-1.5">{actions}</div> : null}
      </header>
      {children}
    </section>
  );
}
