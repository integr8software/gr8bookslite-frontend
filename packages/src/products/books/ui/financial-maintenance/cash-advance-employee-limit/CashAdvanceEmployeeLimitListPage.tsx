"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, CirclePause, Users } from "lucide-react";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useCashAdvanceMaintenanceAccess } from "@gr8books/frontend/products/books/hooks/financial-maintenance/useCashAdvanceMaintenanceAccess";
import { fetchEmployeeCashAdvanceLimits, saveEmployeeCashAdvanceLimit, type EmployeeCashAdvanceLimit } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitApi";
import { PartyManagementQueryKeys } from "@gr8books/frontend/products/books/services/party-management/PartyManagementQueryKeys";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { EmployeeCashAdvanceLimitsTable } from "@gr8books/frontend/products/books/ui/financial-maintenance/cash-advance-employee-limit/EmployeeCashAdvanceLimitsTable";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";

/** `embedded` renders inside the Module Settings "Limits" tab: compact header, no page title or statistic cards. */
export function CashAdvanceEmployeeLimitListPage({ embedded = false }: { embedded?: boolean } = {}) {
  const access = useCashAdvanceMaintenanceAccess();
  const queryClient = useQueryClient();
  const [employees, setEmployees] = useState<EmployeeCashAdvanceLimit[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchedAt, setFetchedAt] = useState<number | null>(null);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      setEmployees(await fetchEmployeeCashAdvanceLimits());
      setFetchedAt(Date.now());
      setError("");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Could not load employee Cash Advance limits.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (access.isLoading || !access.canView) return;
    void refresh();
  }, [access.canView, access.isLoading, refresh]);

  async function updateEmployee(row: EmployeeCashAdvanceLimit, limit: number | null) {
    if (!access.canEdit) return false;
    try {
      const saved = await saveEmployeeCashAdvanceLimit(row.id, limit);
      setEmployees((current) => current.map((item) => (item.id === saved.id ? saved : item)));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: PartyManagementQueryKeys.all() }),
        queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all }),
      ]);
      toast.success(`${row.name}'s Cash Advance limit saved.`);
      return true;
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not save employee limit.");
      return false;
    }
  }

  if (access.isLoading) return <div className="p-6">Loading Employee Cash Advance Limit maintenance...</div>;
  if (!access.canView) return <div className="p-6">You do not have permission to view employee Cash Advance limits.</div>;

  return (
    <section className="module-settings-form grid min-w-0 gap-3 text-darknavy">
      {embedded ? (
        <div className="min-w-0">
          <h3 className="font-semibold">Employee Cash Advance Limits</h3>
          <p className="text-sm text-darknavy/60">Company-wide limits for active employees. Used when the limit source is Employee.</p>
        </div>
      ) : (
        <>
          <ModuleHeader variant="panel" titleAs="h1" title="Employee Cash Advance Limit" description="Maintain company-wide Cash Advance limits for active employees." eyebrow="Financial Maintenance" />
          <ModuleStatisticCards compact className="!gap-3 xl:grid-cols-3" isLoading={loading} items={[
            { icon: Users, label: "Employees", value: employees.length, summary: "Active employee records" },
            { icon: CheckCircle2, label: "Limits Set", value: employees.filter((item) => item.limit !== null).length, summary: "Includes zero limits" },
            { icon: CirclePause, label: "No Limit Set", value: employees.filter((item) => item.limit === null).length, summary: "Uses the selected fallback policy" },
          ]} />
        </>
      )}
      {error && <p role="alert" className="rounded-lg border border-coralpink/30 bg-white p-4 text-sm">{error}</p>}
      <div className={embedded ? "min-w-0" : "min-w-0 rounded-lg border border-darknavy/10 bg-white p-3 shadow-sm sm:p-5"}>
        <EmployeeCashAdvanceLimitsTable employees={employees} canEdit={access.canEdit} isRefreshing={refreshing || loading} lastFetchedAt={fetchedAt} onRefresh={() => void refresh()} onSave={updateEmployee} />
      </div>
    </section>
  );
}
