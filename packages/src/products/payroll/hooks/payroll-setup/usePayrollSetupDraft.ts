"use client";

import { useContext } from "react";
import { PayrollSetupDraftContext } from "@gr8books/frontend/products/payroll/hooks/payroll-setup/PayrollSetupDraftContext";

export function usePayrollSetupDraft() {
  const draft = useContext(PayrollSetupDraftContext);
  if (!draft) {
    throw new Error("Payroll setup must be rendered inside PayrollSetupDraftProvider.");
  }
  return draft;
}
