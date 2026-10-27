import type { ReactNode } from "react";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function ModuleDataEntryReadonlyCell({
  align = "left",
  title,
  value,
}: {
  align?: "left" | "right";
  title?: string;
  value: ReactNode;
}) {
  const isZeroAmount = isNumericZero(value);

  return (
    <div
      className={joinClasses(
        "module-data-entry-readonly-cell flex h-8 w-full items-center truncate bg-[#fff] px-1.5 text-sm font-medium text-[#000]",
        align === "right" && "justify-end text-right tabular-nums",
      )}
      title={title}
    >
      {isZeroAmount ? "" : value}
    </div>
  );
}

function isNumericZero(value: ReactNode) {
  if (typeof value === "number") {
    return value === 0;
  }

  if (typeof value !== "string") {
    return false;
  }

  const normalizedValue = value.replace(/,/g, "").trim();
  const numericValue = Number(normalizedValue);

  return normalizedValue !== "" && Number.isFinite(numericValue) && numericValue === 0;
}
