import type { ReactNode } from "react";

export function ModuleStickyActionHeader({ children, bottomGap = "5" }: { children: ReactNode; bottomGap?: "5" | "6" }) {
  return (
    <div className={`sticky top-7 z-60 grid gap-5 bg-offwhite after:pointer-events-none after:absolute after:inset-x-0 after:bg-offwhite ${bottomGap === "6" ? "after:-bottom-6 after:h-6" : "after:-bottom-5 after:h-5"}`}>
      {children}
    </div>
  );
}
