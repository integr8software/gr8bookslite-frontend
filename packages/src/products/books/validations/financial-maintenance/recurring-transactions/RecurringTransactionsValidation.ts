import { z } from "zod";

export const recurringTransactionTemplateSchema = z.object({
  templateName: z.string().trim().min(1, "Template name is required"),
  transactionType: z.string().trim().min(1, "Transaction type is required"),
  generationMode: z.string().trim().min(1, "Generation mode is required"),
  responsibilityCenter: z.string().trim().min(1, "Responsibility center is required"),
  party: z.string().trim(),
  currency: z.string().trim().min(1, "Currency is required"),
  exchangeRate: z.number().positive("Exchange rate must be greater than 0"),
  referenceDescription: z.string().trim().min(1, "Reference / Description is required"),
  amount: z.number().positive("Amount must be greater than 0"),
  frequency: z.string().trim().min(1, "Frequency is required"),
  repeatEvery: z.number().int().min(1, "Repeat interval must be at least 1"),
  dayOfMonth: z.number().int().min(1).max(31, "Day of month must be between 1 and 31"),
  startDate: z.iso.date("Enter a valid start date"),
  endDate: z.string(),
  noEndDate: z.boolean(),
  entries: z.array(z.object({ accountCode: z.string().min(1), amount: z.number().nonnegative() })).min(1, "Add at least one entry"),
}).superRefine((values, context) => {
  if (values.transactionType !== "Journal Entry" && !values.party) {
    context.addIssue({ code: "custom", path: ["party"], message: "Party / Customer / Supplier is required" });
  }
  if (!values.noEndDate && (!/^\d{4}-\d{2}-\d{2}$/.test(values.endDate) || values.endDate < values.startDate)) {
    context.addIssue({ code: "custom", path: ["endDate"], message: "End date must be on or after the start date" });
  }
  if (values.transactionType === "Journal Entry" && values.generationMode === "Automatic") {
    context.addIssue({ code: "custom", path: ["generationMode"], message: "Automatic journal posting requires balanced debit and credit lines" });
  }
  if (!values.entries.some((entry) => entry.amount > 0)) {
    context.addIssue({ code: "custom", path: ["entries"], message: "Enter a positive amount on at least one line" });
  }
});

export type RecurringTransactionFormSchema = z.infer<typeof recurringTransactionTemplateSchema>;
