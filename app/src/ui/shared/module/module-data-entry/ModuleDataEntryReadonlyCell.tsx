import type { ReactNode } from "react";
import { joinClasses } from "@/app/src/ui/shared/module/module-table/utils";

export function ModuleDataEntryReadonlyCell({
  align = "left",
  title,
  value,
}: {
  align?: "left" | "right";
  title?: string;
  value: ReactNode;
}) {
  return (
    <div
      className={joinClasses(
        "module-data-entry-readonly-cell flex h-8 w-full items-center truncate bg-transparent px-1.5 text-sm font-medium text-darknavy",
        align === "right" && "justify-end text-right tabular-nums",
      )}
      title={title}
    >
      {value}
    </div>
  );
}
