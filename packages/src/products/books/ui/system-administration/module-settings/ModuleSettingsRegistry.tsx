"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { ModuleSettingsBranchResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export type ModuleSettingsPanelProps = { branches: ModuleSettingsBranchResponseDto[] };

/**
 * Settings screens owned by their modules, keyed by module code. Central Module Settings only
 * renders the registered panel; each panel enforces its own settings permission.
 * Add one entry when a module gains settings.
 */
export const ModuleSettingsRegistry: Partial<Record<string, ComponentType<ModuleSettingsPanelProps>>> = {
  CA: dynamic(
    () =>
      import("@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/settings/CashAdvanceSettingsPanel").then(
        (module) => module.CashAdvanceSettingsPanel,
      ),
    { loading: () => <div className="p-6">Loading Cash Advance settings...</div> },
  ),
  CV: dynamic(
    () =>
      import("@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/settings/CashVoucherSettingsPanel").then(
        (module) => module.CashVoucherSettingsPanel,
      ),
    { loading: () => <div className="p-6">Loading Cash Voucher settings...</div> },
  ),
  COA: dynamic(
    () =>
      import("@gr8books/frontend/products/books/ui/system-administration/module-settings/ChartOfAccountsSettingsPanel").then(
        (module) => module.ChartOfAccountsSettingsPanel,
      ),
    { loading: () => <div className="p-6">Loading Chart of Accounts settings...</div> },
  ),
  PR: dynamic(
    () =>
      import("@gr8books/frontend/products/books/ui/system-administration/module-settings/PurchaseRequestSettingsPanel").then(
        (module) => module.PurchaseRequestSettingsPanel,
      ),
    { loading: () => <div className="p-6">Loading Purchase Request settings...</div> },
  ),
  SI: dynamic(
    () =>
      import("@gr8books/frontend/products/books/ui/system-administration/module-settings/SalesInvoiceSettingsPanel").then(
        (module) => module.SalesInvoiceSettingsRegistryPanel,
      ),
    { loading: () => <div className="p-6">Loading Sales Invoice settings...</div> },
  ),
};
