import { BarChart3, CheckCircle2, ShieldCheck, Workflow } from "lucide-react";
import { LandingActionLink } from "@gr8books/frontend/public-site/landing-page/ui/LandingActionLink";

const content = {
  accounting: {
    title: "Your books are ready when you are.",
    description: "Create your workspace and bring accounting, inventory, and reporting into one clear operating view.",
    assurances: ["Connected financial records", "Audit-ready history", "Clear approval workflows", "Practical reporting"],
  },
  payroll: {
    title: "Confident payroll starts here.",
    description: "Create your workspace and move from employee records and cutoff to accurate, review-ready payday.",
    assurances: ["Complete employee records", "AI-assisted review", "Secure payroll workflows", "Ready-to-review reports"],
  },
  crm: {
    title: "Your next customer win starts here.",
    description: "Create your workspace and connect customer records, opportunities, and follow-ups in one shared view.",
    assurances: ["Connected customer records", "Visible sales pipeline", "Actionable follow-ups", "Growth reporting"],
  },
} as const;

type ProductKey = keyof typeof content;

export function ProductCallToAction({ product }: { product: ProductKey }) {
  const active = content[product];
  const icons = [ShieldCheck, CheckCircle2, Workflow, BarChart3] as const;

  return (
    <section className="relative overflow-hidden bg-darknavy py-20 text-white sm:py-24">
      <div className="pointer-events-none absolute inset-0 opacity-15 bg-[radial-gradient(rgba(255,255,255,0.6)_1px,transparent_1px)] bg-size-[24px_24px]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_10%,rgba(87,196,229,0.20),transparent_34%)]" />
      <div className="landing-container relative z-10 text-center">
        <h2 className="mx-auto max-w-3xl font-heading text-4xl font-semibold leading-[1.06] tracking-[-0.045em] text-white sm:text-5xl lg:text-6xl">
          {active.title}
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/65">{active.description}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <LandingActionLink href="/signup" variant="secondary" showArrow>
            Start for free
          </LandingActionLink>
          <LandingActionLink href="#pricing" variant="secondary">
            See pricing
          </LandingActionLink>
        </div>
        <div className="mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-x-6 gap-y-4 border-t border-white/10 pt-7 lg:grid-cols-4">
          {active.assurances.map((assurance, index) => {
            const Icon = icons[index];
            return (
              <div key={assurance} className="flex items-center justify-center gap-2 text-xs font-medium text-white/50">
                <Icon className="h-3.5 w-3.5 text-skyblue/80" />
                {assurance}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
