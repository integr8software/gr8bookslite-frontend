"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  createAccountingChartAccountOptions,
  getAccountingPartyFallbackValue,
  isGeneratedAccountingEntry,
} from "@/app/src/data/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherAccountingEntryData";
import {
  PurchaseTaxTypeCwt,
  PurchaseTaxTypeEwt,
  PurchaseTaxTypeInputVat,
  PurchaseTaxTypeVat,
  createEwtOptionsFromDefaultAccounts,
  createVatOptionsFromDefaultAccounts,
} from "@/app/src/data/shared/tax/TaxData";
import { FetchChartAccountsTree } from "@/app/src/services/modules/financial-maintenance/charts-of-accounts/ChartsOfAccountsApi";
import { ChartsOfAccountsQueryKeys } from "@/app/src/services/modules/financial-maintenance/charts-of-accounts/ChartsOfAccountsQueryKeys";
import { useDisbursementTypeLookup } from "@/app/src/hooks/modules/financial-maintenance/disbursement-type/useDisbursementTypeLookup";
import { useResponsibilityCenterLookup } from "@/app/src/hooks/modules/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import { useAlphanumericTaxCodes } from "@/app/src/hooks/shared/tax/useAlphanumericTaxCodeOptions";
import { useTaxDefaultAccountOptionGroups } from "@/app/src/hooks/shared/tax/useTaxOptions";
import type { ModuleChartAccount } from "@/app/src/data/shared/accounts/ModuleChartAccountsData";
import type { AlphanumericTaxCode } from "@/app/src/types/shared/tax/AlphanumericTaxCodeTypes";
import type {
  DisbursementLineEntry,
  DisbursementVoucherPartyDropdownOption,
} from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import type { ChartAccount } from "@/app/src/types/modules/financial-maintenance/charts-of-accounts/ChartsOfAccountsTypes";
import type { DisbursementTypeLookupOption } from "@/app/src/types/modules/financial-maintenance/disbursement-type/DisbursementTypeLookupTypes";
import type { ResponsibilityCenterLookupOption } from "@/app/src/types/modules/financial-maintenance/responsibility-center/ResponsibilityCenterLookupTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";

const ActiveChartAccountStatus = "Active";

type DisbursementVoucherEntryLookupOptions = {
  activeCompanyId: number | null;
  defaultAccounts: unknown[];
  entries: DisbursementLineEntry[];
  livePartyOptions: DisbursementVoucherPartyDropdownOption[];
  liveResponsibilityCenterOptions: AppAdvancedDropdownOption[];
};

export function useDisbursementVoucherEntryLookups({
  activeCompanyId,
  entries,
  livePartyOptions,
  liveResponsibilityCenterOptions,
}: DisbursementVoucherEntryLookupOptions) {
  const chartAccountsQuery = useQuery({
    queryKey: ChartsOfAccountsQueryKeys.tree(activeCompanyId),
    queryFn: FetchChartAccountsTree,
    staleTime: 60_000,
  });
  const disbursementTypeLookup = useDisbursementTypeLookup({}, { enabled: activeCompanyId !== null });
  const responsibilityCenterLookup = useResponsibilityCenterLookup({}, { enabled: activeCompanyId !== null });
  const taxCodesQuery = useAlphanumericTaxCodes();
  const taxDefaultAccountOptionsQuery = useTaxDefaultAccountOptionGroups();
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);
  const vatOptions = useMemo(
    () =>
      createVatOptionsFromDefaultAccounts(
        taxDefaultAccountOptionsQuery.data?.find((group) => group.classification === "input-purchases")?.options ?? [],
      ),
    [taxDefaultAccountOptionsQuery.data],
  );
  const ewtOptions = useMemo(
    () =>
      createEwtOptionsFromDefaultAccounts(
        taxDefaultAccountOptionsQuery.data?.find((group) => group.classification === "purchase-ewt")?.options ?? [],
      ),
    [taxDefaultAccountOptionsQuery.data],
  );

  const liveChartAccounts = useMemo(() => createSpecificChartAccountOptions(chartAccountsQuery.data ?? []), [chartAccountsQuery.data]);
  const chartAccounts = useMemo(() => createAccountingChartAccountOptions(entries, liveChartAccounts), [entries, liveChartAccounts]);
  const expenseAccounts = useMemo(
    () => createDisbursementTypeAccountOptions(disbursementTypeLookup.data ?? []),
    [disbursementTypeLookup.data],
  );
  const expenseRows = useMemo(() => entries.filter((entry) => !isGeneratedAccountingEntry(entry)), [entries]);

  const partyOptions = useMemo<DisbursementVoucherPartyDropdownOption[]>(() => {
    const options: DisbursementVoucherPartyDropdownOption[] = livePartyOptions.map((option) => {
      const vatCode = findPartyTaxCode(taxCodes, option.defaultPurchaseInputVatTaxSourceKey, PurchaseTaxTypeVat);
      const ewtCode = findPartyTaxCode(taxCodes, option.defaultPurchaseEwtTaxSourceKey, PurchaseTaxTypeEwt);

      return { ...option, vatCode, ewtCode };
    });
    const optionNames = new Set(options.map((option) => option.name.toLowerCase()));
    const customValues = new Set(options.map((option) => option.value));
    const customOptions: AppAdvancedDropdownOption[] = [];

    entries.forEach((entry) => {
      const currentPartyName = (entry.partyName ?? "").trim();
      const value = getAccountingPartyFallbackValue(currentPartyName);

      if (!currentPartyName || optionNames.has(currentPartyName.toLowerCase()) || customValues.has(value)) {
        return;
      }

      const matchingOption = options.find(
        (opt) =>
          opt.name.toLowerCase() === currentPartyName.toLowerCase() ||
          (entry.partyCode && opt.value === entry.partyCode) ||
          (entry.partyCode && opt.label === entry.partyCode),
      );

      customValues.add(value);
      customOptions.push({
        description: matchingOption?.description ?? "",
        label: entry.partyCode ?? matchingOption?.label ?? "",
        name: currentPartyName,
        value,
      });
    });

    return [...options, ...customOptions];
  }, [entries, livePartyOptions, taxCodes]);

  const responsibilityCenterOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options: AppAdvancedDropdownOption[] = createResponsibilityCenterOptions(
      responsibilityCenterLookup.data ?? liveResponsibilityCenterOptions,
    );
    const optionValues = new Set(options.map((option) => option.value));
    const customOptions: AppAdvancedDropdownOption[] = [];

    entries.forEach((entry) => {
      const responsibilityCenter = (entry.responsibilityCenter ?? "").trim();

      if (!responsibilityCenter || optionValues.has(responsibilityCenter)) {
        return;
      }

      optionValues.add(responsibilityCenter);
      customOptions.push({
        description: "Copied responsibility center",
        label: responsibilityCenter,
        name: responsibilityCenter,
        value: responsibilityCenter,
      });
    });

    return [...options, ...customOptions];
  }, [entries, liveResponsibilityCenterOptions, responsibilityCenterLookup.data]);

  const handleAccountTitleLookupOpen = () => {
    void chartAccountsQuery.refetch();
  };
  const handleDisbursementTypeLookupOpen = () => {
    void disbursementTypeLookup.refetch();
  };
  const handleResponsibilityCenterLookupOpen = () => {
    void responsibilityCenterLookup.refetch();
  };
  const handleTaxLookupOpen = () => {
    void taxCodesQuery.refetch();
    void taxDefaultAccountOptionsQuery.refetch();
  };

  return {
    chartAccounts,
    ewtOptions,
    expenseAccounts,
    expenseRows,
    handleAccountTitleLookupOpen,
    handleDisbursementTypeLookupOpen,
    handleResponsibilityCenterLookupOpen,
    handleTaxLookupOpen,
    isChartAccountsError: chartAccountsQuery.isError,
    isChartAccountsLoading: chartAccountsQuery.isLoading,
    isTaxCodesError: taxCodesQuery.isError || taxDefaultAccountOptionsQuery.isError,
    isTaxCodesLoading: taxCodesQuery.isLoading || taxDefaultAccountOptionsQuery.isLoading,
    partyOptions,
    responsibilityCenterOptions,
    taxCodes,
    vatOptions,
  };
}

function findPartyTaxCode(
  taxCodes: AlphanumericTaxCode[],
  sourceKey: string | undefined,
  taxType: typeof PurchaseTaxTypeEwt | typeof PurchaseTaxTypeVat,
) {
  if (!sourceKey) {
    return "";
  }

  const taxCode = taxCodes.find(
    (tax) =>
      tax.sourceKey === sourceKey &&
      (taxType === PurchaseTaxTypeVat
        ? tax.taxType === PurchaseTaxTypeInputVat || tax.taxType === PurchaseTaxTypeVat
        : tax.taxType === PurchaseTaxTypeEwt || tax.taxType === PurchaseTaxTypeCwt),
  );

  return taxCode ? (taxType === PurchaseTaxTypeEwt ? taxCode.officialAtcCode || taxCode.taxCode : taxCode.taxCode) : "";
}

function createSpecificChartAccountOptions(accounts: ChartAccount[]): ModuleChartAccount[] {
  return accounts.flatMap((account) => {
    const childOptions = createSpecificChartAccountOptions(account.children ?? []);

    if (account.status !== ActiveChartAccountStatus || account.accountLevel !== "SPECIFIC" || !account.isPostingAccount) {
      return childOptions;
    }

    return [
      {
        accountCategory: account.accountLevel,
        accountName: account.accountName,
        accountNumber: account.accountNumber,
        accountType: account.accountType,
        description: account.description || account.statementSection,
        id: account.id,
        normalBalance: account.normalBalance === "CREDIT" ? "Credit" : "Debit",
        statementGroup: account.statementGroup,
        statementSection: account.statementSection,
        status: account.status,
      },
      ...childOptions,
    ];
  });
}

function createDisbursementTypeAccountOptions(options: DisbursementTypeLookupOption[]): ModuleChartAccount[] {
  return options
    .filter((option) => option.status === "ACTIVE" && option.type === "EXPENSE" && option.chartAccountId && option.accountCode)
    .map((option) => {
      const disbursementTypeName = option.defaultAccountName.trim();
      const accountTitle = (option.accountTitle ?? "").trim();

      return {
        accountCategory: option.accountNature ?? option.type,
        accountName: disbursementTypeName,
        accountNumber: option.accountCode ?? "",
        accountType: "",
        accountTitle: accountTitle || disbursementTypeName,
        description: accountTitle.toLowerCase() !== disbursementTypeName.toLowerCase() ? accountTitle : "",
        id: option.chartAccountId ?? option.id,
        normalBalance: option.accountNature === "CREDIT" ? "Credit" : "Debit",
        statementGroup: "Income Statement",
        statementSection: option.accountNature ?? "Default Account Expense",
        status: "Active",
      };
    });
}

function createResponsibilityCenterOptions(
  centers: Array<ResponsibilityCenterLookupOption | AppAdvancedDropdownOption>,
): AppAdvancedDropdownOption[] {
  return centers.map((center) => {
    const code = String(center.label ?? center.value ?? "");
    const name = String(center.name ?? "");

    return {
      ...center,
      description: String(center.description ?? center.typeName ?? center.classificationName ?? ""),
      label: code,
      name,
      selectedDetails: code,
      value: name,
    };
  });
}
