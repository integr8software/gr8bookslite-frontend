import type { ReactNode } from "react";
import { PayrollSetupDraftProvider } from "@gr8books/frontend/products/payroll/ui/payroll-setup/PayrollSetupDraftProvider";

export default function PayrollModulesLayout({ children }: { children: ReactNode }) {
  return <PayrollSetupDraftProvider>{children}</PayrollSetupDraftProvider>;
}
