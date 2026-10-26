import { createContext } from "react";
import type { usePayrollSetupPage } from "@gr8books/payroll/hooks/payroll-setup/usePayrollSetupPage";

export const PayrollSetupDraftContext = createContext<ReturnType<typeof usePayrollSetupPage> | null>(null);
