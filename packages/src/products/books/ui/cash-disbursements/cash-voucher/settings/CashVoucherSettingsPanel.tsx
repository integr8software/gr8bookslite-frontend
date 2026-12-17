"use client";

import { useQueryClient } from "@tanstack/react-query";
import { getCashVoucherControllerGetDefaultAccountsV1QueryKey } from "@gr8books/frontend/shared/generated/api/cash-voucher/cash-voucher";
import { useCashVoucherSettingsAccess } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucherSettingsAccess";
import type { ModuleSettingsPanelProps } from "@gr8books/frontend/products/books/ui/system-administration/module-settings/ModuleSettingsRegistry";
import { AccountDefaultsForm } from "@gr8books/frontend/products/books/ui/financial-setup/account-defaults/AccountDefaultsForm";

/**
 * The single Cash Voucher Settings implementation: the Cash on Hand account new vouchers credit and the
 * Cash on Hand Group. Rendered by Module Settings (registry) and by the Cash Voucher settings route.
 */
// Settings are company-wide (account mappings), so the Module Settings branch list is not used.
export function CashVoucherSettingsPanel({ showTitle = true }: Partial<ModuleSettingsPanelProps> & { showTitle?: boolean }) {
  const access = useCashVoucherSettingsAccess();
  const queryClient = useQueryClient();

  if (access.isLoading) return <div className="p-6">Loading Cash Voucher settings...</div>;
  if (!access.canManage) return <div className="p-6">You do not have permission to manage Cash Voucher Settings.</div>;

  return (
    <div className="grid gap-3">
      {showTitle && (
        <div className="min-w-0">
          <h2 className="text-xl font-semibold">Cash Voucher Settings</h2>
          <p className="text-sm text-darknavy/60">Set the Cash on Hand account new Cash Vouchers credit. Each voucher can still pick another cash account.</p>
        </div>
      )}
      <AccountDefaultsForm
        scope="cashVoucher"
        onSaved={() => void queryClient.invalidateQueries({ queryKey: getCashVoucherControllerGetDefaultAccountsV1QueryKey() })}
      />
    </div>
  );
}
