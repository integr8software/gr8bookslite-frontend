import { z } from "zod";
import type {
	MasterAddOnFormErrors,
	MasterAddOnFormValues,
	MasterAddOnRecord,
} from "@gr8books/frontend/platform/types/master/add-ons/MasterAddOnTypes";

const MasterAddOnFormSchema = z.object({
	name: z.string().trim().min(3, "Name must be at least 3 characters."),
	monthlyPrice: z.number().min(0, "Monthly price cannot be negative."),
	yearlyPrice: z.number().min(0, "Yearly price cannot be negative."),
	moduleCodes: z.array(z.string()),
});

export function validateMasterAddOnForm({
	isUsageAddOn = false,
	records,
	values,
}: {
	records: MasterAddOnRecord[];
	values: MasterAddOnFormValues;
	/** Branch/Satellite/User add-ons price extra units and have no modules. */
	isUsageAddOn?: boolean;
}): MasterAddOnFormErrors {
	const errors: MasterAddOnFormErrors = {};

	if (!isUsageAddOn && values.moduleCodes.length === 0) {
		errors.moduleCodes = "Select at least one module.";
	}
	const result = MasterAddOnFormSchema.safeParse(values);

	if (!result.success) {
		for (const issue of result.error.issues) {
			const key = issue.path[0] as keyof MasterAddOnFormValues;

			if (!errors[key]) {
				errors[key] = issue.message;
			}
		}
	}

	const normalizedName = values.name.trim().toLowerCase();

	if (
		!errors.name &&
		records.some((record) => record.id !== values.id && record.name.trim().toLowerCase() === normalizedName)
	) {
		errors.name = "An add-on with this name already exists.";
	}

	return errors;
}
