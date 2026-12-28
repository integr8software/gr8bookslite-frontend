import { AccountingSetupHref } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupStatus";
import { AccountingSetupSpotlightOpenEvent } from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupSpotlightData";
import { BranchManagementHref } from "@gr8books/frontend/products/books/constants/system-administration/branch-manager/BranchManagementConstants";
import { ChartOfAccountsHref } from "@gr8books/frontend/products/books/constants/financial-setup/chart-of-accounts/ChartOfAccountsConstants";
import {
  UserListHref,
  UserRoleHref,
} from "@gr8books/frontend/products/books/constants/user-management/UserManagementConstants";
import { PostDatedCheckHref } from "@gr8books/frontend/products/books/constants/cash-receipts/post-dated-check/PostDatedCheckConstants";
import {
  PostDatedCheckSpotlightTutorialFormPrefixes,
  PostDatedCheckSpotlightTutorialOpenEvent,
} from "@gr8books/frontend/products/books/data/cash-receipts/post-dated-check/PostDatedCheckSpotlightTutorialData";
import { BranchDashboardSpotlightTutorialOpenEvent } from "@gr8books/frontend/products/books/data/dashboard/BranchDashboardSpotlightTutorialData";
import { WorkspaceSpotlightTutorialOpenEvent } from "@gr8books/frontend/platform/data/workspace/dashboard/WorkspaceSpotlightTutorialData";
import { ChartOfAccountsSpotlightTutorialOpenEvent } from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsSpotlightTutorialData";
import { BranchManagementSpotlightTutorialOpenEvent } from "@gr8books/frontend/products/books/data/system-administration/branch-management/BranchManagementSpotlightTutorialData";
import { UserRoleSpotlightTutorialOpenEvent } from "@gr8books/frontend/products/books/data/system-administration/user-management/user-role/UserRoleSpotlightTutorialData";
import { UserListSpotlightTutorialOpenEvent } from "@gr8books/frontend/products/books/data/system-administration/user-management/users/UserListSpotlightTutorialData";
import { WorkspaceCompaniesHref, WorkspaceUsersManagementHref } from "@gr8books/frontend/platform/constants/workspace/WorkspaceCompanyConstants";
import { WorkspaceBillingSubscriptionHref } from "@gr8books/frontend/platform/constants/workspace/billing-and-subscription/WorkspaceBillingSubscriptionConstants";
import { WorkspaceBillingSpotlightTutorialOpenEvent } from "@gr8books/frontend/platform/data/workspace/billing-and-subscription/WorkspaceBillingSpotlightTutorialData";
import { WorkspaceAuditLogSpotlightTutorialOpenEvent } from "@gr8books/frontend/platform/data/workspace/audit-logs/WorkspaceAuditLogSpotlightTutorialData";
import { WorkspaceAuditLogsHref } from "@gr8books/frontend/platform/constants/workspace/audit-logs/WorkspaceAuditLogConstants";
import { WorkspaceCompanySpotlightTutorialOpenEvent } from "@gr8books/frontend/platform/data/workspace/companies/WorkspaceCompanySpotlightTutorialData";
import { WorkspaceVouchersAndCouponsSpotlightTutorialOpenEvent } from "@gr8books/frontend/platform/data/workspace/vouchers-and-coupons/WorkspaceVouchersAndCouponsSpotlightTutorialData";
import { WorkspaceVouchersAndCouponsHref } from "@gr8books/frontend/platform/constants/workspace/vouchers-and-coupons/WorkspaceVouchersAndCouponsConstants";
import { WorkspaceUsersSpotlightTutorialOpenEvent } from "@gr8books/frontend/platform/data/workspace/users-management/WorkspaceUsersSpotlightTutorialData";
import {
  WorkspaceUserDrawerSpotlightTutorialOpenEvent,
  WorkspaceUserDrawerSpotlightTutorialPathnamePrefixes,
} from "@gr8books/frontend/platform/data/workspace/users-management/WorkspaceUserDrawerSpotlightTutorialData";
import {
  MaintenanceAddSpotlightTutorialOpenEvent,
  MaintenanceAddSpotlightTutorialConfigs,
  MaintenanceSpotlightTutorialConfigs,
  MaintenanceSpotlightTutorialOpenEvent,
} from "@gr8books/frontend/shared/data/tour/SpotlightTutorialData";

const SpotlightTutorialEventsByHref: Readonly<Record<string, string>> = {
  ...Object.fromEntries(
    MaintenanceSpotlightTutorialConfigs.map(({ href }) => [
      href,
      MaintenanceSpotlightTutorialOpenEvent,
    ]),
  ),
  "/books/dashboard": BranchDashboardSpotlightTutorialOpenEvent,
  [AccountingSetupHref]: AccountingSetupSpotlightOpenEvent,
  "/master/dashboard": WorkspaceSpotlightTutorialOpenEvent,
  "/workspace/dashboard": WorkspaceSpotlightTutorialOpenEvent,
  [WorkspaceBillingSubscriptionHref]: WorkspaceBillingSpotlightTutorialOpenEvent,
  [WorkspaceAuditLogsHref]: WorkspaceAuditLogSpotlightTutorialOpenEvent,
  [WorkspaceCompaniesHref]: WorkspaceCompanySpotlightTutorialOpenEvent,
  [WorkspaceVouchersAndCouponsHref]:
    WorkspaceVouchersAndCouponsSpotlightTutorialOpenEvent,
  [WorkspaceUsersManagementHref]: WorkspaceUsersSpotlightTutorialOpenEvent,
  [BranchManagementHref]: BranchManagementSpotlightTutorialOpenEvent,
  [ChartOfAccountsHref]: ChartOfAccountsSpotlightTutorialOpenEvent,
  [PostDatedCheckHref]: PostDatedCheckSpotlightTutorialOpenEvent,
  [UserListHref]: UserListSpotlightTutorialOpenEvent,
  [UserRoleHref]: UserRoleSpotlightTutorialOpenEvent,
};

export function getSpotlightTutorialOpenEvent(href: string) {
  const normalizedHref = href.split(/[?#]/, 1)[0].replace(/\/+$/, "") || "/";
  const maintenanceAddConfig = MaintenanceAddSpotlightTutorialConfigs.find(
    (config) => normalizedHref === `${config.href}/add`,
  );

  return (
    SpotlightTutorialEventsByHref[normalizedHref] ??
    (maintenanceAddConfig ? MaintenanceAddSpotlightTutorialOpenEvent : null) ??
    (WorkspaceUserDrawerSpotlightTutorialPathnamePrefixes.some(
      (pathnamePrefix) => normalizedHref.startsWith(pathnamePrefix),
    )
      ? WorkspaceUserDrawerSpotlightTutorialOpenEvent
      : null) ??
    (PostDatedCheckSpotlightTutorialFormPrefixes.some((pathnamePrefix) => normalizedHref.startsWith(pathnamePrefix))
      ? PostDatedCheckSpotlightTutorialOpenEvent
      : null)
  );
}


