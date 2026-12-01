import { z } from "zod";
import {
	WorkspaceBillingRefundNotesMaxLength,
	WorkspaceBillingRefundReasonOptions,
} from "@gr8books/frontend/platform/constants/workspace/billing-and-subscription/WorkspaceBillingSubscriptionConstants";

const ReasonValues = WorkspaceBillingRefundReasonOptions.map((option) => option.value) as [
	(typeof WorkspaceBillingRefundReasonOptions)[number]["value"],
	...(typeof WorkspaceBillingRefundReasonOptions)[number]["value"][],
];

export function WorkspaceBillingRefundSchema(maxAmount: number) {
	return z.object({
		amount: z
			.number({ message: "Enter a refund amount." })
			.positive("Refund amount must be greater than zero.")
			.max(maxAmount, "Refund amount cannot exceed the refundable balance.")
			.refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6, "Use at most 2 decimal places."),
		reason: z.enum(ReasonValues, { message: "Select a reason." }),
		notes: z.string().trim().max(WorkspaceBillingRefundNotesMaxLength, `Notes must be ${WorkspaceBillingRefundNotesMaxLength} characters or fewer.`).optional(),
	});
}

export type WorkspaceBillingRefundInput = z.infer<ReturnType<typeof WorkspaceBillingRefundSchema>>;
