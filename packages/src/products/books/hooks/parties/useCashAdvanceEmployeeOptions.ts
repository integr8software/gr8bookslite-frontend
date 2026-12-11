"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchCashAdvanceEmployeeOptions } from "@gr8books/frontend/products/books/services/parties/PartiesApi";
import { PartiesQueryKeys } from "@gr8books/frontend/products/books/services/parties/PartiesQueryKeys";

export function useCashAdvanceEmployeeOptions(consumer: string) {
  const query = useQuery({
    queryKey: PartiesQueryKeys.employeeOptions(consumer),
    queryFn: fetchCashAdvanceEmployeeOptions,
    retry: false,
  });

  return {
    employeeOptions: query.data ?? [],
    isEmployeeOptionsEmpty: query.isSuccess && (query.data?.length ?? 0) === 0,
    isEmployeeOptionsError: query.isError,
    isEmployeeOptionsLoading: query.isLoading,
  };
}
