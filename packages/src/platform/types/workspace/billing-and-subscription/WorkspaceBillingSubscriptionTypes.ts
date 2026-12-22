import type { BillingMode } from "@gr8books/frontend/platform/types/billing/BillingTypes";

export type WorkspaceBillingCompanyTab = "overview" | "invoices" | "payments" | "purchases" | "subscription";

export type WorkspaceBillingRecordStatus = "PAID" | "OPEN" | "PENDING" | "FAILED" | "CANCELED" | "REFUNDED";

export type WorkspaceBillingRecordCategory =
	| "SUBSCRIPTION"
	| "RENEWAL"
	| "ADDITIONAL_COMPANY"
	| "ADDITIONAL_USER"
	| "ADD_ON"
	| "PAYMENT"
	| "REFUND";

export type WorkspaceBillingCompanyStatus =
	| "Active"
	| "Trialing"
	| "Past Due"
	| "Incomplete"
	| "Unpaid"
	| "Incomplete Canceled"
	| "Expired"
	| "Canceled";

export type WorkspaceBillingCycleLabel = "Monthly" | "Every 3 months" | "Annual";

export type WorkspaceBillingUnitKey = "branch" | "satellite" | "user";

export type WorkspaceBillingInvoiceLineItem = {
	amount: number;
	label: string;
};

export type WorkspaceBillingInvoiceRecord = {
	amount: number;
	billingMode: BillingMode;
	billingPeriodEnd: string;
	billingPeriodStart: string;
	category: Exclude<WorkspaceBillingRecordCategory, "PAYMENT" | "REFUND">;
	companyId: string;
	currencyCode: string;
	description: string;
	id: string;
	invoiceNo: string;
	issuedDate: string;
	lineItems: WorkspaceBillingInvoiceLineItem[];
	paidDate: string | null;
	paymentMethodDisplay: string | null;
	provider: string | null;
	providerReference: string | null;
	status: WorkspaceBillingRecordStatus;
};

export type WorkspaceBillingPaymentRecord = {
	amount: number;
	billingMode: BillingMode;
	companyId: string;
	currencyCode: string;
	date: string;
	id: string;
	invoiceNo: string;
	paymentMethodDisplay: string;
	paymentReference: string;
	provider: string | null;
	providerReference: string | null;
	refundableAmount: number;
	refundedAmount: number;
	status: WorkspaceBillingRecordStatus;
};

export type WorkspaceBillingPaymentMethodRecord = {
	brand: string;
	expiryLabel: string;
	holderName: string;
	id: string;
	isDefault: boolean;
	label: string;
	last4: string;
};

export type WorkspaceBillingPlanPriceBreakdown = {
	discountAmount: number;
	discountPercent: number;
	listAmount: number;
	netAmount: number;
	tooltip: string;
};

export type WorkspaceBillingAddOnQuote = {
	actualCount: number;
	billingAmount: number;
	extraCount: number;
	grossBillingAmount: number;
	grossMonthlyAmount: number;
	includedCount: number;
	key: WorkspaceBillingUnitKey;
	label: string;
	monthlyAmount: number;
	monthlyRate: number;
	reductionAmount: number;
	reductionPercent: number;
	reductionTooltip: string;
};

export type WorkspaceBillingModuleAddOn = {
	addOnId: number;
	billingAmount: number;
	name: string;
};

export type WorkspaceBillingAddOnCancellationKind = "user" | "unit" | "module";

export type WorkspaceBillingAddOnCancellationTarget = {
	id: number;
	kind: WorkspaceBillingAddOnCancellationKind;
};

export type WorkspaceBillingCancellableUser = {
	cancelAtPeriodEnd: boolean;
	email: string;
	name: string;
	role: string;
	userId: number;
};

export type WorkspaceBillingCancellableUnit = {
	cancelAtPeriodEnd: boolean;
	name: string;
	type: "HEAD_OFFICE" | "BRANCH" | "SATELLITE";
	unitId: number;
};

export type WorkspaceBillingCancellableModule = {
	billingAmount: number;
	cancelAtPeriodEnd: boolean;
	grantId: number;
	name: string;
};

export type WorkspaceBillingCancellableAddOns = {
	modules: WorkspaceBillingCancellableModule[];
	units: WorkspaceBillingCancellableUnit[];
	users: WorkspaceBillingCancellableUser[];
};

export type WorkspaceBillingRenewalState = "Overdue" | "Due today" | "Due soon" | "Scheduled";

export type WorkspaceBillingSummary = {
	companyCount: number;
	dueTotal: number;
	outstandingTotal: number;
	pastDueCompanies: number;
	planSummaryLabel: string;
	renewalAlerts: number;
};

export type WorkspaceBillingCompanyAccount = {
	/** Date scheduled add-on cancellations take effect (next billing date); null when unknown. */
	addOnsEndAt: string | null;
	addOnTotal: number;
	addOns: WorkspaceBillingAddOnQuote[];
	baseAmount: number;
	moduleAddOns: WorkspaceBillingModuleAddOn[];
	/** Unpaid renewal add-on charges (AUTO renewals bill extras separately); paid with "Pay add-ons". */
	openAddOnDue: number;
	billingCycle: WorkspaceBillingCycleLabel;
	billingMode: BillingMode;
	branchCount: number;
	cancellableAddOns: WorkspaceBillingCancellableAddOns;
	cancelAtPeriodEnd: boolean;
	discountAmount: number;
	id: string;
	invoices: WorkspaceBillingInvoiceRecord[];
	issuedDate: string;
	lastPaymentMethodDisplay: string | null;
	name: string;
	outstandingAmount: number;
	paymentActionLabel: "Pay" | "Pay ahead";
	paymentMethod: WorkspaceBillingPaymentMethodRecord | null;
	payments: WorkspaceBillingPaymentRecord[];
	planCode: string;
	planId: string;
	planListAmount: number;
	planName: string;
	planPrice: WorkspaceBillingPlanPriceBreakdown;
	renewalDate: string;
	renewalState: WorkspaceBillingRenewalState;
	renewalStatusLabel: string;
	status: WorkspaceBillingCompanyStatus;
	subscriptionEndDate: string;
	subscriptionId: number | null;
	subscriptionStartDate: string;
	subtotal: number;
	totalDue: number;
	trialDaysRemaining: number | null;
	trialEndsAt: string | null;
	trialStatusLabel: string | null;
	userCount: number;
};
