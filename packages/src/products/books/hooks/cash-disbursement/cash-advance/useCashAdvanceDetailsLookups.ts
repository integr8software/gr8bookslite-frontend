import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  fetchCashAdvanceDisbursementTypeOptions,
  fetchCashAdvancePartyOptions,
} from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceApi";
import { PartyManagementQueryKeys } from "@gr8books/frontend/products/books/services/party-management/PartyManagementQueryKeys";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentType";
import { createVoucherPaymentTypeOptions } from "@gr8books/frontend/products/books/hooks/cash-disbursement/disbursement-voucher/useDisbursementVoucherDetailsLookups";
import type { CashAdvanceFormValues } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

const CashAdvanceLookupQuerySegment = "cash-disbursement";
const CashAdvanceLookupModuleSegment = "cash-advance";

export function useCashAdvanceDetailsLookups(values: CashAdvanceFormValues) {
  const paymentTypeStore = usePaymentTypeStore();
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
    isPaymentTypeLookupLoading: paymentTypeStore.isLoading,
    partyOptions,
    paymentTypeOptions: [
      { label: "Cash", name: "Cash", value: "Cash" },
      ...createVoucherPaymentTypeOptions({
        currentPaymentType: values.paymentMethod,
        paymentTypeRecords: paymentTypeStore.paymentTypes,
      }).filter((option) => option.value !== "Cash"),
    ],
    refreshPaymentTypes: paymentTypeStore.refreshPaymentTypes,
  };
}
