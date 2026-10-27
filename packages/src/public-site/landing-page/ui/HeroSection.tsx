"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CirclePlay, PackageCheck, Sparkles } from "lucide-react";
import { LandingActionLink } from "@gr8books/frontend/public-site/landing-page/ui/LandingActionLink";

const platformContent = [
  {
    key: "accounting",
    label: "Accounting",
    title: "Modern bookkeeping for the next generation of",
    highlight: "business.",
    description: "Connect invoices, inventory, purchasing, and reports in one clear operating view.",
  },
  {
    key: "payroll",
    label: "Payroll",
    title: "Run payroll with confident payroll—from cutoff to",
    highlight: "payday.",
    description: "AI-assisted payroll for employee records, schedules, payslips, and contributions in one workspace.",
  },
  {
    key: "crm",
    label: "CRM",
    title: "Build stronger customer relationships that drive your",
    highlight: "growth.",
    description: "Organize customers, sales opportunities, follow-ups, and activity from one connected platform.",
  },
] as const;
export type PlatformKey = (typeof platformContent)[number]["key"];

export function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const active = platformContent[activeIndex];

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => setActiveIndex((index) => (index + 1) % platformContent.length), 5500);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section id="product" className="landing-section relative overflow-hidden border-b border-darknavy/10 bg-white">
      <HeroBackdrop />
      <div className="landing-section-content relative z-10 grid items-center gap-14 text-center lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:text-left">
        <div
          className="mx-auto max-w-xl lg:mx-0"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <AnimatePresence mode="popLayout">
            <motion.div
              key={active.key}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 className="text-5xl font-semibold leading-[1.02] tracking-[-0.055em] text-darknavy sm:text-6xl lg:text-6xl xl:text-7xl">
                {active.title} <span className="text-sky-600">{active.highlight}</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-darknavy/75 sm:text-lg lg:mx-0">
                {active.description} Gr8Books Neo keeps your business connected.
              </p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <LandingActionLink href="/signup" showArrow>
              Start for free
            </LandingActionLink>
            <LandingActionLink href="/#features" variant="secondary">
              <CirclePlay className="h-4 w-4 text-sky-700" />
              Explore the product
            </LandingActionLink>
          </div>
          {active.key === "payroll" ? (
            <p className="mt-4 text-xs font-medium text-darknavy/65">Built for accurate, review-ready payroll your team can trust.</p>
          ) : null}
        </div>

        <div
          className="relative block w-full"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <AnimatePresence mode="popLayout">
            <motion.div
              key={active.key}
              initial={{ opacity: 0, y: 6, scale: 0.995 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.995 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <ProductPreview platformLabel={active.label} platformKey={active.key} />
            </motion.div>
          </AnimatePresence>
          <div className="mt-5 flex items-center justify-center gap-2" role="tablist" aria-label="Choose a platform preview">
            {platformContent.map((item, index) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={index === activeIndex}
                aria-label={`View ${item.label} platform`}
                onClick={() => {
                  setActiveIndex(index);
                }}
                className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 ${index === activeIndex ? "w-7 bg-darknavy" : "w-2 bg-darknavy/25 hover:bg-darknavy/50"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_10%,rgba(87,196,229,0.16),transparent_30%),radial-gradient(circle_at_12%_20%,rgba(209,214,70,0.10),transparent_22%)]" />
      <div className="absolute inset-0 opacity-45 bg-[radial-gradient(rgba(33,39,56,0.13)_1px,transparent_1px)] bg-size-[24px_24px]" />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-linear-to-t from-offwhite to-transparent" />
    </div>
  );
}

export function ProductPreview({ platformLabel, platformKey }: Readonly<{ platformLabel: string; platformKey: PlatformKey }>) {
  return (
    <div className="relative block w-full" aria-label="Product dashboard preview highlighting smart categorization and live inventory sync">
      <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-skyblue/10 blur-3xl" />
      <PreviewHighlight
        className="-left-4 top-28"
        icon={Sparkles}
        title={platformKey === "payroll" ? "Payroll readiness" : platformKey === "crm" ? "Follow-up reminder" : "Smart categorization"}
        text={
          platformKey === "payroll"
            ? "3 of 4 checks complete"
            : platformKey === "crm"
              ? "5 opportunities need attention"
              : "Transactions organized"
        }
      />
      <PreviewHighlight
        className="-right-4 bottom-14"
        icon={PackageCheck}
        title={platformKey === "payroll" ? "Ready to review" : platformKey === "crm" ? "Pipeline updated" : "Live inventory sync"}
        text={
          platformKey === "payroll"
            ? "Payroll period is on track"
            : platformKey === "crm"
              ? "₱486K pipeline value"
              : "Books and stock connected"
        }
      />

      <div className="overflow-hidden rounded-2xl border border-white/70 bg-white/85 text-left shadow-[0_28px_80px_rgba(33,39,56,0.14)] ring-1 ring-darknavy/10 backdrop-blur-xl">
        <div className="flex h-11 items-center justify-between border-b border-darknavy/10 bg-offwhite/80 px-4">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-coralpink" />
            <span className="h-2.5 w-2.5 rounded-full bg-citron" />
            <span className="h-2.5 w-2.5 rounded-full bg-skyblue" />
          </div>
          <div className="flex items-center gap-2 rounded-md border border-darknavy/10 bg-white px-3 py-1 text-[10px] font-semibold text-darknavy/65">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-skyblue" />
            {platformLabel} workspace · app.gr8booksneo.com/{platformKey}
          </div>
          <div className="w-10" />
        </div>
        <div className="grid min-h-100 md:grid-cols-[13rem_1fr]">
          <SkeletonSidebar platformKey={platformKey} />
          <SkeletonDashboard platformKey={platformKey} />
        </div>
      </div>
    </div>
  );
}

function SkeletonSidebar({ platformKey }: Readonly<{ platformKey: PlatformKey }>) {
  return (
    <aside className="hidden border-r border-darknavy/10 bg-white/65 p-5 backdrop-blur-md md:block" aria-hidden="true">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-darknavy text-[10px] font-bold text-white">
          {platformKey === "payroll" ? "P" : platformKey === "crm" ? "C" : "A"}
        </div>
        <div className="h-2.5 w-20 rounded-full bg-darknavy/15" />
      </div>
      <div className="mt-7 space-y-3">
        <div className="flex items-center gap-3 rounded-lg bg-skyblue/10 px-3 py-3">
          <div className="h-4 w-4 rounded bg-skyblue/35" />
          <div className="h-2 w-24 rounded-full bg-darknavy/20" />
        </div>
        {["w-20", "w-28", "w-16", "w-24"].map((width) => (
          <div key={width} className="flex items-center gap-3 px-3 py-2">
            <div className="h-3.5 w-3.5 rounded bg-darknavy/10" />
            <div className={`h-2 rounded-full bg-darknavy/10 ${width}`} />
          </div>
        ))}
      </div>
    </aside>
  );
}

function SkeletonDashboard({ platformKey }: Readonly<{ platformKey: PlatformKey }>) {
  if (platformKey === "payroll") return <PayrollDashboard />;
  if (platformKey === "crm") return <CrmDashboard />;
  return <AccountingDashboard />;
}

function DashboardShell({
  title,
  subtitle,
  stats,
  rows,
  checklist = false,
}: Readonly<{ title: string; subtitle: string; stats: string[]; rows: string[]; checklist?: boolean }>) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="p-5 sm:p-7" aria-hidden="true">
      <div className="flex items-center justify-between gap-6">
        <div className="space-y-3">
          <div className="text-sm font-bold text-darknavy">{title}</div>
          <div className="text-[10px] text-darknavy/60">{subtitle}</div>
        </div>
        <div className="flex gap-2">
          <div className="hidden h-9 w-20 rounded-lg bg-offwhite ring-1 ring-darknavy/10 sm:block" />
          <div className="h-9 w-24 rounded-lg bg-darknavy/80" />
        </div>
      </div>

      <div className="mt-7 grid gap-3 sm:grid-cols-3">
        {stats.map((stat, index) => (
          <motion.div
            key={stat}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: prefersReducedMotion ? 0 : index * 0.07, ease: "easeOut" }}
            className="rounded-xl border border-darknavy/10 bg-white p-4"
          >
            <div className="text-[10px] font-semibold text-darknavy/60">
              {index === 0 ? "Employees" : index === 1 ? "Gross pay" : "Net pay"}
            </div>
            <div className="mt-2 text-lg font-bold text-darknavy">{stat}</div>
            <div
              className={`mt-3 h-1.5 w-12 rounded-full ${index === 0 ? "bg-skyblue/55" : index === 1 ? "bg-citron/55" : "bg-coralpink/40"}`}
            />
          </motion.div>
        ))}
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-darknavy/10">
        <div className="flex items-center justify-between bg-offwhite px-4 py-3">
          <div className="text-xs font-bold text-darknavy">{checklist ? "Payroll readiness" : title}</div>
          <div className="flex gap-3">
            <div className="h-2 w-12 rounded-full bg-darknavy/10" />
            <div className="h-2 w-16 rounded-full bg-darknavy/10" />
          </div>
        </div>
        {rows.map((row, index) => (
          <motion.div
            key={row}
            initial={prefersReducedMotion ? false : { opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.26, delay: prefersReducedMotion ? 0 : index * 0.06, ease: "easeOut" }}
            className="flex items-center gap-4 border-t border-darknavy/10 px-4 py-4"
          >
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] ${checklist && index < 3 ? "bg-emerald-100 text-emerald-700" : "bg-skyblue/15 text-sky-700"}`}
            >
              {checklist && index < 3 ? "✓" : "•"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[11px] font-semibold text-darknavy/80">{row}</div>
              <div className="mt-2 h-2 w-20 rounded-full bg-darknavy/10" />
            </div>
            <div className={`hidden h-6 w-14 rounded-full sm:block ${checklist && index === 3 ? "bg-citron/25" : "bg-skyblue/15"}`} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function AccountingDashboard() {
  return (
    <DashboardShell
      title="Accounting overview"
      subtitle="Connected financial records"
      stats={["₱1.28M", "₱642K", "₱486K"]}
      rows={["Sales invoice · INV-1048", "Supplier payment · PO-2081", "Bank reconciliation · Complete", "Inventory sync · Updated"]}
    />
  );
}
function PayrollDashboard() {
  return (
    <DashboardShell
      title="Current payroll"
      subtitle="October 1–15, 2026 · Ready to review"
      stats={["48", "₱1.24M", "₱982K"]}
      rows={["Employee data complete", "Time entries approved", "Statutory deductions checked", "Final approval pending"]}
      checklist
    />
  );
}
function CrmDashboard() {
  return (
    <DashboardShell
      title="Sales pipeline"
      subtitle="Customer activity and opportunities"
      stats={["126", "₱486K", "18"]}
      rows={["New opportunity · Acme Corp", "Proposal sent · Brightline", "Follow-up due · 3 customers", "Won this month · 18 deals"]}
    />
  );
}

function PreviewHighlight({
  className,
  icon: Icon,
  title,
  text,
}: Readonly<{
  className: string;
  icon: typeof Sparkles;
  title: string;
  text: string;
}>) {
  return (
    <div
      className={`absolute z-20 hidden items-center gap-3 rounded-xl border border-white/80 bg-white/90 p-3 text-left shadow-[0_12px_32px_rgba(33,39,56,0.14)] ring-1 ring-darknavy/10 backdrop-blur-md sm:flex ${className}`}
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-skyblue/10 text-sky-700">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <p className="text-xs font-bold text-darknavy">{title}</p>
        <p className="mt-0.5 text-[10px] text-darknavy/65">{text}</p>
      </div>
    </div>
  );
}
