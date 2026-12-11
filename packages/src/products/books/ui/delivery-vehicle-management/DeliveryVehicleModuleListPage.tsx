"use client";

import { ModuleImportHistory } from "@gr8books/frontend/products/books/ui/import-history/ModuleImportHistory";

import { useState } from "react";
import type {
  DeliveryVehicleModuleListPageProps,
  DeliveryVehicleModuleListViewProps,
  DeliveryVehicleModuleRecord,
} from "@gr8books/frontend/products/books/types/delivery-vehicle-management/DeliveryVehicleModuleTypes";
import { useDeliveryVehicleModuleListPage } from "@gr8books/frontend/products/books/hooks/delivery-vehicle-management/useDeliveryVehicleModuleListPage";
import { DeliveryVehicleModuleHeader } from "@gr8books/frontend/products/books/ui/delivery-vehicle-management/DeliveryVehicleModuleHeader";
import { DeliveryVehicleModuleImportDialog } from "@gr8books/frontend/products/books/ui/delivery-vehicle-management/DeliveryVehicleModuleImportDialog";
import { DeliveryVehicleModuleRecordDialog } from "@gr8books/frontend/products/books/ui/delivery-vehicle-management/DeliveryVehicleModuleRecordDialog";
import { DeliveryVehicleModuleStatisticCards } from "@gr8books/frontend/products/books/ui/delivery-vehicle-management/DeliveryVehicleModuleStatisticCards";
import { DeliveryVehicleModuleTable } from "@gr8books/frontend/products/books/ui/delivery-vehicle-management/DeliveryVehicleModuleTable";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

const ActiveStatus = "Active";

export function DeliveryVehicleModuleListPage({
  pageConfig,
  paginationKey,
  createRecord,
  initialRecords,
  validateRecord,
}: DeliveryVehicleModuleListPageProps) {
  const page = useDeliveryVehicleModuleListPage({
    config: pageConfig,
    createRecord,
    initialRecords,
    validateRecord,
  });

  return <DeliveryVehicleModuleListView page={page} paginationKey={paginationKey} />;
}

export function DeliveryVehicleModuleListView({ page, paginationKey }: DeliveryVehicleModuleListViewProps) {
  const [isImportOpen, setIsImportOpen] = useState(false);
  const defaultStatusFilter = page.config.statuses.includes(ActiveStatus) ? ActiveStatus : "";
  const hasActiveFilters =
    page.query.trim().length > 0 ||
    page.statusFilter !== defaultStatusFilter ||
    page.vehicleTypeFilter.length > 0 ||
    page.workTypeFilter.length > 0;
  const isPendingRecordActive = page.pendingStatusRecord?.status === ActiveStatus;

  function openRecord(mode: "edit" | "view", record: DeliveryVehicleModuleRecord) {
    page.setEditor({ mode, record });
  }

  return (
    <section className="grid min-h-[calc(100vh-8rem)] content-start gap-3 pb-2">
      <DeliveryVehicleModuleHeader
        config={page.config}
        onAdd={() => page.setEditor({ mode: "add" })}
        onImport={() => setIsImportOpen(true)}
      />
      <DeliveryVehicleModuleStatisticCards config={page.config} statistics={page.statistics} />
      <DeliveryVehicleModuleTable
        config={page.config}
        hasActiveFilters={hasActiveFilters}
        page={page}
        paginationKey={paginationKey}
        onAdvanceRecord={page.advanceRecord}
        onEditRecord={(record) => openRecord("edit", record)}
        onToggleStatus={page.setPendingStatusRecord}
        onViewRecord={(record) => openRecord("view", record)}
      />
      {page.editor ? (
        <DeliveryVehicleModuleRecordDialog
          config={page.config}
          mode={page.editor.mode}
          record={page.editor.mode === "add" ? undefined : page.editor.record}
          validate={page.validateRecord}
          onClose={() => page.setEditor(null)}
          onSave={page.saveRecord}
        />
      ) : null}
      <ModuleImportHistory moduleKey={page.config.key} />
      <DeliveryVehicleModuleImportDialog
        config={page.config}
        existingRecords={page.records}
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImportRecords={page.importRecords}
      />
      <AppDialog
        isOpen={Boolean(page.pendingStatusRecord)}
        title={isPendingRecordActive ? `Deactivate ${page.config.noun}?` : `Activate ${page.config.noun}?`}
        description={
          isPendingRecordActive
            ? `${page.pendingStatusRecord?.name ?? `This ${page.config.noun}`} will remain in history and references, but will no longer be active for normal selection.`
            : `${page.pendingStatusRecord?.name ?? `This ${page.config.noun}`} will be available for normal selection again.`
        }
        confirmLabel={isPendingRecordActive ? "Deactivate" : "Activate"}
        tone={isPendingRecordActive ? "deactivate" : "activate"}
        onCancel={() => page.setPendingStatusRecord(null)}
        onConfirm={page.confirmStatusChange}
      />
    </section>
  );
}
