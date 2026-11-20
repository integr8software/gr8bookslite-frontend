"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
	getCoreRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	useReactTable,
	type ColumnDef,
	type PaginationState,
	type SortingState,
} from "@tanstack/react-table";
import toast from "react-hot-toast";
import {
	createBlankDeliveryReceiptLineEntry,
	calculateDeliveryReceiptDueDate,
	calculateDeliveryReceiptInventoryCost,
	resolveDeliveryReceiptPartyAddresses,
	createDeliveryReceiptFormValues,
	createDeliveryReceiptFormValuesFromRecord,
	createDeliveryReceiptRecordFromForm,
	SalesOrderReservingDeliveryReceiptStatuses,
} from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptData";
import {
	createDeliveryReceipt,
	fetchDeliveryReceipt,
	fetchDeliveryReceipts,
	updateDeliveryReceipt,
	updateDeliveryReceiptStatus,
	reverseDeliveryReceipt,
} from "@gr8books/frontend/products/books/services/inventory/delivery-receipt/DeliveryReceiptApi";
import { DeliveryReceiptQueryKeys } from "@gr8books/frontend/products/books/services/inventory/delivery-receipt/DeliveryReceiptQueryKeys";
import { SalesOrderQueryKeys } from "@gr8books/frontend/products/books/services/sales/sales-order/SalesOrderQueryKeys";
import { WarehouseInventoryStockQueryKeys } from "@gr8books/frontend/products/books/services/warehouse-management/warehouse-inventory-stock/WarehouseInventoryStockQueryKeys";
import type { SalesOrderRecord } from "@gr8books/frontend/products/books/types/sales/sales-order/SalesOrderTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { earlierOpenSource } from "@gr8books/frontend/products/books/data/sales/SalesFlowFifo";
import { DeliveryReceiptStatusFilters } from "@gr8books/frontend/products/books/constants/inventory/delivery-receipt/DeliveryReceiptConstants";
import { AiAssistantDeliveryReceiptPrefillStorageKey } from "@gr8books/frontend/shared/constants/ai-assistant/AiAssistantConstants";
import { useTransactionNumberSetupStore } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useItemManagementStore } from "@gr8books/frontend/products/books/hooks/item-management/items/useItemManagement";
import { useTermsMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/terms-maintenance/useTermsMaintenance";
import {
	getNextPurchaseTransactionNumberPreview,
	getPurchaseTransactionNumberSetup,
} from "@gr8books/frontend/products/books/services/purchasing/PurchaseTransactionNumbering";
import type { AiAssistantDeliveryReceiptPrefill } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";
import type {
	DeliveryReceiptActionMode,
	DeliveryReceiptAccountingEntry,
	DeliveryReceiptFormValues,
	DeliveryReceiptLineEntry,
	DeliveryReceiptRecord,
	DeliveryReceiptStatus,
} from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import {
	validateDeliveryReceiptForm,
	type DeliveryReceiptValidationResult,
} from "@gr8books/frontend/products/books/validations/inventory/delivery-receipt/DeliveryReceiptValidation";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

type DeliveryReceiptStoreState = {
	isLoading: boolean;
	isFetching: boolean;
	lastSyncedAt: number;
	receipts: DeliveryReceiptRecord[];
	addReceipt: (values: DeliveryReceiptFormValues, branchUnitId: number) => Promise<DeliveryReceiptRecord>;
	updateReceipt: (record: DeliveryReceiptRecord, branchUnitId: number) => Promise<DeliveryReceiptRecord>;
	updateReceiptStatus: (
		receipt: DeliveryReceiptRecord,
		status: DeliveryReceiptStatus,
	) => Promise<void>;
	/** Resolves true when the reversal succeeded. */
	reverseReceipt: (receipt: DeliveryReceiptRecord, reason: string) => Promise<boolean>;
	isReversing: boolean;
};

export function useDeliveryReceiptStore<TSelected = DeliveryReceiptStoreState>(
	selector?: (state: DeliveryReceiptStoreState) => TSelected,
) {
	const queryClient = useQueryClient();
	const activeCompanyId = useAppStore((state) => state.activeCompanyId);
	const queryKey = DeliveryReceiptQueryKeys.receipts(activeCompanyId);
	const receiptsQuery = useQuery({
		queryKey,
		queryFn: fetchDeliveryReceipts,
		enabled: activeCompanyId !== null,
	});
	const createMutation = useMutation({
		mutationFn: ({ values, branchUnitId }: { values: DeliveryReceiptFormValues; branchUnitId: number }) =>
			createDeliveryReceipt(values, branchUnitId),
		onSuccess: (saved) => {
			queryClient.setQueryData<DeliveryReceiptRecord[]>(queryKey, (current = []) => [saved, ...current]);
		},
	});
	const updateMutation = useMutation({
		mutationFn: ({ record, branchUnitId }: { record: DeliveryReceiptRecord; branchUnitId: number }) =>
			updateDeliveryReceipt(record, branchUnitId),
		onSuccess: (saved) => {
			queryClient.setQueryData<DeliveryReceiptRecord[]>(queryKey, (current = []) =>
				current.map((receipt) => (receipt.id === saved.id ? saved : receipt)),
			);
			void queryClient.invalidateQueries({ queryKey: SalesOrderQueryKeys.orders(activeCompanyId) });
			void queryClient.invalidateQueries({ queryKey: WarehouseInventoryStockQueryKeys.list() });
		},
	});
	const statusMutation = useMutation({
		mutationFn: ({ id, status }: { id: string; status: DeliveryReceiptStatus }) =>
			updateDeliveryReceiptStatus(id, status),
		onSuccess: (saved) => {
			queryClient.setQueryData<DeliveryReceiptRecord[]>(queryKey, (current = []) =>
				current.map((receipt) => (receipt.id === saved.id ? saved : receipt)),
			);
			void queryClient.invalidateQueries({ queryKey: SalesOrderQueryKeys.orders(activeCompanyId) });
			void queryClient.invalidateQueries({ queryKey: WarehouseInventoryStockQueryKeys.list() });
		},
	});
	const updateReceiptStatus = useCallback(
		async (receipt: DeliveryReceiptRecord, status: DeliveryReceiptStatus) => {
			try {
				await statusMutation.mutateAsync({ id: receipt.id, status });
				toast.success(`Delivery receipt marked as ${status}.`);
			} catch (error) {
				toast.error(error instanceof Error && error.message ? error.message : "Could not update delivery receipt status.");
			}
		},
		[statusMutation],
	);
	const reverseMutation = useMutation({
		mutationFn: ({ id, reason }: { id: string; reason: string }) => reverseDeliveryReceipt(id, reason),
		onSuccess: (saved) => {
			queryClient.setQueryData<DeliveryReceiptRecord[]>(queryKey, (current = []) =>
				current.map((receipt) => (receipt.id === saved.id ? saved : receipt)),
			);
			// SO delivered qty and stock are computed from posted DRs; refetch so the restored balance shows.
			void queryClient.invalidateQueries({ queryKey: SalesOrderQueryKeys.orders(activeCompanyId) });
			void queryClient.invalidateQueries({ queryKey: WarehouseInventoryStockQueryKeys.list() });
		},
	});
	const reverseReceipt = useCallback(
		async (receipt: DeliveryReceiptRecord, reason: string) => {
			try {
				await reverseMutation.mutateAsync({ id: receipt.id, reason });
				toast.success(`Delivery receipt ${receipt.transactionNo} reversed. Sales Order qty restored.`);
				return true;
			} catch (error) {
				toast.error(error instanceof Error && error.message ? error.message : "Could not reverse the delivery receipt.");
				return false;
			}
		},
		[reverseMutation],
	);
	const state = useMemo<DeliveryReceiptStoreState>(
		() => ({
			isLoading: receiptsQuery.isLoading,
			isFetching: receiptsQuery.isFetching,
			lastSyncedAt: receiptsQuery.dataUpdatedAt,
			receipts: receiptsQuery.data ?? [],
			addReceipt: (values, branchUnitId) => createMutation.mutateAsync({ values, branchUnitId }),
			updateReceipt: (record, branchUnitId) => updateMutation.mutateAsync({ record, branchUnitId }),
			updateReceiptStatus,
			reverseReceipt,
			isReversing: reverseMutation.isPending,
		}),
		[createMutation, receiptsQuery.data, receiptsQuery.dataUpdatedAt, receiptsQuery.isFetching, receiptsQuery.isLoading, reverseMutation.isPending, reverseReceipt, updateMutation, updateReceiptStatus],
	);

	return selector ? selector(state) : (state as TSelected);
}

export function useDeliveryReceiptActionForm(
	mode: DeliveryReceiptActionMode,
	recordId?: string,
	onSaved?: (record: DeliveryReceiptRecord) => void,
) {
	const receiptStore = useDeliveryReceiptStore();
	const items = useItemManagementStore((state) => state.items);
	const terms = useTermsMaintenanceStore((state) => state.terms);
	const lastAutomaticAccountingAmountRef = useRef<number | null>(null);
	const transactionNumberState = useTransactionNumberSetupStore();
	const activeBranchId = useAppStore((state) => state.activeBranchId);
	const deliveryReceiptNumberSetup = useMemo(
		() => getPurchaseTransactionNumberSetup(transactionNumberState.setups, "DR", activeBranchId),
		[activeBranchId, transactionNumberState.setups],
	);
	const temporaryTransactionNumberPreview = getNextPurchaseTransactionNumberPreview(deliveryReceiptNumberSetup);
	const isTransactionNumberReadonly = mode !== "add" || deliveryReceiptNumberSetup?.inputMode === "Auto";
	const lastAppliedTemporaryNumberRef = useRef(temporaryTransactionNumberPreview);
	const isSubmittingRef = useRef(false);
	const [loadedRecord, setLoadedRecord] = useState<DeliveryReceiptRecord | null>(null);
	const [isRecordMissing, setIsRecordMissing] = useState(false);
	const [isLoading, setIsLoading] = useState(mode !== "add");
	const [values, setValues] = useState<DeliveryReceiptFormValues>(() =>
		createDeliveryReceiptFormValues(temporaryTransactionNumberPreview),
	);

	useEffect(() => {
		const amount = calculateDeliveryReceiptInventoryCost(values.lineEntries, items);
		setValues((current) => {
			const debitIndex = current.accountingEntries.findIndex((entry) => entry.accountTitle === "Cost of Goods Sold");
			const creditIndex = current.accountingEntries.findIndex((entry) => entry.accountTitle === "Inventory");
			if (debitIndex < 0 || creditIndex < 0) return current;
			const debitEntry = current.accountingEntries[debitIndex];
			const creditEntry = current.accountingEntries[creditIndex];
			const previousAmount = lastAutomaticAccountingAmountRef.current;
			const isUntouched = debitEntry.debit === 0 && debitEntry.credit === 0 && creditEntry.debit === 0 && creditEntry.credit === 0;
			const isPreviouslyAutomatic = previousAmount !== null && debitEntry.debit === previousAmount && debitEntry.credit === 0 && creditEntry.debit === 0 && creditEntry.credit === previousAmount;
			if (!isUntouched && !isPreviouslyAutomatic) return current;
			lastAutomaticAccountingAmountRef.current = amount;
			if (debitEntry.debit === amount && creditEntry.credit === amount) return current;
			return {
				...current,
				accountingEntries: current.accountingEntries.map((entry, index) =>
					index === debitIndex ? { ...entry, debit: amount } : index === creditIndex ? { ...entry, credit: amount } : entry,
				),
			};
		});
	}, [items, values.lineEntries]);

	useEffect(() => {
		if (mode === "add") {
			lastAutomaticAccountingAmountRef.current = null;
			setLoadedRecord(null);
			setIsRecordMissing(false);
			setIsLoading(false);
			return;
		}
		if (!recordId) {
			setIsRecordMissing(true);
			setIsLoading(false);
			return;
		}
		let cancelled = false;
		setIsLoading(true);
		setIsRecordMissing(false);
		void fetchDeliveryReceipt(recordId)
			.then((record) => {
				if (cancelled) return;
				lastAutomaticAccountingAmountRef.current = null;
				setLoadedRecord(record);
				setValues(createDeliveryReceiptFormValuesFromRecord(record));
			})
			.catch(() => {
				if (!cancelled) setIsRecordMissing(true);
			})
			.finally(() => {
				if (!cancelled) setIsLoading(false);
			});
		return () => {
			cancelled = true;
		};
	}, [mode, recordId]);

	useEffect(() => {
		if (mode !== "add") return;

		setValues((current) => {
			if (
				current.transactionNo &&
				current.transactionNo !== lastAppliedTemporaryNumberRef.current &&
				deliveryReceiptNumberSetup?.inputMode !== "Auto"
			) {
				return current;
			}

			const previousPreview = lastAppliedTemporaryNumberRef.current;
			lastAppliedTemporaryNumberRef.current = temporaryTransactionNumberPreview;
			if (current.transactionNo === temporaryTransactionNumberPreview) return current;

			return {
				...current,
				transactionNo: temporaryTransactionNumberPreview,
				accountingEntries: current.accountingEntries.map((entry) => ({
					...entry,
					particulars:
						!entry.particulars || entry.particulars === previousPreview
							? current.soNo || temporaryTransactionNumberPreview
							: entry.particulars,
					refNo: !entry.refNo || entry.refNo === previousPreview ? temporaryTransactionNumberPreview : entry.refNo,
				})),
			};
		});
	}, [deliveryReceiptNumberSetup?.inputMode, mode, temporaryTransactionNumberPreview]);

	useEffect(() => {
		if (mode !== "add" || typeof window === "undefined") return;
		const search = new URLSearchParams(window.location.search);
		if (search.get("assistant") !== "1") return;
		try {
			const stored = window.localStorage.getItem(AiAssistantDeliveryReceiptPrefillStorageKey);
			if (!stored) return;
			const prefill = JSON.parse(stored) as AiAssistantDeliveryReceiptPrefill;
			window.localStorage.removeItem(AiAssistantDeliveryReceiptPrefillStorageKey);
			setValues((current) => {
				const warehouse = prefill.warehouse || current.branch;
				const lineEntries =
					prefill.items && prefill.items.length > 0
						? prefill.items.map((item) =>
								createBlankDeliveryReceiptLineEntry({
									itemId: item.itemId,
									itemCode: item.itemCode ?? "",
									barcode: item.barcode ?? "",
									name: item.description ?? "",
									description: item.description ?? "",
									quantity: String(Number(item.quantity) || 1),
									uom: item.uom || "PC",
									warehouse,
								}),
							)
						: current.lineEntries;
				return {
					...current,
					vceCode: prefill.partyCode || current.vceCode,
					vceName: prefill.partyName || current.vceName,
					billToCode: prefill.partyCode || current.billToCode,
					billToName: prefill.partyName || current.billToName,
					address: prefill.partyAddress || current.address,
					contactPerson: prefill.contactPerson || current.contactPerson,
					contactNo: prefill.contactNo || current.contactNo,
					branch: warehouse,
					soNo: prefill.soNo || prefill.sourceReferenceNo || current.soNo,
					remarks: prefill.remarks || current.remarks,
					lineEntries,
				};
			});
		} catch {
			window.localStorage.removeItem(AiAssistantDeliveryReceiptPrefillStorageKey);
		}
	}, [mode]);

	function updateField<Key extends keyof DeliveryReceiptFormValues>(
		key: Key,
		value: DeliveryReceiptFormValues[Key],
	) {
		if (key === "transactionNo" && isTransactionNumberReadonly) return;
		if (key === "branch") {
			const warehouse = String(value ?? "");
			setValues((current) => ({
				...current,
				branch: warehouse,
				lineEntries: current.lineEntries.map((entry) => ({ ...entry, warehouse })),
			}));
			return;
		}
		if (key === "deliveryDate" || key === "terms") {
			setValues((current) => {
				const next = { ...current, [key]: value };
				return { ...next, dueDate: calculateDeliveryReceiptDueDate(next, terms) };
			});
			return;
		}

		setValues((current) => ({ ...current, [key]: value }));
	}

	function updateLineEntries(lineEntries: DeliveryReceiptLineEntry[]) {
		setValues((current) => ({ ...current, lineEntries }));
	}

	function updateAccountingEntries(accountingEntries: DeliveryReceiptAccountingEntry[]) {
		setValues((current) => ({ ...current, accountingEntries }));
	}

	const copyFromSources = useCallback((
		recordIds: string[],
		salesOrders: SalesOrderRecord[] = [],
		previousReceipts: DeliveryReceiptRecord[] = [],
		parties: PartyInformationRecord[] = [],
	) => {
		const selectedSalesOrderIds = recordIds.filter((id) => id.startsWith("sales-order:")).map((id) => id.slice("sales-order:".length));
		if (selectedSalesOrderIds.length > 0) {
			const salesOrder = salesOrders.find((order) => selectedSalesOrderIds.includes(order.id));
			if (!salesOrder) {
				toast.error("Select an available sales order to copy.");
				return;
			}
			const olderOrder = earlierOpenSource(salesOrders.filter((order) => order.status === "Approved"), salesOrder,
				(order) => order.items.some((item) => Number(item.quantity) > (item.deliveredQuantity ?? 0) + 0.000001));
			if (olderOrder) {
				toast.error(`Complete older Sales Order ${olderOrder.transNo} first (FIFO).`);
				return;
			}
			const deliveredByLineId = new Map<string, number>();
			for (const receipt of previousReceipts) {
				if (receipt.id === recordId || !SalesOrderReservingDeliveryReceiptStatuses.includes(String(receipt.status)) || (receipt.formValues?.soNo || receipt.referenceNo) !== salesOrder.transNo) continue;
				for (const line of receipt.formValues?.lineEntries ?? []) {
					const candidates = salesOrder.items.filter((item) =>
						line.sourceSalesOrderEntryId === item.id ||
						(!line.sourceSalesOrderEntryId && item.itemCode === line.itemCode && item.uom === line.uom),
					);
					if (candidates.length !== 1) continue;
					const id = candidates[0].id;
					deliveredByLineId.set(id, (deliveredByLineId.get(id) ?? 0) + parseMoneyNumberInput(line.quantity));
				}
			}
			const remainingItems = salesOrder.items.flatMap((item) => {
				const remaining = Math.round((Number(item.quantity) - (deliveredByLineId.get(item.id) ?? 0)) * 1e6) / 1e6;
				return remaining > 0 ? [{ item, remaining }] : [];
			});
			if (!remainingItems.length) {
				toast.error("This Sales Order has no remaining quantity to deliver.");
				return;
			}
			// Ship-to = customer's Delivery address (fallback: SO Party Address). Billing = SO Party Address.
			const partyAddresses = resolveDeliveryReceiptPartyAddresses(
				parties.find((party) => party.partyCodeNo === salesOrder.partyCode),
			);
			const shipToAddress = partyAddresses.shipToAddress || salesOrder.partyAddress;
			const billingAddress = salesOrder.partyAddress || partyAddresses.billingAddress;
			setValues((current) => ({
				...current,
				address: shipToAddress || current.address,
				billingAddress: billingAddress || current.billingAddress,
				billToCode: salesOrder.partyCode || current.billToCode,
				billToName: salesOrder.partyName || current.billToName,
				contactNo: salesOrder.contactNo || current.contactNo,
				contactPerson: salesOrder.contactPerson || current.contactPerson,
				currency: salesOrder.currency || current.currency,
				exchangeRate: String(salesOrder.exchangeRate || current.exchangeRate),
				projectName: salesOrder.projectName || current.projectName,
				projectRef: salesOrder.projectCode || current.projectRef,
				remarks: salesOrder.remarks || current.remarks,
				soNo: salesOrder.transNo,
				soDate: salesOrder.prDate || current.soDate,
				vceCode: salesOrder.partyCode || current.vceCode,
				vceName: salesOrder.partyName || current.vceName,
				lineEntries: remainingItems.map(({ item, remaining }) => createBlankDeliveryReceiptLineEntry({
					itemId: item.itemId,
					itemCode: item.itemCode,
					barcode: item.barcode,
					name: item.itemName,
					description: item.itemName,
					quantity: String(remaining),
					sourceSalesOrderEntryId: item.id,
					salesOrderQuantity: String(item.quantity),
					warehouse: current.branch,
					expirationDate: "",
					lotNo: "",
					serialNo: "",
					uom: item.uom,
				})),
			}));
			toast.success(`Sales order ${salesOrder.transNo} copied to delivery receipt.`);
			return;
		}

		toast.error("Select an approved Sales Order to copy to this Delivery Receipt.");
	}, [recordId]);

	async function submitReceipt(salesOrderBalance?: DeliveryReceiptValidationResult) {
		if (isSubmittingRef.current) return;
		if (mode === "edit" && !loadedRecord) {
			toast.error("Wait for the delivery receipt to load before saving.");
			return;
		}

		const validation = validateDeliveryReceiptForm(values);

		if (!validation.isValid) {
			toast.error(validation.message ?? "Review the delivery receipt details.");
			return;
		}

		if (salesOrderBalance && !salesOrderBalance.isValid) {
			toast.error(salesOrderBalance.message ?? "DR qty exceeds the remaining Sales Order qty.");
			return;
		}

		isSubmittingRef.current = true;
		try {
			if (activeBranchId == null) {
				throw new Error("Select an active branch before saving a Delivery Receipt.");
			}
			const savedRecord =
				mode === "edit" && loadedRecord
					? await receiptStore.updateReceipt(
							createDeliveryReceiptRecordFromForm(values, loadedRecord),
							activeBranchId,
						)
					: await receiptStore.addReceipt(values, activeBranchId);
			const valuesToSave = createDeliveryReceiptFormValuesFromRecord(savedRecord);
			setLoadedRecord(savedRecord);
			setValues(valuesToSave);
			toast.success(mode === "edit" ? "Delivery receipt updated." : "Delivery receipt saved.");
			onSaved?.(savedRecord);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Could not save the delivery receipt.");
		} finally {
			isSubmittingRef.current = false;
		}
	}

	return {
		copyFromSources,
		isRecordMissing,
		isLoading,
		areReceiptsLoading: receiptStore.isLoading,
		isTransactionNumberReadonly,
		receipts: receiptStore.receipts,
		submitReceipt,
		updateField,
		updateAccountingEntries,
		updateLineEntries,
		values,
	};
}

export function useDeliveryReceiptTable(receipts: DeliveryReceiptRecord[]) {
	const [pagination, setPagination] = useState<PaginationState>({
		pageIndex: 0,
		pageSize: 5,
	});
	const [query, setQueryState] = useState("");
	const [dateRange, setDateRangeState] = useState<DateRangeValue>({
		from: "",
		to: "",
	});
	const [sorting, setSorting] = useState<SortingState>([
		{ id: "deliveryDate", desc: true },
	]);
	const [statusFilter, setStatusFilterState] = useState<
		(typeof DeliveryReceiptStatusFilters)[number]
	>("all");
	const deferredQuery = useDeferredValue(query);
	const filteredRows = useMemo(
		() =>
			receipts.filter((receipt) => {
				const searchable = [
					receipt.transactionNo,
					receipt.customerCode,
					receipt.customerName,
					receipt.referenceNo,
				]
					.join(" ")
					.toLowerCase();

				return (
					searchable.includes(deferredQuery.toLowerCase()) &&
					(statusFilter === "all" || receipt.status === statusFilter) &&
					isDateInRange(receipt.documentDate, dateRange)
				);
			}),
		[dateRange, deferredQuery, receipts, statusFilter],
	);
	const columns = useMemo<ColumnDef<DeliveryReceiptRecord>[]>(
		() => [
			{
				id: "transactionNo",
				accessorKey: "transactionNo",
				header: "Trans No.",
				sortingFn: "alphanumeric",
				meta: { className: "w-[12rem]" },
			},
			{
				id: "deliveryDate",
				accessorKey: "deliveryDate",
				header: "Delivery Date",
				sortingFn: "datetime",
				meta: { className: "w-[10rem]" },
			},
			{
				id: "customerName",
				accessorKey: "customerName",
				header: "Party Name",
				sortingFn: "alphanumeric",
				meta: { className: "w-[18rem]" },
			},
			{
				id: "referenceNo",
				accessorKey: "referenceNo",
				header: "Reference No.",
				sortingFn: "alphanumeric",
				meta: { className: "w-[12rem]" },
			},
			{
				id: "totalQuantity",
				accessorKey: "totalQuantity",
				header: "Total Qty",
				sortingFn: "basic",
				meta: { className: "w-[10rem]" },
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
		state: {
			pagination,
			sorting,
		},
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

	function setDateRange(value: DateRangeValue) {
		setDateRangeState(value);
		table.setPageIndex(0);
	}

	function setStatusFilter(
		value: (typeof DeliveryReceiptStatusFilters)[number],
	) {
		setStatusFilterState(value);
		table.setPageIndex(0);
	}

	function resetFilters() {
		setQueryState("");
		setDateRangeState({ from: "", to: "" });
		setStatusFilterState("all");
		table.setPageIndex(0);
	}

	return {
		dateRange,
		query,
		resetFilters,
		setDateRange,
		setQuery,
		setStatusFilter,
		statusFilter,
		table,
	};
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

export { createBlankDeliveryReceiptLineEntry };
