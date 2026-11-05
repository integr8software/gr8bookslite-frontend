import type { ReactNode } from "react";
import { AppShell } from "@gr8books/frontend/platform/ui/app-shell/AppShell";

export default function PayrollLayout({ children }: { children: ReactNode }) {
  return <AppShell className="books-ui payroll-ui">{children}</AppShell>;
}
