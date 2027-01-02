"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useEmployeeLookup } from "@gr8books/frontend/products/books/hooks/parties/usePartyLookup";
import { useResponsibilityCenterLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/responsibility-centers/useResponsibilityCenterLookup";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccountsLookup";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectMaintenance";
import { fetchFundDefaultAccounts, FundsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import { fundsControllerFindAllV1 } from "@gr8books/frontend/shared/generated/api/funds/funds";
import { useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import type { FundImportLookups } from "@gr8books/frontend/products/books/types/financial-setup/funds/FundsImportTypes";

export function useFundImportLookups(enabled: boolean) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const employees = useEmployeeLookup({ detail: "complete" }, { enabled });
  const centers = useResponsibilityCenterLookup({ status: "ACTIVE" }, { enabled });
  const assets = usePostingAccountLookup({ accountType: "ASSET" }, { enabled });
  const revenue = usePostingAccountLookup({ accountType: "REVENUE" }, { enabled });
  const expense = usePostingAccountLookup({ accountType: "EXPENSE" }, { enabled });
  const projects = useProjectMaintenanceLookup();
  const defaults = useQuery({ queryKey: FundsQueryKeys.defaultAccounts(companyId), queryFn: fetchFundDefaultAccounts, enabled });
  const existing = useQuery({
    queryKey: [...FundsQueryKeys.all, "import-names", companyId],
    enabled,
    queryFn: async () => {
      const first = await fundsControllerFindAllV1({ limit: 500, page: 1 });
      const names = first.funds.map((fund) => fund.fundName);
      for (let page = 2; page <= first.pagination.totalPages; page++) {
        const result = await fundsControllerFindAllV1({ limit: 500, page });
        names.push(...result.funds.map((fund) => fund.fundName));
      }
      return names;
    },
  });
  const currency = useTransactionCurrency();
  const lookups = useMemo<FundImportLookups>(() => ({
    custodian: employees.data?.filter((option) => option.status?.toUpperCase() === "ACTIVE").map((option) => ({ id: option.partyId, name: option.partyName, code: option.partyCode, defaultCenterId: option.defaultResponsibilityCenterId })),
    responsibilityCenter: centers.data?.map((option) => ({ id: option.centerId, name: option.name, code: option.code })),
    fundAccount: assets.data?.map((option) => ({ id: option.accountId, name: option.accountTitle, code: option.accountCode })),
    cashOverAccount: revenue.data?.map((option) => ({ id: option.accountId, name: option.accountTitle, code: option.accountCode })),
    cashShortAccount: expense.data?.map((option) => ({ id: option.accountId, name: option.accountTitle, code: option.accountCode })),
    project: projects.data?.filter((option) => option.status.toUpperCase() === "ACTIVE").map((option) => ({ id: option.projectId, name: option.projectName, code: option.projectCode })),
    currency: [{ id: "PHP", name: "PHP", code: "PHP" }, ...currency.currencyOptions.filter((option) => String(option.value) !== "PHP").map((option) => ({ id: String(option.value), name: option.name, code: String(option.value) }))],
  }), [employees.data, centers.data, assets.data, revenue.data, expense.data, projects.data, currency.currencyOptions]);
  const queries = [employees, centers, assets, revenue, expense, projects, defaults, existing];
  return { lookups, existingFunds: existing.data ?? [], defaults: defaults.data,
    isLoading: queries.some((query) => query.isPending) || !currency.isBaseCurrencyResolved,
    isError: queries.some((query) => query.isError) };
}
