"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchPartiesAccountingOptions } from "@gr8books/frontend/products/books/services/parties/PartiesApi";
import { PartiesQueryKeys } from "@gr8books/frontend/products/books/services/parties/PartiesQueryKeys";
import type {
  PartyAccountingAccountIds,
  PartyAccountingAccountOptions,
} from "@gr8books/frontend/products/books/types/parties/PartiesTypes";

const EmptyPartyAccountingAccountIds: PartyAccountingAccountIds = {
  customerAdvanceAccount: "",
  defaultPayableAccount: "",
  defaultReceivableAccount: "",
  employeePayableAccount: "",
  vendorAdvanceAccount: "",
};

const EmptyPartyAccountingAccountOptions: PartyAccountingAccountOptions = {
  customerAdvanceAccount: [],
  defaultPayableAccount: [],
  defaultReceivableAccount: [],
  employeePayableAccount: [],
  vendorAdvanceAccount: [],
};

export function usePartiesAccountOptions() {
  const query = useQuery({
    queryKey: PartiesQueryKeys.accountingOptions(),
    queryFn: fetchPartiesAccountingOptions,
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
