import type { MainNavigationSection, MainSearchItem } from "@gr8books/frontend/platform/types/app-shell/MainLayoutDomainTypes";
import { flattenSections } from "@gr8books/frontend/platform/data/app-shell/main-layout/sidebar/SidebarUtils";
import {
  PayrollCompanyInformationHref,
  PayrollDashboardHref,
  PayrollEmployeeAddHref,
  PayrollEmployeeListHref,
  PayrollEmployeeRecordsHref,
  PayrollSetupHref,
  getPayrollSetupTabHref,
} from "@gr8books/frontend/products/payroll/constants/PayrollRoutes";
import { PayrollSetupTabs } from "@gr8books/frontend/products/payroll/constants/payroll-setup/PayrollSetupConstants";

const organizationTab = PayrollSetupTabs[0];
const payrollTabs = PayrollSetupTabs.filter((tab) =>
  ["policies", "payroll", "ledgers", "statutory", "banking", "signatories"].includes(tab.id),
);
const timekeepingTabs = PayrollSetupTabs.filter((tab) => ["attendance", "leave", "holidays"].includes(tab.id));
const setupTabIcons: Record<string, string> = {
  policies: "clipboardCheck",
  payroll: "calendar",
  attendance: "calendar",
  leave: "fileCheck",
  holidays: "calendar",
  ledgers: "journal",
  statutory: "fileCheck",
  banking: "bank",
  signatories: "fileSignature",
};

export const PayrollPreviewNavigationSections: MainNavigationSection[] = [
  {
    key: "payroll-dashboard-section",
    title: "Dashboard",
    href: PayrollDashboardHref,
    icon: "dashboard",
    accessKey: "dashboard",
    items: [
      {
        key: "payroll-preview-dashboard",
        label: "Dashboard",
        href: PayrollDashboardHref,
        accessKey: "dashboard",
        iconName: "dashboard",
      },
    ],
  },
  {
    key: "payroll-employee-management-section",
    title: "Employee Management",
    icon: "user",
    accessKey: "dashboard",
    items: [
      {
        key: "payroll-employee-list",
        label: "Employee List",
        href: PayrollEmployeeListHref,
        accessKey: "dashboard",
        iconName: "users",
      },
      {
        key: "payroll-employee-records",
        label: "201 File",
        href: PayrollEmployeeRecordsHref,
        accessKey: "dashboard",
        iconName: "fileCheck",
      },
    ],
  },
  {
    key: "payroll-company-setup-section",
    title: "Company Setup",
    icon: "company",
    accessKey: "dashboard",
    items: [
      {
        key: "payroll-company-information",
        label: "Company information",
        href: PayrollCompanyInformationHref,
        accessKey: "dashboard",
        iconName: "company",
      },
      {
        key: "payroll-organization",
        label: organizationTab.label,
        href: getPayrollSetupTabHref(organizationTab.id),
        accessKey: "dashboard",
        iconName: "branch",
      },
    ],
  },
  {
    key: "payroll-setup-section",
    title: "Payroll Setup",
    icon: "settings",
    accessKey: "dashboard",
    items: payrollTabs.map((tab) => ({
      key: `payroll-setup-${tab.id}`,
      label: tab.label,
      href: getPayrollSetupTabHref(tab.id),
      accessKey: "dashboard",
      iconName: setupTabIcons[tab.id],
    })),
  },
  {
    key: "payroll-timekeeping-section",
    title: "Timekeeping Setup",
    icon: "maintenance",
    accessKey: "dashboard",
    items: timekeepingTabs.map((tab) => ({
      key: `payroll-setup-${tab.id}`,
      label: tab.label,
      href: getPayrollSetupTabHref(tab.id),
      accessKey: "dashboard",
      iconName: setupTabIcons[tab.id],
    })),
  },
];

const PayrollPreviewSearchItems = flattenSections(PayrollPreviewNavigationSections);

export function getPayrollPreviewSearchResults(query: string, activeHref: string): MainSearchItem[] {
  const normalizedQuery = query.trim().toLowerCase();

  return PayrollPreviewSearchItems.filter(
    (item) => !normalizedQuery || [item.label, item.section, ...item.trail].join(" ").toLowerCase().includes(normalizedQuery),
  )
    .sort((first, second) => {
      const firstScore = getPayrollSearchScore(first, normalizedQuery, activeHref);
      const secondScore = getPayrollSearchScore(second, normalizedQuery, activeHref);
      return secondScore - firstScore || first.label.localeCompare(second.label);
    })
    .slice(0, normalizedQuery ? 12 : 8);
}

function getPayrollSearchScore(item: MainSearchItem, query: string, activeHref: string): number {
  const label = item.label.toLowerCase();
  return (
    (item.href === activeHref ? 100 : 0) +
    (query ? (label === query ? 80 : label.startsWith(query) ? 50 : label.includes(query) ? 25 : 0) : 0)
  );
}

export function getPayrollPreviewBreadcrumbs(href: string) {
  if (href === PayrollEmployeeAddHref || href.startsWith(`${PayrollEmployeeRecordsHref}/edit/`)) {
    return [
      { key: "payroll", label: "Payroll", href: PayrollDashboardHref },
      { key: "payroll-employee-list", label: "Employee List", href: PayrollEmployeeListHref },
      { key: "payroll-employee-maintenance", label: href === PayrollEmployeeAddHref ? "Add Employee" : "Edit Employee" },
    ];
  }
  if (href.startsWith(`${PayrollEmployeeRecordsHref}/view/`)) {
    return [
      { key: "payroll", label: "Payroll", href: PayrollDashboardHref },
      { key: "payroll-employee-list", label: "Employee List", href: PayrollEmployeeListHref },
      { key: "payroll-employee-file", label: "201 File" },
    ];
  }
  const activeItem = PayrollPreviewNavigationSections.flatMap((section) => section.items).find((item) => item.href === href);
  const current = activeItem
    ? { key: activeItem.key, label: activeItem.label }
    : href === PayrollCompanyInformationHref
      ? { key: "payroll-company-information", label: "Company information" }
      : href.startsWith(PayrollSetupHref)
        ? { key: "payroll-setup", label: "Payroll setup" }
        : { key: "payroll-dashboard", label: "Dashboard" };

  return [{ key: "payroll", label: "Payroll", href: PayrollDashboardHref }, current];
}
