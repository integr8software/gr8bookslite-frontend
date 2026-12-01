"use client";

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
	getCoreRowModel,
	getPaginationRowModel,
	useReactTable,
	type ColumnDef,
	type PaginationState,
} from "@tanstack/react-table";
import axios from "axios";
import toast from "react-hot-toast";
import {
	WorkspaceBillingRenewalFilterOptions,
	WorkspaceBillingSubscriptionTableColumns,
} from "@gr8books/frontend/platform/constants/workspace/billing-and-subscription/WorkspaceBillingSubscriptionConstants";
import type { BillingMode, BillingPaymentFormValues } from "@gr8books/frontend/platform/types/billing/BillingTypes";
import { formatWorkspaceBillingCurrency } from "@gr8books/frontend/platform/data/workspace/billing-and-subscription/WorkspaceBillingSubscriptionData";
import type { CreateBillingRefundDtoReason } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { getApiErrorMessage, isUnknownApiOutcome } from "@gr8books/frontend/shared/utils/error.util";
import { CreateManualCheckout } from "@gr8books/frontend/platform/services/billing/ManualBillingApi";
import { CreatePaymongoCardPaymentMethod } from "@gr8books/frontend/platform/services/billing/PaymongoClient";
import {
	CancelWorkspaceBillingSubscription,
	CancelWorkspaceBillingUnitAddOn,
	CancelWorkspaceBillingUserAddOn,
	GetWorkspaceBillingSubscriptions,
	ReactivateWorkspaceBillingSubscription,
	RefundWorkspaceBillingPayment,
	RenewWorkspaceBillingSubscription,
	UnlinkWorkspaceBillingPaymentMethod,
	UpdateWorkspaceBillingPaymentMethod,
} from "@gr8books/frontend/platform/services/workspace/billing-and-subscription/WorkspaceBillingSubscriptionApi";
import { WorkspaceCompanyQueryKeys } from "@gr8books/frontend/platform/services/workspace/companies/WorkspaceCompanyQueryKeys";
import { WorkspaceUserQueryKeys } from "@gr8books/frontend/platform/services/workspace/users/WorkspaceUserQueryKeys";
import { WorkspaceBillingSubscriptionQueryKeys } from "@gr8books/frontend/platform/services/workspace/billing-and-subscription/WorkspaceBillingSubscriptionQueryKeys";
import type {
	WorkspaceBillingCompanyAccount,
	WorkspaceBillingCompanyTab,
	WorkspaceBillingInvoiceRecord,
	WorkspaceBillingPaymentMethodRecord,
	WorkspaceBillingRecordStatus,
	WorkspaceBillingSummary,
} from "@gr8books/frontend/platform/types/workspace/billing-and-subscription/WorkspaceBillingSubscriptionTypes";
import { NewPayMongoCardPaymentMethodId } from "@gr8books/frontend/platform/ui/workspace/billing-and-subscription/WorkspaceBillingSubscriptionParts";

const REFUND_UNKNOWN_MESSAGE = "Refund status is unknown; it will update when PayMongo confirms.";
const AutoBillingMode: BillingMode = "AUTO";
const ManualBillingMode: BillingMode = "MANUAL";
type WorkspaceBillingRenewalFilter = (typeof WorkspaceBillingRenewalFilterOptions)[number];

const InitialPagination: PaginationState = {
	pageIndex: 0,
	pageSize: 10,
};

const EmptyAccounts: WorkspaceBillingCompanyAccount[] = [];
const EmptyPaymentMethods: WorkspaceBillingPaymentMethodRecord[] = [];
const DefaultSummary: WorkspaceBillingSummary = {
	companyCount: 0,
	dueTotal: 0,
	outstandingTotal: 0,
	pastDueCompanies: 0,
	planSummaryLabel: "No active plans",
	renewalAlerts: 0,
};

export function useWorkspaceBillingSubscriptionPage() {
	const queryClient = useQueryClient();
	const [customPaymentMethods, setCustomPaymentMethods] = useState<WorkspaceBillingPaymentMethodRecord[]>([]);
	const [selectedPaymentMethodIdsByCompany, setSelectedPaymentMethodIdsByCompany] = useState<Record<string, string>>({});
	const [selectedBillingModesByCompany, setSelectedBillingModesByCompany] = useState<Record<string, BillingMode>>({});
	const [query, setQuery] = useState("");
	const [renewalFilter, setRenewalFilter] = useState<WorkspaceBillingRenewalFilter>("All");
	const [pagination, setPagination] = useState<PaginationState>(InitialPagination);
	const [activeTabsByCompany, setActiveTabsByCompany] = useState<Record<string, WorkspaceBillingCompanyTab>>({});
	const [transactionQueriesByCompany, setTransactionQueriesByCompany] = useState<Record<string, string>>({});
	const [transactionStatusFiltersByCompany, setTransactionStatusFiltersByCompany] = useState<
		Record<string, WorkspaceBillingRecordStatus | "all">
	>({});
	const [cancelledCompanyIds, setCancelledCompanyIds] = useState<string[]>([]);
	const [selectedInvoice, setSelectedInvoice] = useState<WorkspaceBillingInvoiceRecord | null>(null);

	const billingQuery = useQuery({
		queryKey: WorkspaceBillingSubscriptionQueryKeys.records(),
		queryFn: GetWorkspaceBillingSubscriptions,
	});

	const baseAccounts = billingQuery.data?.accounts ?? EmptyAccounts;
	const serverPaymentMethods = billingQuery.data?.paymentMethods ?? EmptyPaymentMethods;
	const summary = billingQuery.data?.summary ?? DefaultSummary;
	const canRefund = billingQuery.data?.canRefund ?? false;

	const accounts = useMemo(() => {
		return baseAccounts.map((account) => {
			if (cancelledCompanyIds.includes(account.id) || account.cancelAtPeriodEnd) {
				return {
					...account,
					cancelAtPeriodEnd: true,
					renewalState: "Scheduled" as const,
					renewalStatusLabel: "Cancels at period end",
				};
			}
			return account;
		});
	}, [baseAccounts, cancelledCompanyIds]);

	const filteredAccounts = useMemo(() => {
		const normalizedQuery = query.trim().toLowerCase();

		return accounts.filter((account) => {
			const matchesQuery =
				!normalizedQuery ||
				[account.name, account.planName, account.status, account.renewalState, account.renewalStatusLabel]
					.filter(Boolean)
					.join(" ")
					.toLowerCase()
					.includes(normalizedQuery);
			const matchesRenewal =
				renewalFilter === "All" ||
				(renewalFilter === "Needs attention" &&
					(account.renewalState === "Overdue" ||
						account.renewalState === "Due today" ||
						account.renewalState === "Due soon")) ||
				(renewalFilter === "Scheduled" && account.renewalState === "Scheduled");

			return matchesQuery && matchesRenewal;
		});
	}, [accounts, query, renewalFilter]);

	const columns = useMemo<ColumnDef<WorkspaceBillingCompanyAccount>[]>(
		() =>
			WorkspaceBillingSubscriptionTableColumns.map((column) => {
				if ("key" in column) {
					return {
						id: column.key,
						accessorFn: (account) => {
							switch (column.key) {
								case "name":
									return `${account.name} ${account.planName} ${account.status}`;
								case "totalDue":
									return account.totalDue;
								case "addOns":
									return `${account.branchCount} ${account.userCount}`;
								case "renewalDate":
									return account.renewalDate;
								case "billingMode":
									return account.billingMode;
							}
						},
						enableSorting: false,
						header: column.label,
						meta: { className: column.className },
					};
				}

				return {
					id: "actions",
					enableSorting: false,
					header: column.label,
					meta: { className: column.className },
				};
			}),
		[],
	);

	// eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
	const table = useReactTable({
		columns,
		data: filteredAccounts,
		getCoreRowModel: getCoreRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		onPaginationChange: setPagination,
		state: {
			pagination,
		},
	});

	function resetFilters() {
		setQuery("");
		setRenewalFilter("All");
		setPagination((current) => ({ ...current, pageIndex: 0 }));
	}

	const allPaymentMethods = useMemo(() => {
		const combined = [...customPaymentMethods, ...serverPaymentMethods];
		const seenIds = new Set<string>();
		return combined.filter((method) => {
			if (seenIds.has(method.id)) {
				return false;
			}
			seenIds.add(method.id);
			return true;
		});
	}, [customPaymentMethods, serverPaymentMethods]);

	const defaultPaymentMethodId = useMemo(
		() => allPaymentMethods.find((method) => method.isDefault)?.id ?? allPaymentMethods[0]?.id ?? "",
		[allPaymentMethods],
	);

	function getSelectedPaymentMethodId(companyId: string) {
		if (companyId in selectedPaymentMethodIdsByCompany) {
			return selectedPaymentMethodIdsByCompany[companyId] ?? "";
		}
		const account = accounts.find((current) => current.id === companyId);
		return account?.paymentMethod?.id ?? defaultPaymentMethodId;
	}

	function getSelectedBillingMode(companyId: string) {
		const account = accounts.find((current) => current.id === companyId);
		return selectedBillingModesByCompany[companyId] ?? account?.billingMode ?? ManualBillingMode;
	}

	function getWorkspaceBillingOutstandingAmount(companyId: string) {
		const account = accounts.find((current) => current.id === companyId);
		return account?.outstandingAmount ?? 0;
	}

	function getActiveCompanyTab(companyId: string) {
		return activeTabsByCompany[companyId] ?? "overview";
	}

	function updateActiveCompanyTab(companyId: string, tab: WorkspaceBillingCompanyTab) {
		setActiveTabsByCompany((current) => ({
			...current,
			[companyId]: tab,
		}));
	}

	function getTransactionQuery(companyId: string) {
		return transactionQueriesByCompany[companyId] ?? "";
	}

	function updateTransactionQuery(companyId: string, nextQuery: string) {
		setTransactionQueriesByCompany((current) => ({
			...current,
			[companyId]: nextQuery,
		}));
	}

	function getTransactionStatusFilter(companyId: string) {
		return transactionStatusFiltersByCompany[companyId] ?? "all";
	}

	function updateTransactionStatusFilter(companyId: string, status: WorkspaceBillingRecordStatus | "all") {
		setTransactionStatusFiltersByCompany((current) => ({
			...current,
			[companyId]: status,
		}));
	}

	function getFilteredInvoices(companyId: string) {
		const account = accounts.find((current) => current.id === companyId);
		const searchQuery = getTransactionQuery(companyId).trim().toLowerCase();
		const status = getTransactionStatusFilter(companyId);

		return (account?.invoices ?? []).filter((invoice) => {
			const matchesStatus = status === "all" || invoice.status === status;
			const matchesQuery =
				!searchQuery ||
				[invoice.invoiceNo, invoice.description, invoice.category, invoice.providerReference]
					.filter(Boolean)
					.join(" ")
					.toLowerCase()
					.includes(searchQuery);

			return matchesStatus && matchesQuery;
		});
	}

	function getFilteredPayments(companyId: string) {
		const account = accounts.find((current) => current.id === companyId);
		const searchQuery = getTransactionQuery(companyId).trim().toLowerCase();
		const status = getTransactionStatusFilter(companyId);

		return (account?.payments ?? []).filter((payment) => {
			const matchesStatus = status === "all" || payment.status === status;
			const matchesQuery =
				!searchQuery ||
				[payment.paymentReference, payment.invoiceNo, payment.paymentMethodDisplay, payment.providerReference]
					.filter(Boolean)
					.join(" ")
					.toLowerCase()
					.includes(searchQuery);

			return matchesStatus && matchesQuery;
		});
	}

	function updateBillingMode(companyId: string, billingMode: BillingMode) {
		setSelectedBillingModesByCompany((current) => ({
			...current,
			[companyId]: billingMode,
		}));
	}

	function updatePaymentMethod(companyId: string, paymentMethodId: string) {
		setSelectedPaymentMethodIdsByCompany((current) => ({
			...current,
			[companyId]: paymentMethodId,
		}));
	}

	function addPaymentMethod() {
		toast.success("Add card flow is ready to open.");
	}

	function isCompanyCancelled(companyId: string) {
		const account = accounts.find((current) => current.id === companyId);
		return cancelledCompanyIds.includes(companyId) || Boolean(account?.cancelAtPeriodEnd);
	}

	async function cancelSubscription(companyId: string) {
		const account = accounts.find((current) => current.id === companyId);

		if (!account) {
			return;
		}

		await CancelWorkspaceBillingSubscription(Number(companyId));
		setCancelledCompanyIds((current) => (current.includes(companyId) ? current : [...current, companyId]));
		setSelectedBillingModesByCompany((current) => ({
			...current,
			[companyId]: ManualBillingMode,
		}));
		await queryClient.invalidateQueries({ queryKey: WorkspaceBillingSubscriptionQueryKeys.all });
		toast.success(`Subscription for ${account.name} cancelled. Access remains active until ${account.renewalDate}.`);
	}

	async function reactivateSubscription(companyId: string) {
		const account = accounts.find((current) => current.id === companyId);

		if (!account) {
			return;
		}

		await ReactivateWorkspaceBillingSubscription(Number(companyId));
		setCancelledCompanyIds((current) => current.filter((id) => id !== companyId));
		await queryClient.invalidateQueries({ queryKey: WorkspaceBillingSubscriptionQueryKeys.all });
		toast.success(`Subscription for ${account.name} reactivated.`);
	}

	async function refundPayment(
		companyId: string,
		paymentId: string,
		input: { amount: number; reason: CreateBillingRefundDtoReason; notes?: string },
	) {
		try {
			await RefundWorkspaceBillingPayment(Number(companyId), Number(paymentId), {
				amountInCents: Math.round(input.amount * 100),
				reason: input.reason,
				notes: input.notes,
			});
			toast.success(`Refund of PHP ${input.amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} submitted.`);
		} catch (error) {
			if (!isUnknownApiOutcome(error)) throw error; // 4xx: the dialog stays open and shows the error.
			// Unknown outcome: the backend may hold a PENDING refund, so close the dialog rather than invite a duplicate.
			toast.error(
				axios.isAxiosError(error) && error.response
					? getApiErrorMessage(error, REFUND_UNKNOWN_MESSAGE)
					: REFUND_UNKNOWN_MESSAGE,
			);
		} finally {
			// Refresh the refundable balance after success and failure alike.
			await queryClient.invalidateQueries({ queryKey: WorkspaceBillingSubscriptionQueryKeys.all });
		}
	}

	// Cancelling an add-on deactivates a branch/satellite or removes a user, so company and user screens go stale too.
	async function invalidateAddOnConsumers() {
		await Promise.all([
			queryClient.invalidateQueries({ queryKey: WorkspaceBillingSubscriptionQueryKeys.all }),
			queryClient.invalidateQueries({ queryKey: WorkspaceCompanyQueryKeys.companies() }),
			queryClient.invalidateQueries({ queryKey: WorkspaceCompanyQueryKeys.users() }),
			queryClient.invalidateQueries({ queryKey: WorkspaceCompanyQueryKeys.managementSummaries() }),
			queryClient.invalidateQueries({ queryKey: WorkspaceUserQueryKeys.users() }),
		]);
	}

	async function cancelUnitAddOn(companyId: string, unitId: string) {
		await CancelWorkspaceBillingUnitAddOn(Number(companyId), Number(unitId));
		await invalidateAddOnConsumers();
		toast.success("Branch add-on cancelled.");
	}

	async function cancelUserAddOn(companyId: string, userId: string) {
		await CancelWorkspaceBillingUserAddOn(Number(companyId), Number(userId));
		await invalidateAddOnConsumers();
		toast.success("User add-on cancelled.");
	}

	async function unlinkCompanyPaymentMethod(companyId: string) {
		const account = accounts.find((current) => current.id === companyId);

		if (!account) {
			return;
		}

		await UnlinkWorkspaceBillingPaymentMethod(Number(companyId));
		setSelectedPaymentMethodIdsByCompany((current) => ({
			...current,
			[companyId]: "",
		}));
		setSelectedBillingModesByCompany((current) => ({
			...current,
			[companyId]: ManualBillingMode,
		}));
		await queryClient.invalidateQueries({ queryKey: WorkspaceBillingSubscriptionQueryKeys.all });
		toast.success(`Payment card unlinked from ${account.name}. Switched to manual billing.`);
	}

	async function renewSubscription(
		companyId: string,
		options?: {
			billingMode?: BillingMode;
			paymentMethodId?: string;
			newCardValues?: BillingPaymentFormValues;
		},
	) {
		const account = accounts.find((current) => current.id === companyId);

		if (!account) {
			return;
		}

		const targetMode = options?.billingMode ?? getSelectedBillingMode(companyId);
		if (targetMode === ManualBillingMode) {
			await payCompany(companyId, { billingMode: ManualBillingMode });
			return;
		}

		if (options?.paymentMethodId || options?.newCardValues) {
			await saveCompanyBillingMethod({
				companyId,
				billingMode: AutoBillingMode,
				paymentMethodId: options.paymentMethodId,
				newCardValues: options.newCardValues,
				silent: true,
			});
		}

		const paymentMethodId =
			options?.paymentMethodId && options.paymentMethodId !== NewPayMongoCardPaymentMethodId
				? options.paymentMethodId
				: getSelectedPaymentMethodId(companyId);
		const paymentMethod = allPaymentMethods.find((method) => method.id === paymentMethodId);

		await RenewWorkspaceBillingSubscription(Number(companyId));
		setCancelledCompanyIds((current) => current.filter((id) => id !== companyId));
		await queryClient.invalidateQueries({ queryKey: WorkspaceBillingSubscriptionQueryKeys.all });
		const cardLabel = paymentMethod
			? `${paymentMethod.brand} ending in ${paymentMethod.last4}`
			: options?.newCardValues
				? `card ending in ${options.newCardValues.cardNumber.replace(/\s+/g, "").slice(-4) || "0000"}`
				: "attached card";
		toast.success(
			`Subscription for ${account.name} paid and renewed. ${formatWorkspaceBillingCurrency(account.totalDue)} charged to ${cardLabel}.`,
		);
	}

	async function payCompany(
		companyId: string,
		options?: {
			billingMode?: BillingMode;
			paymentMethodId?: string;
			newCardValues?: BillingPaymentFormValues;
		},
	) {
		const account = accounts.find((current) => current.id === companyId);

		if (!account) {
			return;
		}

		const targetMode = options?.billingMode ?? getSelectedBillingMode(companyId);

		if (targetMode === ManualBillingMode) {
			const session = await CreateManualCheckout({
				amountLabel: formatWorkspaceBillingCurrency(account.totalDue),
				billingCycle: account.billingCycle === "Annual" ? "YEARLY" : "MONTHLY",
				companyId: account.id,
				companyName: account.name,
				planCode: account.planCode,
				planName: account.planName,
				purpose: "RENEWAL",
				returnTo: `/workspace/billing-and-subscription/${account.id}`,
			});

			toast.success(`Opening PayMongo hosted checkout for ${account.name}.`);
			window.location.assign(session.checkoutUrl);
			return;
		}

		await renewSubscription(companyId, options);
	}

	/** Pays the open renewal add-on invoice (extras that AUTO renewals could not charge to the card). */
	async function payCompanyAddOns(companyId: string) {
		const account = accounts.find((current) => current.id === companyId);

		if (!account || account.openAddOnDue <= 0) {
			return;
		}

		const session = await CreateManualCheckout({
			amountLabel: formatWorkspaceBillingCurrency(account.openAddOnDue),
			companyId: account.id,
			companyName: account.name,
			planName: `${account.planName} add-ons`,
			purpose: "RENEWAL_ADDON",
			returnTo: `/workspace/billing-and-subscription/${account.id}`,
		});

		toast.success(`Opening PayMongo hosted checkout for ${account.name} add-ons.`);
		window.location.assign(session.checkoutUrl);
	}

	async function saveCompanyBillingMethod({
		companyId,
		billingMode,
		paymentMethodId,
		newCardValues,
		silent = false,
	}: {
		companyId: string;
		billingMode: BillingMode;
		paymentMethodId?: string;
		newCardValues?: BillingPaymentFormValues;
		silent?: boolean;
	}) {
		const account = accounts.find((current) => current.id === companyId);
		if (!account) {
			return;
		}

		if (billingMode === AutoBillingMode) {
			if (paymentMethodId === NewPayMongoCardPaymentMethodId && newCardValues) {
				const result = await CreatePaymongoCardPaymentMethod(newCardValues);
				const cleanCardNumber = newCardValues.cardNumber.replace(/\s+/g, "");
				const last4 = cleanCardNumber.slice(-4) || "0000";
				const expMonth = Number.parseInt(newCardValues.expiryMonth, 10) || undefined;
				const expYear = Number.parseInt(newCardValues.expiryYear, 10) || undefined;
				const newMethod: WorkspaceBillingPaymentMethodRecord = {
					id: result.paymentMethodId,
					brand: "Card",
					last4,
					isDefault: true,
					holderName: newCardValues.cardholderName,
					label: `Card ending ${last4}`,
					expiryLabel: `${newCardValues.expiryMonth}/${newCardValues.expiryYear}`,
				};

				await UpdateWorkspaceBillingPaymentMethod(Number(companyId), {
					billingMode: AutoBillingMode,
					paymentMethodId: result.paymentMethodId,
					brand: "Card",
					last4,
					expMonth,
					expYear,
				});

				setCustomPaymentMethods((current) => [newMethod, ...current]);
				setSelectedPaymentMethodIdsByCompany((current) => ({
					...current,
					[companyId]: result.paymentMethodId,
				}));
				setSelectedBillingModesByCompany((current) => ({
					...current,
					[companyId]: AutoBillingMode,
				}));
				await queryClient.invalidateQueries({ queryKey: WorkspaceBillingSubscriptionQueryKeys.all });
				if (!silent) {
					toast.success(`Card ending ${last4} attached and auto renewal activated for ${account.name}.`);
				}
				return;
			}

			if (paymentMethodId) {
				const matched = allPaymentMethods.find((m) => m.id === paymentMethodId);
				await UpdateWorkspaceBillingPaymentMethod(Number(companyId), {
					billingMode: AutoBillingMode,
					paymentMethodId,
					brand: matched?.brand,
					last4: matched?.last4,
				});
				setSelectedPaymentMethodIdsByCompany((current) => ({
					...current,
					[companyId]: paymentMethodId,
				}));
				setSelectedBillingModesByCompany((current) => ({
					...current,
					[companyId]: AutoBillingMode,
				}));
				await queryClient.invalidateQueries({ queryKey: WorkspaceBillingSubscriptionQueryKeys.all });
				if (!silent) {
					toast.success(`Auto renewal activated with ${matched?.label ?? "selected card"} for ${account.name}.`);
				}
				return;
			}
		}

		await UpdateWorkspaceBillingPaymentMethod(Number(companyId), {
			billingMode: ManualBillingMode,
		});
		setSelectedBillingModesByCompany((current) => ({
			...current,
			[companyId]: ManualBillingMode,
		}));
		await queryClient.invalidateQueries({ queryKey: WorkspaceBillingSubscriptionQueryKeys.all });
		if (!silent) {
			toast.success(`Billing mode updated to manual hosted checkout for ${account.name}.`);
		}
	}

	return {
		accounts,
		canRefund,
		filteredAccounts,
		getActiveCompanyTab,
		getFilteredInvoices,
		getFilteredPayments,
		getSelectedBillingMode,
		getSelectedPaymentMethodId,
		getTransactionQuery,
		getTransactionStatusFilter,
		getWorkspaceBillingOutstandingAmount,
		isCompanyCancelled,
		isError: billingQuery.isError,
		isLoading: billingQuery.isLoading,
		paymentMethods: allPaymentMethods,
		query,
		renewalFilter,
		renewalFilterOptions: WorkspaceBillingRenewalFilterOptions,
		resetFilters,
		summary,
		table,
		addPaymentMethod,
		cancelSubscription,
		cancelUnitAddOn,
		cancelUserAddOn,
		payCompany,
		payCompanyAddOns,
		reactivateSubscription,
		refundPayment,
		renewSubscription,
		saveCompanyBillingMethod,
		selectedInvoice,
		setSelectedInvoice,
		unlinkCompanyPaymentMethod,
		updateActiveCompanyTab,
		setQuery,
		setRenewalFilter,
		updateTransactionQuery,
		updateTransactionStatusFilter,
		updateBillingMode,
		updatePaymentMethod,
	};
}
