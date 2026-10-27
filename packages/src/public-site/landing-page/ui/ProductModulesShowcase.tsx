"use client";

import { BarChart3, BriefcaseBusiness, CheckCircle2, FileText, Users, WalletCards } from "lucide-react";
import { motion } from "framer-motion";

const modules = {
  accounting: [
    ["Accounting", "Ledgers, journals, and financial records.", FileText],
    ["Inventory", "Items, warehouses, receiving, and stock movement.", WalletCards],
    ["Purchasing", "Requests, orders, supplier documents, and approvals.", CheckCircle2],
    ["Reports", "Practical financial and operational insight.", BarChart3],
  ],
  payroll: [
    ["Employees", "Organized employee profiles and payroll records.", Users],
    ["Payroll processing", "Review and approve payroll with confidence.", BriefcaseBusiness],
    ["Payslips", "Create clear, accessible employee payslips.", FileText],
    ["Contributions", "Keep payroll reports ready for review.", BarChart3],
  ],
  crm: [
    ["Customers", "Keep customer profiles and activity together.", Users],
    ["Sales pipeline", "Track opportunities from lead to close.", FileText],
    ["Follow-ups", "Make next actions visible to your team.", CheckCircle2],
    ["Customer insight", "Turn activity into useful relationship insight.", BarChart3],
  ],
} as const;

const platformBenefits = {
  accounting: {
    title: "Everything you need. Nothing you don't.",
    description: "Replace fragmented finance tools with one connected operating view for books, inventory, approvals, and reporting.",
    cards: [
      [
        "Automated invoicing",
        "Create, send, and reconcile invoices from one connected sales workflow.",
        ["Reusable transaction flows", "Connected customer records"],
      ],
      [
        "Tax-ready records",
        "Keep journals, ledgers, and source transactions organized for reporting.",
        ["Structured financial records", "Audit-friendly history"],
      ],
      [
        "Bank-ready workflows",
        "Bring cash activity and financial records into the same operating view.",
        ["Clear transaction status", "Connected chart of accounts"],
      ],
      [
        "Compliance controls",
        "Use approvals, roles, and audit trails to keep work accountable.",
        ["Role-based workspace access", "Traceable approval actions"],
      ],
    ],
  },
  payroll: {
    title: "Payroll that keeps every payday on track.",
    description: "Keep employee records, approvals, deductions, and payslips connected from cutoff to payday.",
    cards: [
      [
        "Ready employee records",
        "Keep employee information complete, organized, and ready for every payroll run.",
        ["Central employee profiles", "Complete payroll data"],
      ],
      [
        "Faster payroll review",
        "Move from time entries to approved payroll with clear review checkpoints.",
        ["Approval-ready workflows", "Visible payroll status"],
      ],
      [
        "Clear payslips",
        "Give employees accessible payslips and a consistent record of every pay period.",
        ["Easy payslip access", "Consistent pay history"],
      ],
      [
        "Contribution confidence",
        "Keep statutory deductions and contribution reports ready for review.",
        ["Checked deductions", "Review-ready reports"],
      ],
    ],
  },
  crm: {
    title: "Everything your customer team needs to grow.",
    description: "Turn customer activity, opportunities, and follow-ups into one connected relationship workflow.",
    cards: [
      [
        "Unified customer profiles",
        "Keep conversations, activity, and customer details together for better context.",
        ["Shared customer records", "Complete activity history"],
      ],
      [
        "Visible sales pipeline",
        "Track opportunities from first contact through proposal, close, and growth.",
        ["Clear opportunity stages", "Deal ownership visibility"],
      ],
      [
        "Timely follow-ups",
        "Make next actions visible so important customer conversations do not get missed.",
        ["Action reminders", "Team handoffs"],
      ],
      [
        "Actionable customer insight",
        "Turn relationship activity into useful signals for your next business decision.",
        ["Pipeline reporting", "Customer trend visibility"],
      ],
    ],
  },
} as const;

type ProductKey = keyof typeof modules;

export function ProductModulesShowcase({ product }: { product: ProductKey }) {
  return (
    <section className="border-y border-slate-200 bg-white">
      <div className="landing-container">
        <div className="landing-module-marquee-wrap mx-auto">
          <div className="landing-module-marquee group" aria-label={`${product} modules`}>
            <div className="landing-module-marquee-track animate-[landing-module-marquee_32s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
              {[...modules[product], ...modules[product]].map(([title, description, Icon], index) => (
                <article key={`${title}-${index}`} className="landing-module-card">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-6 font-heading text-lg font-semibold tracking-[-0.02em] text-darknavy">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
      <section className="landing-section-blue px-4 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <motion.div
            className="mx-auto max-w-2xl text-center"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 className="font-heading text-4xl font-semibold leading-[1.08] tracking-[-0.045em] text-darknavy sm:text-5xl">
              {platformBenefits[product].title}
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600">{platformBenefits[product].description}</p>
          </motion.div>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {platformBenefits[product].cards.map(([title, description, bullets], index) => (
              <motion.article
                key={title}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -5 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-xl hover:shadow-slate-200/60"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <h3 className="mt-6 font-heading text-lg font-semibold tracking-[-0.02em] text-darknavy">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
                <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
                  {bullets.map((bullet) => (
                    <p key={bullet} className="flex items-start gap-2 text-xs leading-5 text-slate-500">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-500" />
                      {bullet}
                    </p>
                  ))}
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </section>
  );
}
