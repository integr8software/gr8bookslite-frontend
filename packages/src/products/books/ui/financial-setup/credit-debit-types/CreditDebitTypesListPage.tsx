"use client";

import { ArrowDownLeft, ArrowUpRight, CheckCircle2, Files, Plus, ReceiptText, Search, Upload } from "lucide-react";
import { CreditDebitTypesTitle, CreditDebitTypesStorageKey, CreditDebitTypesExportColumns, CreditDebitMemoKindOptions, CreditDebitTypesStatusOptions } from "@gr8books/frontend/products/books/constants/financial-setup/credit-debit-types/CreditDebitTypesConstants";
import { useCreditDebitTypesListPage } from "@gr8books/frontend/products/books/hooks/financial-setup/credit-debit-types/useCreditDebitTypesListPage";
import { CreditDebitTypesImportDialog } from "@gr8books/frontend/products/books/ui/financial-setup/credit-debit-types/CreditDebitTypesImportDialog";
import { ModuleImportHistory } from "@gr8books/frontend/products/books/ui/import-history/ModuleImportHistory";
import { CreditDebitTypesDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/credit-debit-types/CreditDebitTypesDrawer";
import { CreditDebitTypesTableRow } from "@gr8books/frontend/products/books/ui/financial-setup/credit-debit-types/CreditDebitTypesTableRow";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ModuleTableColumnVisibilityButton, ModuleTableExportButton, ModuleTableFilterSelect, ModuleTableResetButton, ModuleTableSearch, ModuleTableToolbar } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

export function CreditDebitTypesListPage() {
  const page = useCreditDebitTypesListPage();
  return <section className="grid gap-3">
    <ModuleHeader variant="panel" titleAs="h1" title={CreditDebitTypesTitle} description="Maintain credit and debit memo types, their purposes, and default accounts." eyebrow={<><ReceiptText className="h-3.5 w-3.5" aria-hidden="true" />Accounting master data</>} actionsClassName="w-full justify-start sm:ml-auto sm:w-auto sm:justify-end sm:self-start" actions={<>
      {page.permissions.canImport ? <button type="button" data-spotlight-id="maintenance-import-records" className={moduleHeaderActionClassNames.secondary} onClick={() => page.setIsImportOpen(true)}><Upload className="h-4 w-4" aria-hidden="true" />Import</button> : null}
      {page.permissions.canCreate ? <button type="button" className={moduleHeaderActionClassNames.primary} onClick={() => page.setDrawer({ mode: "add" })}><Plus className="h-4 w-4" aria-hidden="true" />Add Memo Type</button> : null}
    </>} />
    <ModuleStatisticCards compact className="!gap-3" isLoading={page.isLoading} items={[
      { label: "Total Types", value: page.statistics.total, helper: "Credit and debit memo types", icon: Files, tone: "violet" },
      { label: "Credit Types", value: page.statistics.credit, helper: "Customer credits and adjustments", icon: ArrowDownLeft, tone: "blue" },
      { label: "Debit Types", value: page.statistics.debit, helper: "Additional customer charges", icon: ArrowUpRight, tone: "cyan" },
      { label: "Active Types", value: page.statistics.active, helper: "Available memo types", icon: CheckCircle2, tone: "emerald" },
    ]} />
    {page.error ? <div role="alert" className="rounded-lg border border-coralpink/30 bg-white p-4 text-sm text-darknavy">Could not load memo types. {page.error.message} <button type="button" className="font-semibold underline" onClick={page.refresh}>Try again</button></div> : null}
    <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <ModuleTable density="compact" variant="embedded" table={page.table} tableTitle="Credit & Debit Memo Types" minWidthClassName="min-w-0" useColumnSizing fitColumnsToContainer maxHeightClassName="" scrollContainerClassName="overflow-x-auto" paginationStorageKey={CreditDebitTypesStorageKey} isLoading={page.isLoading} isSyncing={page.isRefreshing} lastSyncedAt={page.lastSyncedAt} emptyTitle={page.error ? "Memo Types Unavailable" : "No Memo Types Found"} emptyDescription={page.error ? "Retry loading the records." : "Adjust the filters or add a memo type."} emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />} toolbar={
        <ModuleTableToolbar className="min-w-0 !grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!p-3">
          <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(13rem,1fr)_minmax(8rem,0.5fr)_minmax(8rem,0.5fr)_auto]">
            <ModuleTableSearch label="Search memo types" placeholder="Search memo types" value={page.query} onChange={page.setQuery} />
            <ModuleTableFilterSelect label="Memo Category" value={page.memoKind} onChange={page.setMemoKind} options={[{ label: "All Memo Types", value: "" }, ...CreditDebitMemoKindOptions.map(kind => ({ label: `${kind} Memo`, value: kind }))]} />
            <ModuleTableFilterSelect label="Status" value={page.status} onChange={page.setStatus} options={[{ label: "All Status", value: "" }, ...CreditDebitTypesStatusOptions.map(status => ({ label: status, value: status }))]} />
            <div className="grid w-full grid-cols-3 gap-2 sm:w-[10.75rem] sm:self-end">
              <ModuleTableColumnVisibilityButton table={page.table} />
              {page.permissions.canExport ? <ModuleTableExportButton allRows={page.records} filteredRows={page.filteredRecords} columns={CreditDebitTypesExportColumns} fileName="credit-debit-types" title={CreditDebitTypesTitle} isFiltered={Boolean(page.query.trim() || page.memoKind || page.status)} table={page.table} /> : <span />}
              <ModuleTableResetButton className="px-2" isRefreshing={page.isRefreshing} onClick={page.refresh}><span className="sr-only">Refresh</span></ModuleTableResetButton>
            </div>
          </div>
        </ModuleTableToolbar>
      } renderRow={row => <CreditDebitTypesTableRow key={row.id} row={row} permissions={page.permissions} onEdit={record => page.setDrawer({ mode: "edit", record })} onView={record => page.setDrawer({ mode: "view", record })} onToggleStatus={page.setPendingStatus} />} />
    </div>
    <ModuleImportHistory moduleKey="credit-debit-type" />
    {page.permissions.canImport ? <CreditDebitTypesImportDialog existingRecords={page.records} isOpen={page.isImportOpen} onClose={() => page.setIsImportOpen(false)} onImport={page.importCreditDebitTypes} /> : null}
    {page.drawer && <CreditDebitTypesDrawer key={`${page.drawer.mode}-${page.drawer.record?.id ?? "new"}`} drawer={page.drawer} records={page.records} isSaving={page.saveMutation.isPending} onClose={() => page.setDrawer(null)} onSave={values => page.saveMutation.mutate({ values, id: page.drawer?.record?.id })} />}
    <AppDialog isOpen={Boolean(page.pendingStatus)} isPending={page.statusMutation.isPending} title={page.pendingStatus?.status === "Active" ? "Deactivate memo type?" : "Activate memo type?"} description={`${page.pendingStatus?.name ?? "This memo type"} will ${page.pendingStatus?.status === "Active" ? "be marked inactive. Its details will be preserved." : "be available again."}`} confirmLabel={page.pendingStatus?.status === "Active" ? "Deactivate" : "Activate"} tone={page.pendingStatus?.status === "Active" ? "deactivate" : "activate"} onCancel={() => page.setPendingStatus(null)} onConfirm={() => { if (page.pendingStatus) page.statusMutation.mutate(page.pendingStatus); }} />
  </section>;
}
