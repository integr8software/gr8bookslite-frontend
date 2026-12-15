import { z } from "zod";
import { VehicleTypeStatusOptions } from "@gr8books/frontend/products/books/constants/delivery-vehicle-management/vehicle-types/VehicleTypesConstants";
import type {
  VehicleTypeFormErrors,
  VehicleTypeFormValues,
  VehicleTypeRecord,
} from "@gr8books/frontend/products/books/types/delivery-vehicle-management/vehicle-types/VehicleTypesTypes";

const VehicleTypeFormSchema = z.object({
  code: z.string().trim().min(1, "Enter a plate number.").max(50, "Plate number must be 50 characters or fewer."),
  name: z.string().trim().min(1, "Enter a type name.").max(150, "Type name must be 150 characters or fewer."),
  description: z.string().trim().max(500, "Description must be 500 characters or fewer."),
  status: z.enum(VehicleTypeStatusOptions, { message: "Select a status." }),
});

export function validateVehicleTypeForm(
  values: VehicleTypeFormValues,
  existingRecords: VehicleTypeRecord[] = [],
  excludedId?: string,
): VehicleTypeFormErrors {
  const errors: VehicleTypeFormErrors = {};
  const result = VehicleTypeFormSchema.safeParse(values);

  if (!result.success) {
    for (const issue of result.error.issues) {
      const field = issue.path[0] as keyof VehicleTypeFormValues | undefined;
      if (field && !errors[field]) errors[field] = issue.message;
    }
  }

  const others = existingRecords.filter((record) => record.id !== excludedId);
  const code = values.code.trim().toLowerCase();
  const name = values.name.trim().toLowerCase();

  if (!errors.code && code && others.some((record) => record.code.toLowerCase() === code)) {
    errors.code = "This plate number already exists.";
  }
  if (!errors.name && name && others.some((record) => record.name.toLowerCase() === name)) {
    errors.name = "This type name already exists.";
  }

  return errors;
}
