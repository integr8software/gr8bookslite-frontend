"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  AccountingSetupHref,
  isAccountingSetupHref,
  useAccountingSetupStatus,
} from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupStatus";

/** Books needs a finished Chart of Accounts setup; until then Accounting Setup is the only page users can open. */
export function AccountingSetupGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data } = useAccountingSetupStatus();
  const blocked = data !== undefined && data.status !== "COMPLETE" && !isAccountingSetupHref(pathname);

  useEffect(() => {
    if (blocked && data.canSetUp) router.replace(AccountingSetupHref);
  }, [blocked, data?.canSetUp, router]);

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

  return blocked ? null : children;
}
