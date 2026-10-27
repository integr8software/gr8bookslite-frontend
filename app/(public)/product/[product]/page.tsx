import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductModulesShowcase } from "@gr8books/frontend/public-site/landing-page/ui/ProductModulesShowcase";
import { ProductTestimonialSection } from "@gr8books/frontend/public-site/landing-page/ui/ProductTestimonialSection";
import { ProductPricingSection } from "@gr8books/frontend/public-site/landing-page/ui/ProductPricingSection";
import { ProductCallToAction } from "@gr8books/frontend/public-site/landing-page/ui/ProductCallToAction";
import { ProductScrollReveal } from "@gr8books/frontend/public-site/landing-page/ui/ProductScrollReveal";
import { ProductPreview, type PlatformKey } from "@gr8books/frontend/public-site/landing-page/ui/HeroSection";

const products = {
  accounting: {
    name: "Accounting",
    label: "ACCOUNTING PLATFORM",
    headline: "Modern bookkeeping for the next generation of",
    highlight: "business.",
    description: "Connect invoices, inventory, purchasing, and reports in one clear operating view.",
    features: ["Invoicing and expenses", "Inventory and purchasing", "Reports and reconciliation"],
    accent: "text-sky-600",
  },
  payroll: {
    name: "Payroll",
    label: "PAYROLL PLATFORM",
    headline: "Run payroll with confident payroll—from cutoff to",
    highlight: "payday.",
    description: "AI-assisted payroll for employee records, schedules, payslips, and contributions in one workspace.",
    features: ["Employee records", "Payroll processing", "Payslips and contributions"],
    accent: "text-emerald-600",
  },
  crm: {
    name: "CRM",
    label: "CRM PLATFORM",
    headline: "Build stronger customer relationships that drive your",
    highlight: "growth.",
    description: "Organize customers, sales opportunities, follow-ups, and activity from one connected platform.",
    features: ["Customer profiles", "Sales pipeline", "Follow-ups and activity"],
    accent: "text-violet-600",
  },
} as const;

export function generateStaticParams() {
  return Object.keys(products).map((product) => ({ product }));
}

export async function generateMetadata({ params }: { params: Promise<{ product: string }> }): Promise<Metadata> {
  const { product } = await params;
  const content = products[product as keyof typeof products];
  return { title: content ? `${content.name} | Gr8Books Neo` : "Product | Gr8Books Neo" };
}

export default async function ProductOverviewPage({ params }: { params: Promise<{ product: string }> }) {
  const { product } = await params;
  const content = products[product as keyof typeof products] ?? products.accounting;

  return (
    <main>
      <section className="relative overflow-hidden bg-offwhite py-20 sm:py-28">
        <div className="landing-container grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h1 className="max-w-2xl font-heading text-5xl font-semibold leading-[1.02] tracking-[-0.055em] text-darknavy sm:text-6xl lg:text-6xl xl:text-7xl">
              {content.headline} <span className="text-sky-600">{content.highlight}</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-darknavy/75 sm:text-lg">
              {content.description} Gr8Books Neo keeps your business connected.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-xl bg-darknavy px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-slate-800"
              >
                Start for free <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="#pricing"
                className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-darknavy transition hover:border-sky-300"
              >
                See pricing
              </Link>
            </div>
          </div>
          <ProductPreview platformLabel={content.name} platformKey={product as PlatformKey} />
        </div>
      </section>
      {product === "accounting" || product === "payroll" || product === "crm" ? (
        <ProductScrollReveal>
          <ProductModulesShowcase product={product} />
        </ProductScrollReveal>
      ) : null}
      {product === "accounting" || product === "payroll" || product === "crm" ? (
        <ProductScrollReveal>
          <ProductTestimonialSection product={product} />
        </ProductScrollReveal>
      ) : null}
      {product === "accounting" || product === "payroll" || product === "crm" ? (
        <ProductScrollReveal>
          <ProductPricingSection product={product} />
        </ProductScrollReveal>
      ) : null}
      {product === "accounting" || product === "payroll" || product === "crm" ? (
        <ProductScrollReveal>
          <ProductCallToAction product={product} />
        </ProductScrollReveal>
      ) : null}
    </main>
  );
}
