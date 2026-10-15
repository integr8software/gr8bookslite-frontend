"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  createAccountingChartAccountOptions,
  getAccountingPartyFallbackValue,
  isGeneratedAccountingEntry,
} from "@/app/src/products/accounting/data/cash-disbursement/disbursement-voucher/DisbursementVoucherAccountingEntryData";
import {
  PurchaseTaxTypeCwt,
  PurchaseTaxTypeEwt,
  PurchaseTaxTypeInputVat,
  PurchaseTaxTypeVat,
  createEwtTaxIdOptionsFromDefaultAccounts,
  createVatTaxIdOptionsFromDefaultAccounts,
} from "@/app/src/shared/data/tax/TaxData";
import { FetchChartAccountsTree } from "@/app/src/products/accounting/services/financial-maintenance/charts-of-accounts/ChartsOfAccountsApi";
import { ChartsOfAccountsQueryKeys } from "@/app/src/products/accounting/services/financial-maintenance/charts-of-accounts/ChartsOfAccountsQueryKeys";
import { DisbursementVoucherQueryKeys } from "@/app/src/products/accounting/services/cash-disbursement/disbursement-voucher/DisbursementVoucherQueryKeys";
import { fetchJournalVoucherMaintenanceTypes } from "@/app/src/products/accounting/services/general-journal/journal-voucher/JournalVoucherService";
import { createPaymentVoucherMaintenanceTypeAccountOptions } from "@/app/src/products/accounting/data/cash-disbursement/shared/PaymentVoucherMaintenanceTypeData";
import { useResponsibilityCenterLookup } from "@/app/src/products/accounting/hooks/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import { useAlphanumericTaxCodes } from "@/app/src/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import { useTaxDefaultAccountOptionGroups } from "@/app/src/shared/hooks/tax/useTaxOptions";
import type { ModuleChartAccount } from "@/app/src/shared/data/accounts/ModuleChartAccountsData";
import type { AlphanumericTaxCode } from "@/app/src/shared/types/tax/AlphanumericTaxCodeTypes";
import type {
  DisbursementLineEntry,
  DisbursementVoucherPartyDropdownOption,
} from "@/app/src/products/accounting/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import type { ChartAccount } from "@/app/src/products/accounting/types/financial-maintenance/charts-of-accounts/ChartsOfAccountsTypes";
import type { ResponsibilityCenterLookupOption } from "@/app/src/products/accounting/types/financial-maintenance/responsibility-center/ResponsibilityCenterLookupTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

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
  const maintenanceTypesQuery = useQuery({
    queryKey: DisbursementVoucherQueryKeys.voucherMaintenanceTypes(activeCompanyId),
    queryFn: fetchJournalVoucherMaintenanceTypes,
    enabled: activeCompanyId !== null,
  });
  const responsibilityCenterLookup = useResponsibilityCenterLookup({}, { enabled: activeCompanyId !== null });
  const taxCodesQuery = useAlphanumericTaxCodes();
  const taxDefaultAccountOptionsQuery = useTaxDefaultAccountOptionGroups();
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);
  const vatOptions = useMemo(
    () =>
      createVatTaxIdOptionsFromDefaultAccounts(
        taxDefaultAccountOptionsQuery.data?.find((group) => group.classification === "input-purchases")?.options ?? [],
      ),
    [taxDefaultAccountOptionsQuery.data],
  );
  const ewtOptions = useMemo(
    () =>
      createEwtTaxIdOptionsFromDefaultAccounts(
        (taxDefaultAccountOptionsQuery.data?.find((group) => group.classification === "purchase-ewt")?.options ?? []).filter(
          (option) => taxCodes.some((tax) => tax.sourceKey === option.sourceKey && (tax.taxType === PurchaseTaxTypeEwt || tax.taxType === PurchaseTaxTypeCwt)),
        ),
      ),
    [taxCodes, taxDefaultAccountOptionsQuery.data],
  );

  const liveChartAccounts = useMemo(() => createSpecificChartAccountOptions(chartAccountsQuery.data ?? []), [chartAccountsQuery.data]);
  const chartAccounts = useMemo(() => createAccountingChartAccountOptions(entries, liveChartAccounts), [entries, liveChartAccounts]);
  const disbursementAccounts = useMemo(
    () => createPaymentVoucherMaintenanceTypeAccountOptions(maintenanceTypesQuery.data ?? []),
    [maintenanceTypesQuery.data],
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
    void maintenanceTypesQuery.refetch();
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
    disbursementAccounts,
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
