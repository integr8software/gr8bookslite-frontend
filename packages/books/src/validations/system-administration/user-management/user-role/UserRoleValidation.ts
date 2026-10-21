import type {
	UserRoleFormErrors,
} from "@gr8books/books/types/user-management/UserManagementTypes";
import type { UserRoleFormValues } from "@gr8books/books/data/system-administration/user-management/UserManagementData";

export function validateUserRoleForm(values: UserRoleFormValues) {
	const errors: UserRoleFormErrors = {};

	if (!values.name.trim()) {
		errors.name = "Name is required.";
	}

	if (values.accessRoles.length === 0) {
		errors.accessRoles = "Select at least one access role.";
	}

	return errors;
}
