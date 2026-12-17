import { Children, cloneElement, isValidElement, type CSSProperties, type ReactElement, type ReactNode } from "react";

export function ModuleImportPreviewRowCells<TId extends string>({
  children,
  backgroundClassName,
  defaultFieldOrder,
  fieldOrder,
  stickyLeftByField,
}: {
  children: ReactNode;
  backgroundClassName?: string;
  defaultFieldOrder: readonly TId[];
  fieldOrder: readonly TId[];
  stickyLeftByField?: Partial<Record<TId, number>>;
}) {
  const cells = Children.toArray(children).filter(isValidElement) as ReactElement<{ className?: string; style?: CSSProperties }>[];
  return fieldOrder.map((field, index) => {
    const originalIndex = defaultFieldOrder.indexOf(field);
    const cell = cells[originalIndex];
    if (!cell) return null;
    const stickyLeft = stickyLeftByField?.[field];
    const isSticky = stickyLeftByField ? stickyLeft !== undefined : index === 0;
    const className = cell.props.className?.replace(/\bmodule-import-first-data-column\b|\bsticky\b|\bz-10\b/g, "").trim();
    return cloneElement(cell, {
      key: field,
      className: [className, isSticky ? "sticky z-10" : "", stickyLeftByField && isSticky ? "module-import-frozen-data-column" : "", !stickyLeftByField && index === 0 ? "module-import-first-data-column" : "", isSticky ? backgroundClassName : ""].filter(Boolean).join(" "),
      style: stickyLeft === undefined ? cell.props.style : { ...cell.props.style, left: stickyLeft },
    });
  });
}
