import { z } from "zod";

export const recurringTransactionTemplateSchema = z.object({
  templateName: z.string().trim().min(1, "Template name is required"),
  transactionType: z.string().trim().min(1, "Transaction type is required"),
  generationMode: z.string().trim().min(1, "Generation mode is required"),
  responsibilityCenter: z.string().trim().min(1, "Responsibility center is required"),
  party: z.string().trim().min(1, "Party / Customer / Supplier is required"),
  currency: z.string().trim().min(1, "Currency is required"),
  exchangeRate: z.number().positive("Exchange rate must be greater than 0"),
  referenceDescription: z.string().trim().min(1, "Reference / Description is required"),
  amount: z.number().positive("Amount must be greater than 0"),
  frequency: z.string().trim().min(1, "Frequency is required"),
  repeatEvery: z.number().int().min(1, "Repeat interval must be at least 1"),
  dayOfMonth: z.number().int().min(1).max(31, "Day of month must be between 1 and 31"),
  startDate: z.string().min(1, "Start date is required"),
});

export type RecurringTransactionFormSchema = z.infer<typeof recurringTransactionTemplateSchema>;
