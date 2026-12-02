import type { ModuleDataEntryCellTarget } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";

export type ModuleDataEntryExcelPasteColumn = {
  id: string;
  label: string;
  aliases?: string[];
  readonly?: boolean;
};

export function pasteModuleDataEntryExcelRows<T extends { id: string }>({
  rows,
  pastedRows,
  target,
  columns,
  createRow,
  updateRow,
}: {
  rows: T[];
  pastedRows: string[][];
  target: ModuleDataEntryCellTarget;
  columns: ModuleDataEntryExcelPasteColumn[];
  createRow: () => T;
  updateRow?: (row: T) => T;
}): T[] {
  if (!pastedRows.length || !columns.length) return rows;
  const startColumn = Math.max(0, columns.findIndex((column) => column.id === target.columnId));
  const detected = pastedRows[0].map((cell) => findColumn(cell, columns));
  const hasHeaders = detected.filter(Boolean).length >= 2;
  const sourceRows = hasHeaders ? pastedRows.slice(1) : pastedRows;
  if (!sourceRows.length) return rows;
  const mappedColumns = hasHeaders
    ? detected.map((column, index) => column ?? columns[startColumn + index] ?? null)
    : pastedRows[0].map((_, index) => columns[startColumn + index] ?? null);
  const nextRows = [...rows];
  sourceRows.forEach((cells, rowOffset) => {
    const rowIndex = target.rowIndex + rowOffset;
    const next = { ...(nextRows[rowIndex] ?? createRow()) };
    cells.forEach((value, columnIndex) => {
      const column = mappedColumns[columnIndex];
      if (!column || column.readonly || !value.trim()) return;
      const current = (next as Record<string, unknown>)[column.id];
      const clean = value.trim();
      const parsed = Number(clean.replace(/[,₱$\s]/g, ""));
      (next as Record<string, unknown>)[column.id] = typeof current === "number" && Number.isFinite(parsed) ? parsed : clean;
    });
    nextRows[rowIndex] = updateRow ? updateRow(next) : next;
  });
  return nextRows;
}

function findColumn(header: string, columns: ModuleDataEntryExcelPasteColumn[]) {
  const normalized = normalizeHeader(header);
  if (!normalized) return null;
  return columns.find((column) => [column.id, column.label, ...(column.aliases ?? []), ...(PasteHeaderAliases[normalizeHeader(column.id)] ?? [])].some((candidate) => normalizeHeader(candidate) === normalized)) ?? null;
}

const PasteHeaderAliases: Record<string, string[]> = {
  barcode: ["upc", "ean"],
  description: ["item", "item name", "product", "product name", "details", "particulars"],
  itemname: ["item", "description", "product", "product name", "details", "particulars"],
  name: ["item", "item name", "description", "product", "product name"],
  itemcode: ["code", "sku", "product code", "stock code"],
  quantity: ["qty", "ordered qty", "order qty"],
  countqty: ["qty", "quantity", "counted quantity", "count"],
  receivedquantity: ["qty", "quantity", "received qty", "rr qty"],
  issuequantity: ["qty", "quantity", "issued qty", "issue qty"],
  plquantity: ["qty", "quantity", "pick qty", "picked quantity"],
  requestquantity: ["qty", "quantity", "requested qty", "request qty"],
  rrqty: ["qty", "quantity", "received qty", "received quantity"],
  poqty: ["qty", "quantity", "ordered qty", "purchase order qty"],
  uom: ["unit", "unit of measure"],
  lotno: ["lot", "batch", "batch no"],
  serialnumber: ["serial", "serial no"],
  serialno: ["serial", "serial number"],
  expirydate: ["expiry", "expiration date"],
  expirationdate: ["expiry", "expiry date"],
  cost: ["unit cost", "unit price", "price", "rate"],
  unitcost: ["cost", "unit price", "price", "rate"],
  warehouse: ["location", "warehouse name"],
  responsibilitycenter: ["department", "cost center", "dept"],
};

function normalizeHeader(value: string) {
  return value.toLowerCase().replace(/[_-]/g, " ").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}
