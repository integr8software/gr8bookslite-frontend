"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, CirclePause, Users } from "lucide-react";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useCashAdvanceSettingsAccess } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceSettingsAccess";
import { useEmployeeCashAdvanceLimitEditing } from "@gr8books/frontend/products/books/hooks/financial-maintenance/cash-advance-employee-limit/useEmployeeCashAdvanceLimitEditing";
import {
  fetchEmployeeCashAdvanceLimits,
  saveEmployeeCashAdvanceLimit,
  type EmployeeCashAdvanceLimit,
} from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitApi";
import { PartyManagementQueryKeys } from "@gr8books/frontend/products/books/services/party-management/PartyManagementQueryKeys";
import { fetchPartyManagementRecord } from "@gr8books/frontend/products/books/services/party-management/PartyManagementApi";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { EmployeeCashAdvanceLimitsTable } from "@gr8books/frontend/products/books/ui/financial-maintenance/cash-advance-employee-limit/EmployeeCashAdvanceLimitsTable";
import { CashAdvanceEmployeeLimitHeader } from "@gr8books/frontend/products/books/ui/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitHeader";
import { CashAdvanceEmployeeLimitImportDialog } from "@gr8books/frontend/products/books/ui/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitImportDialog";
import type { EmployeeLimitImport } from "@gr8books/frontend/products/books/types/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitTypes";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

/** `embedded` renders inside the Module Settings "Limits" tab: compact header, no page title or statistic cards. */
export function CashAdvanceEmployeeLimitListPage({ embedded = false }: { embedded?: boolean } = {}) {
  // Employee limits are Cash Advance settings: the backend requires CA_SETTINGS:update to read and save them.
  const access = useCashAdvanceSettingsAccess();
  const queryClient = useQueryClient();
  const partyStore = usePartyManagementStore();
  const [employees, setEmployees] = useState<EmployeeCashAdvanceLimit[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchedAt, setFetchedAt] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isAddEmployeeOpen, setIsAddEmployeeOpen] = useState(false);
  const [editEmployee, setEditEmployee] = useState<PartyInformationRecord | null>(null);
  // Limits are edited inline in the table; CashAdvanceEmployeeLimitDrawer is kept but no longer opened from this list.
  const editing = useEmployeeCashAdvanceLimitEditing({ employees, onSaved: applySavedLimits });

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      setEmployees(await fetchEmployeeCashAdvanceLimits());
      setFetchedAt(Date.now());
      setError("");
    } catch (cause) {
      const message = getApiErrorMessage(cause, "Could not load employee Cash Advance limits.");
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

  async function applySavedLimits(saved: EmployeeCashAdvanceLimit[]) {
    const savedById = new Map(saved.map((employee) => [employee.id, employee]));
    setEmployees((current) => current.map((item) => savedById.get(item.id) ?? item));
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: PartyManagementQueryKeys.all() }),
      queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all }),
    ]);
    toast.success(saved.length === 1 ? `${saved[0].name}'s Cash Advance limit saved.` : `${saved.length} employee limits saved.`);
  }

  /** Returns true when every checked employee saved, so the Set Limit dialog can close. */
  async function applyLimitToSelected(limit: number | null) {
    if (!access.canEdit) return false;
    const { failed } = await editing.applyLimitToSelected(limit);
    if (failed.length > 0) {
      toast.error(`${failed.length} could not be saved. ${failed[0].employee.name}: ${failed[0].message}`);
      return false;
    }
    editing.clearSelection();
    return true;
  }

  async function importLimits(rows: EmployeeLimitImport[]) {
    if (!access.canEdit) return;
    let imported = 0;
    try {
      for (const row of rows) {
        await saveEmployeeCashAdvanceLimit(row.employee.id, row.limit);
        imported += 1;
      }
      toast.success(`${rows.length} employee limits imported.`);
    } catch (cause) {
      throw new Error(
        `${imported} of ${rows.length} employee limits imported. ${getApiErrorMessage(cause, "Import stopped.")}`,
      );
    } finally {
      await refresh();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: PartyManagementQueryKeys.all() }),
        queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all }),
      ]);
    }
  }

  async function openEditEmployee(employee: EmployeeCashAdvanceLimit) {
    if (!partyStore.permissions.canUpdate) return;
    try {
      setEditEmployee(await fetchPartyManagementRecord(employee.id));
    } catch (cause) {
      toast.error(getApiErrorMessage(cause, "Could not load this employee."));
    }
  }

  if (!access.isLoading && !access.canView) {
    return <div className="p-6">You do not have permission to view employee Cash Advance limits.</div>;
  }

  return (
    <section className="module-settings-form grid min-w-0 gap-3 text-darknavy">
      <CashAdvanceEmployeeLimitHeader
        embedded={embedded}
        canEdit={access.canEdit}
        canAdd={access.canEdit && !partyStore.isLoading && partyStore.permissions.canCreate}
        onAdd={() => setIsAddEmployeeOpen(true)}
        onImport={() => setIsImportOpen(true)}
        isSyncing={refreshing && !loading}
        lastSyncedAt={fetchedAt}
      />
      {!embedded && (
        <>
          <ModuleStatisticCards
            compact
            className="!gap-3 xl:grid-cols-3"
            isLoading={loading || access.isLoading}
            items={[
              { icon: Users, label: "Employees", value: employees.length, summary: "Active employee records" },
              {
                icon: CheckCircle2,
                label: "Limits Set",
                value: employees.filter((item) => item.limit !== null).length,
                summary: "Includes zero limits",
              },
              {
                icon: CirclePause,
                label: "No Limit Set",
                value: employees.filter((item) => item.limit === null).length,
                summary: "Uses the selected fallback policy",
              },
            ]}
          />
        </>
      )}
      {error && (
        <p role="alert" className="rounded-lg border border-coralpink/30 bg-white p-4 text-sm">
          {error}
        </p>
      )}
      <div className={embedded ? "min-w-0" : "min-w-0 rounded-lg border border-darknavy/10 bg-white p-3 shadow-sm sm:p-5"}>
        <EmployeeCashAdvanceLimitsTable
          employees={employees}
          canEdit={access.canEdit}
          canEditEmployee={!partyStore.isLoading && partyStore.permissions.canUpdate}
          showHeading={!embedded}
          isLoading={loading || access.isLoading}
          isRefreshing={refreshing && !loading}
          lastFetchedAt={fetchedAt}
          editing={editing}
          onRefresh={() => void refresh()}
          onApplyLimit={applyLimitToSelected}
          onEditEmployee={(employee) => void openEditEmployee(employee)}
        />
      </div>
      {isAddEmployeeOpen && (
        <PartyManagementDrawer
          isOpen
          isPending={partyStore.isMutating}
          records={partyStore.records}
          suggestedPartyType="Employee"
          title="Add Employee"
          description="Create an employee Party record, then set their Cash Advance limit here."
          onAddRecord={partyStore.addRecord}
          onClose={() => setIsAddEmployeeOpen(false)}
          onCreateParty={() => void refresh()}
        />
      )}
      {editEmployee && (
        <PartyManagementDrawer
          key={editEmployee.id}
          isOpen
          isPending={partyStore.isMutating}
          editRecord={editEmployee}
          records={partyStore.records}
          title="Edit Employee"
          description="Update this employee's Party Management details."
          onAddRecord={partyStore.addRecord}
          onUpdateRecord={partyStore.updateRecord}
          onClose={() => setEditEmployee(null)}
          onCreateParty={() => {}}
          onUpdateParty={() => void refresh()}
        />
      )}
      {access.canEdit && isImportOpen && (
        <CashAdvanceEmployeeLimitImportDialog employees={employees} isOpen onClose={() => setIsImportOpen(false)} onImport={importLimits} />
      )}
    </section>
  );
}
