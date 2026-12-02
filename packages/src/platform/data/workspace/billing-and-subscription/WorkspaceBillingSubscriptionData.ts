import {
	formatMasterSubscriptionCurrency,
	formatMasterSubscriptionDate,
} from "@gr8books/frontend/platform/data/master/subscriptions/MasterSubscriptionData";
import type {
	WorkspaceBillingAddOnQuote,
	WorkspaceBillingCompanyAccount,
	WorkspaceBillingCompanyStatus,
	WorkspaceBillingCycleLabel,
	WorkspaceBillingInvoiceRecord,
	WorkspaceBillingPaymentMethodRecord,
	WorkspaceBillingPaymentRecord,
	WorkspaceBillingRecordStatus,
	WorkspaceBillingRenewalState,
	WorkspaceBillingSummary,
} from "@gr8books/frontend/platform/types/workspace/billing-and-subscription/WorkspaceBillingSubscriptionTypes";
import type {
	WorkspaceBillingAddOnQuoteResponseDto,
	WorkspaceBillingCompanySubscriptionItemResponseDto,
	WorkspaceBillingInvoiceItemResponseDto,
	WorkspaceBillingPaymentItemResponseDto,
	WorkspaceBillingPaymentMethodItemResponseDto,
	WorkspaceBillingSubscriptionsResponseDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export function formatWorkspaceBillingCurrency(value: number) {
	return formatMasterSubscriptionCurrency(value);
}

export function formatWorkspaceBillingDate(value: string) {
	if (!value) {
		return "-";
	}

	return formatMasterSubscriptionDate(value);
}

export function formatWorkspaceBillingRecordCategory(
	category: WorkspaceBillingInvoiceRecord["category"],
) {
	switch (category) {
		case "SUBSCRIPTION":
			return "Subscription";
		case "RENEWAL":
			return "Renewal";
		case "ADDITIONAL_COMPANY":
			return "Additional company";
		case "ADDITIONAL_USER":
			return "Additional user";
		case "ADD_ON":
			return "Add-on";
	}
}

export function mapWorkspaceBillingSubscriptionsResponse(
	response: WorkspaceBillingSubscriptionsResponseDto,
): {
	accounts: WorkspaceBillingCompanyAccount[];
	paymentMethods: WorkspaceBillingPaymentMethodRecord[];
	summary: WorkspaceBillingSummary;
} {
	const accounts = response.companies.map(mapWorkspaceBillingCompanyAccount);
	const paymentMethods = response.paymentMethods.map(mapWorkspaceBillingPaymentMethodRecord);

	return {
		accounts,
		paymentMethods,
		summary: {
			companyCount: response.summary.companyCount,
			dueTotal: centsToCurrencyAmount(response.summary.upcomingBillingInCents),
			outstandingTotal: centsToCurrencyAmount(response.summary.outstandingInCents),
			pastDueCompanies: response.summary.pastDueCount,
			planSummaryLabel: response.summary.planSummaryLabel,
			renewalAlerts: response.summary.needsAttentionCount,
		},
	};
}

export function mapWorkspaceBillingPaymentMethodRecord(
	method: WorkspaceBillingPaymentMethodItemResponseDto,
): WorkspaceBillingPaymentMethodRecord {
	const brand = formatCardBrand(method.brand ?? method.type);
	const last4 = method.last4 ?? "0000";
	const expiryLabel =
		method.expMonth && method.expYear
			? `${String(method.expMonth).padStart(2, "0")}/${method.expYear}`
			: "N/A";

	return {
		brand,
		expiryLabel,
		holderName: "",
		id: method.externalPaymentMethodId,
		isDefault: method.isDefault,
		label: `${brand} ending ${last4}`,
		last4,
	};
}

export function mapWorkspaceBillingCompanyAccount(
	record: WorkspaceBillingCompanySubscriptionItemResponseDto,
): WorkspaceBillingCompanyAccount {
	const billingCycle = mapBillingCycleLabel(record.billingCycle);
	const status = mapSubscriptionStatusToCompanyStatus(record.status);
	const renewalState = mapRenewalState(record.renewal.state);
	const baseAmount = centsToCurrencyAmount(record.pricing.baseAmountInCents);
	const listAmount = centsToCurrencyAmount(record.pricing.baseListAmountInCents);
	const baseDiscountAmount = centsToCurrencyAmount(record.pricing.baseDiscountAmountInCents);
	const baseDiscountPercent = record.pricing.baseDiscountPercent;
	const addOns = record.addOns
		.filter((addOn) => addOn.metric === "BRANCH" || addOn.metric === "SATELLITE" || addOn.metric === "USER")
		.map((addOn) => mapAddOnQuote(addOn, billingCycle));
	const moduleAddOns = (record.moduleAddOns ?? []).map((addOn) => ({
		addOnId: addOn.addOnId,
		billingAmount: centsToCurrencyAmount(addOn.billingAmountInCents),
		name: addOn.name,
	}));
	// Tolerate an older backend that does not send add-on lists yet, so the billing list never blanks.
	const sourceAddOns = record.cancellableAddOns ?? { users: [], units: [], modules: [] };
	const cancellableAddOns = {
		users: sourceAddOns.users,
		units: sourceAddOns.units,
		modules: sourceAddOns.modules.map(({ billingAmountInCents, ...grant }) => ({
			...grant,
			billingAmount: billingAmountInCents / 100,
		})),
	};
	const addOnTotal = centsToCurrencyAmount(record.pricing.addOnTotalInCents);
	const subtotal = centsToCurrencyAmount(record.pricing.subtotalInCents);
	const totalDue = centsToCurrencyAmount(record.pricing.totalDueInCents);
	const paymentMethod = record.paymentMethod
		? mapWorkspaceBillingPaymentMethodRecord(record.paymentMethod)
		: null;
	const subscriptionStartDate = record.subscriptionStartDate || record.issuedDate;
	const subscriptionEndDate = record.subscriptionEndDate ?? record.renewal.date ?? subscriptionStartDate;
	const companyIdStr = String(record.companyId);
	const invoices = (record.invoices ?? []).map((inv) => mapWorkspaceBillingInvoiceRecord(inv, companyIdStr));
	const payments = (record.payments ?? []).map((pay) => mapWorkspaceBillingPaymentRecord(pay, companyIdStr));

	return {
		addOnsEndAt: record.addOnsEndAt ?? null,
		addOnTotal,
		addOns,
		baseAmount,
		billingCycle,
		billingMode: record.billingMode,
		cancellableAddOns,
		moduleAddOns,
		openAddOnDue: centsToCurrencyAmount(record.openAddOnDueInCents ?? 0),
		branchCount: record.branchCount,
		cancelAtPeriodEnd: record.renewal.cancelAtPeriodEnd,
		discountAmount: 0,
		id: companyIdStr,
		invoices,
		issuedDate: record.issuedDate,
		lastPaymentMethodDisplay: record.lastPaymentMethodDisplay ?? null,
		name: record.companyName,
		outstandingAmount: centsToCurrencyAmount(record.outstandingInCents),
		paymentActionLabel:
			status === "Past Due" ||
			status === "Unpaid" ||
			renewalState === "Overdue" ||
			renewalState === "Due today"
				? "Pay"
				: "Pay ahead",
		paymentMethod,
		payments,
		planCode: record.plan.code,
		planId: record.plan.id ? String(record.plan.id) : record.plan.code,
		planListAmount: listAmount,
		planName: record.plan.name,
		planPrice: {
			discountAmount: baseDiscountAmount,
			discountPercent: baseDiscountPercent,
			listAmount,
			netAmount: baseAmount,
			tooltip:
				baseDiscountPercent > 0
					? `${record.plan.name}: ${formatWorkspaceBillingCurrency(listAmount)} regular price less ${formatWorkspaceBillingCurrency(baseDiscountAmount)} bundle savings (${baseDiscountPercent}%) = ${formatWorkspaceBillingCurrency(baseAmount)}.`
					: `${record.plan.name}: ${formatWorkspaceBillingCurrency(baseAmount)} with no plan discount.`,
		},
		renewalDate: subscriptionEndDate,
		renewalState,
		renewalStatusLabel: record.renewal.statusLabel,
		status,
		subscriptionEndDate,
		subscriptionId: record.subscriptionId,
		subscriptionStartDate,
		subtotal,
		totalDue,
		trialDaysRemaining: record.renewal.trialDaysRemaining,
		trialEndsAt: record.renewal.trialEndsAt,
		trialStatusLabel: record.renewal.trialStatusLabel,
		userCount: record.userCount,
	};
}

function mapWorkspaceBillingInvoiceRecord(
	invoice: WorkspaceBillingInvoiceItemResponseDto,
	companyId: string,
): WorkspaceBillingInvoiceRecord {
	return {
		amount: centsToCurrencyAmount(invoice.amountInCents),
		billingMode: invoice.billingMode,
		billingPeriodEnd: invoice.billingPeriodEnd,
		billingPeriodStart: invoice.billingPeriodStart,
		category: normalizeInvoiceCategory(invoice.category),
		companyId,
		currencyCode: invoice.currencyCode,
		description: invoice.description,
		id: String(invoice.id),
		invoiceNo: invoice.invoiceNo,
		issuedDate: invoice.issuedDate,
		lineItems: (invoice.lineItems ?? []).map((item) => ({
			amount: centsToCurrencyAmount(item.amountInCents),
			label: item.label,
		})),
		paidDate: invoice.paidDate,
		paymentMethodDisplay: invoice.paymentMethodDisplay,
		provider: invoice.provider,
		providerReference: invoice.providerReference,
		status: normalizeRecordStatus(invoice.status),
	};
}

function mapWorkspaceBillingPaymentRecord(
	payment: WorkspaceBillingPaymentItemResponseDto,
	companyId: string,
): WorkspaceBillingPaymentRecord {
	return {
		amount: centsToCurrencyAmount(payment.amountInCents),
		billingMode: payment.billingMode,
		companyId,
		currencyCode: payment.currencyCode,
		date: payment.date,
		id: String(payment.id),
		invoiceNo: payment.invoiceNo,
		paymentMethodDisplay: payment.paymentMethodDisplay,
		paymentReference: payment.paymentReference,
		provider: payment.provider,
		providerReference: payment.providerReference,
		// Exact centavos (not whole pesos) so a full refund round-trips to refundableInCents.
		refundableAmount: (payment.refundableInCents ?? 0) / 100,
		refundedAmount: (payment.refundedInCents ?? 0) / 100,
		status: normalizeRecordStatus(payment.status),
	};
}

function normalizeInvoiceCategory(rawCategory: string): WorkspaceBillingInvoiceRecord["category"] {
	switch (rawCategory) {
		case "RENEWAL":
			return "RENEWAL";
		case "ADDITIONAL_COMPANY":
			return "ADDITIONAL_COMPANY";
		case "ADDITIONAL_USER":
			return "ADDITIONAL_USER";
		case "ADD_ON":
			return "ADD_ON";
		case "SUBSCRIPTION":
		default:
			return "SUBSCRIPTION";
	}
}

function normalizeRecordStatus(rawStatus: string): WorkspaceBillingRecordStatus {
	switch (rawStatus) {
		case "PAID":
			return "PAID";
		case "OPEN":
			return "OPEN";
		case "PENDING":
			return "PENDING";
		case "FAILED":
			return "FAILED";
		case "CANCELED":
			return "CANCELED";
		case "REFUNDED":
			return "REFUNDED";
		default:
			return "OPEN";
	}
}

function mapAddOnQuote(
	addOn: WorkspaceBillingAddOnQuoteResponseDto,
	billingCycle: WorkspaceBillingCycleLabel,
): WorkspaceBillingAddOnQuote {
	const key = addOn.metric === "BRANCH" ? "branch" : addOn.metric === "SATELLITE" ? "satellite" : "user";
	const label = key === "branch" ? "Branches" : key === "satellite" ? "Satellites" : "Users";
	const unitLabel = key === "branch" ? "branches" : key === "satellite" ? "satellites" : "users";
	const monthlyRate = centsToCurrencyAmount(addOn.monthlyUnitPriceInCents);
	const grossMonthlyAmount = centsToCurrencyAmount(addOn.grossMonthlyAmountInCents);
	const monthlyAmount = centsToCurrencyAmount(addOn.netMonthlyAmountInCents);
	const grossBillingAmount = centsToCurrencyAmount(addOn.grossBillingAmountInCents);
	const billingAmount = centsToCurrencyAmount(addOn.billingAmountInCents);
	const reductionAmount = centsToCurrencyAmount(addOn.reductionAmountInCents);
	const reductionPercent = addOn.reductionPercent;

	const ruleLabel =
		addOn.reductionTiers.length > 0
			? addOn.reductionTiers
					.map((tier, index, tiers) => {
						const nextThreshold = tiers[index + 1]?.thresholdCount;
						const rangeSuffix = nextThreshold ? `-${nextThreshold - 1}` : "+";
						return `${tier.discountPercent}% off at ${tier.thresholdCount}${rangeSuffix}`;
					})
					.join("; ")
			: "No reduction tiers.";

	const grossLabel = `${addOn.extraCount} add-on x ${formatWorkspaceBillingCurrency(monthlyRate)} = ${formatWorkspaceBillingCurrency(grossMonthlyAmount)} monthly`;
	const billingLabel =
		billingCycle === "Monthly"
			? formatWorkspaceBillingCurrency(grossBillingAmount)
			: `${formatWorkspaceBillingCurrency(grossBillingAmount)} per ${billingCycle}`;

	const reductionTooltip =
		reductionAmount <= 0
			? `${addOn.actualCount} active ${unitLabel}. Original add-on price: ${grossLabel}. Billing amount: ${billingLabel}. Reduction conditions: ${ruleLabel}`
			: `${addOn.actualCount} active ${unitLabel}. Original add-on price: ${grossLabel}. Reduction: ${formatWorkspaceBillingCurrency(reductionAmount)} (${reductionPercent}% effective). Reduction conditions: ${ruleLabel}`;

	return {
		actualCount: addOn.actualCount,
		billingAmount,
		extraCount: addOn.extraCount,
		grossBillingAmount,
		grossMonthlyAmount,
		includedCount: addOn.includedCount,
		key,
		label,
		monthlyAmount,
		monthlyRate,
		reductionAmount,
		reductionPercent,
		reductionTooltip,
	};
}

function mapSubscriptionStatusToCompanyStatus(
	status: WorkspaceBillingCompanySubscriptionItemResponseDto["status"],
): WorkspaceBillingCompanyStatus {
	switch (status) {
		case "ACTIVE":
			return "Active";
		case "TRIALING":
			return "Trialing";
		case "PAST_DUE":
			return "Past Due";
		case "INCOMPLETE":
			return "Incomplete";
		case "UNPAID":
			return "Unpaid";
		case "INCOMPLETE_CANCELED":
			return "Incomplete Canceled";
		case "EXPIRED":
			return "Expired";
		case "CANCELED":
			return "Canceled";
	}
}

function mapBillingCycleLabel(
	cycle: WorkspaceBillingCompanySubscriptionItemResponseDto["billingCycle"],
): WorkspaceBillingCycleLabel {
	switch (cycle) {
		case "YEARLY":
			return "Annual";
		case "QUARTERLY":
			return "Every 3 months";
		case "MONTHLY":
			return "Monthly";
	}
}

function mapRenewalState(
	state: WorkspaceBillingCompanySubscriptionItemResponseDto["renewal"]["state"],
): WorkspaceBillingRenewalState {
	switch (state) {
		case "OVERDUE":
			return "Overdue";
		case "DUE_TODAY":
			return "Due today";
		case "DUE_SOON":
			return "Due soon";
		case "SCHEDULED":
			return "Scheduled";
	}
}

function centsToCurrencyAmount(cents: number) {
	return Math.round(cents / 100);
}

function formatCardBrand(rawBrand: string) {
	const normalized = rawBrand.trim().toLowerCase();
	if (normalized === "visa") return "Visa";
	if (normalized === "mastercard") return "Mastercard";
	if (normalized === "amex") return "Amex";
	if (normalized === "jcb") return "JCB";
	if (normalized === "discover") return "Discover";
	if (normalized === "card") return "Card";

	return rawBrand.charAt(0).toUpperCase() + rawBrand.slice(1);
}

// Exact pesos with centavos; formatWorkspaceBillingCurrency rounds to whole pesos, which misstates refund balances.
export function formatWorkspaceBillingExactAmount(value: number) {
	return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
