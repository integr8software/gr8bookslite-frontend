import type {
	MasterDefaultRoleFormValues,
	MasterDefaultRoleValidationErrors,
} from "@gr8books/frontend/platform/types/master/default-roles/MasterDefaultRoleTypes";

export function validateMasterDefaultRoleForm(
	values: MasterDefaultRoleFormValues,
): {
	isValid: boolean;
	errors: MasterDefaultRoleValidationErrors;
} {
	const errors: MasterDefaultRoleValidationErrors = {};

	if (!values.name || values.name.trim() === "") {
		errors.name = "Role Name is required.";
	}

	if (!values.systemCodes || values.systemCodes.length === 0) {
		errors.systemCodes = "Please select at least one system.";
	}

	if (!values.modules || values.modules.length === 0) {
		errors.modules = "At least one module must be selected for this role.";
	} else {
		// Ensure every selected module has at least one permission action enabled
		const modulesWithoutActions = values.modules.filter(
			(m) => !m.actions || m.actions.length === 0,
		);
		if (modulesWithoutActions.length > 0) {
			errors.modules =
				"Every selected module must have at least one permission action enabled.";
		}
	}

	if (!values.applicability) {
		errors.applicability = "Please specify company applicability.";
	} else if (values.applicability === "SELECTED") {
		if (
			!values.selectedCompanyIds ||
			values.selectedCompanyIds.length === 0
		) {
			errors.selectedCompanyIds =
				"Please select at least one company when applying to Selected Companies.";
		}
	}

	const isValid = Object.keys(errors).length === 0;

	return {
		isValid,
		errors,
	};
}
