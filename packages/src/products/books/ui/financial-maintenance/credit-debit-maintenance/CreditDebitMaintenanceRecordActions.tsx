import type { CreditDebitMaintenanceRecord, CreditDebitMaintenancePermissions } from "@gr8books/frontend/products/books/types/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceTypes";
import { ModuleTableActionButton, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

export function CreditDebitMaintenanceRecordActions({ record, permissions, onView, onEdit, onToggleStatus }: { record: CreditDebitMaintenanceRecord; permissions: CreditDebitMaintenancePermissions; onView: (record: CreditDebitMaintenanceRecord) => void; onEdit: (record: CreditDebitMaintenanceRecord) => void; onToggleStatus: (record: CreditDebitMaintenanceRecord) => void }) {
  return <ModuleTableActions className="w-full !justify-center">
    <ModuleTableActionButton variant="view" label={`View ${record.memoType}`} onClick={() => onView(record)} />
    {permissions.canUpdate && <><ModuleTableActionButton variant="edit" label={`Edit ${record.memoType}`} onClick={() => onEdit(record)} /><ModuleTableActionButton variant={record.status === "Active" ? "inactive" : "active"} label={`${record.status === "Active" ? "Inactivate" : "Activate"} ${record.memoType}`} onClick={() => onToggleStatus(record)} /></>}
  </ModuleTableActions>;
}
