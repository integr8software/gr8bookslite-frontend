import { z } from "zod";
import type { ColumnSizingState } from "@tanstack/react-table";

const TableColumnWidthSchema = z.number().finite().positive();

export function normalizeTableColumnSizing(value: unknown, knownColumnIds: Set<string>): ColumnSizingState {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const sizing: ColumnSizingState = {};
  for (const [id, width] of Object.entries(value)) {
    const result = TableColumnWidthSchema.safeParse(width);
    if (knownColumnIds.has(id) && result.success) sizing[id] = result.data;
  }
  return sizing;
}
