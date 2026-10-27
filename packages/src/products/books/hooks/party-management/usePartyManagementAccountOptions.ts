"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchPartyManagementAccountingOptions } from "@gr8books/frontend/products/books/services/party-management/PartyManagementApi";
import { PartyManagementQueryKeys } from "@gr8books/frontend/products/books/services/party-management/PartyManagementQueryKeys";
import type {
  PartyAccountingAccountIds,
  PartyAccountingAccountOptions,
} from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";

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
