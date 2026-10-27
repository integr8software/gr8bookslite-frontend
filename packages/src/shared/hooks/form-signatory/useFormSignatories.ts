"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { ResolveFormSignatorySetup } from "@gr8books/frontend/products/books/services/system-administration/form-signatory/FormSignatoryApi";
import { FormSignatoryQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/form-signatory/FormSignatoryQueryKeys";

export function useFormSignatories(moduleCode: string) {
  const accessToken = useAppStore((state) => state.accessToken);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const query = useQuery({
    queryKey: FormSignatoryQueryKeys.resolve(activeBranchId, [moduleCode]),
    queryFn: () => ResolveFormSignatorySetup(accessToken, activeBranchId!, [moduleCode]),
    enabled: Boolean(accessToken && activeBranchId !== null),
  });

  return {
    signatories: query.data?.rows ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
