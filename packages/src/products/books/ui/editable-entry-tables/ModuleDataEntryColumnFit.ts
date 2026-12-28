/** Automatic fitting stops here so one long remark does not take over the table. Users can still drag wider. */
export const MaximumAutoFitColumnWidth = 360;
const MaximumMeasuredRows = 100;

/** Measures the width a column needs to show its header, cell values and total. Returns undefined when it cannot measure. */
export function measureColumnFitWidth(header: HTMLTableCellElement, label: string) {
  const table = header.closest("table");
  const context = document.createElement("canvas").getContext("2d");
  if (!table || !context) return undefined;

  context.font = getComputedStyle(header).font;
  const markerWidth = (header.querySelector("[draggable='true']") ? 26 : 0) + (header.querySelector("[data-required-indicator]") ? 10 : 0);
  let width = context.measureText(label).width + 36 + markerWidth;

  const headerCellCount = header.parentElement?.children.length;
  const bodyRows = Array.from(table.tBodies)
    .flatMap((body) => Array.from(body.rows))
    .slice(0, MaximumMeasuredRows);
  for (const row of [...bodyRows, ...Array.from(table.tFoot?.rows ?? [])]) {
    const cell = row.cells.item(header.cellIndex);
    // Rows with merged cells do not line up with the header.
    if (!cell || row.cells.length !== headerCellCount) continue;

    const content =
      cell.querySelector<HTMLElement>("[role='combobox']") ??
      cell.querySelector<HTMLElement>("input:not([type='hidden']), textarea, select") ??
      cell;
    const value =
      content instanceof HTMLInputElement || content instanceof HTMLTextAreaElement
        ? content.value || content.placeholder
        : content instanceof HTMLSelectElement
          ? (content.selectedOptions[0]?.textContent ?? "")
          : (content.textContent ?? "");

    context.font = getComputedStyle(content).font;
    width = Math.max(width, context.measureText(value.trim()).width + (content.getAttribute("role") === "combobox" ? 56 : 26));
  }

  return Math.ceil(width);
}
