"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@/app/src/platform/app-shell/hooks/app/useAppStore";
import { ResolveFormSignatorySetup } from "@/app/src/products/accounting/services/system-administration/form-signatory/FormSignatoryApi";
import { FormSignatoryQueryKeys } from "@/app/src/products/accounting/services/system-administration/form-signatory/FormSignatoryQueryKeys";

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
