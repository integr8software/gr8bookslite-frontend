"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { fetchModuleSettings } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";
import { ModuleSettingsQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsQueryKeys";
import { useCashAdvanceSettingsAccess } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceSettingsAccess";
import { CashAdvanceLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { CashAdvanceSettingsPanel } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/settings/CashAdvanceSettingsPanel";

/** Direct entry from the Cash Advance overview; renders the same panel as Module Settings. */
export function CashAdvanceSettingsPage() {
  const access = useCashAdvanceSettingsAccess();
  const searchParams = useSearchParams();
  const companyId = useAppStore((state) => state.activeCompanyId);
  const requestedBranch = Number(searchParams.get("branchUnitId"));
  const scopeQuery = useQuery({
    queryKey: ModuleSettingsQueryKeys.settings(companyId, null),
    queryFn: () => fetchModuleSettings(null),
    enabled: access.canManage,
  });

  return (
    <section className="module-settings-form grid min-h-0 min-w-0 gap-3 text-darknavy">
      <ModuleHeader
        variant="panel"
        title="Cash Advance Settings"
        titleAs="h1"
        description="Configure types, limits, controls, and settlement policies."
        actions={
          <Link href={CashAdvanceLink} className={moduleHeaderActionClassNames.secondary}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Cash Advance
          </Link>
        }
      />
      <main className="min-w-0 space-y-3 rounded-lg border border-darknavy/10 bg-white p-3 sm:p-4">
        {access.isLoading ? (
          <div className="p-6">Loading Cash Advance settings...</div>
        ) : !access.canManage ? (
          <div className="p-6">You do not have permission to manage Cash Advance Settings.</div>
        ) : scopeQuery.isPending ? (
          <div className="p-6">Loading Cash Advance settings...</div>
        ) : scopeQuery.error ? (
          <div className="p-6" role="alert">
            {getApiErrorMessage(scopeQuery.error, "Could not load branches.")}
          </div>
        ) : (
          <>
            {scopeQuery.data.branches.length === 0 && (
              <p className="text-sm text-darknavy/60">No branches are set up. These Cash Advance settings apply to the whole company.</p>
            )}
            <CashAdvanceSettingsPanel
              showTitle={false}
              branches={scopeQuery.data.branches}
              initialBranchUnitId={Number.isSafeInteger(requestedBranch) && requestedBranch > 0 ? requestedBranch : null}
              initialTab={searchParams.get("tab")}
            />
          </>
        )}
      </main>
    </section>
  );
}
