"use client";

import { PcfRfFundTypeOptions } from "@gr8books/frontend/products/books/constants/financial-maintenance/pcf-rf-fund/PcfRfFundConstants";
import { usePcfRfFundDrawer } from "@gr8books/frontend/products/books/hooks/financial-maintenance/pcf-rf-fund/usePcfRfFundDrawer";
import type { PcfRfFund, PcfRfFundDrawerMode } from "@gr8books/frontend/products/books/types/financial-maintenance/pcf-rf-fund/PcfRfFundTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function PcfRfFundDrawer({
  mode,
  record,
  onClose,
  onSaved,
}: {
  mode: PcfRfFundDrawerMode;
  record?: PcfRfFund;
  onClose: () => void;
  onSaved: () => void;
}) {
  const drawer = usePcfRfFundDrawer({ mode, record, onSaved });
  const { draft } = drawer;

  return (
    <ModuleDrawer
      className="books-compact-drawer"
      description="A petty cash or revolving fund the company keeps. Count sheets take its code, name, custodian and authorized amount."
      eyebrow="PCF/RF Fund Maintenance"
      isOpen
      isReadonly={drawer.isReadonly}
      isSaving={drawer.isSaving}
      maxWidthClassName="max-w-3xl"
      onClose={onClose}
      title={`${mode === "view" ? "View" : mode === "edit" ? "Edit" : "Add"} PCF/RF Fund`}
      footer={
        <div className="grid w-full gap-2 sm:flex sm:justify-end">
          <button type="button" disabled={drawer.isSaving} className={moduleHeaderActionClassNames.secondary} onClick={onClose}>
            {drawer.isReadonly ? "Close" : "Cancel"}
          </button>
          {!drawer.isReadonly ? (
            <button type="button" disabled={drawer.isSaving} onClick={() => void drawer.save()} className={moduleHeaderActionClassNames.primary}>
              {drawer.isSaving ? "Saving..." : drawer.isEdit ? "Update Fund" : "Save Fund"}
            </button>
          ) : null}
        </div>
      }
    >
      <div className="grid gap-4 px-6 py-5 sm:grid-cols-2">
        <FormField label="Fund Type" required helper={mode === "add" ? undefined : "The fund type cannot change once the fund exists."}>
          <AppAdvancedDropdown
            value={draft.fundType}
            options={[...PcfRfFundTypeOptions]}
            readOnly={mode !== "add"}
            placeholder="Select fund type"
            onChange={(value) => drawer.setField("fundType", value === "REVOLVING_FUND" ? "REVOLVING_FUND" : "PETTY_CASH")}
          />
        </FormField>
        <FormField label="Fund Code" required>
          <input value={draft.fundCode} readOnly={drawer.isReadonly} placeholder="PCF-001" maxLength={50} onChange={(event) => drawer.setField("fundCode", event.target.value)} />
        </FormField>
        <FormField label="Fund Name" required>
          <input
            value={draft.fundName}
            readOnly={drawer.isReadonly}
            placeholder="Petty Cash Fund - Head Office"
            maxLength={150}
            onChange={(event) => drawer.setField("fundName", event.target.value)}
          />
        </FormField>
        <FormField label="Authorized Amount" required>
          <MoneyNumberField
            value={draft.authorizedAmountText}
            readOnly={drawer.isReadonly}
            aria-label="Authorized Amount"
            onValueChange={(value) => drawer.setField("authorizedAmountText", value)}
          />
        </FormField>
        <FormField label="Custodian" helper="Count sheets of this fund default to this custodian.">
          <AppAdvancedDropdown
            value={draft.custodianPartyId}
            options={drawer.custodianOptions}
            readOnly={drawer.isReadonly}
            placeholder={drawer.isCustodianOptionsLoading ? "Loading employees..." : "Select custodian"}
            searchPlaceholder="Search employee"
            emptyMessage="No employees found."
            onChange={(value) => drawer.setCustodian(String(value ?? ""))}
          />
        </FormField>
        <FormField label="Location">
          <input value={draft.location} readOnly={drawer.isReadonly} placeholder="Head Office" maxLength={150} onChange={(event) => drawer.setField("location", event.target.value)} />
        </FormField>
        <FormField label="Status">
          <AppSwitch
            value={draft.isActive}
            readOnly={drawer.isReadonly}
            trueOption={{ label: "Active", value: true }}
            falseOption={{ label: "Inactive", value: false }}
            onChange={(value) => drawer.setField("isActive", value)}
          />
        </FormField>
        <FormField label="Remarks" className="sm:col-span-2">
          <AppLimitedTextarea
            value={draft.remarks}
            readOnly={drawer.isReadonly}
            maxLength={500}
            className="min-h-20 resize-y rounded-md border-darknavy/10 px-3 py-2"
            onChange={(event) => drawer.setField("remarks", event.target.value)}
          />
        </FormField>
      </div>
    </ModuleDrawer>
  );
}
