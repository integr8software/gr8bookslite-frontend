"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { MasterAddOnsHref } from "@gr8books/frontend/platform/constants/master/add-ons/MasterAddOnConstants";
import { useMasterAddOnsQuery } from "@gr8books/frontend/platform/hooks/master/add-ons/useMasterAddOnsQuery";
import { useMasterModuleSystemModulesQuery } from "@gr8books/frontend/platform/hooks/master/module-systems/useMasterModuleSystemsQuery";
import { createMasterAddOn, updateMasterAddOn } from "@gr8books/frontend/platform/services/master/add-ons/MasterAddOnApi";
import { MasterAddOnQueryKeys } from "@gr8books/frontend/platform/services/master/add-ons/MasterAddOnQueryKeys";
import type {
	MasterAddOnFormErrors,
	MasterAddOnFormValues,
	MasterAddOnRecord,
} from "@gr8books/frontend/platform/types/master/add-ons/MasterAddOnTypes";
import { validateMasterAddOnForm } from "@gr8books/frontend/platform/validations/master/add-ons/MasterAddOnValidation";

const InitialFormValues: MasterAddOnFormValues = {
	code: "",
	name: "",
	description: "",
	status: "Active",
	moduleCodes: [],
	monthlyPrice: 0,
	yearlyPrice: 0,
};

type UseMasterAddOnFormPageParams = {
	mode: "add" | "edit";
	recordId?: string;
};

export function useMasterAddOnFormPage({
	mode,
	recordId,
}: UseMasterAddOnFormPageParams) {
	const router = useRouter();
	const queryClient = useQueryClient();
	const addOnsQuery = useMasterAddOnsQuery();
	const modulesQuery = useMasterModuleSystemModulesQuery();
	const records = useMemo(() => addOnsQuery.data?.addOns ?? [], [addOnsQuery.data]);
	const record = useMemo(
		() =>
			recordId
				? [...records, ...(addOnsQuery.data?.usageAddOns ?? [])].find((candidate) => candidate.id === recordId)
				: undefined,
		[addOnsQuery.data, recordId, records],
	);
	const isUsageAddOn = Boolean(record?.usageMetric);
	const [values, setValues] = useState<MasterAddOnFormValues>(() => InitialFormValues);
	const [errors, setErrors] = useState<MasterAddOnFormErrors>({});
	const [hasLocalChanges, setHasLocalChanges] = useState(false);
	const isMissingRecord = mode === "edit" && !addOnsQuery.isLoading && !record;

	// Active modules grouped by the system they belong to, for the checkbox cards.
	const moduleGroups = useMemo(() => {
		const groups = new Map<string, { code: string; name: string }[]>();

		for (const catalogModule of modulesQuery.data?.modules ?? []) {
			if (!catalogModule.isActive) continue;

			const system = catalogModule.system ?? "BOOKS";
			groups.set(system, [...(groups.get(system) ?? []), { code: catalogModule.code, name: catalogModule.name }]);
		}

		return [...groups.entries()].map(([system, modules]) => ({ system, modules }));
	}, [modulesQuery.data]);

	const saveMutation = useMutation({
		mutationFn: (nextValues: MasterAddOnFormValues) =>
			mode === "edit" && recordId
				? updateMasterAddOn({ recordId, formValues: nextValues, isUsageAddOn })
				: createMasterAddOn(nextValues),
		onSuccess: async (result) => {
			await queryClient.invalidateQueries({ queryKey: MasterAddOnQueryKeys.all });
			toast.success(result.message);
			router.push(MasterAddOnsHref);
		},
		onError: (error: Error) => {
			toast.error(error.message || "Unable to save add-on.");
		},
	});

	const activeValues = useMemo(() => {
		if (mode === "edit" && record && !hasLocalChanges) {
			return createFormValuesFromRecord(record);
		}

		return values;
	}, [hasLocalChanges, mode, record, values]);

	function updateValues(nextValues: Partial<MasterAddOnFormValues>) {
		setHasLocalChanges(true);
		setValues((current) => ({
			...(hasLocalChanges ? current : activeValues),
			...nextValues,
		}));
	}

	function toggleModule(moduleCode: string, checked: boolean) {
		updateValues({
			moduleCodes: checked
				? [...activeValues.moduleCodes, moduleCode]
				: activeValues.moduleCodes.filter((code) => code !== moduleCode),
		});
	}

	function saveRecord() {
		const nextErrors = validateMasterAddOnForm({
			isUsageAddOn,
			records: isUsageAddOn ? [] : records,
			values: activeValues,
		});

		setErrors(nextErrors);

		if (Object.keys(nextErrors).length > 0) {
			return;
		}

		saveMutation.mutate(activeValues);
	}

	return {
		errors,
		isMissingRecord,
		isSaving: saveMutation.isPending,
		isLoadingRecord: addOnsQuery.isLoading,
		isUsageAddOn,
		mode,
		moduleGroups,
		record,
		saveRecord,
		toggleModule,
		updateValues,
		values: activeValues,
	};
}

function createFormValuesFromRecord(record: MasterAddOnRecord): MasterAddOnFormValues {
	return {
		id: record.id,
		code: record.code,
		name: record.name,
		description: record.description,
		status: record.status,
		moduleCodes: [...record.moduleCodes],
		monthlyPrice: record.pricing.monthlyPrice,
		yearlyPrice: record.pricing.yearlyPrice,
	};
}
