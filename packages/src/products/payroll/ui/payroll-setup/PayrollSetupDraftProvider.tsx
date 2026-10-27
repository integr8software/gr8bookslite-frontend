"use client";

import type { ReactNode } from "react";
import { PayrollSetupDraftContext } from "@gr8books/frontend/products/payroll/hooks/payroll-setup/PayrollSetupDraftContext";
import { usePayrollSetupPage } from "@gr8books/frontend/products/payroll/hooks/payroll-setup/usePayrollSetupPage";

export function PayrollSetupDraftProvider({ children }: { children: ReactNode }) {
  const draft = usePayrollSetupPage();
  return <PayrollSetupDraftContext.Provider value={draft}>{children}</PayrollSetupDraftContext.Provider>;
}
