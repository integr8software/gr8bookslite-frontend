"use client";

import { CheckCircle2, ExternalLink } from "lucide-react";
import type {
  OnboardingBillingStepProps,
} from "@gr8books/frontend/platform/types/onboarding/OnboardingTypes";
import { BillingMethodSelector } from "@gr8books/frontend/platform/ui/billing/BillingMethodSelector";
import { OnboardingActionRow } from "@gr8books/frontend/platform/ui/onboarding/OnboardingActionRow";
import { OnboardingBillingSummaryCard } from "@gr8books/frontend/platform/ui/onboarding/OnboardingBillingSummaryCard";
import { OnboardingCardBrand } from "@gr8books/frontend/platform/ui/onboarding/OnboardingCardBrand";
import { OnboardingField } from "@gr8books/frontend/platform/ui/onboarding/OnboardingField";

export function OnboardingBillingStep({
  values,
  errors,
  selectedPlan,
  selectedBillingCycle,
  isSubmitting,
  updateValue,
  handleBack,
  handleNext,
}: OnboardingBillingStepProps) {
  const trialDays = selectedPlan?.trialDays ?? 0;
  const trialPriceInCents = selectedPlan?.trialPriceInCents ?? 0;
  const isTrialPlan = Boolean(selectedPlan && trialDays > 0);
  const isFreeTrial = Boolean(isTrialPlan && trialPriceInCents === 0);
  const trialPriceDisplay = selectedPlan?.trialPrice ?? `₱${(trialPriceInCents / 100).toFixed(2)}`;
  const regularPrice =
    selectedBillingCycle === "yearly"
      ? selectedPlan?.yearlyPrice
      : selectedPlan?.monthlyPrice;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.12fr_0.88fr]">
        <div className="order-2 space-y-6 rounded-2xl border border-darknavy/10 bg-white p-5 shadow-[0_20px_60px_rgba(33,39,56,0.09)] sm:p-8 lg:order-1 lg:p-10">
          <BillingMethodSelector
            disabled={isSubmitting}
            mode={values.billingMode}
            onChange={(mode) => updateValue("billingMode", mode)}
          />

          {values.billingMode === "MANUAL" ? (
            <div className="rounded-2xl border border-skyblue/20 bg-skyblue/8 p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-darknavy text-offwhite">
                  {isFreeTrial ? (
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <ExternalLink className="h-5 w-5" aria-hidden="true" />
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-darknavy">
                    {isFreeTrial
                      ? `${trialDays}-Day Free Trial Included`
                      : isTrialPlan
                      ? `${trialDays}-Day Trial (${trialPriceDisplay})`
                      : "Hosted checkout preview"}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-darknavy/62">
                    {isFreeTrial
                      ? `No payment is required today. Your ${trialDays}-day free trial will activate immediately at ₱0.00 cost with full access. Once your trial ends, you will renew manually through hosted checkout to continue your subscription.`
                      : isTrialPlan
                      ? `Today's trial charge is ${trialPriceDisplay} for ${trialDays} days. Continue opens PayMongo checkout to pay for your trial access. After your trial ends, renewal will be ${regularPrice ?? "regular price"}.`
                      : "Continue opens a mock PayMongo checkout screen where manual payment outcomes can be reviewed. No card details are saved, and no automatic renewal is enabled."}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="grid gap-5 md:grid-cols-2">
                <OnboardingField
                  label="Cardholder Name"
                  id="cardholderName"
                  name="cardholderName"
                  type="text"
                  placeholder="John Doe"
                  value={values.cardholderName}
                  onChange={(event) =>
                    updateValue("cardholderName", event.target.value)
                  }
                  errors={errors.cardholderName}
                />
                <OnboardingField
                  label="Billing Email"
                  id="billingEmail"
                  name="billingEmail"
                  type="email"
                  placeholder="billing@company.com"
                  value={values.billingEmail}
                  onChange={(event) =>
                    updateValue("billingEmail", event.target.value)
                  }
                  errors={errors.billingEmail}
                />
              </div>

              <OnboardingField
                label="Card Number"
                id="cardNumber"
                name="cardNumber"
                type="text"
                inputMode="numeric"
                maxLength={23}
                placeholder="1234 5678 9012 3456"
                value={values.cardNumber}
                onChange={(event) => updateValue("cardNumber", event.target.value)}
                errors={errors.cardNumber}
                endAdornment={<OnboardingCardBrand value={values.cardNumber} />}
              />

              <div className="grid gap-5 md:grid-cols-3">
                <OnboardingField
                  label="Expiry Month"
                  id="expiryMonth"
                  name="expiryMonth"
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  placeholder="MM"
                  value={values.expiryMonth}
                  onChange={(event) =>
                    updateValue("expiryMonth", event.target.value)
                  }
                  errors={errors.expiryMonth}
                />
                <OnboardingField
                  label="Expiry Year"
                  id="expiryYear"
                  name="expiryYear"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="YYYY"
                  value={values.expiryYear}
                  onChange={(event) =>
                    updateValue("expiryYear", event.target.value)
                  }
                  errors={errors.expiryYear}
                />
                <OnboardingField
                  label="CVC"
                  id="cvc"
                  name="cvc"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="123"
                  value={values.cvc}
                  onChange={(event) => updateValue("cvc", event.target.value)}
                  errors={errors.cvc}
                />
              </div>

              <OnboardingField
                label="Billing Address"
                id="billingAddress"
                name="billingAddress"
                type="text"
                placeholder="123 Main St, City, Province"
                value={values.billingAddress}
                onChange={(event) =>
                  updateValue("billingAddress", event.target.value)
                }
                errors={errors.billingAddress}
              />
            </>
          )}

          <OnboardingActionRow
            showBack
            primaryLabel={
              values.billingMode === "MANUAL" && !isFreeTrial
                ? "Continue to hosted checkout"
                : "Continue"
            }
            isPending={isSubmitting}
            onPrimary={handleNext}
            onBack={handleBack}
          />
        </div>

        <div className="order-1 lg:order-2">
          <OnboardingBillingSummaryCard
            billingMode={values.billingMode}
            selectedPlan={selectedPlan}
            selectedBillingCycle={selectedBillingCycle}
          />
        </div>

    </div>
  );
}
