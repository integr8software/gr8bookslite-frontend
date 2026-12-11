"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccountsLookup";
import { useCashVoucherSettingsAccess } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucherSettingsAccess";
import {
  CashVoucherSettingsQueryKeys,
  fetchCashVoucherSettings,
  saveCashVoucherSettings,
} from "@gr8books/frontend/products/books/services/cash-disbursements/cash-voucher/CashVoucherSettingsApi";
import { getCashVoucherControllerGetDefaultAccountsV1QueryKey } from "@gr8books/frontend/shared/generated/api/cash-voucher/cash-voucher";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function useCashVoucherSettings() {
  const access = useCashVoucherSettingsAccess();
  const companyId = useAppStore((state) => state.activeCompanyId);
  const queryClient = useQueryClient();
  const settingsQuery = useQuery({
    queryKey: CashVoucherSettingsQueryKeys.settings(companyId),
    queryFn: fetchCashVoucherSettings,
    enabled: access.canManage,
  });
  const accountsQuery = usePostingAccountLookup({ accountType: "ASSET" }, { enabled: access.canManage });
  const savedAccountId = settingsQuery.data?.defaultCashAccount?.accountId ?? "";
  const [defaultCashAccountId, setDefaultCashAccountId] = useState("");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  useEffect(() => {
    setDefaultCashAccountId(savedAccountId);
  }, [savedAccountId]);

  const accountOptions = useMemo<AppAdvancedDropdownOption[]>(
    () =>
      (accountsQuery.data ?? []).map((account) => ({
        description: account.accountCode,
        label: account.accountCode,
        name: account.accountTitle,
        value: account.accountId,
      })),
    [accountsQuery.data],
  );

  const saveMutation = useMutation({
    mutationFn: () => saveCashVoucherSettings(defaultCashAccountId || null),
    onSuccess: (result) => {
      queryClient.setQueryData(CashVoucherSettingsQueryKeys.settings(companyId), { defaultCashAccount: result.defaultCashAccount });
      // New Cash Vouchers read the default credit account from this query.
      void queryClient.invalidateQueries({ queryKey: getCashVoucherControllerGetDefaultAccountsV1QueryKey() });
      setIsConfirmOpen(false);
      toast.success(result.message);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not save Cash Voucher settings."));
    },
  });

  return {
    access,
    accountOptions,
    defaultCashAccountId,
    isConfirmOpen,
    isDirty: defaultCashAccountId !== savedAccountId,
    isSaving: saveMutation.isPending,
    settingsQuery,
    closeConfirm: () => setIsConfirmOpen(false),
    openConfirm: () => setIsConfirmOpen(true),
    save: () => saveMutation.mutateAsync().then(() => undefined, () => undefined),
    setDefaultCashAccountId,
  };
}
