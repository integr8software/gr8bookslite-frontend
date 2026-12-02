import { z } from "zod";
import { MasterRefundRequestNotesMaxLength } from "@gr8books/frontend/platform/constants/master/refund-requests/MasterRefundRequestConstants";

const NotesTooLong = `Notes must be ${MasterRefundRequestNotesMaxLength} characters or fewer.`;

/** `maxAmount` (pesos) is optional: the list item exposes no refundable balance, so the backend 400 is the cap. */
export function MasterRefundRequestReviewSchema(maxAmount?: number) {
  let amount = z.number({ message: "Enter a refund amount." }).positive("Refund amount must be greater than zero.");
  if (maxAmount !== undefined) amount = amount.max(maxAmount, "Refund amount cannot exceed the refundable balance.");

  return z.discriminatedUnion("decision", [
    z.object({
      decision: z.literal("approve"),
      amount: amount.refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6, "Use at most 2 decimal places."),
      notes: z.string().trim().max(MasterRefundRequestNotesMaxLength, NotesTooLong).optional(),
    }),
    z.object({
      decision: z.literal("reject"),
      notes: z.string().trim().min(1, "Enter the reason for rejecting this request.").max(MasterRefundRequestNotesMaxLength, NotesTooLong),
    }),
  ]);
}

export type MasterRefundRequestReviewInput = z.infer<ReturnType<typeof MasterRefundRequestReviewSchema>>;
