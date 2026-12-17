"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  AccountingSetupQueryKeys,
  fetchAccountingSetupStatus,
} from "@gr8books/frontend/products/books/services/accounting-setup/AccountingSetupApi";

export const AccountingSetupHref = "/books/accounting-setup";

/** Until accounting setup is complete, the setup page is the only Books page a company can open. */
export function isAccountingSetupHref(href: string) {
  return href === AccountingSetupHref || href.startsWith(`${AccountingSetupHref}/`);
}

export function useAccountingSetupStatus(enabled = true) {
  const companyId = useAppStore((state) => state.activeCompanyId);

  return useQuery({
    queryKey: AccountingSetupQueryKeys.status(companyId),
    queryFn: fetchAccountingSetupStatus,
    enabled: enabled && companyId !== null,
    staleTime: 5 * 60 * 1000,
  });
}

/** True while the active company's accounting setup is unfinished or still loading; the Books sidebar stays hidden then. */
export function useAccountingSetupPending(enabled = true) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const { data, isPending } = useAccountingSetupStatus(enabled);
  // Loading counts as unfinished so the sidebar never flashes before the status arrives; a failed load shows it.
  return enabled && companyId !== null && (isPending || (data !== undefined && data.status !== "COMPLETE"));
}
