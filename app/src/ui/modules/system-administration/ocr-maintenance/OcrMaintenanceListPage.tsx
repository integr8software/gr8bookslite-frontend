"use client";

import { useOcrMaintenanceListPage } from "@/app/src/hooks/modules/system-administration/ocr-maintenance/useOcrMaintenanceListPage";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { OcrMaintenanceHeader } from "@/app/src/ui/modules/system-administration/ocr-maintenance/OcrMaintenanceHeader";
import { OcrMaintenanceStatisticCards } from "@/app/src/ui/modules/system-administration/ocr-maintenance/OcrMaintenanceStatisticCards";
import { OcrMaintenanceTable } from "@/app/src/ui/modules/system-administration/ocr-maintenance/OcrMaintenanceTable";

export function OcrMaintenanceListPage() {
  const page = useOcrMaintenanceListPage();

  const isPendingDeactivate =
    page.pendingStatusRecord?.status === "Active";

  return (
    <section className="grid gap-5">
      <OcrMaintenanceHeader
        onAdd={page.handleAdd}
        companyName={page.activeCompanyName}
      />

      <OcrMaintenanceStatisticCards
        statistics={page.statistics}
        isLoading={page.isLoading}
      />

      <OcrMaintenanceTable
        table={page.table}
        isLoading={page.isLoading}
        isRefreshing={page.isRefreshing}
        lastSyncedAt={page.lastSyncedAt}
        onRefresh={page.refreshRecords}
        query={page.query}
        onQueryChange={page.setQuery}
        categoryFilter={page.categoryFilter}
        onCategoryFilterChange={page.setCategoryFilter}
        ocrFilter={page.ocrFilter}
        onOcrFilterChange={page.setOcrFilter}
        statusFilter={page.statusFilter}
        onStatusFilterChange={page.setStatusFilter}
        hasActiveFilters={page.hasActiveFilters}
        onResetFilters={page.resetFilters}
        onToggleStatus={page.handleToggleStatus}
      />

      <AppDialog
        isOpen={Boolean(page.pendingStatusRecord)}
        isPending={page.isMutatingStatus}
        title={
          isPendingDeactivate
            ? `Deactivate ${page.pendingStatusRecord?.moduleName} OCR?`
            : `Activate ${page.pendingStatusRecord?.moduleName} OCR?`
        }
        description={
          isPendingDeactivate
            ? `Disabling this configuration will prevent automatic OCR processing for ${page.pendingStatusRecord?.documentType} across all branches of this company.`
            : `Activating this configuration will re-enable company-wide OCR rules for ${page.pendingStatusRecord?.documentType}.`
        }
        confirmLabel={isPendingDeactivate ? "Deactivate" : "Activate"}
        tone={isPendingDeactivate ? "deactivate" : "activate"}
        onCancel={() => page.setPendingStatusRecord(null)}
        onConfirm={page.confirmToggleStatus}
      />
    </section>
  );
}
