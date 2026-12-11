"use client";

import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { CashVoucherLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import { useCashVoucherSettings } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucherSettings";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

/** Cash Voucher Settings: one company-wide Default Cash Account credited on new Cash Vouchers. */
export function CashVoucherSettingsPage() {
  const page = useCashVoucherSettings();

  return (
    <section className="grid min-h-0 min-w-0 gap-3 text-darknavy">
      <ModuleHeader
        variant="panel"
        title="Cash Voucher Settings"
        titleAs="h1"
        description="Set the default cash account credited on new Cash Vouchers."
        actions={
          <Link href={CashVoucherLink} className={moduleHeaderActionClassNames.secondary}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Cash Voucher
          </Link>
        }
      />
      <main className="min-w-0 rounded-lg border border-darknavy/10 bg-white p-4">
        {page.access.isLoading || (page.access.canManage && page.settingsQuery.isPending) ? (
          <div className="p-6">Loading Cash Voucher settings...</div>
        ) : !page.access.canManage ? (
          <div className="p-6">You do not have permission to manage Cash Voucher Settings.</div>
        ) : page.settingsQuery.error ? (
          <div className="p-6" role="alert">
            {getApiErrorMessage(page.settingsQuery.error, "Could not load Cash Voucher settings.")}
          </div>
        ) : (
          <div className="grid max-w-xl gap-4">
            <FormField label="Default Cash Account">
              <AppAdvancedDropdown
                id="cash-voucher-settings-default-cash-account"
                className="w-full min-w-0"
                isClearable
                options={page.accountOptions}
                placeholder="Select an asset posting account"
                searchPlaceholder="Search Account Title or Code"
                value={page.defaultCashAccountId}
                onChange={(value) => page.setDefaultCashAccountId(value ? String(value) : "")}
              />
            </FormField>
            <p className="text-sm text-darknavy/60">
              New Cash Vouchers credit this account by default. When none is set, the active posting account titled Cash on Hand is used.
            </p>
            <div>
              <button type="button" className={moduleHeaderActionClassNames.primary} disabled={!page.isDirty || page.isSaving} onClick={page.openConfirm}>
                <Save className="h-4 w-4" aria-hidden="true" />
                Save Settings
              </button>
            </div>
          </div>
        )}
      </main>
      <AppDialog
        isOpen={page.isConfirmOpen}
        isPending={page.isSaving}
        title="Save Cash Voucher settings?"
        description="New Cash Vouchers will use this default cash account."
        confirmLabel="Save"
        iconTone="save"
        onCancel={page.closeConfirm}
        onConfirm={page.save}
      />
    </section>
  );
}
