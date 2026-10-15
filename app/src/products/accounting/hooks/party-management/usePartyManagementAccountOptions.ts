"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchPartyManagementAccountingOptions } from "@/app/src/products/accounting/services/party-management/PartyManagementApi";
import { PartyManagementQueryKeys } from "@/app/src/products/accounting/services/party-management/PartyManagementQueryKeys";
import type {
  PartyAccountingAccountIds,
  PartyAccountingAccountOptions,
} from "@/app/src/products/accounting/types/party-management/PartyManagementTypes";

const EmptyPartyAccountingAccountIds: PartyAccountingAccountIds = {
  customerAdvanceAccount: "",
  defaultPayableAccount: "",
  defaultReceivableAccount: "",
  employeeAdvanceAccount: "",
  employeePayableAccount: "",
  vendorAdvanceAccount: "",
};

const EmptyPartyAccountingAccountOptions: PartyAccountingAccountOptions = {
  customerAdvanceAccount: [],
  defaultPayableAccount: [],
  defaultReceivableAccount: [],
  employeeAdvanceAccount: [],
  employeePayableAccount: [],
  vendorAdvanceAccount: [],
};

export function usePartyManagementAccountOptions() {
  const query = useQuery({
    queryKey: PartyManagementQueryKeys.accountingOptions(),
    queryFn: fetchPartyManagementAccountingOptions,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  return {
    accountOptions: query.data?.accountOptions ?? EmptyPartyAccountingAccountOptions,
    defaultAccounts: query.data?.defaultAccounts ?? EmptyPartyAccountingAccountIds,
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}

export type { PartyAccountingAccountIds as PartyDefaultAccountingAccountIds };
