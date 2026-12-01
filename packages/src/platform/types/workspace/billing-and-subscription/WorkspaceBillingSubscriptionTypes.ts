import type { BillingMode } from "@gr8books/frontend/platform/types/billing/BillingTypes";

export type WorkspaceBillingCompanyTab = "overview" | "invoices" | "payments" | "subscription";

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

export type WorkspaceBillingBillableUnit = {
	id: string;
	name: string;
	type: "BRANCH" | "SATELLITE";
};

export type WorkspaceBillingMember = {
	email: string;
	name: string;
	role: string;
	userId: string;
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
	addOnTotal: number;
	addOns: WorkspaceBillingAddOnQuote[];
	baseAmount: number;
	billableUnits: WorkspaceBillingBillableUnit[];
	members: WorkspaceBillingMember[];
	moduleAddOns: WorkspaceBillingModuleAddOn[];
	/** Unpaid renewal add-on charges (AUTO renewals bill extras separately); paid with "Pay add-ons". */
	openAddOnDue: number;
	billingCycle: WorkspaceBillingCycleLabel;
	billingMode: BillingMode;
	branchCount: number;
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
