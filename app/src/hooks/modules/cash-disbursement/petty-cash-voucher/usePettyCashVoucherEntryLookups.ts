import { useMemo } from "react";
import { getPartyDisplayName } from "@/app/src/data/modules/party-management/PartyManagementData";
import { getPartyDefaultEwtCode, getPartyDefaultVatCode } from "@/app/src/data/shared/tax/PartyTaxDefaultsData";
import {
  createEwtOptions,
  createEwtOptionsFromDefaultAccounts,
  createVatOptions,
  createVatOptionsFromDefaultAccounts,
} from "@/app/src/data/shared/tax/TaxData";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import { usePartyLookup } from "@/app/src/hooks/modules/party-management/usePartyLookup";
import { useResponsibilityCenterLookup } from "@/app/src/hooks/modules/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import { useAlphanumericTaxCodes } from "@/app/src/hooks/shared/tax/useAlphanumericTaxCodeOptions";
import { useTaxDefaultAccountOptionGroups } from "@/app/src/hooks/shared/tax/useTaxOptions";
import { useDisbursementTypeLookup } from "@/app/src/hooks/modules/financial-maintenance/disbursement-type/useDisbursementTypeLookup";
import type { PettyCashVoucherItem } from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import type { PartyLookupOption } from "@/app/src/types/modules/party-management/PartyLookupTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import type { AlphanumericTaxCode } from "@/app/src/types/shared/tax/AlphanumericTaxCodeTypes";

type UsePettyCashVoucherEntryLookupsOptions = {
  items: PettyCashVoucherItem[];
  disbursementTypeSearch?: string;
  responsibilityCenterSearch?: string;
  supplierSearch?: string;
};

export function usePettyCashVoucherEntryLookups({
  disbursementTypeSearch = "",
  items,
  responsibilityCenterSearch = "",
  supplierSearch = "",
}: UsePettyCashVoucherEntryLookupsOptions) {
  const trimmedDisbursementTypeSearch = disbursementTypeSearch.trim();
  const trimmedResponsibilityCenterSearch = responsibilityCenterSearch.trim();
  const trimmedSupplierSearch = supplierSearch.trim();
  const partyRecords = usePartyManagementStore((state) => state.records);
  const partyLookupQuery = usePartyLookup(
    {
      detail: "complete",
      ...(trimmedSupplierSearch ? { search: trimmedSupplierSearch } : {}),
    },
    { staleTime: trimmedSupplierSearch ? 0 : undefined },
  );
  const taxCodesQuery = useAlphanumericTaxCodes();
  const taxDefaultAccountOptionsQuery = useTaxDefaultAccountOptionGroups();
  const responsibilityCentersQuery = useResponsibilityCenterLookup(
    trimmedResponsibilityCenterSearch ? { search: trimmedResponsibilityCenterSearch } : {},
    { staleTime: trimmedResponsibilityCenterSearch ? 0 : undefined },
  );
  const disbursementTypeLookup = useDisbursementTypeLookup(
    trimmedDisbursementTypeSearch ? { search: trimmedDisbursementTypeSearch } : {},
    { staleTime: trimmedDisbursementTypeSearch ? 0 : undefined },
  );

  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);
  const vatOptions = useMemo(() => createVatOptions(taxCodes), [taxCodes]);
  const ewtOptions = useMemo(() => createEwtOptions(taxCodes), [taxCodes]);

  const vatDefaultAccountOptions = useMemo(
    () =>
      createVatOptionsFromDefaultAccounts(
        taxDefaultAccountOptionsQuery.data?.find((group) => group.classification === "input-purchases")?.options ?? [],
      ),
    [taxDefaultAccountOptionsQuery.data],
  );

  const ewtDefaultAccountOptions = useMemo(
    () =>
      createEwtOptionsFromDefaultAccounts(
        taxDefaultAccountOptionsQuery.data?.find((group) => group.classification === "purchase-ewt")?.options ?? [],
      ),
    [taxDefaultAccountOptionsQuery.data],
  );

  const disbursementTypeOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = disbursementTypeLookup.data ?? [];
    const existingValues = new Set(options.map((option) => option.value.toLowerCase()));
    const extraOptions: AppAdvancedDropdownOption[] = [];

    items.forEach((item) => {
      const value = item.disbursementType || item.expenseType || item.type;
      if (value && !existingValues.has(value.toLowerCase())) {
        existingValues.add(value.toLowerCase());
        const isSame = (item.accountTitle || "").trim().toLowerCase() === value.trim().toLowerCase();
        extraOptions.push({
          id: item.expenseTypeId,
          name: value,
          value,
          label: item.accountCode || "",
          description: !isSame ? item.accountTitle || "" : "",
          accountCode: item.accountCode || "",
          accountTitle: item.accountTitle || "",
        });
      }
    });

    return [...options, ...extraOptions];
  }, [disbursementTypeLookup.data, items]);

  const responsibilityCenterOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = [...(responsibilityCentersQuery.data ?? [])];
    const existingValues = new Set(
      options.flatMap((option) => [option.value, option.label].filter(Boolean).map((value) => String(value).toLowerCase())),
    );
    const extraOptions: AppAdvancedDropdownOption[] = [];

    items.forEach((item) => {
      const value = item.responsibilityCenterCode || item.responsibilityCenterName;

      if (value && !existingValues.has(value.toLowerCase())) {
        existingValues.add(value.toLowerCase());
        extraOptions.push({
          label: item.responsibilityCenterCode || value,
          name: item.responsibilityCenterName || value,
          value,
        });
      }
    });

    return [...options, ...extraOptions];
  }, [items, responsibilityCentersQuery.data]);

  const supplierOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = new Map<string, AppAdvancedDropdownOption>();

    (partyLookupQuery.data ?? []).forEach((option) => {
      const code = option.value || option.label;
      if (code) {
        options.set(code, createSupplierOptionFromLookup(option, code, taxCodes));
      }
    });

    partyRecords.forEach((record) => {
      if (!options.has(record.partyCodeNo)) {
        options.set(record.partyCodeNo, {
          defaultResponsibilityCenterId: record.defaultResponsibilityCenterId,
          defaultResponsibilityCenterName: record.defaultResponsibilityCenterName,
          defaultPurchaseEwtTaxSourceKey: record.defaultPurchaseEwtTaxSourceKey,
          defaultPurchaseInputVatTaxSourceKey: record.defaultPurchaseInputVatTaxSourceKey,
          ewtCode: getPartyDefaultEwtCode(record, taxCodes),
          label: record.partyCodeNo,
          name: getPartyDisplayName(record),
          vatCode: getPartyDefaultVatCode(record, taxCodes),
          value: record.partyCodeNo,
        });
      }
    });

    const existingCodes = new Set(options.keys());
    const existingNames = new Set(Array.from(options.values()).map((option) => option.name.toLowerCase()));
    const extraOptions: AppAdvancedDropdownOption[] = [];

    items.forEach((item) => {
      if (item.supplierName && !existingNames.has(item.supplierName.toLowerCase())) {
        const code = item.supplierCode || item.supplierName;
        if (!existingCodes.has(code)) {
          existingCodes.add(code);
          existingNames.add(item.supplierName.toLowerCase());
          extraOptions.push({
            label: item.supplierCode || code,
            name: item.supplierName,
            value: code,
          });
        }
      }
    });

    return [...Array.from(options.values()), ...extraOptions];
  }, [items, partyLookupQuery.data, partyRecords, taxCodes]);

  return {
    disbursementTypeOptions,
    ewtDefaultAccountOptions,
    ewtOptions,
    handleDisbursementTypeLookupOpen: () => {
      void disbursementTypeLookup.refetch();
    },
    handleResponsibilityCenterLookupOpen: () => {
      void responsibilityCentersQuery.refetch();
    },
    handleSupplierLookupOpen: () => {
      void partyLookupQuery.refetch();
    },
    handleTaxLookupOpen: () => {
      void taxCodesQuery.refetch();
      void taxDefaultAccountOptionsQuery.refetch();
    },
    responsibilityCenterOptions,
    supplierOptions,
    taxCodes,
    vatDefaultAccountOptions,
    vatOptions,
  };
}

function createSupplierOptionFromLookup(option: PartyLookupOption, code: string, taxCodes: AlphanumericTaxCode[]) {
  return {
    ...option,
    defaultPurchaseEwtTaxSourceKey: option.defaultPurchaseEwtTaxSourceKey,
    defaultPurchaseInputVatTaxSourceKey: option.defaultPurchaseInputVatTaxSourceKey,
    defaultResponsibilityCenterId: option.defaultResponsibilityCenterId,
    defaultResponsibilityCenterName: option.defaultResponsibilityCenterName,
    ewtCode: option.ewtCode || getPartyDefaultEwtCode(option, taxCodes),
    label: option.label || code,
    name: option.name || code,
    vatCode: option.vatCode || getPartyDefaultVatCode(option, taxCodes),
    value: code,
  };
}
