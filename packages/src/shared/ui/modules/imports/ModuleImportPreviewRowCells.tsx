import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";

export function ModuleImportPreviewRowCells<TId extends string>({
  children,
  backgroundClassName,
  defaultFieldOrder,
  fieldOrder,
}: {
  children: ReactNode;
  backgroundClassName?: string;
  defaultFieldOrder: readonly TId[];
  fieldOrder: readonly TId[];
}) {
  const cells = Children.toArray(children).filter(isValidElement) as ReactElement<{ className?: string }>[];
  return fieldOrder.map((field, index) => {
    const originalIndex = defaultFieldOrder.indexOf(field);
    const cell = cells[originalIndex];
    if (!cell) return null;
    const className = cell.props.className?.replace(/\bmodule-import-first-data-column\b|\bsticky\b|\bz-10\b/g, "").trim();
    return cloneElement(cell, {
      key: field,
      className: [className, index === 0 ? "module-import-first-data-column sticky z-10" : "", index === 0 ? backgroundClassName : ""].filter(Boolean).join(" "),
    });
  });
}
