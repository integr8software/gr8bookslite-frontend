import type { CreditDebitTypesRecord, CreditDebitTypesPermissions } from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";
import { ModuleTableActionButton, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

export function CreditDebitTypesRecordActions({ record, permissions, onView, onEdit, onToggleStatus }: { record: CreditDebitTypesRecord; permissions: CreditDebitTypesPermissions; onView: (record: CreditDebitTypesRecord) => void; onEdit: (record: CreditDebitTypesRecord) => void; onToggleStatus: (record: CreditDebitTypesRecord) => void }) {
  return <ModuleTableActions className="w-full !justify-center">
    <ModuleTableActionButton variant="view" label={`View ${record.memoType}`} onClick={() => onView(record)} />
    {permissions.canUpdate && <><ModuleTableActionButton variant="edit" label={`Edit ${record.memoType}`} onClick={() => onEdit(record)} /><ModuleTableActionButton variant={record.status === "Active" ? "inactive" : "active"} label={`${record.status === "Active" ? "Inactivate" : "Activate"} ${record.memoType}`} onClick={() => onToggleStatus(record)} /></>}
  </ModuleTableActions>;
}
