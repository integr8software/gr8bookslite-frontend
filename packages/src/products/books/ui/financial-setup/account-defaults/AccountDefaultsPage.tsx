"use client";

import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { CashAccountSelectionOptions } from "@gr8books/frontend/products/books/constants/financial-setup/account-defaults/AccountDefaultsConstants";
import { useCashAccountSelection } from "@gr8books/frontend/products/books/hooks/financial-setup/account-defaults/useCashAccountSelection";
import { SetupHelp } from "@gr8books/frontend/products/books/ui/accounting-setup/SetupHelp";
import { AccountDefaultsForm } from "@gr8books/frontend/products/books/ui/financial-setup/account-defaults/AccountDefaultsForm";

export function AccountDefaultsPage() {
  const cashAccountSelection = useCashAccountSelection();

  return (
    <section className="grid min-h-0 min-w-0 gap-3 text-darknavy">
      <AccountDefaultsForm
        scope="general"
        renderHeader={(actions) => (
          <ModuleHeader
            variant="panel"
            title="Default Accounts"
            titleAs="h1"
            description="Set the accounts each module uses by default."
            actions={actions}
            actionsClassName="items-center sm:justify-end"
          />
        )}
        extraSettings={{
          section: "Cash and Bank",
          isDirty: cashAccountSelection.isDirty,
          save: cashAccountSelection.save,
          reset: cashAccountSelection.reset,
          render: (isReadonly) => (
            <div className="grid min-w-0 content-start gap-0.5">
              <div className="flex min-h-6 items-center gap-0.5 [&_button_svg]:-translate-y-px">
                <label htmlFor="default-accounts-cash-account-selection" className="flex items-center gap-1 text-sm font-semibold">
                  Cash Account Selection
                </label>
                <SetupHelp title="Cash Account Selection">
                  Single account: every Cash Voucher credits the Cash on Hand account and the Cash Account field is hidden. Multiple accounts:
                  each Cash Voucher picks its Cash Account from the posting accounts under the Cash on Hand Group.
                </SetupHelp>
              </div>
              <AppAdvancedDropdown
                id="default-accounts-cash-account-selection"
                className="w-full min-w-0"
                controlStyle={{ height: "2rem", minHeight: "2rem", borderRadius: 0 }}
                disabled={isReadonly || cashAccountSelection.isLoading}
                isClearable={false}
                isSearchable={false}
                options={CashAccountSelectionOptions}
                value={cashAccountSelection.value}
                onChange={(next) => {
                  if (next === "single" || next === "multiple") cashAccountSelection.setValue(next);
                }}
              />
            </div>
          ),
        }}
      />
    </section>
  );
}
