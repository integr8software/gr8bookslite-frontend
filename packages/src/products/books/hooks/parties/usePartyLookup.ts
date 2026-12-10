import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { DefaultLookupStaleTime } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";
import {
  fetchCustomerLookupOptions,
  fetchEmployeeLookupOptions,
  fetchPartyLookupOptions,
  fetchVendorLookupOptions,
} from "@gr8books/frontend/products/books/services/parties/PartyLookupApi";
import { PartiesQueryKeys } from "@gr8books/frontend/products/books/services/parties/PartiesQueryKeys";
import type { PartyLookupOption, PartyLookupQuery } from "@gr8books/frontend/products/books/types/parties/PartyLookupTypes";

export function usePartyLookup(
  query: PartyLookupQuery = { detail: "complete" },
  options?: Omit<UseQueryOptions<PartyLookupOption[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: PartiesQueryKeys.lookups(query),
    queryFn: () => fetchPartyLookupOptions(query),
    staleTime: DefaultLookupStaleTime,
    ...options,
  });
}

export function useVendorLookup(
  query: Omit<PartyLookupQuery, "partyType"> = {},
  options?: Omit<UseQueryOptions<PartyLookupOption[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: PartiesQueryKeys.lookups({ ...query, partyType: "VENDOR" }),
    queryFn: () => fetchVendorLookupOptions(query),
    staleTime: DefaultLookupStaleTime,
    ...options,
  });
}

export function useCustomerLookup(
  query: Omit<PartyLookupQuery, "partyType"> = {},
  options?: Omit<UseQueryOptions<PartyLookupOption[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: PartiesQueryKeys.lookups({ ...query, partyType: "CUSTOMER" }),
    queryFn: () => fetchCustomerLookupOptions(query),
    staleTime: DefaultLookupStaleTime,
    ...options,
  });
}

export function useEmployeeLookup(
  query: Omit<PartyLookupQuery, "partyType"> = {},
  options?: Omit<UseQueryOptions<PartyLookupOption[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: PartiesQueryKeys.lookups({ ...query, partyType: "EMPLOYEE" }),
    queryFn: () => fetchEmployeeLookupOptions(query),
    staleTime: DefaultLookupStaleTime,
    ...options,
  });
}
