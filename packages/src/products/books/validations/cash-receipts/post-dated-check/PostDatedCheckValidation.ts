import { z } from "zod";
import {
  getPostDatedCheckSourceId,
  getPostDatedCheckTotal,
} from "@gr8books/frontend/products/books/data/cash-receipts/post-dated-check/PostDatedCheckData";
import type {
  PostDatedCheckFormErrors,
  PostDatedCheckFormValues,
} from "@gr8books/frontend/products/books/types/cash-receipts/post-dated-check/PostDatedCheckTypes";

const MaximumRegistryTotal = 35_000_000_000_000;
const MaximumChecks = 500;
const MaximumRegistryNoLength = 80;
const MaximumCheckTextLength = 120;
export const DuplicateCheckNumberMessage = "Check number is duplicated in this registry.";
const TwoDecimalPattern = /^-?\d+(\.\d{1,2})?$/;

const header = z.object({
  registryDate: z.iso.date("Select a valid PDC date."),
  partyId: z.string().min(1, "Select a party."),
  type: z.enum(["Lodgment", "Release"], { message: "Select a type." }),
});
const detail = z.object({
  pdcDate: z.iso.date("Select a valid check date."),
  pdcBank: z.string().trim().min(1, "Enter the bank.").max(MaximumCheckTextLength, "Use 120 characters or fewer."),
  pdcNo: z.string().trim().min(1, "Enter the check number.").max(MaximumCheckTextLength, "Use 120 characters or fewer."),
  referenceNo: z.string().trim().max(MaximumCheckTextLength, "Use 120 characters or fewer."),
  amount: z
    .number("Enter a valid amount.")
    .positive("Enter an amount greater than zero.")
    .refine((value) => TwoDecimalPattern.test(String(value)), "Use no more than two decimal places."),
});

export function normalizePostDatedCheckNumber(value: string) {
  return value.trim().replace(/\s+/g, " ").toUpperCase();
}

export function validatePostDatedCheck(
  values: PostDatedCheckFormValues,
  { requiresRegistryNo, unavailableSourceIds }: { requiresRegistryNo: boolean; unavailableSourceIds: ReadonlySet<string> },
): PostDatedCheckFormErrors {
  const errors: PostDatedCheckFormErrors = {};
  const result = header.safeParse(values);
  if (!result.success)
    result.error.issues.forEach((issue) => {
      errors[issue.path[0] as "registryDate" | "partyId" | "type"] ??= issue.message;
    });
  // The backend reserves numbers with "TMP-" and does not accept them as typed numbers.
  if (requiresRegistryNo && (!values.registryNo.trim() || values.registryNo.includes("TMP-"))) errors.registryNo = "Enter a PDC number.";
  else if (values.registryNo.trim().length > MaximumRegistryNoLength) errors.registryNo = "PDC number must be 80 characters or fewer.";

  const isRelease = values.type === "Release";
  const detailMessages: string[] = [];
  if (!values.details.length) detailMessages.push(isRelease ? "Select at least one check to release." : "Add at least one PDC row.");
  if (values.details.length > MaximumChecks) detailMessages.push("A registry cannot have more than 500 checks.");
  if (getPostDatedCheckTotal(values.details) > MaximumRegistryTotal)
    detailMessages.push("The registry total cannot exceed 35,000,000,000,000.00.");
  if (isRelease && values.details.some((row) => unavailableSourceIds.has(getPostDatedCheckSourceId(row))))
    detailMessages.push("Clear the selected checks that are no longer available.");
  if (detailMessages.length) errors.details = detailMessages.join(" ");

  if (isRelease) return errors;

  const seen = new Set<string>();
  values.details.forEach((row) => {
    const rowErrors: NonNullable<PostDatedCheckFormErrors["detailErrors"]>[string] = {};
    const rowResult = detail.safeParse(row);
    if (!rowResult.success)
      rowResult.error.issues.forEach((issue) => {
        rowErrors[issue.path[0] as keyof typeof rowErrors] ??= issue.message;
      });
    const key = normalizePostDatedCheckNumber(row.pdcNo);
    if (key && seen.has(key)) rowErrors.pdcNo ??= DuplicateCheckNumberMessage;
    if (key) seen.add(key);
    if (Object.keys(rowErrors).length) errors.detailErrors = { ...errors.detailErrors, [row.id]: rowErrors };
  });
  return errors;
}
