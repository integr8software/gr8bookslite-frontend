import type { PricingPlan } from "@gr8books/frontend/public-site/pricing/types/PricingTypes";
import type { OnboardingPlan } from "@gr8books/frontend/platform/types/onboarding/OnboardingApiModels";

type OnboardingDraftPlan = OnboardingPlan;

function getUserRule(plan: OnboardingDraftPlan) {
  return plan.usageRules.find((rule) => rule.metric === "USER");
}

function getModuleFeature(plan: OnboardingDraftPlan) {
  const moduleKeys = plan.moduleKeys.map((moduleKey) => moduleKey.toLowerCase());
  const hasAccounting = moduleKeys.some((moduleKey) => moduleKey.includes("account"));
  const hasInventory = moduleKeys.some((moduleKey) => moduleKey.includes("inventory"));
  const hasCrm =
    moduleKeys.some((moduleKey) => moduleKey.includes("crm")) ||
    plan.code.toUpperCase().includes("CRM") ||
    plan.name.toLowerCase().includes("crm");

  if (hasAccounting && hasInventory) {
    return "Accounting and inventory modules";
  }

  if (hasAccounting) {
    return "Accounting modules";
  }

  if (hasInventory) {
    return "Inventory modules";
  }

  if (hasCrm) {
    return "CRM modules";
  }

  return plan.description || "Configured modules";
}

function getBillingLabel(plan: OnboardingDraftPlan, cycle: "month" | "year") {
  const freeUsers = getUserRule(plan)?.freeCount ?? 0;
  const userLabel = freeUsers > 0 ? `${freeUsers} user${freeUsers === 1 ? "" : "s"} included` : "Users billed as add-ons";

  return `Per company/${cycle}, ${userLabel}`;
}

function getFeatures(plan: OnboardingDraftPlan) {
  const userRule = getUserRule(plan);
  const features = [
    { label: getModuleFeature(plan) },
    {
      label:
        userRule && userRule.freeCount > 0
          ? `${userRule.freeCount} included user${userRule.freeCount === 1 ? "" : "s"}`
          : "User access configured by plan",
    },
  ];

  if (userRule && userRule.unitPriceInCents > 0) {
    features.push({
      label: `Additional users at ${userRule.unitPriceDisplay}/user/month`,
    });
  }

  features.push({ label: "Branch and satellite add-ons" });

  return features;
}

const SystemBooks = "BOOKS" as const;
const SystemPayroll = "PAYROLL" as const;
const SystemCrm = "CRM" as const;

export type OnboardingPlanSystem = typeof SystemBooks | typeof SystemPayroll | typeof SystemCrm;

export function derivePlanSystem(plan: { system?: string | null; code: string; name: string }): OnboardingPlanSystem {
  if (plan.system) {
    const s = plan.system.toUpperCase();
    if (s.includes(SystemPayroll)) return SystemPayroll;
    if (s.includes(SystemCrm)) return SystemCrm;
    return SystemBooks;
  }
  const upperCode = plan.code.toUpperCase();
  const upperName = plan.name.toUpperCase();
  if (upperCode.includes(SystemPayroll) || upperName.includes(SystemPayroll)) return SystemPayroll;
  if (upperCode.includes(SystemCrm) || upperName.includes(SystemCrm)) return SystemCrm;
  return SystemBooks;
}

export function MapOnboardingPlanToPricingPlan(plan: OnboardingDraftPlan, index = 0): PricingPlan {
  const system = derivePlanSystem(plan);
  const isCrm =
    system === SystemCrm ||
    plan.code.toUpperCase().includes("CRM") ||
    plan.name.toLowerCase().includes("crm");
  const isInventory =
    plan.code === "ACCOUNT_AND_INVENTORY_TRIAL" ||
    plan.code === "ACCOUNTING_INVENTORY" ||
    plan.name.toLowerCase().includes("inventory") ||
    (!isCrm && system === SystemBooks && index === 1);

  return {
    code: plan.code,
    platform: isCrm ? "crm" : "accounting",
    name: plan.name,
    system,
    description: plan.description ?? undefined,
    monthlyPrice: plan.pricing.monthly.display,
    yearlyPrice: plan.pricing.yearly.display,
    monthlyCompareAtPrice: plan.pricing.monthlyCompareAt?.display,
    yearlyCompareAtPrice: plan.pricing.yearlyCompareAt?.display,
    billingLabel: {
      monthly: getBillingLabel(plan, "month"),
      yearly: getBillingLabel(plan, "year"),
    },
    ctaLabel: "Get started",
    ctaHref: "/signup",
    features: getFeatures(plan),
    highlighted:
      plan.code === "ACCOUNT_AND_INVENTORY_TRIAL" ||
      plan.code === "ACCOUNTING_INVENTORY" ||
      (system === SystemBooks && index === 1),
    trialDays: plan.trialDays,
    trialPrice: plan.trialPriceDisplay ?? (plan.trialPriceInCents ? `₱${(plan.trialPriceInCents / 100).toFixed(2)}` : "₱0.00"),
    trialPriceInCents: plan.trialPriceInCents ?? 0,
  };
}
