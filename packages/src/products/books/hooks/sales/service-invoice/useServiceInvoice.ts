"use client";

import { useCallback, useEffect, useDeferredValue, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
	getCoreRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	useReactTable,
	type ColumnDef,
	type PaginationState,
	type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import toast from "react-hot-toast";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import {
	applyServiceInvoiceEwt,
	createBlankServiceInvoiceLineEntry,
	createServiceInvoiceAccountingEntries,
	createServiceInvoiceFormValues,
	createServiceInvoiceFormValuesFromRecord,
} from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceData";
import { ServiceInvoiceStatusFilters } from "@gr8books/frontend/products/books/constants/sales/service-invoice/ServiceInvoiceConstants";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
	createServiceInvoice,
	fetchServiceInvoice,
	fetchServiceInvoiceNumberSuggestion,
	fetchServiceInvoices,
	updateServiceInvoice,
	updateServiceInvoiceStatus,
	type ServiceInvoiceListData,
} from "@gr8books/frontend/products/books/services/sales/service-invoice/ServiceInvoiceApi";
import { ServiceInvoiceQueryKeys } from "@gr8books/frontend/products/books/services/sales/service-invoice/ServiceInvoiceQueryKeys";
import { useServiceInvoiceAccountContext } from "@gr8books/frontend/products/books/hooks/sales/service-invoice/useServiceInvoiceAccountContext";
import { useServiceInvoicePartyEwt } from "@gr8books/frontend/products/books/hooks/sales/service-invoice/useServiceInvoicePartyEwt";
import type {
	ServiceInvoiceActionMode,
	ServiceInvoiceAccountingEntry,
	ServiceInvoiceFormValues,
	ServiceInvoiceLineEntry,
	ServiceInvoiceRecord,
	ServiceInvoiceStatus,
} from "@gr8books/frontend/products/books/types/sales/service-invoice/ServiceInvoiceTypes";
import { calculateSalesInvoiceDueDate } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";
import { fetchTermOptions } from "@gr8books/frontend/products/books/services/financial-setup/payment-terms/PaymentTermsApi";
import { PaymentTermsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/payment-terms/PaymentTermsQueryKeys";
import { createBillingInvoicePartyDetails } from "@gr8books/frontend/products/books/data/sales/billing-invoice/BillingInvoiceData";
import { quotationLineHasService, quotationLineIsMissingService } from "@gr8books/frontend/products/books/validations/sales/sales-quotation-services/SalesQuotationServicesValidation";
import type { SalesQuotationServicesRecord } from "@gr8books/frontend/products/books/types/sales/sales-quotation-services/SalesQuotationServicesTypes";
import {
	validateServiceInvoiceForm,
	type ServiceInvoiceValidationResult,
} from "@gr8books/frontend/products/books/validations/sales/service-invoice/ServiceInvoiceValidation";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";

type ServiceInvoiceStoreState = {
	isLoading: boolean;
	invoices: ServiceInvoiceRecord[];
	lastSyncedAt: number;
	isRefreshing: boolean;
	permissions?: ServiceInvoiceListData["permissions"];
	/** Records in the branch; the list loads only the latest 500. */
	total: number;
	refreshRecords: () => void;
	updateInvoiceStatus: (
		invoice: ServiceInvoiceRecord,
		status: ServiceInvoiceStatus,
	) => void;
};

export function mapListInvoice(invoice: ServiceInvoiceListData["invoices"][number]): ServiceInvoiceRecord {
	return {
		amount: invoice.grossAmount,
		customerCode: invoice.customerCode,
		customerName: invoice.customerName,
		documentDate: invoice.documentDate,
		formValues: createServiceInvoiceFormValuesFromRecord({
			amount: invoice.grossAmount,
			customerCode: invoice.customerCode,
			customerName: invoice.customerName,
			documentDate: invoice.documentDate,
			id: invoice.id,
			invoiceNo: invoice.invoiceNo ?? "",
			referenceNo: invoice.referenceNo ?? "",
			status: mapApiStatus(invoice.status),
			transactionNo: invoice.transactionNo,
		}),
		id: invoice.id,
		invoiceNo: invoice.invoiceNo ?? "",
		referenceNo: invoice.referenceNo ?? "",
		status: mapApiStatus(invoice.status),
		transactionNo: invoice.transactionNo,
	};
}

export function useServiceInvoiceStore<TSelected = ServiceInvoiceStoreState>(
	selector?: (state: ServiceInvoiceStoreState) => TSelected,
) {
	const queryClient = useQueryClient();
	const activeBranchId = useAppStore((state) => state.activeBranchId);
	const activeCompanyId = useAppStore((state) => state.activeCompanyId);
	const recordsQuery = useQuery({
		enabled: activeCompanyId !== null && activeBranchId !== null,
		queryFn: () =>
			fetchServiceInvoices({
				branchUnitId: activeBranchId,
				limit: 500,
				sortBy: "documentDate",
				sortDirection: "desc",
			}),
		queryKey: ServiceInvoiceQueryKeys.records(activeCompanyId, activeBranchId),
		retry: false,
	});
	const refreshRecords = useCallback(() => {
		void queryClient.invalidateQueries({
			queryKey: ServiceInvoiceQueryKeys.all(activeCompanyId, activeBranchId),
		});
	}, [activeBranchId, activeCompanyId, queryClient]);
	const statusMutation = useMutation({
		mutationFn: ({
			recordId,
			status,
		}: {
			recordId: string;
			status: ServiceInvoiceStatus;
		}) => updateServiceInvoiceStatus({ recordId, status }),
		onSuccess: (record) => {
			refreshRecords();
			void queryClient.invalidateQueries({
				queryKey: ServiceInvoiceQueryKeys.detail(
					activeCompanyId,
					activeBranchId,
					record.id,
				),
			});
			toast.success(`Service invoice marked as ${record.status}.`);
		},
		onError: (error) => {
			toast.error(
				error instanceof Error
					? error.message
					: "Could not update service invoice status. Please try again.",
			);
		},
	});
	const updateInvoiceStatus = (
		invoice: ServiceInvoiceRecord,
		status: ServiceInvoiceStatus,
	) => {
		statusMutation.mutate({ recordId: invoice.id, status });
	};
	const state = useMemo<ServiceInvoiceStoreState>(
		() => ({
			isLoading: recordsQuery.isLoading,
			isRefreshing: recordsQuery.isFetching && !recordsQuery.isLoading,
			invoices: recordsQuery.data?.invoices.map(mapListInvoice) ?? [],
			total: recordsQuery.data?.pagination.total ?? 0,
			permissions: recordsQuery.data?.permissions,
			lastSyncedAt: recordsQuery.dataUpdatedAt,
			refreshRecords,
			updateInvoiceStatus,
		}),
		[recordsQuery.data, recordsQuery.dataUpdatedAt, recordsQuery.isLoading, recordsQuery.isFetching, refreshRecords],
	);

	return selector ? selector(state) : (state as TSelected);
}

export function useServiceInvoiceActionForm(
	mode: ServiceInvoiceActionMode,
	recordId?: string,
	onSaved?: (record: ServiceInvoiceRecord) => void,
) {
	const queryClient = useQueryClient();
	const activeBranchId = useAppStore((state) => state.activeBranchId);
	const activeCompanyId = useAppStore((state) => state.activeCompanyId);
	const recordQuery = useQuery({
		enabled:
			mode !== "add" &&
			Boolean(recordId) &&
			activeCompanyId !== null &&
			activeBranchId !== null,
		initialData: () =>
			queryClient
				.getQueryData<ServiceInvoiceListData>(
					ServiceInvoiceQueryKeys.records(activeCompanyId, activeBranchId),
				)
				?.invoices.map((invoice) => ({
					amount: invoice.grossAmount,
					customerCode: invoice.customerCode,
					customerName: invoice.customerName,
					documentDate: invoice.documentDate,
					id: invoice.id,
					invoiceNo: invoice.invoiceNo ?? "",
					referenceNo: invoice.referenceNo ?? "",
					status: mapApiStatus(invoice.status),
					transactionNo: invoice.transactionNo,
				}))
				.find((invoice) => invoice.id === recordId),
		queryFn: () =>
			fetchServiceInvoice(recordId ?? "", {
				branchUnitId: activeBranchId,
			}),
		queryKey: ServiceInvoiceQueryKeys.detail(
			activeCompanyId,
			activeBranchId,
			recordId ?? "missing",
		),
		retry: false,
	});
	const initialRecord = mode === "add" ? null : recordQuery.data ?? null;
	const [loadedRecord, setLoadedRecord] = useState<ServiceInvoiceRecord | null>(
		initialRecord,
	);
	const [formValues, setValues] = useState<ServiceInvoiceFormValues>(() =>
		initialRecord
			? createServiceInvoiceFormValuesFromRecord(initialRecord)
			: createServiceInvoiceFormValues(),
	);
	const partyEwt = useServiceInvoicePartyEwt(formValues.code);
	// Withholding follows the customer's tax setup; view mode keeps the saved amounts.
	const values = useMemo(
		() => (mode === "view" || !partyEwt.isResolved ? formValues : applyServiceInvoiceEwt(formValues, partyEwt.rate)),
		[formValues, mode, partyEwt],
	);
	const [errors, setErrors] = useState<ServiceInvoiceValidationResult>({
		isValid: true,
	});
	const numberSuggestionQuery = useQuery({
		enabled: mode === "add" && activeCompanyId !== null && activeBranchId !== null,
		queryFn: () => fetchServiceInvoiceNumberSuggestion(activeBranchId),
		queryKey: ServiceInvoiceQueryKeys.numberSuggestion(activeCompanyId, activeBranchId),
		retry: false,
	});
	const isTransactionNoManual = mode === "add" && numberSuggestionQuery.data?.inputMode.toUpperCase() === "MANUAL";
	const termsQuery = useQuery({
		queryFn: () => fetchTermOptions(),
		queryKey: PaymentTermsQueryKeys.options(),
		retry: false,
		staleTime: 5 * 60 * 1000,
	});
	const suggestedTransactionNo = numberSuggestionQuery.data?.transactionNo ?? "";
	const lastAppliedSuggestionRef = useRef("");
	useEffect(() => {
		if (mode !== "add" || !suggestedTransactionNo) return;
		const previousSuggestion = lastAppliedSuggestionRef.current;
		lastAppliedSuggestionRef.current = suggestedTransactionNo;
		// Only replace a blank number or one we filled earlier, never a number the user typed.
		setValues((current) =>
			!current.transactionNo || current.transactionNo === previousSuggestion
				? { ...current, transactionNo: suggestedTransactionNo }
				: current,
		);
	}, [mode, suggestedTransactionNo]);
	const saveMutation = useMutation({
		mutationFn: ({ nextValues, submitForApproval }: { nextValues: ServiceInvoiceFormValues; submitForApproval: boolean }) => {
			if (mode === "edit" && loadedRecord) {
				return updateServiceInvoice(
					{
						...loadedRecord,
						formValues: nextValues,
					},
					requireActiveBranchId(activeBranchId),
					submitForApproval,
				);
			}

			return createServiceInvoice(
				nextValues,
				requireActiveBranchId(activeBranchId),
				submitForApproval,
			);
		},
		onSuccess: (record) => {
			void queryClient.invalidateQueries({
				queryKey: ServiceInvoiceQueryKeys.all(activeCompanyId, activeBranchId),
			});
			void queryClient.invalidateQueries({
				queryKey: ServiceInvoiceQueryKeys.detail(
					activeCompanyId,
					activeBranchId,
					record.id,
				),
			});
			setLoadedRecord(record);
			toast.success(
				mode === "edit" ? "Service invoice updated." : "Service invoice saved.",
			);
			onSaved?.(record);
		},
		onError: (error) => {
			toast.error(
				error instanceof Error
					? error.message
					: "Could not save service invoice. Please try again.",
			);
		},
	});

	useEffect(() => {
		if (!recordQuery.data) {
			return;
		}

		setLoadedRecord(recordQuery.data);
		setValues(createServiceInvoiceFormValuesFromRecord(recordQuery.data));
		setErrors({ isValid: true });
	}, [recordQuery.data]);

	// Journal accounts come from master data (customer AR, Tax Maintenance VAT, Services revenue).
	// Re-resolve when they load, the customer changes, or lines change; view mode keeps the saved journal.
	const accountContext = useServiceInvoiceAccountContext(values.code);
	useEffect(() => {
		if (mode === "view") return;
		setValues((current) => ({
			...current,
			accountingEntries: createServiceInvoiceAccountingEntries(current, accountContext, current.accountingEntries),
		}));
	}, [accountContext, mode, formValues.code, formValues.lineEntries, formValues.name]);

	function updateField<Key extends keyof ServiceInvoiceFormValues>(
		key: Key,
		value: ServiceInvoiceFormValues[Key],
	) {
		setErrors({ isValid: true });
		setValues((current) => {
			const next = { ...current, [key]: value };
			if (key !== "documentDate" && key !== "terms") return next;
			// Due Date = SVI Date + terms; without a known term the typed date stays. The server applies the same rule on save.
			const terms = termsQuery.data?.terms ?? [];
			return terms.some((term) => term.name === next.terms) ? { ...next, dueDate: calculateSalesInvoiceDueDate(next, terms) } : next;
		});
	}

	function updateLineEntries(lineEntries: ServiceInvoiceLineEntry[]) {
		setErrors({ isValid: true });
		setValues((current) => ({
			...current,
			...calculateHeaderAmounts(lineEntries),
			accountingEntries: createServiceInvoiceAccountingEntries({ ...current, lineEntries }, accountContext, current.accountingEntries),
			lineEntries,
		}));
	}

	function copyFromServiceQuotation(
		quotation: SalesQuotationServicesRecord,
		party?: Parameters<typeof createBillingInvoicePartyDetails>[0],
	) {
		if (mode === "view" || quotation.formValues.status !== "Approved") return;
		// The quotation's own details win; the party fills only what the quotation left blank.
		const partyDetails = createBillingInvoicePartyDetails(party);
		const lineEntries = quotation.lineEntries
			// Keep priced lines without a service so the invoice total matches the quotation; the user picks the service here.
			.filter((line) => quotationLineHasService(line) || quotationLineIsMissingService(line))
			.map((line) => createBlankServiceInvoiceLineEntry({
				description: line.itemName || line.description,
				particulars: line.particulars || line.description,
				amount: line.amount,
				quantity: line.quantity,
				netAmount: line.netAmount,
				vatAmount: line.vatAmount,
				wvatAmount: line.wvatAmount,
				ewtAmount: line.ewtAmount,
				discountPercent: line.discountPercent,
				discountAmount: line.discountAmount,
				grossAfterDiscount: line.grossAfterDiscount,
				netOfVatAmount: line.netOfVatAmount,
				grossAmount: line.grossAmount,
				vatType: line.vatType,
				vatable: line.vatable,
				vatInclusive: line.vatInclusive,
				withWvat: line.withWvat,
				wvatType: line.wvatType,
				withEwt: line.withEwt,
				ewtType: line.ewtType,
				responsibilityCenter: line.responsibilityCenter,
			}));
		setValues((current) => ({
			...current,
			name: quotation.formValues.partyName,
			code: quotation.formValues.partyCode,
			address: quotation.formValues.partyAddress?.trim() || partyDetails.address,
			contactPerson: quotation.formValues.contactPerson?.trim() || partyDetails.contactPerson,
			contactNo: quotation.formValues.contactNo?.trim() || partyDetails.contactNo,
			currency: quotation.formValues.currency,
			exchangeRate: String(quotation.formValues.exchangeRate),
			projectName: quotation.formValues.projectName,
			referenceNo: quotation.formValues.transNo,
			lineEntries,
			...calculateHeaderAmounts(lineEntries),
			accountingEntries: createServiceInvoiceAccountingEntries(
				{ code: quotation.formValues.partyCode, lineEntries, name: quotation.formValues.partyName },
				accountContext,
			),
		}));
		setErrors({ isValid: true });
		if (quotation.lineEntries.some(quotationLineIsMissingService)) {
			toast.error(`${quotation.formValues.transNo} has a line without a service. Select the service before saving.`);
		}
	}

	function updateAccountingEntries(
		accountingEntries: ServiceInvoiceAccountingEntry[],
	) {
		setErrors({ isValid: true });
		setValues((current) => ({
			...current,
			accountingEntries,
		}));
	}

	function saveInvoice(asDraft = false) {
		if (partyEwt.isUnavailable) {
			toast.error("The customer's withholding tax rate is unavailable. Wait for it to load, or check Default Sales CWT in the Party tax setup.");
			return;
		}
		if (!asDraft) {
			const validation = validateServiceInvoiceForm(values);
			if (!validation.isValid) {
				setErrors(validation);
				toast.error(validation.message ?? "Review the service invoice details.");
				return;
			}
		}

		setErrors({ isValid: true });
		saveMutation.mutate({ nextValues: values, submitForApproval: !asDraft });
	}

	const submitInvoice = () => saveInvoice();
	const saveAsDraft = () => saveInvoice(true);

	return {
		isRecordMissing:
			mode !== "add" &&
			recordQuery.isFetched &&
			!recordQuery.isLoading &&
			!recordQuery.data,
		submitInvoice,
		saveAsDraft,
		updateAccountingEntries,
		updateField,
		updateLineEntries,
		copyFromServiceQuotation,
		isTransactionNoManual,
		errors,
		values,
	};
}

export function useServiceInvoiceTable(invoices: ServiceInvoiceRecord[]) {
	const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
		invoiceNo: false,
		referenceNo: false,
	});
	const [pagination, setPagination] = useState<PaginationState>({
		pageIndex: 0,
		pageSize: 10,
	});
	const [query, setQueryState] = useState("");
	const [dateRange, setDateRangeState] = useState<DateRangeValue>({
		from: "",
		to: "",
	});
	const [amountRange, setAmountRangeState] = useState<AmountRangeValue>({
		from: "",
		to: "",
	});
	const [sorting, setSorting] = useState<SortingState>([
		{ id: "documentDate", desc: true },
	]);
	const [statusFilter, setStatusFilterState] = useState<
		(typeof ServiceInvoiceStatusFilters)[number]
	>("all");
	const deferredQuery = useDeferredValue(query);
	const filterInvoices = useCallback(
		(records: ServiceInvoiceRecord[]) =>
			records.filter((invoice) => {
				const searchable = [
					invoice.transactionNo,
					invoice.invoiceNo,
					invoice.customerCode,
					invoice.customerName,
					invoice.referenceNo,
				]
					.join(" ")
					.toLowerCase();

				return (
					searchable.includes(deferredQuery.toLowerCase()) &&
					(statusFilter === "all" || invoice.status === statusFilter) &&
					isDateInRange(invoice.documentDate, dateRange) &&
					isAmountInRange(invoice.amount, amountRange)
				);
			}),
		[amountRange, dateRange, deferredQuery, statusFilter],
	);
	const filteredRows = useMemo(() => filterInvoices(invoices), [filterInvoices, invoices]);
	const hasActiveFilters = Boolean(
		deferredQuery || statusFilter !== "all" || dateRange.from || dateRange.to || amountRange.from.trim() || amountRange.to.trim(),
	);
	const columns = useMemo<ColumnDef<ServiceInvoiceRecord>[]>(
		() => [
			{
				id: "transactionNo",
				accessorKey: "transactionNo",
				header: "Trans No.",
				sortingFn: "alphanumeric",
				meta: { className: "w-[12rem]" },
			},
			{
				id: "documentDate",
				accessorKey: "documentDate",
				header: "Document Date",
				sortingFn: "datetime",
				meta: { className: "w-[10rem]" },
			},
			{
				id: "customerName",
				accessorKey: "customerName",
				header: "Customer Name",
				sortingFn: "alphanumeric",
				meta: { className: "w-[18rem]" },
			},
			{
				id: "invoiceNo",
				accessorKey: "invoiceNo",
				header: "Invoice No.",
				sortingFn: "alphanumeric",
				meta: { className: "w-[12rem]" },
			},
			{
				id: "referenceNo",
				accessorKey: "referenceNo",
				header: "Reference No.",
				sortingFn: "alphanumeric",
				meta: { className: "w-[12rem]" },
			},
			{
				id: "amount",
				accessorKey: "amount",
				header: "Gross Amount",
				sortingFn: "basic",
				meta: { className: "w-[11rem]" },
			},
			{
				id: "status",
				accessorKey: "status",
				header: "Status",
				sortingFn: "alphanumeric",
				meta: { className: "w-[10rem]" },
			},
			{
				id: "actions",
				header: "Actions",
				enableSorting: false,
				meta: { className: "w-[9rem] text-center" },
			},
		],
		[],
	);

	// eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns the table state lifecycle.
	const table = useReactTable({
		data: filteredRows,
		columns,
		initialState: { columnVisibility },
		state: {
			columnVisibility,
			pagination,
			sorting,
		},
		onColumnVisibilityChange: setColumnVisibility,
		onPaginationChange: setPagination,
		onSortingChange: setSorting,
		getCoreRowModel: getCoreRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		getSortedRowModel: getSortedRowModel(),
	});

	function setQuery(value: string) {
		setQueryState(value);
		table.setPageIndex(0);
	}

	function setStatusFilter(
		value: (typeof ServiceInvoiceStatusFilters)[number],
	) {
		setStatusFilterState(value);
		table.setPageIndex(0);
	}

	function setDateRange(value: DateRangeValue) {
		setDateRangeState(value);
		table.setPageIndex(0);
	}

	function setAmountRange(value: AmountRangeValue) {
		setAmountRangeState(value);
		table.setPageIndex(0);
	}

	function resetFilters() {
		setQueryState("");
		setDateRangeState({ from: "", to: "" });
		setAmountRangeState({ from: "", to: "" });
		setStatusFilterState("all");
		table.setPageIndex(0);
	}

	return {
		amountRange,
		dateRange,
		filteredRows,
		filterInvoices,
		hasActiveFilters,
		query,
		resetFilters,
		setAmountRange,
		setDateRange,
		setQuery,
		setStatusFilter,
		statusFilter,
		table,
	};
}

function calculateHeaderAmounts(lineEntries: ServiceInvoiceLineEntry[]) {
	const totals = lineEntries.reduce(
		(summary, entry) => ({
			discountAmount:
				summary.discountAmount + parseMoneyNumberInput(entry.discountAmount),
			ewtAmount: summary.ewtAmount + parseMoneyNumberInput(entry.ewtAmount),
			grossAmount:
				summary.grossAmount + parseMoneyNumberInput(entry.grossAmount),
			netAmount: summary.netAmount + parseMoneyNumberInput(entry.netAmount),
			vatAmount: summary.vatAmount + parseMoneyNumberInput(entry.vatAmount),
			wvatAmount: summary.wvatAmount + parseMoneyNumberInput(entry.wvatAmount),
		}),
		{
			discountAmount: 0,
			ewtAmount: 0,
			grossAmount: 0,
			netAmount: 0,
			vatAmount: 0,
			wvatAmount: 0,
		},
	);

	return {
		discountAmount: totals.discountAmount.toFixed(2),
		ewtAmount: totals.ewtAmount.toFixed(2),
		grossAmount: totals.grossAmount.toFixed(2),
		netAmount: totals.netAmount.toFixed(2),
		vatAmount: totals.vatAmount.toFixed(2),
		wvatAmount: totals.wvatAmount.toFixed(2),
	};
}

function isAmountInRange(value: number, range: AmountRangeValue) {
	const fromAmount = range.from.trim() ? parseMoneyNumberInput(range.from) : 0;
	const toAmount = range.to.trim()
		? parseMoneyNumberInput(range.to)
		: Number.MAX_SAFE_INTEGER;

	return value >= fromAmount && value <= toAmount;
}

function isDateInRange(value: string, range: DateRangeValue) {
	if (!range.from && !range.to) {
		return true;
	}

	const dateTime = new Date(value).setHours(0, 0, 0, 0);
	const fromTime = range.from ? new Date(range.from).setHours(0, 0, 0, 0) : null;
	const toTime = range.to ? new Date(range.to).setHours(0, 0, 0, 0) : null;

	return !(
		(fromTime !== null && dateTime < fromTime) ||
		(toTime !== null && dateTime > toTime)
	);
}

export { createBlankServiceInvoiceLineEntry };

function mapApiStatus(status: string): ServiceInvoiceStatus {
	const statusMap: Record<string, ServiceInvoiceStatus> = {
		CANCELLED: "Cancelled",
		DISAPPROVED: "Disapproved",
		DRAFT: "Draft",
		FOR_APPROVAL: "For Approval",
		POSTED: "Posted",
	};

	return statusMap[status] ?? "Draft";
}

function requireActiveBranchId(branchUnitId: number | null) {
	if (branchUnitId === null) {
		throw new Error("Select a branch before saving service invoices.");
	}

	return branchUnitId;
}
