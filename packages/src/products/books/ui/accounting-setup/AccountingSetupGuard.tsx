"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  AccountingSetupHref,
  isAccountingSetupHref,
  useAccountingSetupStatus,
} from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupStatus";
import { DashboardHref } from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import { AccountingSetupLoading } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupLoading";

/** Books needs a finished Chart of Accounts setup; until then Accounting Setup is the only page users can open. */
export function AccountingSetupGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const companyId = useAppStore((state) => state.activeCompanyId);
  const { data, isPending } = useAccountingSetupStatus();
  const onSetupPage = isAccountingSetupHref(pathname);
  const blocked = data !== undefined && data.status !== "COMPLETE" && !onSetupPage;
  // A finished setup is never opened again (decision 2026-12-16): its page sends users to the dashboard.
  const setupDone = data?.status === "COMPLETE" && onSetupPage;

  useEffect(() => {
    if (blocked && data.canSetUp) router.replace(AccountingSetupHref);
    else if (setupDone) router.replace(DashboardHref);
  }, [blocked, setupDone, data?.canSetUp, router]);

  if (blocked && !data.canSetUp) {
    return (
      <div className="m-6 rounded-lg border border-darknavy/15 bg-white p-6 text-darknavy">
        <h1 className="text-lg font-semibold">Accounting setup is not finished</h1>
        <p className="mt-2 text-sm text-darknavy/70">
          Your administrator has not finished accounting setup yet. Books opens once the Chart of Accounts and its default accounts are set.
        </p>
      </div>
    );
  }

  // While the status loads or the redirect runs, one placeholder shows: never the other page, never a blank screen.
  // Without an active company there is no status to wait for, and the setup page shows its own placeholder.
  if (blocked || setupDone || (companyId !== null && isPending && !onSetupPage)) return <AccountingSetupLoading />;
  return children;
}
