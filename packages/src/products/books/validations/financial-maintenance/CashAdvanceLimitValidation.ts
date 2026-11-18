import { z } from "zod";

const hasAtMostTwoDecimals = (value: number) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-7;

/**
 * Parses a user-entered Cash Advance limit (drawer input or import cell).
 * Blank means "no limit" (`null`); thousands separators are allowed.
 */
export const CashAdvanceLimitTextSchema = z
  .string()
  .transform((value) => value.replace(/,/g, "").trim())
  .refine((value) => value === "" || /^[+-]?(\d+\.?\d*|\.\d+)$/.test(value), "Limit must be a valid amount.")
  .transform((value) => (value === "" ? null : Number(value)))
  .refine((value) => value === null || Number.isFinite(value), "Limit must be a valid amount.")
  .refine((value) => value === null || value >= 0, "Limit must be zero or greater.")
  .refine((value) => value === null || hasAtMostTwoDecimals(value), "Limit can have at most two decimal places.");
