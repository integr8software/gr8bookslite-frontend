import { useMemo } from "react";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import {
  createSupplierOptionFromLookup,
  getPartyDefaultEwtCode,
  getPartyDefaultVatCode,
} from "@gr8books/frontend/shared/data/tax/PartyTaxDefaultsData";
import {
  createEwtOptions,
  createEwtOptionsFromDefaultAccounts,
  createVatOptions,
  createVatOptionsFromDefaultAccounts,
} from "@gr8books/frontend/shared/data/tax/TaxData";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { usePartyLookup } from "@gr8books/frontend/products/books/hooks/party-management/usePartyLookup";
import { useResponsibilityCenterLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import { useAlphanumericTaxCodes } from "@gr8books/frontend/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";
import { useDisbursementTypeLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/disbursement-type/useDisbursementTypeLookup";
import type { PartyLookupOption } from "@gr8books/frontend/products/books/types/party-management/PartyLookupTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

/** Minimal detail-line shape the lookups read to keep saved values selectable. */
export type DisbursementLineLookupItem = {
  disbursementType?: string;
  disbursementTypeId?: string;
  type?: string;
  accountCode?: string;
  accountTitle?: string;
  responsibilityCenterCode?: string;
  responsibilityCenterName?: string;
  supplierCode?: string;
  supplierName?: string;
};

export type DisbursementLineLookupsOptions = {
  items: DisbursementLineLookupItem[];
  disbursementTypeSearch?: string;
  responsibilityCenterSearch?: string;
  supplierSearch?: string;
};

/**
 * Supplier, disbursement type, responsibility center and tax lookups for detail lines
 * that follow the Petty Cash Voucher layout (Petty Cash Voucher, Request for Payment).
 */
export function useDisbursementLineLookups({
  disbursementTypeSearch = "",
  items,
  responsibilityCenterSearch = "",
  supplierSearch = "",
}: DisbursementLineLookupsOptions) {
  // Normalize search text for lookup requests.
  const trimmedDisbursementTypeSearch = disbursementTypeSearch.trim();
  const trimmedResponsibilityCenterSearch = responsibilityCenterSearch.trim();
  const trimmedSupplierSearch = supplierSearch.trim();
  const partyRecords = usePartyManagementStore((state) => state.records);

  // Load related parties, tax codes, responsibility centers, and disbursement types.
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
  const disbursementTypeLookup = useDisbursementTypeLookup(trimmedDisbursementTypeSearch ? { search: trimmedDisbursementTypeSearch } : {}, {
    staleTime: trimmedDisbursementTypeSearch ? 0 : undefined,
  });

  // Build tax and default-account choices from the loaded setup.
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);
  const vatOptions = useMemo(() => createVatOptions(taxCodes), [taxCodes]);
  const ewtOptions = useMemo(() => createEwtOptions(taxCodes.filter((tax) => tax.taxType.trim().toUpperCase() === "EWT")), [taxCodes]);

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

  // Include values already present on the form even when lookups omit inactive records.
  const disbursementTypeOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = disbursementTypeLookup.data ?? [];
    const existingValues = new Set(options.map((option) => option.value.toLowerCase()));
    const extraOptions: AppAdvancedDropdownOption[] = [];

    items.forEach((item) => {
      const value = item.disbursementType || item.disbursementType || item.type;
      if (value && !existingValues.has(value.toLowerCase())) {
        existingValues.add(value.toLowerCase());
        const isSame = (item.accountTitle || "").trim().toLowerCase() === value.trim().toLowerCase();
        extraOptions.push({
          id: item.disbursementTypeId,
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
          atcCode: getPartyDefaultEwtCode(record, taxCodes),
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

  // Expose lookup choices and lightweight refetch handlers to the entry section.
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
