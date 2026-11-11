import type { MainCompany } from "@gr8books/frontend/platform/types/app-shell/MainLayoutDomainTypes";

export type TopbarProductKey = "accounting" | "crm" | "payroll";

export type TopbarProduct = {
  key: TopbarProductKey;
  label: string;
  description: string;
};

export const TopbarProducts: TopbarProduct[] = [
  {
    key: "accounting",
    label: "Accounting",
    description: "Books and financial workflows",
  },
  {
    key: "crm",
    label: "CRM",
    description: "Customer relationships",
  },
  {
    key: "payroll",
    label: "Payroll",
    description: "Employee pay and benefits",
  },
];

const TopbarProductMockCompanies: Record<Exclude<TopbarProductKey, "accounting">, MainCompany[]> = {
  crm: [
    {
      id: "mock-crm-company-1",
      name: "CRM Demo Company",
      status: "Mock data",
      isSwitchable: false,
      businessKind: "CRM preview",
      helperText: "Available when CRM is connected",
    },
  ],
  payroll: [
    {
      id: "mock-payroll-company-1",
      name: "Payroll Demo Company",
      status: "Mock data",
      isSwitchable: false,
      businessKind: "Payroll preview",
      helperText: "Open the Payroll dashboard preview",
    },
  ],
};

export function getTopbarCompaniesForProduct(productKey: TopbarProductKey, availableCompanies: MainCompany[]) {
  if (productKey === "accounting" || productKey === "crm") {
    return availableCompanies.length > 0 ? availableCompanies : TopbarProductMockCompanies.crm;
  }

  return availableCompanies.length > 0 ? availableCompanies : TopbarProductMockCompanies[productKey];
}
