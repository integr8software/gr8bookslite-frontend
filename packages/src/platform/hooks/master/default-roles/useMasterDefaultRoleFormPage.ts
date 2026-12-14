"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
	MasterDefaultRolesHref,
} from "@gr8books/frontend/platform/constants/master/default-roles/MasterDefaultRoleConstants";
import {
	createMasterDefaultRoleApi,
	fetchMasterDefaultRoleById,
	fetchMasterDefaultRoleContext,
	updateMasterDefaultRoleApi,
} from "@gr8books/frontend/platform/services/master/default-roles/MasterDefaultRoleApi";
import {
	createMasterDefaultRole,
	getMasterDefaultRoleById,
	getMasterSystems,
	updateMasterDefaultRole,
} from "@gr8books/frontend/platform/services/master/default-roles/MasterDefaultRoleService";
import type {
	MasterDefaultRoleApplicability,
	MasterDefaultRoleFormValues,
	MasterDefaultRoleModulePermission,
	MasterDefaultRoleRecord,
	MasterDefaultRoleStatus,
	MasterDefaultRoleValidationErrors,
	MasterSystemOption,
} from "@gr8books/frontend/platform/types/master/default-roles/MasterDefaultRoleTypes";
import { validateMasterDefaultRoleForm } from "@gr8books/frontend/platform/validations/master/default-roles/MasterDefaultRoleValidation";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

const InitialFormValues: MasterDefaultRoleFormValues = {
	name: "",
	description: "",
	systemCodes: ["ACCOUNTING"],
	modules: [],
	applicability: "ALL",
	selectedCompanyIds: [],
	status: "ACTIVE",
	syncToCompanies: true,
};

export function useMasterDefaultRoleFormPage({
	mode,
	recordId,
}: {
	mode: "add" | "edit" | "view";
	recordId?: string;
}) {
	const router = useRouter();
	const [availableSystems, setAvailableSystems] =
		useState<readonly MasterSystemOption[]>(getMasterSystems());

	const [formValues, setFormValues] =
		useState<MasterDefaultRoleFormValues>(InitialFormValues);
	const [existingRecord, setExistingRecord] =
		useState<MasterDefaultRoleRecord | null>(null);
	const [isLoading, setIsLoading] = useState(mode !== "add");
	const [isSaving, setIsSaving] = useState(false);
	const [errors, setErrors] = useState<MasterDefaultRoleValidationErrors>({});

	// Load dynamic systems context from backend if available
	useEffect(() => {
		fetchMasterDefaultRoleContext()
			.then((ctx) => {
				if (ctx.systems && ctx.systems.length > 0) {
					setAvailableSystems(ctx.systems);
				}
			})
			.catch(() => {});
	}, []);

	// Load existing record for edit or view
	useEffect(() => {
		if (mode !== "add" && recordId) {
			setIsLoading(true);
			fetchMasterDefaultRoleById(recordId)
				.catch(() => getMasterDefaultRoleById(recordId))
				.then((found) => {
					if (found) {
						setExistingRecord(found);
						const codes =
							found.systemCodes && found.systemCodes.length > 0
								? found.systemCodes
								: [(found as unknown as { systemCode: string }).systemCode || "ACCOUNTING"];

						setFormValues({
							name: found.name,
							description: found.description,
							systemCodes: codes,
							modules: found.modules,
							applicability: found.applicability,
							selectedCompanyIds: found.selectedCompanyIds,
							status: found.status,
							syncToCompanies: true,
						});
					} else {
						setExistingRecord(null);
					}
				})
				.finally(() => {
					setIsLoading(false);
				});
		}
	}, [mode, recordId]);

	const selectedSystemOptions = useMemo<MasterSystemOption[]>(() => {
		return availableSystems.filter((s) =>
			formValues.systemCodes.includes(s.code),
		);
	}, [availableSystems, formValues.systemCodes]);

	const setName = useCallback((name: string) => {
		setFormValues((prev) => ({ ...prev, name }));
		setErrors((prev) => ({ ...prev, name: undefined }));
	}, []);

	const setDescription = useCallback((description: string) => {
		setFormValues((prev) => ({ ...prev, description }));
	}, []);

	const toggleSystemCode = useCallback(
		(systemCode: string) => {
			setFormValues((prev) => {
				const isSelected = prev.systemCodes.includes(systemCode);
				let nextCodes: string[];
				let nextModules = prev.modules;

				if (isSelected) {
					nextCodes = prev.systemCodes.filter((c) => c !== systemCode);
					// Filter out modules belonging to the deselected system
					const deselectedSystem = availableSystems.find(
						(s) => s.code === systemCode,
					);
					if (deselectedSystem) {
						const deselectedModuleCodes = new Set(
							deselectedSystem.modules.map((m) => m.code),
						);
						nextModules = prev.modules.filter(
							(m) => !deselectedModuleCodes.has(m.moduleCode),
						);
					}
				} else {
					nextCodes = [...prev.systemCodes, systemCode];
				}

				return {
					...prev,
					systemCodes: nextCodes,
					modules: nextModules,
				};
			});

			setErrors((prev) => ({
				...prev,
				systemCodes: undefined,
			}));
		},
		[availableSystems],
	);

	const setSystemCodes = useCallback(
		(systemCodes: string[]) => {
			setFormValues((prev) => {
				// Keep modules only if their system is in systemCodes
				const activeSystemCodesSet = new Set(systemCodes);
				const allowedModuleCodes = new Set<string>();

				availableSystems.forEach((sys) => {
					if (activeSystemCodesSet.has(sys.code)) {
						sys.modules.forEach((m) => allowedModuleCodes.add(m.code));
					}
				});

				const nextModules = prev.modules.filter((m) =>
					allowedModuleCodes.has(m.moduleCode),
				);

				return {
					...prev,
					systemCodes,
					modules: nextModules,
				};
			});

			setErrors((prev) => ({
				...prev,
				systemCodes: undefined,
			}));
		},
		[availableSystems],
	);

	const setModules = useCallback(
		(modules: MasterDefaultRoleModulePermission[]) => {
			setFormValues((prev) => ({ ...prev, modules }));
			if (modules.length > 0) {
				setErrors((prev) => ({ ...prev, modules: undefined }));
			}
		},
		[],
	);

	const setApplicability = useCallback(
		(applicability: MasterDefaultRoleApplicability) => {
			setFormValues((prev) => ({
				...prev,
				applicability,
				// NEW_ONLY roles should not be force-pushed to existing companies unless explicitly checked
				syncToCompanies: applicability !== "NEW_ONLY",
				// Clear selected companies if switching away from SELECTED
				selectedCompanyIds:
					applicability === "SELECTED" ? prev.selectedCompanyIds : [],
			}));
			setErrors((prev) => ({
				...prev,
				applicability: undefined,
				selectedCompanyIds: undefined,
			}));
		},
		[],
	);

	const setSelectedCompanyIds = useCallback((selectedCompanyIds: string[]) => {
		setFormValues((prev) => ({ ...prev, selectedCompanyIds }));
		if (selectedCompanyIds.length > 0) {
			setErrors((prev) => ({ ...prev, selectedCompanyIds: undefined }));
		}
	}, []);

	const setStatus = useCallback((status: MasterDefaultRoleStatus) => {
		setFormValues((prev) => ({ ...prev, status }));
	}, []);

	const setSyncToCompanies = useCallback((syncToCompanies: boolean) => {
		setFormValues((prev) => ({ ...prev, syncToCompanies }));
	}, []);

	const handleSave = useCallback(async () => {
		const validation = validateMasterDefaultRoleForm(formValues);
		if (!validation.isValid) {
			setErrors(validation.errors);
			toast.error("Please correct the errors in the form before saving.");
			return;
		}

		setIsSaving(true);
		try {
			if (mode === "add") {
				await createMasterDefaultRoleApi(formValues).catch(() =>
					createMasterDefaultRole(formValues),
				);
				toast.success(`Default role "${formValues.name}" created successfully.`);
			} else if (mode === "edit" && recordId) {
				await updateMasterDefaultRoleApi(recordId, formValues).catch(() =>
					updateMasterDefaultRole(recordId, formValues),
				);
				toast.success(`Default role "${formValues.name}" updated successfully.`);
			}
			router.push(MasterDefaultRolesHref);
		} catch (err) {
			const msg = getApiErrorMessage(err, "Failed to save default role.");
			toast.error(msg);
		} finally {
			setIsSaving(false);
		}
	}, [formValues, mode, recordId, router]);

	return {
		availableSystems,
		errors,
		existingRecord,
		formValues,
		handleSave,
		isLoading,
		isSaving,
		selectedSystemOptions,
		setApplicability,
		setDescription,
		setModules,
		setName,
		setSelectedCompanyIds,
		setStatus,
		setSyncToCompanies,
		setSystemCodes,
		toggleSystemCode,
	};
}
