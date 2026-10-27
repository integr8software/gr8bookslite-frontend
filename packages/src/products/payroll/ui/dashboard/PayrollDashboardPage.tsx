"use client";

import Link from "next/link";
import { ArrowRight, Building2, GitBranch, LayoutDashboard, Settings2, UsersRound, type LucideIcon } from "lucide-react";
import { TopbarProducts } from "@gr8books/frontend/platform/data/app-shell/TopbarProductData";
import { PayrollDashboardPreviewCards } from "@gr8books/frontend/products/payroll/data/dashboard/PayrollDashboardData";
import { usePayrollPreviewCompany } from "@gr8books/frontend/products/payroll/hooks/company-information/usePayrollPreviewCompany";
import { usePayrollDashboardSummary } from "@gr8books/frontend/products/payroll/hooks/dashboard/usePayrollDashboardSummary";
import { PayrollCompanyInformationHref, getPayrollSetupTabHref } from "@gr8books/frontend/products/payroll/constants/PayrollRoutes";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { joinClasses, moduleAccentClassNames } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

const payrollProduct = TopbarProducts.find((product) => product.key === "payroll");

export function PayrollDashboardPage() {
  const previewCompany = usePayrollPreviewCompany();
  const summary = usePayrollDashboardSummary();
  const widgets = [
    {
      title: "Company profile",
      value: summary ? `${summary.companyCompletion}%` : "—",
      supportingText: "Company information completed",
      href: PayrollCompanyInformationHref,
      icon: Building2,
      tone: "sky",
    },
    {
      title: "Payroll setup",
      value: summary ? `${summary.setupCompletion}%` : "—",
      supportingText: "Setup sections with mock entries",
      href: getPayrollSetupTabHref("organization"),
      icon: Settings2,
      tone: "citron",
    },
    {
      title: "Branches",
      value: summary ? String(summary.branchCount) : "—",
      supportingText: "In the mock payroll workspace",
      href: getPayrollSetupTabHref("organization"),
      icon: GitBranch,
      tone: "dark",
    },
    {
      title: "Payroll groups",
      value: summary ? String(summary.payrollGroupCount) : "—",
      supportingText: "Available for payroll setup",
      href: getPayrollSetupTabHref("organization"),
      icon: UsersRound,
      tone: "coral",
    },
  ] as const;

  return (
    <div className="mx-auto flex w-full max-w-[94rem] flex-col gap-4 text-darknavy">
      <section className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex min-h-7 items-center rounded bg-skyblue/15 px-2.5 text-xs font-semibold text-darknavy">
                Payroll dashboard
              </span>
              <span className="inline-flex min-h-7 items-center rounded bg-citron/25 px-2.5 text-xs font-semibold text-darknavy">
                Mock data
              </span>
            </div>
            <ModuleHeader
              titleAs="h1"
              title={previewCompany?.name || "Payroll Demo Company"}
              description={payrollProduct?.description || "Employee pay and benefits"}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={PayrollCompanyInformationHref} className={moduleHeaderActionClassNames.secondary}>
              <Building2 className="h-4 w-4" aria-hidden="true" />
              Company information
            </Link>
            <Link href={getPayrollSetupTabHref("organization")} className={moduleHeaderActionClassNames.secondary}>
              <Settings2 className="h-4 w-4" aria-hidden="true" />
              Payroll setup
            </Link>
          </div>
        </div>
      </section>

      <section aria-label="Payroll setup summary" className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {widgets.map((widget) => (
          <WidgetCard key={widget.title} {...widget} />
        ))}
      </section>

      <section className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <LayoutDashboard className="h-4 w-4 text-darknavy/55" aria-hidden="true" />
          <h2 className="text-base font-semibold text-darknavy">Setup modules</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {PayrollDashboardPreviewCards.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className={joinClasses(
                "group flex items-start justify-between gap-3 rounded-md border border-darknavy/10 bg-white p-4 transition focus-visible:outline-none focus-visible:ring-2",
                moduleAccentClassNames.hoverBorder,
                moduleAccentClassNames.hoverSoftBackground,
                moduleAccentClassNames.focusRing,
              )}
            >
              <div>
                <h3 className="text-sm font-semibold text-darknavy">{item.title}</h3>
                <p className="mt-1 text-sm text-darknavy/55">{item.detail}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-skyblue transition group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          ))}
        </div>
        <p className="mt-4 text-xs font-medium text-darknavy/55">Preview data is saved in this browser only.</p>
      </section>
    </div>
  );
}

function WidgetCard({
  title,
  value,
  supportingText,
  href,
  icon: Icon,
  tone,
}: {
  title: string;
  value: string;
  supportingText: string;
  href: string;
  icon: LucideIcon;
  tone: "sky" | "citron" | "dark" | "coral";
}) {
  const toneClassNames = {
    sky: "bg-skyblue/15 text-darknavy",
    citron: "bg-citron/25 text-darknavy",
    dark: "bg-darknavy/10 text-darknavy",
    coral: "bg-coralpink/15 text-coralpink",
  };

  return (
    <Link
      href={href}
      className={joinClasses(
        "rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm transition focus-visible:outline-none focus-visible:ring-2",
        moduleAccentClassNames.hoverBorder,
        moduleAccentClassNames.hoverSoftBackground,
        moduleAccentClassNames.focusRing,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className={joinClasses("flex h-10 w-10 items-center justify-center rounded-md", toneClassNames[tone])}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="rounded bg-darknavy/5 px-2 py-1 text-xs font-semibold text-darknavy/55">Preview</span>
      </div>
      <p className="mt-5 text-sm font-medium text-darknavy/55">{title}</p>
      <p className="mt-2 text-2xl font-semibold text-darknavy">{value}</p>
      <p className="mt-2 text-sm text-darknavy/55">{supportingText}</p>
    </Link>
  );
}
