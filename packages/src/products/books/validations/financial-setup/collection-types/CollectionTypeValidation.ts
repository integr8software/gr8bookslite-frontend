import { z } from "zod";
import {
  CollectionTypeStatusOptions,
  CollectionTypeTypeOptions,
} from "@gr8books/frontend/products/books/constants/financial-setup/collection-types/CollectionTypeConstants";
import type {
  CollectionTypeFormErrors,
  CollectionTypeFormValues,
} from "@gr8books/frontend/products/books/types/financial-setup/collection-types/CollectionTypeTypes";

const CollectionTypeTypeValues = CollectionTypeTypeOptions.map((option) => option.value);

export const CollectionTypeFormValidationSchema = z
  .object({
    type: z.enum(CollectionTypeTypeValues, {
      message: "Collection Type Type is required.",
    }),
    collectionTypeName: z
      .string()
      .trim()
      .min(1, "Collection Type Name is required.")
      .max(250, "Collection Type Name must be 250 characters or fewer."),
    description: z.string().trim().max(500, "Description must be 500 characters or fewer."),
    status: z.enum(CollectionTypeStatusOptions, {
      message: "Status is required.",
    }),
    revenueCoaId: z.string().trim().min(1, "Account Title is required."),
  });

export function validateCollectionTypeForm(values: CollectionTypeFormValues): CollectionTypeFormErrors {
  const result = CollectionTypeFormValidationSchema.safeParse(values);

  return result.success ? {} : mapCollectionTypeIssues(result.error.issues);
}

function mapCollectionTypeIssues(issues: z.ZodIssue[]) {
  return issues.reduce<CollectionTypeFormErrors>((errors, issue) => {
    const field = issue.path[0] as keyof CollectionTypeFormValues | undefined;

    if (field && !errors[field]) {
      errors[field] = issue.message;
    }

    return errors;
  }, {});
}
