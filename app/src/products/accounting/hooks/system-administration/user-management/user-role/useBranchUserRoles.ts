import { useQuery } from "@tanstack/react-query";
import type { UserRoleRecord } from "@/app/src/products/accounting/data/system-administration/user-management/UserManagementData";
import { GetBranchRoles } from "@/app/src/products/accounting/services/system-administration/user-management/user-role/BranchUserRoleApi";
import { UserRoleQueryKeys } from "@/app/src/products/accounting/services/system-administration/user-management/user-role/UserRoleQueryKeys";

export function useBranchUserRoles({
  accessToken,
  branchId,
}: {
  accessToken: string | null;
  branchId: string | null;
}) {
  return useQuery<UserRoleRecord[]>({
    enabled: Boolean(accessToken && branchId),
    queryKey: UserRoleQueryKeys.branchRoles(branchId ?? ""),
    queryFn: () => GetBranchRoles(branchId ?? ""),
  });
}
