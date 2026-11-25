import type { ModuleTableSizingColumn } from "@gr8books/frontend/shared/types/module/module-table/ModuleTable.types";

/** Match data-entry tables: fit flexible columns, then distribute every spare pixel. */
export function fitModuleTableColumnWidths(columns: ModuleTableSizingColumn[], containerWidth: number): Record<string, number> {
  const widths = columns.map((column) => Math.max(Math.ceil(column.minWidth), Math.round(column.width)));
  const flexible = columns.flatMap((column, index) => column.preserveWidth ? [] : [index]);
  const availableWidth = Math.floor(containerWidth);
  const totalWidth = widths.reduce((total, width) => total + width, 0);
  if (availableWidth > 0 && flexible.length > 0) {
    const fixedWidth = columns.reduce((total, column, index) => total + (column.preserveWidth ? widths[index] : 0), 0);
    const minimumFlexibleWidth = flexible.reduce((total, index) => total + Math.ceil(columns[index].minWidth), 0);
    const availableFlexibleWidth = availableWidth - fixedWidth;
    const flexibleWidth = totalWidth - fixedWidth;

    if (totalWidth > availableWidth && availableFlexibleWidth >= minimumFlexibleWidth && flexibleWidth > minimumFlexibleWidth) {
      const ratio = (availableFlexibleWidth - minimumFlexibleWidth) / (flexibleWidth - minimumFlexibleWidth);
      for (const index of flexible) {
        const minimumWidth = Math.ceil(columns[index].minWidth);
        widths[index] = minimumWidth + Math.floor((widths[index] - minimumWidth) * ratio);
      }
    }

    const extraWidth = availableWidth - widths.reduce((total, width) => total + width, 0);
    if (extraWidth > 0) {
      const share = Math.floor(extraWidth / flexible.length);
      const remainder = extraWidth % flexible.length;
      flexible.forEach((index, position) => { widths[index] += share + (position < remainder ? 1 : 0); });
    }
  }
  return Object.fromEntries(columns.map((column, index) => [column.id, widths[index]]));
}
