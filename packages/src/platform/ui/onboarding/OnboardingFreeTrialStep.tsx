"use client";

import { useMemo, useRef, useState } from "react";
import { BillingOptions } from "@gr8books/frontend/public-site/pricing/data/PricingData";
import type { BillingCycle, PricingPlan } from "@gr8books/frontend/public-site/pricing/types/PricingTypes";
import { OnboardingPricingDesktopPlans } from "@gr8books/frontend/platform/ui/onboarding/OnboardingPricingDesktopPlans";
import { OnboardingPricingHero } from "@gr8books/frontend/platform/ui/onboarding/OnboardingPricingHero";
import { OnboardingPricingMobilePlans } from "@gr8books/frontend/platform/ui/onboarding/OnboardingPricingMobilePlans";

const SystemBooks = "BOOKS" as const;
const SystemPayroll = "PAYROLL" as const;
const SystemCrm = "CRM" as const;

const SystemKeys = [SystemBooks, SystemPayroll, SystemCrm] as const;
type SystemKey = (typeof SystemKeys)[number];

const SystemLabels: Record<SystemKey, string> = {
  [SystemBooks]: "Books",
  [SystemPayroll]: "Payroll",
  [SystemCrm]: "CRM",
};

function getPlanSystem(plan: PricingPlan): SystemKey {
  if (plan.system) {
    const s = plan.system.toUpperCase();
    if (s.includes(SystemPayroll)) return SystemPayroll;
    if (s.includes(SystemCrm)) return SystemCrm;
    return SystemBooks;
  }
  const code = (plan.code || "").toUpperCase();
  const name = (plan.name || "").toUpperCase();
  if (code.includes(SystemPayroll) || name.includes(SystemPayroll)) return SystemPayroll;
  if (code.includes(SystemCrm) || name.includes(SystemCrm)) return SystemCrm;
  return SystemBooks;
}

type OnboardingFreeTrialStepProps = {
  plans: PricingPlan[];
  handlePlanSelection: (plan: PricingPlan, billingCycle: BillingCycle) => void;
  isSubmitting: boolean;
  submittingPlanCode: string | null;
};

export function OnboardingFreeTrialStep({ plans, handlePlanSelection, isSubmitting, submittingPlanCode }: OnboardingFreeTrialStepProps) {
  const pricingSectionRef = useRef<HTMLElement | null>(null);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");

  const initialSystem = useMemo<SystemKey>(() => {
    if (submittingPlanCode) {
      const matchingPlan = plans.find((p) => p.code === submittingPlanCode);
      if (matchingPlan) {
        return getPlanSystem(matchingPlan);
      }
    }
    return SystemBooks;
  }, [plans, submittingPlanCode]);

  const [activeSystem, setActiveSystem] = useState<SystemKey>(initialSystem);

  // Only offer system tabs that have at least one plan; hide the switcher when Books is the only one.
  const availableSystems = useMemo(
    () => SystemKeys.filter((sysKey) => plans.some((plan) => plan.name !== "Additional Company" && getPlanSystem(plan) === sysKey)),
    [plans],
  );

  const visiblePlans = useMemo(() => {
    return plans.filter((plan) => {
      if (plan.name === "Additional Company") return false;
      return getPlanSystem(plan) === activeSystem;
    });
  }, [plans, activeSystem]);

  function scrollToPricing() {
    pricingSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <div className="space-y-8">
      <OnboardingPricingHero onReviewPlans={scrollToPricing} />

      <section
        ref={pricingSectionRef}
        className="scroll-mt-8 overflow-hidden rounded-2xl border border-darknavy/10 bg-white shadow-[0_18px_60px_rgba(33,39,56,0.08)]"
      >
        <div className="border-b border-darknavy/10 bg-offwhite/50 px-6 py-8 sm:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h3 className="text-3xl font-semibold tracking-tight text-darknavy">Compare plans before you continue</h3>
              <p className="mt-3 text-sm leading-6 text-darknavy/65 sm:text-base">
                Each plan begins with a free trial. Choose the setup that fits your team best, then we&apos;ll take you to billing.
              </p>
            </div>

            <div className="inline-flex w-fit rounded-full border border-darknavy/15 bg-white p-1 shadow-sm">
              {BillingOptions.map((option) => {
                const isActive = billingCycle === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setBillingCycle(option.value)}
                    disabled={isSubmitting}
                    className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                      isActive ? "bg-darknavy text-offwhite" : "text-darknavy/70 hover:bg-darknavy/5"
                    } disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Simple system switcher centered on top */}
        {availableSystems.length > 1 ? (
          <div className="flex justify-center border-b border-darknavy/10 bg-offwhite/30 px-6 py-4">
            <div className="inline-flex rounded-full border border-darknavy/15 bg-white p-1 shadow-sm">
              {availableSystems.map((sysKey) => {
                const isActive = activeSystem === sysKey;

                return (
                  <button
                    key={sysKey}
                    type="button"
                    onClick={() => setActiveSystem(sysKey)}
                    disabled={isSubmitting}
                    className={`rounded-full px-6 py-2 text-sm font-medium transition ${
                      isActive ? "bg-darknavy text-offwhite" : "text-darknavy/70 hover:bg-darknavy/5"
                    } disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    {SystemLabels[sysKey]}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {visiblePlans.length === 0 ? (
          <div className="p-12 text-center text-sm font-medium text-darknavy/60">
            No plans available for {SystemLabels[activeSystem]} at this time.
          </div>
        ) : (
          <>
            <OnboardingPricingMobilePlans
              plans={visiblePlans}
              billingCycle={billingCycle}
              isSubmitting={isSubmitting}
              submittingPlanCode={submittingPlanCode}
              onReviewPlans={scrollToPricing}
              onSelectPlan={handlePlanSelection}
            />

            <OnboardingPricingDesktopPlans
              plans={visiblePlans}
              billingCycle={billingCycle}
              isSubmitting={isSubmitting}
              submittingPlanCode={submittingPlanCode}
              onReviewPlans={scrollToPricing}
              onSelectPlan={handlePlanSelection}
            />
          </>
        )}
      </section>
    </div>
  );
}
