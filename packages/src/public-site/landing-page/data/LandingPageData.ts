import type { LandingPageFeature, LandingPageHighlight, LandingPageModule } from "@gr8books/frontend/public-site/landing-page/types/LandingPageTypes";

export const FeatureCards = [
  {
    icon: "teams",
    title: "Connected data",
    text: "Keep accounting, payroll, and customer records connected in one workspace.",
    bullets: ["One source of truth", "Less duplicate data entry"],
  },
  {
    icon: "approvals",
    title: "Automated workflows",
    text: "Move information from customer activity to transactions, approvals, and reports.",
    bullets: ["Repeatable processes", "Faster handoffs"],
  },
  {
    icon: "reports",
    title: "Actionable insights",
    text: "Turn activity across the business into reports your team can act on.",
    bullets: ["Cross-platform visibility", "Clear business reports"],
  },
  {
    icon: "approvals",
    title: "Team control",
    text: "Give accounting, HR, sales, and management the right access and visibility.",
    bullets: ["Role-based access", "Traceable activity history"],
  },
] as const satisfies readonly LandingPageFeature[];

export const LandingPageBenefits = [
  "Accounting and inventory in one operating view",
  "Approvals, audit trails, and role-based workspace control",
  "Reports that stay connected to day-to-day transactions",
] as const;

export const LandingPageModules = [
  {
    icon: "accounting",
    label: "Accounting",
    text: "Clean ledgers, vouchers, journals, and connected financial records.",
  },
  {
    icon: "inventory",
    label: "Inventory",
    text: "Track items, warehouses, receiving, releasing, and stock movement.",
  },
  {
    icon: "sales",
    label: "Sales",
    text: "Manage customer transactions from documents to posting workflows.",
  },
  {
    icon: "purchasing",
    label: "Purchasing",
    text: "Control requests, orders, supplier documents, and approvals.",
  },
  {
    icon: "approvals",
    label: "Approvals",
    text: "Route work through accountable reviews with audit-ready actions.",
  },
  {
    icon: "reports",
    label: "Reports",
    text: "Turn daily activity into practical financial and operational insight.",
  },
] as const satisfies readonly LandingPageModule[];

export const LandingPageHighlights = [
  {
    icon: "inventory",
    title: "Inventory-aware books",
    text: "Stock movement, receiving, delivery, and valuation stay close to the financial records.",
  },
  {
    icon: "approvals",
    title: "Controlled operations",
    text: "Users, branches, approvals, and audit trails help keep work accountable as the company grows.",
  },
  {
    icon: "teams",
    title: "Built for teams",
    text: "One SaaS workspace for companies that need practical accounting workflows without scattered files.",
  },
] as const satisfies readonly LandingPageHighlight[];
