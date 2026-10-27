"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { BillingOptions, PricingPlans } from "@gr8books/frontend/public-site/pricing/data/PricingData";
import { LandingActionLink } from "@gr8books/frontend/public-site/landing-page/ui/LandingActionLink";
import type { BillingCycle } from "@gr8books/frontend/public-site/pricing/types/PricingTypes";

type ProductKey = "accounting" | "payroll" | "crm";

export function ProductPricingSection({ product }: { product: ProductKey }) {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [showExpandedPlans, setShowExpandedPlans] = useState(false);
  const plans = PricingPlans.filter((plan) => plan.platform === product);
  const visiblePlans = product === "payroll" && !showExpandedPlans ? plans.slice(0, 4) : plans;

  return (
    <section id="pricing" className="landing-section landing-section-blue">
      <div className="landing-section-content">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-4xl font-semibold leading-[1.08] tracking-[-0.045em] text-darknavy sm:text-5xl">
            Start with the plan that fits your company.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-darknavy/65">
            Choose the {product} package that matches your team and start with the tools you need today.
          </p>
        </div>
        <div className="mx-auto mt-8 grid w-fit grid-cols-2 gap-1.5 rounded-xl border border-darknavy/10 bg-white/80 p-1.5 shadow-sm">
          {BillingOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setBillingCycle(option.value)}
              className={`min-h-10 rounded-lg px-5 text-sm font-semibold transition ${billingCycle === option.value ? "bg-darknavy text-white" : "text-darknavy/60 hover:bg-darknavy/5"}`}
            >
              {option.label}
            </button>
          ))}
        </div>
        <div className="mx-auto mt-12 grid max-w-5xl gap-5 lg:grid-cols-3">
          {visiblePlans.map((plan) => (
            <article
              key={plan.code}
              className={`relative flex flex-col rounded-2xl border p-6 sm:p-7 ${plan.highlighted ? "border-darknavy bg-darknavy text-white shadow-xl lg:-translate-y-2" : "border-darknavy/10 bg-white text-darknavy shadow-sm"}`}
            >
              {plan.highlighted ? (
                <span className="absolute -top-3 right-4 rounded-full bg-skyblue px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-darknavy ring-4 ring-white">
                  Most popular
                </span>
              ) : null}
              <p className={`text-[10px] font-bold uppercase tracking-[0.16em] ${plan.highlighted ? "text-white/45" : "text-darknavy/40"}`}>
                {plan.name}
              </p>
              <div className="mt-4 flex items-end gap-2">
                <p className="font-heading text-3xl font-bold tracking-[-0.045em] sm:text-4xl">
                  {billingCycle === "monthly" ? plan.monthlyPrice : plan.yearlyPrice}
                </p>
                <span className={`pb-1 text-xs ${plan.highlighted ? "text-white/45" : "text-darknavy/45"}`}>/{billingCycle}</span>
              </div>
              {product === "payroll" && !showExpandedPlans ? (
                <div className="mt-8 text-center">
                  <button
                    type="button"
                    onClick={() => setShowExpandedPlans(true)}
                    className="text-sm font-semibold text-darknavy underline-offset-4 hover:text-sky-700 hover:underline"
                  >
                    View Professional, Enterprise, and Corporate plans
                  </button>
                </div>
              ) : null}
              <p className={`mt-3 min-h-12 text-sm leading-6 ${plan.highlighted ? "text-white/60" : "text-darknavy/55"}`}>
                {plan.description}
              </p>
              <ul className={`mt-6 flex-1 space-y-3 border-t pt-6 ${plan.highlighted ? "border-white/10" : "border-darknavy/10"}`}>
                {plan.features.map((feature) => (
                  <li
                    key={feature.label}
                    className={`flex gap-2.5 text-xs leading-5 ${plan.highlighted ? "text-white/75" : "text-darknavy/60"}`}
                  >
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-skyblue" />
                    {feature.label}
                  </li>
                ))}
              </ul>
              <div className="mt-7">
                <LandingActionLink href={plan.ctaHref} variant={plan.highlighted ? "secondary" : "primary"} fullWidth showArrow>
                  {plan.ctaLabel}
                </LandingActionLink>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-9 text-center">
          <a href="/pricing" className="inline-flex items-center gap-2 text-sm font-semibold text-darknavy hover:text-sky-700">
            Compare plans and yearly pricing <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
