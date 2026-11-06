import { z } from "zod";
import { CashAdvanceRefundDocumentOptions } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";

export const CashAdvanceRefundDocumentTypesSchema = z
  .array(z.enum(CashAdvanceRefundDocumentOptions.map((option) => option.value)))
  .min(1, "Select at least one receipt module for Cash Advance returns.")
  .max(CashAdvanceRefundDocumentOptions.length)
  .refine((types) => new Set(types).size === types.length, "Select each receipt module only once.");
