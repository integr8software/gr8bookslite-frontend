import { z } from "zod";
import { TransactionUploadTargetByCode } from "@gr8books/frontend/products/books/constants/others/transaction-uploader/TransactionUploaderConstants";
import { TransactionUploadProfiles } from "@gr8books/frontend/products/books/constants/others/transaction-uploader/TransactionUploadProfiles";
import type { TransactionUploadCode } from "@gr8books/frontend/products/books/constants/others/transaction-uploader/TransactionUploaderConstants";

const recordSchema = z.object({
  moduleCode: z.string().trim().min(1),
  payload: z.record(z.string(), z.unknown()),
});

const voucherSheetSchema = z.object({
  documentDate: z.string().trim().min(1, "DV Date is required."),
  partyCode: z.string().trim().min(1, "Party Code is required."),
  partyName: z.string().trim().min(1, "Party Name is required."),
  paymentMethod: z.string().trim().min(1, "Payment Method is required.").optional(),
  details: z.array(z.object({
    partyName: z.string().trim().min(1),
    disbursementTypeSnapshot: z.string().trim().min(1),
    debit: z.number().finite().positive(),
  }).passthrough()).min(1, "Add at least one disbursement detail in the Line N columns."),
}).passthrough();

export function validateDisbursementVoucherUploadPayload(payload: Record<string, unknown>, moduleCode = "DV"): string {
  const parsed = voucherSheetSchema.safeParse(payload);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    if (issue.path[0] === "details" && typeof issue.path[1] === "number")
      return `Line ${issue.path[1] + 1} needs Party Name, Disbursement Type, and a positive Amount.`;
    return issue.message;
  }
  if (moduleCode === "DV" && !parsed.data.paymentMethod) return "Payment Method is required.";
  return "";
}

export type TransactionUploadRow = {
  rowNumber: number;
  moduleCode: string;
  payload: Record<string, unknown> | null;
  error: string;
  voucherSheet?: boolean;
};

export function validateTransactionUploadRow(value: unknown, rowNumber: number): TransactionUploadRow {
  const parsed = recordSchema.safeParse(value);
  if (!parsed.success) {
    const record = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
    return {
      rowNumber,
      moduleCode: typeof record.moduleCode === "string" ? record.moduleCode.trim().toUpperCase() : "",
      payload:
        record.payload && typeof record.payload === "object" && !Array.isArray(record.payload)
          ? (record.payload as Record<string, unknown>)
          : null,
      error: "Enter a module code and a JSON object payload.",
    };
  }
  const moduleCode = parsed.data.moduleCode.toUpperCase();
  if (!TransactionUploadTargetByCode.has(moduleCode as never)) {
    return { rowNumber, moduleCode, payload: parsed.data.payload, error: `Module ${moduleCode} has no supported create API.` };
  }
  return { rowNumber, moduleCode, payload: parsed.data.payload, error: "" };
}

export function validateSelectedModulePayload(code: TransactionUploadCode, payload: Record<string, unknown>): string {
  if ((code === "DV" || code === "CV") && Array.isArray(payload.details) && payload.details.some((line) =>
    line && typeof line === "object" && "disbursementTypeSnapshot" in line)) {
    return validateDisbursementVoucherUploadPayload(payload, code);
  }
  const required = code === "DV" ? ["documentDate", "partyCode", "partyName", "paymentMethod", "details"] : TransactionUploadProfiles[code].required;
  const missing = required.filter((field) => {
    const value = payload[field];
    return value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0);
  });
  if (missing.length) return `Required field${missing.length === 1 ? "" : "s"}: ${missing.join(", ")}.`;
  const arrayFields = ["details", "journalEntries", "lines", "items", "sources", "denominations"];
  if (code === "PO") arrayFields.push("purchaseType");
  const invalidArray = arrayFields.find((field) => field in payload && !Array.isArray(payload[field]));
  if (invalidArray) return `${invalidArray} must be a JSON array.`;
  if ("formValues" in payload && (typeof payload.formValues !== "object" || payload.formValues === null || Array.isArray(payload.formValues)))
    return "formValues must be a JSON object.";
  return "";
}
