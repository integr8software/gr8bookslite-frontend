import { z } from "zod";
import type { FundOpeningDraft } from "@gr8books/frontend/products/books/types/financial-maintenance/fund-maintenance/FundMaintenanceTypes";

/** Amount text to whole centavos, so the opening equation is compared exactly (no floating-point drift). */
export function toCentavos(value: string) {
  const amount = Number(String(value).replace(/,/g, "").trim() || "0");
  return Number.isFinite(amount) ? Math.round(amount * 100) : Number.NaN;
}

const amountText = (label: string) =>
  z.string().refine((value) => Number.isFinite(toCentavos(value)) && toCentavos(value) >= 0, `${label} must be a valid amount.`);

const FundOpeningItemSchema = z
  .object({
    sourceType: z.enum(["APP_VOUCHER", "EXTERNAL"]),
    voucherId: z.string(),
    externalReferenceNo: z.string().trim().max(80, "Voucher numbers must be 80 characters or fewer."),
    voucherDate: z.string(),
    supplierName: z.string().trim().max(255, "Supplier names must be 255 characters or fewer."),
    remainingAmount: amountText("Remaining amount").refine((value) => toCentavos(value) > 0, "Each remaining amount must be greater than zero."),
    netPayableAmount: amountText("Net paid amount"),
    attachments: z.array(z.unknown()),
  })
  .superRefine((item, context) => {
    if (item.sourceType === "APP_VOUCHER") {
      if (!item.voucherId) context.addIssue({ code: "custom", message: "Select the voucher to adopt." });
      return;
    }
    const reference = item.externalReferenceNo.trim() || "the historical voucher";
    if (!item.externalReferenceNo.trim()) context.addIssue({ code: "custom", message: "Enter each historical voucher number." });
    if (!item.voucherDate) context.addIssue({ code: "custom", message: `Enter the date of ${reference}.` });
    if (!item.supplierName.trim()) context.addIssue({ code: "custom", message: `Enter the supplier of ${reference}.` });
    if (!item.attachments.length) context.addIssue({ code: "custom", message: `Attach the evidence of ${reference}.` });
    // A blank net paid amount means "same as remaining"; a typed zero is kept as zero.
    if (item.netPayableAmount.trim() && toCentavos(item.remainingAmount) > toCentavos(item.netPayableAmount))
      context.addIssue({ code: "custom", message: `The remaining amount of ${reference} exceeds its net paid amount.` });
  });

export const FundOpeningSchema = z.object({
  openingCutoffAt: z
    .string()
    .min(1, "Enter the opening cutoff date and time.")
    .refine((value) => new Date(`${value}:00+08:00`).getTime() <= Date.now(), "The opening cutoff cannot be in the future."),
  authorizedAmount: amountText("Authorized allocation").refine((value) => toCentavos(value) > 0, "Enter the authorized allocation."),
  cashAmount: amountText("Actual cash"),
  remarks: z.string().trim().max(500, "Remarks must be 500 characters or fewer."),
  items: z.array(FundOpeningItemSchema),
});

/** Totals of the opening equation in centavos: actual cash + outstanding vouchers must equal the allocation. */
export function getFundOpeningTotals(draft: Pick<FundOpeningDraft, "authorizedAmount" | "cashAmount" | "items">) {
  const authorized = toCentavos(draft.authorizedAmount);
  const cash = toCentavos(draft.cashAmount);
  const outstanding = draft.items.reduce((total, item) => total + toCentavos(item.remainingAmount), 0);
  return { authorized, cash, outstanding, accounted: cash + outstanding, difference: cash + outstanding - authorized };
}

/** Saving a draft needs valid fields; submitting also needs the exact opening equation (the server re-checks both). */
export function validateFundOpening(draft: FundOpeningDraft, isSubmission: boolean): string | null {
  const result = FundOpeningSchema.safeParse(draft);
  if (!result.success) return result.error.issues[0]?.message ?? "Check the fund opening.";
  const references = draft.items.filter((item) => item.sourceType === "EXTERNAL").map((item) => item.externalReferenceNo.trim().toUpperCase());
  if (new Set(references).size !== references.length) return "Each historical voucher number can be listed only once.";
  const totals = getFundOpeningTotals(draft);
  if (isSubmission && totals.difference !== 0) return "Actual cash plus outstanding vouchers must equal the authorized allocation exactly.";
  return null;
}
