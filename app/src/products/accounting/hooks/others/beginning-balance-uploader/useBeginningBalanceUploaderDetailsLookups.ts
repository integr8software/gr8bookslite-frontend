"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPartyDisplayName } from "@/app/src/products/accounting/data/party-management/PartyManagementData";
import { fetchPartyManagementRecords } from "@/app/src/products/accounting/services/party-management/PartyManagementApi";
import { PartyManagementQueryKeys } from "@/app/src/products/accounting/services/party-management/PartyManagementQueryKeys";
import { ModuleChartAccounts } from "@/app/src/shared/data/accounts/ModuleChartAccountsData";
import { useTaxes } from "@/app/src/shared/hooks/tax/useTaxOptions";
import {
  createEwtOptions,
  createVatOptions,
} from "@/app/src/shared/data/tax/TaxRateDialogData";
import type { AppAdvancedDropdownOption } from "@/app/src/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

const DefaultResponsibilityCenterOptions: AppAdvancedDropdownOption[] = [
  { label: "RC-001", name: "Head Office / Administration", value: "Head Office / Administration" },
  { label: "RC-002", name: "Sales & Marketing", value: "Sales & Marketing" },
  { label: "RC-003", name: "Accounting & Finance", value: "Accounting & Finance" },
  { label: "RC-004", name: "Operations & Logistics", value: "Operations & Logistics" },
  { label: "RC-005", name: "Information Technology", value: "Information Technology" },
];

export function useBeginningBalanceUploaderDetailsLookups() {
  const partiesQuery = useQuery({
    queryKey: PartyManagementQueryKeys.records(),
    queryFn: fetchPartyManagementRecords,
  });

  const taxCodesQuery = useTaxes();
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);
  const vatOptions = useMemo(() => createVatOptions(taxCodes), [taxCodes]);
  const ewtOptions = useMemo(() => createEwtOptions(taxCodes), [taxCodes]);

  const partyRecords = useMemo(() => partiesQuery.data?.records ?? [], [partiesQuery.data?.records]);

  const partyOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    return partyRecords
      .filter((party) => party.status === "Active")
      .map((party) => ({
        description: party.partyTypes.join(", "),
        label: party.partyCodeNo,
        name: getPartyDisplayName(party),
        value: party.partyCodeNo,
      }));
  }, [partyRecords]);

  return {
    ewtOptions,
    isPartiesError: partiesQuery.isError,
    isPartiesLoading: partiesQuery.isLoading,
    partyOptions,
    partyRecords,
    postingAccounts: ModuleChartAccounts,
    responsibilityCenterOptions: DefaultResponsibilityCenterOptions,
    taxCodes,
    vatOptions,
  };
}

