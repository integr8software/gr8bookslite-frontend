"use client";

import { motion } from "framer-motion";
import { FeatureIcon } from "@gr8books/frontend/public-site/landing-page/ui/FeatureIcon";
import type { LandingPageIconName } from "@gr8books/frontend/public-site/landing-page/types/LandingPageTypes";

type Platform = { label: string; description: string; accent: string; items: { icon: LandingPageIconName; label: string; text: string }[] };

const platforms: Platform[] = [
  {
    label: "Accounting",
    description: "Run your financial operations from one connected workspace.",
    accent: "bg-skyblue/10 text-sky-700",
    items: [
      { icon: "accounting", label: "Accounting", text: "Ledgers, vouchers, journals, and financial records." },
      { icon: "inventory", label: "Inventory", text: "Items, warehouses, receiving, and stock movement." },
      { icon: "purchasing", label: "Purchasing", text: "Requests, orders, supplier documents, and approvals." },
      { icon: "reports", label: "Reports", text: "Practical financial and operational insight." },
    ],
  },
  {
    label: "Payroll",
    description: "Keep employee records, payroll, and pay schedules in sync.",
    accent: "bg-emerald-100 text-emerald-700",
    items: [
      { icon: "teams", label: "Employees", text: "Organized employee profiles and payroll records." },
      { icon: "approvals", label: "Payroll processing", text: "Review and approve payroll with confidence." },
      { icon: "sales", label: "Payslips", text: "Create clear, accessible employee payslips." },
      { icon: "reports", label: "Contributions", text: "Keep payroll reports ready for review." },
    ],
  },
  {
    label: "CRM",
    description: "Build stronger customer relationships and grow your pipeline.",
    accent: "bg-violet-100 text-violet-700",
    items: [
      { icon: "teams", label: "Customers", text: "Keep customer profiles and activity together." },
      { icon: "sales", label: "Sales pipeline", text: "Track opportunities from lead to close." },
      { icon: "approvals", label: "Follow-ups", text: "Make next actions visible to your team." },
      { icon: "reports", label: "Customer insight", text: "Turn activity into useful relationship insight." },
    ],
  },
];

export function ModulesSection() {
  return (
    <section id="platforms" className="landing-section overflow-hidden bg-white">
      <div className="landing-section-content">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-sky-700">The Gr8Books ecosystem</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-darknavy sm:text-4xl">
            One connected platform for every team.
          </h2>
          <p className="mt-3 text-sm leading-6 text-darknavy/55 sm:text-base">
            Give every team the tools they need while keeping your business data connected as your workspace grows.
          </p>
        </motion.div>
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {platforms.map((platform, platformIndex) => (
            <motion.article
              key={platform.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: platformIndex * 0.12, ease: "easeOut" }}
              whileHover={{ y: -5 }}
              className="rounded-2xl border border-darknavy/10 bg-white p-5 shadow-[0_12px_36px_rgba(33,39,56,0.06)] sm:p-6"
            >
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-xl font-semibold text-darknavy">{platform.label}</h3>
                <span className={`rounded-lg px-3 py-1.5 text-xs font-bold ${platform.accent}`}>{platform.items.length} areas</span>
              </div>
              <p className="mt-2 min-h-12 text-sm leading-6 text-darknavy/55">{platform.description}</p>
              <div className="mt-5 space-y-3 border-t border-darknavy/10 pt-5">
                {platform.items.map((item, itemIndex) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: 8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: platformIndex * 0.12 + itemIndex * 0.06 }}
                    className="flex items-start gap-3"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-skyblue/10 text-sky-700">
                      <FeatureIcon name={item.icon} className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-darknavy">{item.label}</h4>
                      <p className="mt-1 text-xs leading-5 text-darknavy/50">{item.text}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
