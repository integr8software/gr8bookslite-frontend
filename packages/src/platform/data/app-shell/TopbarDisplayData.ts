import { getBranchDisplayLabel } from "@gr8books/frontend/shared/data/branch/BranchDisplayData";
import type {
  MainBranch,
  MainCompany,
} from "@gr8books/frontend/platform/types/app-shell/MainLayoutDomainTypes";
import type { MainTopbarUser } from "@gr8books/frontend/platform/types/app-shell/MainTopbarTypes";

export function getCompanySwitcherDescription(company: MainCompany) {
  const statusLabel = company.status;

  if (company.businessKind || statusLabel) {
    return [statusLabel, company.businessKind].filter(Boolean).join(" - ");
  }

  const branchLabel =
    company.branchName && company.branchCode
      ? `${company.branchName} (${company.branchCode})`
      : company.branchName;

  return [company.helperText, branchLabel].filter(Boolean).join(" - ");
}

export function getBranchLabel(branch: MainBranch) {
  return getBranchDisplayLabel(branch);
}

export function getTopbarUserDescriptor(currentUser: MainTopbarUser) {
  return currentUser.userRoleDetails?.name ?? currentUser.userRole;
}
