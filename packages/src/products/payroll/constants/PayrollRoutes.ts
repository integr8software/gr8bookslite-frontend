import { PayrollSetupTabs } from "@gr8books/frontend/products/payroll/constants/payroll-setup/PayrollSetupConstants";
import type { PayrollSetupTab } from "@gr8books/frontend/products/payroll/types/payroll-setup/PayrollSetupTypes";

export const PayrollDashboardHref = "/payroll/dashboard";
export const PayrollCompanyInformationHref = "/payroll/company-setup/company-information";
export const PayrollSetupHref = "/payroll/payroll-setup";
export const PayrollEmployeeRecordsHref = "/payroll/employee-management/employee-records";
export const PayrollEmployeeListHref = "/payroll/employee-management/employees";
export const PayrollEmployeeAddHref = `${PayrollEmployeeRecordsHref}/add`;

export function getPayrollEmployeeEditHref(id: string) {
  return `${PayrollEmployeeRecordsHref}/edit/${encodeURIComponent(id)}`;
}

export function getPayrollEmployeeViewHref(id: string) {
  return `${PayrollEmployeeRecordsHref}/view/${encodeURIComponent(id)}`;
}

const PayrollSetupPaths: Record<PayrollSetupTab, string> = {
  organization: "/payroll/company-setup/organization",
  policies: `${PayrollSetupHref}/payroll-timekeeping-rules`,
  payroll: `${PayrollSetupHref}/payroll-calendar`,
  attendance: "/payroll/timekeeping-setup/schedules-shifts",
  leave: "/payroll/timekeeping-setup/leave-types",
  holidays: "/payroll/timekeeping-setup/holidays",
  ledgers: `${PayrollSetupHref}/ledger-types`,
  statutory: `${PayrollSetupHref}/statutory-references`,
  banking: `${PayrollSetupHref}/bank-payments`,
  signatories: `${PayrollSetupHref}/signatories`,
};

export function getPayrollSetupTabHref(tab: PayrollSetupTab) {
  return PayrollSetupPaths[tab];
}

export function getPayrollSetupTab(value: string | null): PayrollSetupTab {
  return PayrollSetupTabs.find((tab) => tab.id === value)?.id ?? "organization";
}
