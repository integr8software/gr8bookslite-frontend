import { z } from "zod";
import type { GoodsDetailField } from "@gr8books/frontend/products/books/data/inventory/GoodsDetailImportData";

const nonnegative = z.number().finite().nonnegative();
const positive = z.number().finite().positive();

export function validateGoodsDetailImport(values: Partial<Record<GoodsDetailField, string>>, quantityField: "issueQuantity" | "receivedQuantity", numericFields: Set<GoodsDetailField>, validUom: boolean, validCenter: boolean): string {
  if (values.uom && !validUom) return "Select a UOM available in the grid.";
  if (values.responsibilityCenter && !validCenter) return "Select a Responsibility Center available in the grid.";
  for (const field of numericFields) {
    const value = values[field];
    if (!value) continue;
    const parsed = Number(value.replaceAll(",", ""));
    if (!nonnegative.safeParse(parsed).success) return `${field} must be zero or greater.`;
  }
  const quantity = values[quantityField];
  if (!quantity || !positive.safeParse(Number(quantity.replaceAll(",", ""))).success) return `${quantityField} must be greater than zero.`;
  return "";
}
