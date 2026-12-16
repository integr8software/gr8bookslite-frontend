import { z } from "zod";
import {
  ServicesServiceTypeOptions,
  ServicesStatusOptions,
} from "@gr8books/frontend/products/books/constants/financial-setup/services/ServicesConstants";
import type {
  Services,
  ServicesFormErrors,
  ServicesFormValues,
} from "@gr8books/frontend/products/books/types/financial-setup/services/ServicesTypes";
import { normalizeLowercaseWhitespace } from "@gr8books/frontend/shared/utils/string.util";

type ServicesValidationOptions = {
  excludedServiceId?: string;
  services?: Services[];
};

const ServicesFormSchema = z
  .object({
    serviceName: z.string().trim().min(1, "Service name is required.").max(150, "Service name must be 150 characters or fewer."),
    serviceType: z.enum(ServicesServiceTypeOptions),
    description: z.string().trim().max(500, "Description can only be up to 500 characters."),
    status: z.enum(ServicesStatusOptions),
    accountCoaId: z.string().trim().min(1, "Account title is required."),
  });

export function validateServicesForm(
  values: ServicesFormValues,
  options: ServicesValidationOptions = {},
): ServicesFormErrors {
  const parsed = ServicesFormSchema.safeParse(values);
  const errors: ServicesFormErrors = {};

  if (parsed.success) {
    const normalizedName = normalizeLowercaseWhitespace(values.serviceName);
    const hasDuplicateName = options.services?.some(
      (service) => service.id !== options.excludedServiceId && normalizeLowercaseWhitespace(service.serviceName) === normalizedName,
    );

    if (hasDuplicateName) {
      errors.serviceName = "A service with this name already exists.";
    }

    return errors;
  }

  for (const issue of parsed.error.issues) {
    const field = issue.path[0];

    if (isServicesField(field) && !errors[field]) {
      errors[field] = issue.message;
    }
  }

  if (!errors.serviceName) {
    const normalizedName = normalizeLowercaseWhitespace(values.serviceName);
    const hasDuplicateName = options.services?.some(
      (service) => service.id !== options.excludedServiceId && normalizeLowercaseWhitespace(service.serviceName) === normalizedName,
    );

    if (hasDuplicateName) {
      errors.serviceName = "A service with this name already exists.";
    }
  }

  return errors;
}

function isServicesField(value: unknown): value is keyof ServicesFormValues {
  return (
    typeof value === "string" &&
    [
      "serviceName",
      "serviceType",
      "description",
      "status",
      "accountCoaId",
    ].includes(value)
  );
}
