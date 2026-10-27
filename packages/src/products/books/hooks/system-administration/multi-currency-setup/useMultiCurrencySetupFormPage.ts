"use client";

import {
	useMemo,
	useState,
	type ChangeEvent,
	type FormEvent,
} from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { MultiCurrencySetupHref } from "@gr8books/frontend/products/books/constants/system-administration/multi-currency-setup/MultiCurrencySetupConstants";
import {
	MultiCurrencySetupInitialFormValues,
	createMultiCurrencyCatalogFromFetchedRates,
	createMultiCurrencySetupRecord,
	createMultiCurrencySetupRecordFromFetchedRate,
	findFetchedRate,
	formatExchangeRate,
	updateMultiCurrencySetupRecord,
} from "@gr8books/frontend/products/books/data/system-administration/multi-currency-setup/MultiCurrencySetupData";
import { useMultiCurrencySetupRates } from "@gr8books/frontend/products/books/hooks/system-administration/multi-currency-setup/useMultiCurrencySetupRates";
import { useMultiCurrencySetupStore } from "@gr8books/frontend/products/books/hooks/system-administration/multi-currency-setup/useMultiCurrencySetup";
import { useOnboardingReferenceData } from "@gr8books/frontend/platform/hooks/onboarding/useOnboardingReferenceData";
import type {
	MultiCurrencySetupActionMode,
	MultiCurrencySetupFormErrors,
	MultiCurrencySetupFormValues,
} from "@gr8books/frontend/products/books/types/system-administration/multi-currency-setup/MultiCurrencySetupTypes";
import { validateMultiCurrencySetupForm } from "@gr8books/frontend/products/books/validations/system-administration/multi-currency-setup/MultiCurrencySetupValidation";

export function useMultiCurrencySetupFormPage() {
	const router = useRouter();
	const pathname = usePathname();
	const params = useParams<{ recordId?: string }>();
	const records = useMultiCurrencySetupStore((state) => state.records);
	const addRecord = useMultiCurrencySetupStore((state) => state.addRecord);
	const updateRecord = useMultiCurrencySetupStore(
		(state) => state.updateRecord,
	);
	const deleteRecord = useMultiCurrencySetupStore(
		(state) => state.deleteRecord,
	);
	const isMutating = useMultiCurrencySetupStore((state) => state.isMutating);
	const mode = getActionMode(pathname);
	const [values, setValues] = useState<MultiCurrencySetupFormValues>(() =>
		createInitialFormValues(params.recordId),
	);
	const [errors, setErrors] = useState<MultiCurrencySetupFormErrors>({});
	const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
	const isReadonly = mode === "view";
	const referenceData = useOnboardingReferenceData();
	const ratesQuery = useMultiCurrencySetupRates(values.baseCurrencyCode);
	const fetchedRates = useMemo(() => ratesQuery.data ?? [], [ratesQuery.data]);
	const currencyOptions = useMemo(
		() =>
			createMultiCurrencyCatalogFromFetchedRates(
				fetchedRates,
				referenceData.currencies,
				values.baseCurrencyCode,
			),
		[fetchedRates, referenceData.currencies, values.baseCurrencyCode],
	);
	const fetchedRate = findFetchedRate(
		fetchedRates,
		values.targetCurrencyCode,
	);
	const liveRecord = fetchedRate
		? createMultiCurrencySetupRecordFromFetchedRate(fetchedRate)
		: undefined;
	const existingRecord =
		records.find((record) => record.id === params.recordId) ??
		(mode === "add" ? undefined : liveRecord);
	const originalExchangeRate = existingRecord
		? existingRecord.originalExchangeRate
		: fetchedRate?.exchangeRate;
	const originalExchangeRateDisplay =
		originalExchangeRate == null
			? "0.000000"
			: formatExchangeRate(
					originalExchangeRate === 0 ? 0 : 1 / originalExchangeRate,
				);
	const fetchedExchangeRateDisplay = fetchedRate
		? formatExchangeRate(fetchedRate.inverseExchangeRate)
		: "0.000000";
	const inverseExchangeRateDisplay = fetchedRate
		? formatExchangeRate(fetchedRate.exchangeRate)
		: "0.000000";
	const baseOriginalExchangeRateDisplay = fetchedRate
		? formatExchangeRate(fetchedRate.baseOriginalExchangeRate)
		: "1.000000";
	const hasCurrencyPairChanged = useMemo(
		() =>
			Boolean(existingRecord) &&
			(existingRecord?.baseCurrencyCode !== values.baseCurrencyCode ||
				existingRecord?.targetCurrencyCode !== values.targetCurrencyCode),
		[existingRecord, values.baseCurrencyCode, values.targetCurrencyCode],
	);

	function updateField(
		field: keyof MultiCurrencySetupFormValues,
		value:
			| MultiCurrencySetupFormValues[keyof MultiCurrencySetupFormValues]
			| string,
	) {
		if (isReadonly) {
			return;
		}

		setValues((current) => ({
			...current,
			[field]: value,
		}));
		setErrors((current) => ({ ...current, [field]: undefined }));
	}

	function handleInputChange(
		event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
	) {
		updateField(
			event.target.name as keyof MultiCurrencySetupFormValues,
			event.target.value,
		);
	}

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();

		const nextErrors = validateMultiCurrencySetupForm(values);

		if (Object.keys(nextErrors).length > 0) {
			setErrors(nextErrors);
			toast.error("Please fix the highlighted currency fields.");
			return;
		}

		if (!fetchedRate) {
			toast.error("Could not fetch an exchange rate for that currency pair.");
			return;
		}

		if (mode === "edit" && existingRecord) {
			updateRecord(
				updateMultiCurrencySetupRecord(existingRecord, values, fetchedRate),
			);
		} else if (mode === "edit") {
			toast.error("Could not find the currency setup to update.");
			return;
		} else {
			addRecord(createMultiCurrencySetupRecord(values, fetchedRate));
		}

		router.push(MultiCurrencySetupHref);
	}

	function handleConfirmDelete() {
		if (!existingRecord) {
			toast.error("Could not find the currency setup to delete.");
			return;
		}

		deleteRecord(existingRecord.id);
		setIsDeleteDialogOpen(false);
		router.push(MultiCurrencySetupHref);
	}

	return {
		baseOriginalExchangeRateDisplay,
		currencyOptions,
		errors,
		existingRecord,
		fetchedExchangeRateDisplay,
		fetchedRate,
		handleConfirmDelete,
		handleInputChange,
		handleSubmit,
		hasCurrencyPairChanged,
		inverseExchangeRateDisplay,
		isDeleteDialogOpen,
		isMutating,
		isRateLoading: ratesQuery.isLoading,
		isRecordLoading: ratesQuery.isLoading,
		isReadonly,
		mode,
		needsRecord: mode === "edit" || mode === "view",
		originalExchangeRateDisplay,
		setIsDeleteDialogOpen,
		updateField,
		values,
	};
}

function getActionMode(pathname: string): MultiCurrencySetupActionMode {
	if (pathname.includes("/view/")) {
		return "view";
	}

	if (pathname.includes("/edit/")) {
		return "edit";
	}

	return "add";
}

function createInitialFormValues(recordId?: string): MultiCurrencySetupFormValues {
	const parsedRecordId = parseMultiCurrencySetupRecordId(recordId);

	if (!parsedRecordId) {
		return {
			...MultiCurrencySetupInitialFormValues,
			rateDate: getTodayDateInputValue(),
		};
	}

	return {
		...MultiCurrencySetupInitialFormValues,
		baseCurrencyCode: parsedRecordId.baseCurrencyCode,
		rateDate: getTodayDateInputValue(),
		targetCurrencyCode: parsedRecordId.targetCurrencyCode,
	};
}

function parseMultiCurrencySetupRecordId(recordId?: string) {
	const match = recordId?.match(/^mcs_([a-z]{3})_([a-z]{3})$/i);

	if (!match) {
		return null;
	}

	return {
		baseCurrencyCode: match[1].toUpperCase(),
		targetCurrencyCode: match[2].toUpperCase(),
	};
}

function getTodayDateInputValue() {
	return new Date().toISOString().slice(0, 10);
}
