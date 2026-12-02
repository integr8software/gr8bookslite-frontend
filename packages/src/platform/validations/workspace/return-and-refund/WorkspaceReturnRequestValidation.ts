import { z } from "zod";
import {
  WorkspaceReturnReasonOptions,
  WorkspaceReturnRequestNotesMaxLength,
} from "@gr8books/frontend/platform/constants/workspace/return-and-refund/WorkspaceReturnAndRefundConstants";

const ReasonValues = WorkspaceReturnReasonOptions.map((option) => option.value) as [
  (typeof WorkspaceReturnReasonOptions)[number]["value"],
  ...(typeof WorkspaceReturnReasonOptions)[number]["value"][],
];

/** `targetCount` is the number of targets the selected payment offers; a target is required when it is above zero. */
export function WorkspaceReturnRequestSchema(targetCount: number) {
  return z
    .object({
      paymentAttemptId: z.number({ message: "Select a payment." }).int().positive("Select a payment."),
      targetId: z.number().int().positive().optional(),
      reason: z.enum(ReasonValues, { message: "Select a reason." }),
      notes: z
        .string()
        .trim()
        .max(WorkspaceReturnRequestNotesMaxLength, `Notes must be ${WorkspaceReturnRequestNotesMaxLength} characters or fewer.`)
        .optional(),
    })
    .superRefine((value, context) => {
      if (targetCount > 0 && value.targetId === undefined) {
        context.addIssue({ code: "custom", path: ["targetId"], message: "Select what to return." });
      }
    });
}

export type WorkspaceReturnRequestInput = z.infer<ReturnType<typeof WorkspaceReturnRequestSchema>>;
