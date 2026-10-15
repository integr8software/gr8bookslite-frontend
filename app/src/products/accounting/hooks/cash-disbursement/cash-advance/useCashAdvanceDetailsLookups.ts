import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  fetchCashAdvanceDisbursementTypeOptions,
  fetchCashAdvancePartyOptions,
} from "@/app/src/products/accounting/services/cash-disbursement/cash-advance/CashAdvanceApi";
import { PartyManagementQueryKeys } from "@/app/src/products/accounting/services/party-management/PartyManagementQueryKeys";
import type { CashAdvanceFormValues } from "@/app/src/products/accounting/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

const CashAdvanceLookupQuerySegment = "cash-disbursement";
const CashAdvanceLookupModuleSegment = "cash-advance";

export function useCashAdvanceDetailsLookups(values: CashAdvanceFormValues) {
  const partyQuery = useQuery({
    queryKey: PartyManagementQueryKeys.cashAdvancePartyOptions(),
    queryFn: fetchCashAdvancePartyOptions,
  });
  const disbursementTypeQuery = useQuery({
    queryKey: [CashAdvanceLookupQuerySegment, CashAdvanceLookupModuleSegment, "disbursement-type-options"],
    queryFn: fetchCashAdvanceDisbursementTypeOptions,
  });

  const partyOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options: AppAdvancedDropdownOption[] = (partyQuery.data ?? []).map((party) => ({
      ...party,
      label: party.partyCode || party.label || party.name,
      value: party.partyCode || party.label || party.name,
    }));

    if (values.partyCode && !options.some((option) => option.value === values.partyCode)) {
      options.unshift({
        name: values.partyName || values.partyCode,
        label: values.partyCode,
        value: values.partyCode,
        partyCode: values.partyCode,
        partyName: values.partyName,
      });
    }

    return options;
  }, [partyQuery.data, values.partyCode, values.partyName]);

  const accountOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options: AppAdvancedDropdownOption[] = (disbursementTypeQuery.data ?? []).map((account) => ({
      ...account,
      label: account.disbursementTypeName || account.name,
      value: account.disbursementTypeId || account.value,
    }));

    if (values.accountCode && !options.some((option) => option.value === values.disbursementTypeId)) {
      options.unshift({
        name: values.accountTitle || values.accountCode,
        label: values.accountCode,
        value: values.disbursementTypeId || values.accountCode,
        accountCode: values.accountCode,
        accountTitle: values.accountTitle,
      });
    }

    return options;
  }, [disbursementTypeQuery.data, values.accountCode, values.accountTitle, values.disbursementTypeId]);

  return {
    accountOptions,
    isAccountLookupLoading: disbursementTypeQuery.isLoading,
    isPartyLookupLoading: partyQuery.isLoading,
    partyOptions,
  };
}
