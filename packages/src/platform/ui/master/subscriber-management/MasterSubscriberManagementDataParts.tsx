"use client";

import {
	MasterSubscriberManagementBranchStatusOptions,
	MasterSubscriberManagementActiveBranchStatus,
	MasterSubscriberManagementBranchTypeOptions,
	MasterSubscriberManagementCompanySections,
	MasterSubscriberManagementIndustryOptions,
	MasterSubscriberManagementSubscriptionPlanOptions,
	MasterSubscriberManagementUserStatusOptions,
	type MasterSubscriberManagementSubscriptionBillingCycle,
	type MasterSubscriberManagementSubscriptionPlanOption,
	getMasterSubscriberManagementBranchAddHref,
	getMasterSubscriberManagementBranchEditHref,
	getMasterSubscriberManagementCompanyInformationEditHref,
	getMasterSubscriberManagementSectionHref,
	getMasterSubscriberManagementUserAddHref,
	getMasterSubscriberManagementUserEditHref,
	getMasterSubscriberManagementUserViewHref,
} from "@gr8books/frontend/platform/constants/master/subscriber-management/MasterSubscriberManagementConstants";
import {
	FormatOnboardingReportDateLabel,
	GetSyncedReportEndDate,
	GetSyncedReportStartDate,
} from "@gr8books/frontend/platform/data/onboarding/OnboardingData";
import { FormatTinNumber } from "@gr8books/frontend/shared/data/tax/TaxData";
import {
	createMasterSubscriberManagementBranchFormValues,
	createMasterSubscriberManagementCompanyUsers,
	MasterSubscriberManagementActivities,
	MasterSubscriberManagementInvoices,
	MasterSubscriberManagementStorageBranches,
	MasterSubscriberManagementStorageBreakdown,
	getMasterSubscriberManagementPromotionUsage,
	getMasterSubscriberManagementCompaniesForSubscriber,
	getMasterSubscriberManagementCompany,
	getMasterSubscriberManagementSubscriber,
} from "@gr8books/frontend/platform/data/master/subscriber-management/MasterSubscriberManagementData";
import type {
	MasterSubscriberManagementBranchFormErrors,
	MasterSubscriberManagementBranchFormValues,
	MasterSubscriberManagementBranchRecord,
	MasterSubscriberManagementBranchStatus,
	MasterSubscriberManagementBranchType,
	MasterSubscriberManagementCompanyRecord,
	MasterSubscriberManagementCompanySection,
	MasterSubscriberManagementCompanyStatus,
	MasterSubscriberManagementInvoiceRecord,
	MasterSubscriberManagementTaxpayerType,
	MasterSubscriberManagementUserRecord,
	MasterSubscriberManagementUserStatus,
} from "@gr8books/frontend/platform/types/master/subscriber-management/MasterSubscriberManagementTypes";

import type { MasterSubscriberSubscriptionPlanDisplay } from "./MasterSubscriberManagementCompanyPage";
import type { CompanyInformationEditValues, CompanyIndustryOption } from "./MasterSubscriberManagementCompanyEditParts";

export function createFilterOptions(options: readonly string[]) {
	return [
		{ label: "All", value: "All" },
		...options.map((option) => ({ label: option, value: option })),
	];
}

export function createCompanyInformationEditValues(
	company: MasterSubscriberManagementCompanyRecord,
): CompanyInformationEditValues {
	const industryValues = getCompanyEditIndustryValues(company);

	return {
		address: company.addressLines.join("\n"),
		contactEmail: company.contactEmail,
		contactNumber: company.contactNumber,
		firstName: company.firstName ?? "",
		industry: industryValues.industry,
		industryOther: industryValues.industryOther,
		lastName: company.lastName ?? "",
		middleName: company.middleName ?? "",
		name: company.name,
		reportEndDate: company.reportEndDate,
		reportStartDate: company.reportStartDate,
		status: company.status,
		taxpayerType: getCompanyTaxpayerType(company),
		tin: FormatTinNumber(company.tin),
		website: company.website,
	};
}

export function getCompanyTaxpayerType(
	company: MasterSubscriberManagementCompanyRecord,
): MasterSubscriberManagementTaxpayerType {
	return company.taxpayerType ?? "non-individual";
}

export function getCompanyEditIndustryValues(
	company: MasterSubscriberManagementCompanyRecord,
) {
	const industry = company.industry.trim();

	if (!industry) {
		return { industry: "", industryOther: "" };
	}

	if (isCompanyIndustryOption(industry)) {
		return {
			industry,
			industryOther: company.industryOther ?? "",
		};
	}

	return {
		industry: "Other",
		industryOther: company.industryOther ?? industry,
	};
}

export function isCompanyIndustryOption(value: string): value is CompanyIndustryOption {
	return MasterSubscriberManagementIndustryOptions.includes(
		value as CompanyIndustryOption,
	);
}

export function formatCompanyTaxpayerType(
	value: MasterSubscriberManagementTaxpayerType,
) {
	return value === "individual" ? "Individual" : "Non-Individual";
}

export function formatCompanyIndustry(company: MasterSubscriberManagementCompanyRecord) {
	if (company.industry === "Other") {
		return company.industryOther || "Other";
	}

	return company.industry;
}

export function formatCompanyAddress(company: MasterSubscriberManagementCompanyRecord) {
	return company.addressLines.filter(Boolean).join(", ");
}

export function formatCompanyReportDate(value: string) {
	return FormatOnboardingReportDateLabel(value) || value;
}

export function createCompanyBranchRows(
	company: MasterSubscriberManagementCompanyRecord,
): MasterSubscriberManagementBranchRecord[] {
	const branchTones = ["blue", "cyan", "purple"] as const;
	const baseUsers = Math.floor(company.userCount / company.branchCount);
	const extraUsers = company.userCount % company.branchCount;

	return Array.from({ length: company.branchCount }, (_, index) => ({
		addedOn: company.dateAdded,
		address: `${100 + index * 25} Test Avenue, Suite ${index + 1}00, New York, NY 1000${index + 1}, USA`,
		contactNumber: company.contactNumber,
		email:
			index === 0
				? company.contactEmail
				: `branch${index + 1}@${slugifyName(company.name)}.com`,
		id: `${company.id}-branch-${index + 1}`,
		isMain: index === 0,
		linkedMainBranchId:
			index === 0 ? "" : `${company.id}-branch-1`,
		name:
			index === 0
				? `${company.name} Head Office`
				: `${company.name} Branch ${index + 1}`,
		status:
			company.branchCount === 3 && index === company.branchCount - 1
				? "Inactive"
				: MasterSubscriberManagementActiveBranchStatus,
		tin:
			index === 0
				? FormatTinNumber(company.tin)
				: createBranchTin(company.tin, index),
		tone: branchTones[index] ?? "blue",
		type: index === 0 ? "Head Office" : "Satellite",
		users: baseUsers + (index < extraUsers ? 1 : 0),
	}));
}

export function getStatusPercent(count: number, total: number) {
	if (total === 0) {
		return "0%";
	}

	return `${Math.round((count / total) * 100)}%`;
}

export function getUsagePercent(value: number, limit: number) {
	if (limit === 0) {
		return 0;
	}

	return Math.min(100, Math.round((value / limit) * 100));
}

export function createSubscriptionPlanDisplay(
	company: MasterSubscriberManagementCompanyRecord,
): MasterSubscriberSubscriptionPlanDisplay {
	const planOption = getSubscriptionPlanOptionByName(company.planName);
	const billingCycle = normalizeSubscriptionBillingCycle(company.billingCycle);

	if (planOption) {
		return createSubscriptionPlanDisplayFromOption(planOption, billingCycle);
	}

	return {
		amount: company.amount,
		billingCycle,
		description:
			company.planDescription ||
			"Custom subscription plan.",
		id: `custom-${company.id}`,
		monthlyAmount: billingCycle === "Monthly" ? company.amount : "",
		name: company.planName,
		yearlyAmount: billingCycle === "Yearly" ? company.amount : "",
	};
}

export function createSubscriptionPlanDisplayFromOption(
	plan: MasterSubscriberManagementSubscriptionPlanOption,
	billingCycle: MasterSubscriberManagementSubscriptionBillingCycle,
): MasterSubscriberSubscriptionPlanDisplay {
	return {
		...plan,
		amount: getSubscriptionPlanAmount(plan, billingCycle),
		billingCycle,
	};
}

export function getSubscriptionPlanAmount(
	plan: MasterSubscriberManagementSubscriptionPlanOption,
	billingCycle: MasterSubscriberManagementSubscriptionBillingCycle,
) {
	return billingCycle === "Yearly" ? plan.yearlyAmount : plan.monthlyAmount;
}

export function normalizeSubscriptionBillingCycle(
	billingCycle: string,
): MasterSubscriberManagementSubscriptionBillingCycle {
	return billingCycle === "Yearly" || billingCycle === "Annual"
		? "Yearly"
		: "Monthly";
}

export function getSelectableSubscriptionPlanId(planId: string) {
	return (
		getSubscriptionPlanOptionById(planId)?.id ??
		MasterSubscriberManagementSubscriptionPlanOptions[0].id
	);
}

export function getSubscriptionPlanOptionById(planId: string) {
	return MasterSubscriberManagementSubscriptionPlanOptions.find(
		(plan) => plan.id === planId,
	);
}

export function getSubscriptionPlanOptionByName(planName: string) {
	return MasterSubscriberManagementSubscriptionPlanOptions.find(
		(plan) => plan.name === planName,
	);
}

export function formatStorageGb(value: number) {
	const roundedValue = Number(value.toFixed(2));

	return `${Number.isInteger(roundedValue) ? roundedValue.toFixed(0) : roundedValue} GB`;
}

export function createStorageBreakdownRows(storageUsedGb: number) {
	return MasterSubscriberManagementStorageBreakdown.map((item) => ({
		...item,
		used: formatStorageGb((storageUsedGb * item.percentage) / 100),
	}));
}

export function createStorageBranchRows(storageUsedGb: number) {
	return MasterSubscriberManagementStorageBranches.map((branch) => ({
		...branch,
		used: formatStorageGb((storageUsedGb * branch.percentage) / 100),
	}));
}

export function slugifyName(value: string) {
	return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

export function createBranchTin(companyTin: string, branchIndex: number) {
	const digits = companyTin.replace(/\D/g, "").padEnd(12, "0").slice(0, 9);
	const branchSuffix = String(branchIndex).padStart(3, "0");

	return FormatTinNumber(`${digits}${branchSuffix}`);
}

export function getToneClassName(tone: "blue" | "emerald" | "orange" | "purple") {
	switch (tone) {
		case "blue":
			return "bg-skyblue/14 text-blue-700";
		case "emerald":
			return "bg-emerald-500/14 text-emerald-700";
		case "orange":
			return "bg-orange-500/14 text-orange-700";
		case "purple":
			return "bg-purple-500/14 text-purple-700";
	}
}

export function getStorageToneBar(
	tone: "blue" | "emerald" | "orange" | "purple" | "slate",
) {
	switch (tone) {
		case "blue":
			return "bg-skyblue";
		case "emerald":
			return "bg-emerald-500";
		case "orange":
			return "bg-orange-500";
		case "purple":
			return "bg-purple-500";
		case "slate":
			return "bg-slate-400";
	}
}

