"use client";
import { CreditDebitMaintenanceFormId, CreditDebitMaintenanceTitle, CreditDebitMemoKindOptions } from "@gr8books/frontend/products/books/constants/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceConstants";
import { useCreditDebitMaintenanceForm } from "@gr8books/frontend/products/books/hooks/financial-maintenance/credit-debit-maintenance/useCreditDebitMaintenanceForm";
import type { CreditDebitMaintenanceDrawerState, CreditDebitMaintenanceFormValues, CreditDebitMaintenanceRecord, CreditDebitMemoKind } from "@gr8books/frontend/products/books/types/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceTypes";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { MaintenanceActiveStatusSwitchOption, MaintenanceInactiveStatusSwitchOption } from "@gr8books/frontend/shared/utils/status.util";

export function CreditDebitMaintenanceDrawer({ drawer, records, isSaving, onClose, onSave }: { drawer: NonNullable<CreditDebitMaintenanceDrawerState>; records: CreditDebitMaintenanceRecord[]; isSaving: boolean; onClose: () => void; onSave: (values: CreditDebitMaintenanceFormValues) => void }) {
  const isReadonly = drawer.mode === "view";
  const page = useCreditDebitMaintenanceForm(drawer.record, records, onSave, isReadonly);
  return <ModuleDrawer className="books-compact-drawer" isOpen title={`${drawer.mode === "add" ? "Add" : drawer.mode === "edit" ? "Edit" : "View"} Memo Type`} eyebrow={CreditDebitMaintenanceTitle} description="Maintain the memo type, its purpose, and default account." formId={CreditDebitMaintenanceFormId} isReadonly={isReadonly} isSaving={isSaving} onClose={onClose} onBeforeSaveConfirm={page.validate} submitLabel={drawer.mode === "edit" ? "Update Memo Type" : "Save Memo Type"}>
    <form id={CreditDebitMaintenanceFormId} onSubmit={page.submit} className="grid gap-5 px-6 py-5">
      <div className="grid gap-4">
        <FormField label="Credit / Debit" required error={page.errors.memoKind}><select value={page.values.memoKind} disabled={isReadonly || isSaving} onChange={event => page.setField("memoKind", event.target.value as CreditDebitMemoKind)}>{CreditDebitMemoKindOptions.map(kind => <option key={kind} value={kind}>{kind} Memo</option>)}</select></FormField>
        <FormField label="Memo Type" required error={page.errors.memoType}><input value={page.values.memoType} readOnly={isReadonly || isSaving} maxLength={150} placeholder="Enter memo type" onChange={event => page.setField("memoType", event.target.value)} /></FormField>
        <FormField label="Purpose" required error={page.errors.purpose}><AppLimitedTextarea value={page.values.purpose} readOnly={isReadonly || isSaving} maxLength={500} showCounter={false} onChange={event => page.setField("purpose", event.target.value)} /></FormField>
      </div>
      <hr className="border-darknavy/10" />
      <FormField label="Default Account" required error={page.errors.defaultAccount} helper="Account title or suggested alternatives for this memo type."><input value={page.values.defaultAccount} readOnly={isReadonly || isSaving} maxLength={250} placeholder="Enter default account" onChange={event => page.setField("defaultAccount", event.target.value)} /></FormField>
      <hr className="border-darknavy/10" />
      <FormField label="Status" required error={page.errors.status}><AppSwitch falseOption={MaintenanceInactiveStatusSwitchOption} trueOption={MaintenanceActiveStatusSwitchOption} value={page.values.status} readOnly={isReadonly || isSaving} onChange={status => page.setField("status", status)} /></FormField>
    </form>
  </ModuleDrawer>;
}
