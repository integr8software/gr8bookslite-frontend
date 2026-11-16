import type {
  MainDashboardWidget,
  MainSubscriptionOption,
} from "@gr8books/frontend/platform/types/app-shell/MainLayoutDomainTypes";

export const MainLayoutSubscriptionPlans: MainSubscriptionOption[] = [
  {
    id: "ACCOUNTING",
    label: "Accounting",
    description:
      "Accounting workflows with reports, cash, payable, sales, and journals.",
    enabledProductKeys: ["core", "accounting"],
  },
  {
    id: "INVENTORY",
    label: "Inventory",
    description:
      "Inventory workflows with items, warehouses, stock movement, and reports.",
    enabledProductKeys: ["core", "inventory"],
  },
  {
    id: "ACCOUNTING_INVENTORY",
    label: "Accounting + Inventory",
    description:
      "Accounting and inventory modules enabled for full company operations.",
    enabledProductKeys: ["core", "accounting", "inventory"],
  },
];

export const MainLayoutDefaultSubscription = MainLayoutSubscriptionPlans[2];

export const MainDashboardWidgets: MainDashboardWidget[] = [
  {
    id: "dashboard-widget-001",
    title: "Open approvals",
    value: "14",
    supportingText: "Across all active workflows",
    tone: "coral",
  },
  {
    id: "dashboard-widget-002",
    title: "Shared dashboards",
    value: "6",
    supportingText: "Available to your role",
    tone: "sky",
  },
  {
    id: "dashboard-widget-003",
    title: "Company package",
    value: MainLayoutDefaultSubscription.label,
    supportingText: "Single backend subscription package",
    tone: "citron",
  },
  {
    id: "dashboard-widget-004",
    title: "Saved views",
    value: "21",
    supportingText: "Personal and team views",
    tone: "dark",
  },
];
