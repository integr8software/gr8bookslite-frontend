import type { ReactNode } from "react";

export function ModuleStickyActionHeader({ children }: { children: ReactNode }) {
  return (
    <div className="sticky top-7 z-60 -mb-1 grid gap-3 bg-offwhite">
      {children}
    </div>
  );
}
