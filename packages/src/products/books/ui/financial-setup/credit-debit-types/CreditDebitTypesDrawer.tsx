"use client";
import { CreditDebitTypesFormId, CreditDebitTypesTitle, CreditDebitMemoKindOptions } from "@gr8books/frontend/products/books/constants/financial-setup/credit-debit-types/CreditDebitTypesConstants";
import { useCreditDebitTypesForm } from "@gr8books/frontend/products/books/hooks/financial-setup/credit-debit-types/useCreditDebitTypesForm";
import type { CreditDebitTypesDrawerState, CreditDebitTypesFormValues, CreditDebitTypesRecord, CreditDebitMemoKind } from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { MaintenanceActiveStatusSwitchOption, MaintenanceInactiveStatusSwitchOption } from "@gr8books/frontend/shared/utils/status.util";

export function CreditDebitTypesDrawer({ drawer, records, isSaving, onClose, onSave }: { drawer: NonNullable<CreditDebitTypesDrawerState>; records: CreditDebitTypesRecord[]; isSaving: boolean; onClose: () => void; onSave: (values: CreditDebitTypesFormValues) => void }) {
  const isReadonly = drawer.mode === "view";
  const page = useCreditDebitTypesForm(drawer.record, records, onSave, isReadonly);
  return <ModuleDrawer className="books-compact-drawer" isOpen title={`${drawer.mode === "add" ? "Add" : drawer.mode === "edit" ? "Edit" : "View"} Memo Type`} eyebrow={CreditDebitTypesTitle} description="Maintain the memo type, its purpose, and default account." formId={CreditDebitTypesFormId} submitLabel="Save Memo Type" isReadonly={isReadonly} isSaving={isSaving} onClose={onClose} onBeforeSaveConfirm={page.validate}>
    <form id={CreditDebitTypesFormId} onSubmit={page.submit} className="grid gap-5 px-6 py-5">
      <div className="grid gap-4">
        <FormField label="Memo Category" required error={page.errors.memoKind}><select value={page.values.memoKind} disabled={isReadonly || isSaving} onChange={event => page.setField("memoKind", event.target.value as CreditDebitMemoKind)}>{CreditDebitMemoKindOptions.map(kind => <option key={kind} value={kind}>{kind} Memo</option>)}</select></FormField>
        <FormField label="Memo Type" required error={page.errors.name}><input value={page.values.name} readOnly={isReadonly || isSaving} maxLength={250} placeholder="Enter memo type" onChange={event => page.setField("name", event.target.value)} /></FormField>
        <FormField label="Purpose" required error={page.errors.description}><AppLimitedTextarea value={page.values.description} readOnly={isReadonly || isSaving} maxLength={500} showCounter={false} onChange={event => page.setField("description", event.target.value)} /></FormField>
      </div>
      <hr className="border-darknavy/10" />
      <FormField label="Default Account Title" required error={page.errors.defaultCoaId} helper="Active posting account from the Chart of Accounts."><AppAdvancedDropdown readOnly={isReadonly || isSaving} value={page.values.defaultCoaId} options={page.accountOptions} emptyMessage={page.isAccountsError ? "Unable to load accounts." : "No active posting accounts found."} placeholder="Select Account Title" searchPlaceholder="Search account title or code" onChange={value => page.setField("defaultCoaId", String(value || ""))} /></FormField>
      <hr className="border-darknavy/10" />
      <FormField label="Status" required error={page.errors.status}><AppSwitch falseOption={MaintenanceInactiveStatusSwitchOption} trueOption={MaintenanceActiveStatusSwitchOption} value={page.values.status} readOnly={isReadonly || isSaving} onChange={status => page.setField("status", status)} /></FormField>
    </form>
  </ModuleDrawer>;
}
