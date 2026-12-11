"use client";
import { CreditDebitTypesFormId, CreditDebitTypesTitle, CreditDebitMemoKindOptions } from "@gr8books/frontend/products/books/constants/financial-setup/credit-debit-types/CreditDebitTypesConstants";
import { useCreditDebitTypesForm } from "@gr8books/frontend/products/books/hooks/financial-setup/credit-debit-types/useCreditDebitTypesForm";
import type { CreditDebitTypesDrawerState, CreditDebitTypesFormValues, CreditDebitTypesRecord, CreditDebitMemoKind } from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { MaintenanceActiveStatusSwitchOption, MaintenanceInactiveStatusSwitchOption } from "@gr8books/frontend/shared/utils/status.util";

export function CreditDebitTypesDrawer({ drawer, records, isSaving, onClose, onSave }: { drawer: NonNullable<CreditDebitTypesDrawerState>; records: CreditDebitTypesRecord[]; isSaving: boolean; onClose: () => void; onSave: (values: CreditDebitTypesFormValues) => void }) {
  const isReadonly = drawer.mode === "view";
  const page = useCreditDebitTypesForm(drawer.record, records, onSave, isReadonly);
  return <ModuleDrawer className="books-compact-drawer" isOpen title={`${drawer.mode === "add" ? "Add" : drawer.mode === "edit" ? "Edit" : "View"} Memo Type`} eyebrow={CreditDebitTypesTitle} description="Maintain the memo type, its purpose, and default account." formId={CreditDebitTypesFormId} isReadonly={isReadonly} isSaving={isSaving} onClose={onClose} onBeforeSaveConfirm={page.validate} submitLabel={drawer.mode === "edit" ? "Update Memo Type" : "Save Memo Type"}>
    <form id={CreditDebitTypesFormId} onSubmit={page.submit} className="grid gap-5 px-6 py-5">
      <div className="grid gap-4">
        <FormField label="Debit / Credit" required error={page.errors.memoKind}><select value={page.values.memoKind} disabled={isReadonly || isSaving} onChange={event => page.setField("memoKind", event.target.value as CreditDebitMemoKind)}>{CreditDebitMemoKindOptions.map(kind => <option key={kind} value={kind}>{kind} Memo</option>)}</select></FormField>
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
