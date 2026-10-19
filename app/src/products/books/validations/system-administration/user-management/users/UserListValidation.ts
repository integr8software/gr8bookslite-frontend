import type { UserFormValues } from "@/app/src/products/books/data/system-administration/user-management/UserManagementData";
import type { UserFormErrors } from "@/app/src/products/books/types/user-management/UserManagementTypes";

export function validateUserForm(values: UserFormValues) {
	const errors: UserFormErrors = {};

	if (!values.name.trim()) {
		errors.name = "Name is required.";
	}

	if (!values.email.trim()) {
		errors.email = "Email is required.";
	}

	if (!values.contactNumber.trim()) {
		errors.contactNumber = "Contact number is required.";
	}

	return errors;
}
