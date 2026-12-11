import { z } from "zod";
import {
  DiscountsMaxPercentage,
  DiscountsStatusOptions,
  DiscountsTypeOptions,
  DiscountsValueTypeOptions,
} from "@gr8books/frontend/products/books/constants/financial-setup/discounts/DiscountsConstants";
import type {
  DiscountsFormErrors,
  DiscountsFormValues,
} from "@gr8books/frontend/products/books/types/financial-setup/discounts/DiscountsTypes";

export const DiscountsFormValidationSchema = z
  .object({
    name: z.string().trim().min(1, "Enter a discount name.").max(150, "Discount name must be 150 characters or fewer."),
    description: z.string().trim().max(500, "Description must be 500 characters or fewer."),
    type: z.enum(DiscountsTypeOptions, {
      message: "Select Purchases or Sales.",
    }),
    discountType: z.enum(DiscountsValueTypeOptions, {
      message: "Select discount type.",
    }),
    amount: z.string().trim().min(1, "Enter a discount value."),
    status: z.enum(DiscountsStatusOptions, {
      message: "Select status.",
    }),
  })
  .superRefine((values, context) => {
    const amount = Number(values.amount);

    if (Number.isNaN(amount) || amount < 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Enter a valid discount value.",
        path: ["amount"],
      });
      return;
    }

    if (values.discountType === "Percentage" && amount > DiscountsMaxPercentage) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Enter a percentage from 0 to 100.",
        path: ["amount"],
      });
    }
  });

export function validateDiscountsForm(values: DiscountsFormValues): DiscountsFormErrors {
  const result = DiscountsFormValidationSchema.safeParse(values);

  return result.success ? {} : mapDiscountsIssues(result.error.issues);
}

function mapDiscountsIssues(issues: z.ZodIssue[]) {
  return issues.reduce<DiscountsFormErrors>((errors, issue) => {
    const field = issue.path[0] as keyof DiscountsFormValues | undefined;

    if (field && !errors[field]) {
      errors[field] = issue.message;
    }

    return errors;
  }, {});
}
