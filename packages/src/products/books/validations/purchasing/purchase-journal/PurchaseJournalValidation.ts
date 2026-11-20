import { z } from "zod";
import type {
  PurchaseJournalFormErrors,
  PurchaseJournalFormValues,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-journal/PurchaseJournalTypes";

const requiredText = (message: string) => z.string().trim().min(1, message);

const accountingEntrySchema = z.object({
  accountCode: z.string(),
  accountTitle: z.string(),
  credit: z.coerce.number().min(0),
  debit: z.coerce.number().min(0),
  particulars: z.string(),
});

const transNoSchema = (required: boolean) => (required ? requiredText("Enter the PJ no.") : z.string());

const draftSchema = (requireTransNo: boolean) =>
  z.object({
    transNo: transNoSchema(requireTransNo),
  });

const submitSchema = (requireTransNo: boolean) =>
  z
    .object({
      transNo: transNoSchema(requireTransNo),
      journalDate: requiredText("Select the journal date."),
      vceCode: requiredText("Select a supplier."),
      currency: requiredText("Select a currency."),
      accountingEntries: z.array(accountingEntrySchema),
    })
    .superRefine((values, context) => {
      const filled = values.accountingEntries.filter(
        (entry) => entry.accountCode.trim() || entry.accountTitle.trim() || entry.debit > 0 || entry.credit > 0,
      );

      if (filled.length < 2) {
        context.addIssue({ code: "custom", path: ["accountingEntries"], message: "Add at least one debit and one credit entry." });
        return;
      }
      if (filled.some((entry) => !entry.accountCode.trim() && !entry.accountTitle.trim())) {
        context.addIssue({ code: "custom", path: ["accountingEntries"], message: "Select an account for every entry line." });
        return;
      }
      if (filled.some((entry) => entry.debit <= 0 && entry.credit <= 0)) {
        context.addIssue({ code: "custom", path: ["accountingEntries"], message: "Enter a debit or credit amount for every entry line." });
        return;
      }

      const debit = filled.reduce((total, entry) => total + entry.debit, 0);
      const credit = filled.reduce((total, entry) => total + entry.credit, 0);
      if (Math.abs(debit - credit) >= 0.005) {
        context.addIssue({
          code: "custom",
          path: ["accountingEntries"],
          message: `Entries are out of balance by ${Math.abs(debit - credit).toFixed(2)}.`,
        });
      }
    });

export function validatePurchaseJournalForm(
  values: PurchaseJournalFormValues,
  { isDraft, requireTransNo = true }: { isDraft: boolean; requireTransNo?: boolean },
): PurchaseJournalFormErrors {
  const result = (isDraft ? draftSchema(requireTransNo) : submitSchema(requireTransNo)).safeParse(values);
  if (result.success) return {};

  const errors: PurchaseJournalFormErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof PurchaseJournalFormValues | undefined;
    if (field && !errors[field]) errors[field] = issue.message;
  }
  return errors;
}
