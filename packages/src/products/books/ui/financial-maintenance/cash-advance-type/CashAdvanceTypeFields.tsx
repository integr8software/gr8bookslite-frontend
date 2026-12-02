"use client";

import { useCashAdvanceTypeAdvanceAccount } from "@gr8books/frontend/products/books/hooks/financial-maintenance/cash-advance-type/useCashAdvanceTypeAdvanceAccount";
import { useState } from "react";
import { ChartsOfAccountsDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/charts-of-accounts/ChartsOfAccountsDrawer";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { TermsMaintenanceQuickAddDialog } from "@gr8books/frontend/products/books/ui/financial-maintenance/terms-maintenance/TermsMaintenanceQuickAddDialog";
import { useTermDropdownOptions } from "@gr8books/frontend/products/books/hooks/financial-maintenance/terms-maintenance/useTermDropdownOptions";
import { usePaymentTypeLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentTypeLookup";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentType";
import { PaymentTypeQuickAddDialog } from "@gr8books/frontend/products/books/ui/financial-maintenance/payment-type/PaymentTypeQuickAddDialog";
import {
  CashAdvanceTypeCashDisbursementMethod,
  CashAdvanceTypeCashDisbursementMethodName,
  CashAdvanceTypeDueDateBasisOptions,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/cash-advance-type/CashAdvanceTypeConstants";
import type { CashAdvanceTypeDraft } from "@gr8books/frontend/products/books/types/financial-maintenance/cash-advance-type/CashAdvanceTypeTypes";
import { formatMoneyNumberDisplayValue, formatMoneyNumberInput, parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

export function CashAdvanceTypeFields({
  draft,
  setDraft,
  mode,
  numberingMode,
}: {
  draft: CashAdvanceTypeDraft;
  setDraft: React.Dispatch<React.SetStateAction<CashAdvanceTypeDraft>>;
  mode: "add" | "edit" | "view";
  numberingMode: "Auto" | "Manual";
}) {
  const [isTermDialogOpen, setIsTermDialogOpen] = useState(false);
  // Liquidation terms can be hour-based, unlike the credit terms used by other modules.
  const termDropdown = useTermDropdownOptions({ includeHours: true });
  const paymentTypesQuery = usePaymentTypeLookup();
  const paymentTypeOptions = paymentTypesQuery.data ?? [];
  const [isPaymentTypeDialogOpen, setIsPaymentTypeDialogOpen] = useState(false);
  const canAddPaymentType = usePaymentTypeStore((state) => state.permissions.canCreate);
  const isReadonly = mode === "view";
  const advanceAccount = useCashAdvanceTypeAdvanceAccount({ draft, setDraft, isReadonly });
  const isCashDisbursement = draft.defaultDisbursementMethod === CashAdvanceTypeCashDisbursementMethod;
  // Cash (Cash Voucher, the company's Cash Payment Type) first, then other Payment Types (Disbursement Voucher).
  // Payment Types classified Cash are covered by the Cash option, so they are not listed again.
  const paymentTypeDisbursementOptions = paymentTypeOptions
    .filter((option) => option.classification !== "Cash")
    .map((option) => ({ ...option, label: option.classification || undefined }));
  const disbursementMethodOptions = [
    { value: CashAdvanceTypeCashDisbursementMethod, name: CashAdvanceTypeCashDisbursementMethodName, label: CashAdvanceTypeCashDisbursementMethodName },
    ...(!isCashDisbursement && draft.defaultPaymentTypeId && !paymentTypeDisbursementOptions.some((option) => option.value === draft.defaultPaymentTypeId)
      ? [{ value: draft.defaultPaymentTypeId, name: draft.defaultPaymentTypeName ?? "Selected disbursement method" }]
      : []),
    ...paymentTypeDisbursementOptions,
  ];

  return (
    <>
      <div className="grid gap-4 px-6 py-5 sm:grid-cols-2">
        <FormField label="Cash Advance Type Name" required>
          <input
            value={draft.name}
            readOnly={isReadonly}
            placeholder="Enter Cash Advance Type Name"
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
          />
        </FormField>
        <FormField label="Cash Advance Type Code" required={mode === "add" && numberingMode === "Manual"}>
          <input
            value={mode === "add" && numberingMode === "Auto" ? "" : draft.code}
            readOnly={mode !== "add" || numberingMode === "Auto"}
            placeholder={mode === "add" && numberingMode === "Auto" ? "Auto-generated on save" : "Enter Cash Advance Type Code"}
            onChange={(event) => setDraft({ ...draft, code: event.target.value })}
          />
        </FormField>
        <FormField label="Account Title" required>
          <AppAdvancedDropdown
            readOnly={isReadonly}
            value={draft.advanceAccountId ?? ""}
            options={advanceAccount.options}
            addAction={advanceAccount.canAdd ? { label: "Add Account Title", onClick: advanceAccount.openDialog } : undefined}
            emptyMessage={advanceAccount.isError ? "Unable to load accounts." : "No active posting accounts found."}
            placeholder="Select Account Title"
            searchPlaceholder="Search account title or code"
            onChange={advanceAccount.selectAccount}
          />
          {advanceAccount.isError && !isReadonly && (
            <button type="button" className="text-left text-sm text-coralpink underline" onClick={advanceAccount.retry}>
              Unable to load accounts. Retry
            </button>
          )}
        </FormField>
        <FormField label="Account Code">
          <input value={draft.advanceAccountCode ?? ""} placeholder="Auto-filled from Account Title" readOnly />
        </FormField>
        <FormField label="Liquidation Term">
          <AppAdvancedDropdown
            className="w-full min-w-0"
            readOnly={isReadonly}
            addAction={
              !isReadonly && termDropdown.permissions.canCreate
                ? { label: "Add Terms", onClick: () => setIsTermDialogOpen(true) }
                : undefined
            }
            options={
              draft.liquidationTermId && !termDropdown.options.some((option) => option.value === draft.liquidationTermId)
                ? [{ value: draft.liquidationTermId, name: draft.liquidationTermName ?? "Selected term" }, ...termDropdown.options]
                : termDropdown.options
            }
            preserveOptionOrder
            placeholder="Select Liquidation Term"
            searchPlaceholder="Search Liquidation Term"
            value={draft.liquidationTermId ?? ""}
            onChange={(value) => {
              const id = String(value ?? "");
              const term = termDropdown.terms.find((item) => item.id === id);
              setDraft({ ...draft, liquidationTermId: id || null, liquidationTermName: term?.name ?? null });
            }}
          />
        </FormField>
        <FormField label="Cash Advance Limit">
          <input
            inputMode="decimal"
            readOnly={isReadonly}
            value={draft.limitText}
            placeholder="No Cash Limit"
            onBlur={() => setDraft((current) => ({ ...current, limitText: formatMoneyNumberDisplayValue(current.limitText) }))}
            onChange={(event) => {
              const value = formatMoneyNumberInput(event.target.value);
              setDraft({ ...draft, limitText: value, limit: value ? parseMoneyNumberInput(value) : null });
            }}
          />
        </FormField>
        <FormField label="Due Date Basis">
          <select
            value={draft.dueDateBasis ?? ""}
            disabled={isReadonly}
            onChange={(event) => setDraft({ ...draft, dueDateBasis: (event.target.value || null) as CashAdvanceTypeDraft["dueDateBasis"] })}
          >
            {CashAdvanceTypeDueDateBasisOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Default Disbursement Method">
          <AppAdvancedDropdown
            className="w-full min-w-0"
            readOnly={isReadonly}
            addAction={
              !isReadonly && canAddPaymentType ? { label: "Add Payment Type", onClick: () => setIsPaymentTypeDialogOpen(true) } : undefined
            }
            options={disbursementMethodOptions}
            preserveOptionOrder
            placeholder="Select Default Disbursement Method"
            searchPlaceholder="Search Disbursement Method"
            value={isCashDisbursement ? CashAdvanceTypeCashDisbursementMethod : (draft.defaultPaymentTypeId ?? "")}
            onChange={(value) => {
              const id = String(value ?? "");
              if (id === CashAdvanceTypeCashDisbursementMethod) {
                setDraft({
                  ...draft,
                  defaultDisbursementMethod: CashAdvanceTypeCashDisbursementMethod,
                  defaultPaymentTypeId: null,
                  defaultPaymentTypeName: CashAdvanceTypeCashDisbursementMethodName,
                });
                return;
              }
              const paymentType = paymentTypeOptions.find((option) => option.value === id);
              setDraft({ ...draft, defaultDisbursementMethod: null, defaultPaymentTypeId: id || null, defaultPaymentTypeName: paymentType?.name ?? null });
            }}
          />
        </FormField>
        <FormField label="Description" className="sm:col-span-2">
          <AppLimitedTextarea
            value={draft.description ?? ""}
            readOnly={isReadonly}
            onChange={(event) => setDraft({ ...draft, description: event.target.value })}
          />
        </FormField>
        <FormField label="Status" required>
          <AppSwitch
            value={draft.status}
            readOnly={isReadonly}
            trueOption={{ label: "Active", value: "ACTIVE" }}
            falseOption={{ label: "Inactive", value: "INACTIVE" }}
            onChange={(status) => setDraft({ ...draft, status })}
          />
        </FormField>
      </div>
      {advanceAccount.isDialogOpen && (
        <ChartsOfAccountsDrawer
          account={null}
          accounts={advanceAccount.accountTree}
          isOpen
          isSaving={advanceAccount.isSaving}
          mode="add"
          onClose={advanceAccount.closeDialog}
          onSave={(values) => { void advanceAccount.saveAccount(values); }}
        />
      )}
      {isTermDialogOpen && termDropdown.permissions.canCreate && (
        <TermsMaintenanceQuickAddDialog
          isOpen
          onClose={() => setIsTermDialogOpen(false)}
          onSaved={(term) => {
            setDraft((current) => ({ ...current, liquidationTermId: term.id, liquidationTermName: term.name }));
            void termDropdown.refetch();
            setIsTermDialogOpen(false);
          }}
        />
      )}
      {isPaymentTypeDialogOpen && canAddPaymentType && (
        <PaymentTypeQuickAddDialog
          isOpen
          onClose={() => setIsPaymentTypeDialogOpen(false)}
          onSaved={(paymentType) => {
            setDraft((current) => ({
              ...current,
              defaultDisbursementMethod: null,
              defaultPaymentTypeId: paymentType.id,
              defaultPaymentTypeName: paymentType.paymentType,
            }));
            void paymentTypesQuery.refetch();
            setIsPaymentTypeDialogOpen(false);
          }}
        />
      )}
    </>
  );
}
