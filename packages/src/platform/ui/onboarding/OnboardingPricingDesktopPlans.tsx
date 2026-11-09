"use client";

import { Check, LoaderCircle, MoveRight } from "lucide-react";
import {
  OnboardingPlanComparisonRows,
  getPlanComparisonRowsForPlan,
  getPlanComparisonValue,
} from "@gr8books/frontend/platform/data/onboarding/OnboardingData";
import type { BillingCycle, PricingPlan } from "@gr8books/frontend/public-site/pricing/types/PricingTypes";
import type { OnboardingPricingDesktopPlansProps } from "@gr8books/frontend/platform/types/onboarding/OnboardingTypes";

export function OnboardingPricingDesktopPlans({
  plans,
  billingCycle,
  isSubmitting,
  submittingPlanCode,
  onReviewPlans,
  onSelectPlan,
}: OnboardingPricingDesktopPlansProps) {
  const isMonthlyBillingCycle = billingCycle === "monthly";
  const visiblePlans = plans.filter((plan) => plan.name !== "Additional Company");

  if (visiblePlans.length === 1) {
    return (
      <div className="hidden lg:block">
        <SinglePlanDesktopView
          plan={visiblePlans[0]}
          billingCycle={billingCycle}
          isSubmitting={isSubmitting}
          submittingPlanCode={submittingPlanCode}
          onSelectPlan={onSelectPlan}
        />
      </div>
    );
  }

  const pricingGridStyle = {
    gridTemplateColumns: `minmax(220px, 1.2fr) repeat(${visiblePlans.length}, minmax(0, 1fr))`,
  };

  return (
    <div className="hidden lg:block">
      <div className="min-w-0">
        <div className="grid border-b border-darknavy/10" style={pricingGridStyle}>
          <div className="border-r border-darknavy/10 bg-linear-to-br from-offwhite to-white p-6 sm:p-8">
            <div className="max-w-xs">
              <p className="text-sm font-semibold text-darknavy">Need help choosing?</p>
              <p className="mt-3 text-sm leading-6 text-darknavy/60">
                Start with your free trial now and pick the plan that best matches your current workflow and reporting needs.
              </p>
              <button
                type="button"
                onClick={onReviewPlans}
                disabled={isSubmitting}
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-skyblue transition hover:text-darknavy"
              >
                Review plans
                <MoveRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {visiblePlans.map((plan) => {
            const isHighlighted = plan.highlighted;
            const price = isMonthlyBillingCycle ? plan.monthlyPrice : plan.yearlyPrice;
            const compareAtPrice = isMonthlyBillingCycle ? plan.monthlyCompareAtPrice : plan.yearlyCompareAtPrice;
            const billingLabel = plan.billingLabel[billingCycle];
            const isSubmittingThisPlan = isSubmitting && submittingPlanCode === plan.code;

            return (
              <div
                key={plan.name}
                className={`relative flex h-full flex-col px-5 pb-7 pt-9 text-center sm:px-6 ${
                  isHighlighted
                    ? "rounded-xl border border-skyblue/35 bg-white shadow-[0_16px_34px_rgba(33,39,56,0.16)]"
                    : "border-r border-darknavy/10 bg-white last:border-r-0"
                }`}
              >
                {isHighlighted ? (
                  <div
                    className="absolute right-3 top-0 flex h-13 w-10 flex-col items-center justify-center bg-citron pt-0.5 text-[9px] font-black uppercase leading-tight tracking-[0.06em] text-darknavy shadow-xs"
                    style={{
                      clipPath: "polygon(0 0, 100% 0, 100% 85%, 50% 100%, 0 85%)",
                    }}
                  >
                    <span>20%</span>
                    <span>Off</span>
                  </div>
                ) : null}

                {/* 1. Title Row - Fixed height & centered */}
                <div className="flex h-16 items-center justify-center">
                  <h4 className="mx-auto px-6 text-xl font-semibold leading-tight text-darknavy line-clamp-3">{plan.name}</h4>
                </div>

                {/* 2. Description Row - Fixed height & centered */}
                <div className="mt-1 flex h-10 items-center justify-center">
                  {plan.description ? (
                    <p className="line-clamp-2 px-2 text-xs leading-relaxed text-darknavy/60">{plan.description}</p>
                  ) : null}
                </div>

                {/* 3. Price Section - Level & aligned */}
                <div className="mt-3 flex flex-col justify-end">
                  {plan.trialDays && plan.trialDays > 0 ? (
                    <>
                      {/* Trial: show trial price with after-trial notice */}
                      <div className="flex h-4 items-center justify-center">
                        <p className="text-xs font-medium text-emerald-600">
                          {plan.trialPrice && plan.trialPrice !== "₱0.00"
                            ? `${plan.trialPrice} for ${plan.trialDays} days`
                            : `Free for ${plan.trialDays} days`}
                        </p>
                      </div>
                      <div className="flex h-9 items-baseline justify-center gap-1 whitespace-nowrap">
                        <p className="text-2xl font-semibold tracking-tight text-darknavy">{plan.trialPrice ?? "₱0.00"}</p>
                        <span className="pb-0.5 text-xs font-medium text-darknavy/55">{isMonthlyBillingCycle ? "/month" : "/year"}</span>
                      </div>
                      <div className="flex h-5 items-center justify-center">
                        <p className="text-xs text-darknavy/50">
                          then {price}
                          {isMonthlyBillingCycle ? "/month" : "/year"}
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Regular: show compareAt strikethrough + real price */}
                      <div className="flex h-4 items-center justify-center">
                        {compareAtPrice ? <p className="text-xs text-darknavy/35 line-through">{compareAtPrice}</p> : null}
                      </div>
                      <div className="flex h-9 items-baseline justify-center gap-1 whitespace-nowrap">
                        <p className="text-2xl font-semibold tracking-tight text-darknavy">{price}</p>
                        <span className="pb-0.5 text-xs font-medium text-darknavy/55">{isMonthlyBillingCycle ? "/month" : "/year"}</span>
                      </div>
                      <div className="flex h-5 items-center justify-center">
                        <p className="text-xs text-darknavy/50">{billingLabel}</p>
                      </div>
                    </>
                  )}
                </div>

                {/* 4. Badge Section - Fixed height container */}
                <div className="my-3 flex h-6 items-center justify-center">
                  {isHighlighted ? (
                    <span className="rounded-full bg-skyblue/15 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-sky-800">
                      Most popular
                    </span>
                  ) : null}
                </div>

                {/* 5. Choose plan button */}
                <button
                  type="button"
                  onClick={() => onSelectPlan(plan, billingCycle)}
                  disabled={isSubmitting}
                  className={`mt-auto inline-flex items-center justify-center gap-2 rounded-md border px-4 py-2.5 text-sm font-semibold transition ${
                    isHighlighted
                      ? "w-full border-sky-600 bg-sky-600 text-white shadow-sm hover:border-sky-700 hover:bg-sky-700"
                      : "border-darknavy/10 bg-white text-darknavy hover:border-skyblue hover:bg-offwhite"
                  } disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  Choose plan
                  {isSubmittingThisPlan ? <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> : null}
                </button>
              </div>
            );
          })}
        </div>

        {OnboardingPlanComparisonRows.map((row, rowIndex) => (
          <div
            key={row.label}
            className={`grid ${rowIndex !== OnboardingPlanComparisonRows.length - 1 ? "border-b border-darknavy/10" : ""}`}
            style={pricingGridStyle}
          >
            <div className="border-r border-darknavy/10 bg-offwhite/45 px-6 py-5 text-sm font-medium text-darknavy sm:px-8">
              {row.label}
            </div>

            {visiblePlans.map((plan) => {
              const value = getPlanComparisonValue(plan, row.label);

              return (
                <div
                  key={`${row.label}-${plan.name}`}
                  className={`flex items-center justify-center border-r border-darknavy/10 px-6 py-5 text-center text-sm text-darknavy/75 last:border-r-0 ${
                    plan.highlighted ? "bg-[#f5fffb]" : "bg-white"
                  }`}
                >
                  {typeof value === "boolean" ? (
                    value ? (
                      <span className="inline-flex h-6 w-6 items-center justify-center text-green-700">
                        <Check className="h-4 w-4" />
                      </span>
                    ) : (
                      <span className="text-base font-semibold text-darknavy/30">-</span>
                    )
                  ) : (
                    (value ?? "-")
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function SinglePlanDesktopView({
  plan,
  billingCycle,
  isSubmitting,
  submittingPlanCode,
  onSelectPlan,
}: {
  plan: PricingPlan;
  billingCycle: BillingCycle;
  isSubmitting: boolean;
  submittingPlanCode: string | null;
  onSelectPlan: (plan: PricingPlan, billingCycle: BillingCycle) => void;
}) {
  const isMonthlyBillingCycle = billingCycle === "monthly";
  const price = isMonthlyBillingCycle ? plan.monthlyPrice : plan.yearlyPrice;
  const compareAtPrice = isMonthlyBillingCycle ? plan.monthlyCompareAtPrice : plan.yearlyCompareAtPrice;
  const billingLabel = plan.billingLabel[billingCycle];
  const isSubmittingThisPlan = isSubmitting && submittingPlanCode === plan.code;
  const relevantRows = getPlanComparisonRowsForPlan(plan);

  return (
    <div className="mx-auto max-w-xl py-10 px-4">
      <div className="overflow-hidden rounded-2xl border border-darknavy/10 bg-white shadow-sm transition hover:shadow-md">
        {/* Top Card: Plan Info & Pricing */}
        <div className="border-b border-darknavy/10 bg-linear-to-b from-offwhite/50 to-white px-8 pt-8 pb-7 text-center">
          <h4 className="text-2xl font-bold tracking-tight text-darknavy">{plan.name}</h4>
          {plan.description ? <p className="mt-2 text-xs leading-relaxed text-darknavy/60 max-w-sm mx-auto">{plan.description}</p> : null}

          <div className="mt-5 flex flex-col items-center justify-center">
            {plan.trialDays && plan.trialDays > 0 ? (
              <>
                <p className="text-xs font-semibold text-emerald-600">
                  {plan.trialPrice && plan.trialPrice !== "₱0.00"
                    ? `${plan.trialPrice} for ${plan.trialDays} days`
                    : `Free for ${plan.trialDays} days`}
                </p>
                <div className="mt-1 flex items-baseline justify-center gap-1 whitespace-nowrap">
                  <span className="text-3xl font-bold tracking-tight text-darknavy">{plan.trialPrice ?? "₱0.00"}</span>
                  <span className="text-xs font-medium text-darknavy/55">{isMonthlyBillingCycle ? "/month" : "/year"}</span>
                </div>
                <p className="mt-1 text-xs text-darknavy/50">
                  then {price} {isMonthlyBillingCycle ? "/month" : "/year"}
                </p>
              </>
            ) : (
              <>
                {compareAtPrice ? <p className="text-xs text-darknavy/35 line-through">{compareAtPrice}</p> : null}
                <div className="mt-1 flex items-baseline justify-center gap-1 whitespace-nowrap">
                  <span className="text-3xl font-bold tracking-tight text-darknavy">{price}</span>
                  <span className="text-xs font-medium text-darknavy/55">{isMonthlyBillingCycle ? "/month" : "/year"}</span>
                </div>
                <p className="mt-1 text-xs text-darknavy/50">{billingLabel}</p>
              </>
            )}
          </div>

          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => onSelectPlan(plan, billingCycle)}
              disabled={isSubmitting}
              className="inline-flex w-full max-w-xs items-center justify-center gap-2 rounded-xl border border-sky-600 bg-sky-600 px-6 py-3 text-sm font-semibold text-white shadow-xs hover:border-sky-700 hover:bg-sky-700 transition disabled:cursor-not-allowed disabled:opacity-60"
            >
              Choose plan
              {isSubmittingThisPlan ? <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> : null}
            </button>
          </div>
        </div>

        {/* Bottom Card: Plan Specifications */}
        <div className="bg-white p-6 sm:p-8">
          <p className="text-[11px] font-bold uppercase tracking-wider text-darknavy/45 mb-3">Included in this plan</p>
          <dl className="divide-y divide-darknavy/6">
            {relevantRows.map((row) => {
              const value = getPlanComparisonValue(plan, row.label);
              return (
                <div key={row.label} className="flex items-center justify-between py-2.5 text-sm">
                  <dt className="text-darknavy/65 font-medium">{row.label}</dt>
                  <dd className="font-semibold text-darknavy text-right">
                    {typeof value === "boolean" ? (
                      value ? (
                        <span className="inline-flex h-5 w-5 items-center justify-center text-green-700">
                          <Check className="h-4 w-4" />
                        </span>
                      ) : (
                        <span className="text-darknavy/30">-</span>
                      )
                    ) : (
                      (value ?? "-")
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </div>
  );
}
