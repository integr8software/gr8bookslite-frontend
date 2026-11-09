import {
  PayrollCompanyInformationHref,
  PayrollEmployeeRecordsHref,
  getPayrollSetupTabHref,
} from "@gr8books/frontend/products/payroll/constants/PayrollRoutes";

export const PayrollDashboardPreviewCards = [
  { title: "Company information", detail: "Legal identity, government IDs, address, and contacts.", href: PayrollCompanyInformationHref },
  {
    title: "Payroll setup",
    detail: "Organization, pay calendar, shifts, holidays, and ledger types.",
    href: getPayrollSetupTabHref("organization"),
  },
  {
    title: "Employee 201 File",
    detail: "Fictitious employee master file with linked, effective-dated and historical records.",
    href: PayrollEmployeeRecordsHref,
  },
];
