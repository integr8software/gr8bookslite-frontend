import { BranchManagementHref } from "@/app/src/products/books/constants/system-administration/branch-manager/BranchManagementConstants";
import { ChartsOfAccountsHref } from "@/app/src/products/books/constants/financial-maintenance/charts-of-accounts/ChartsOfAccountsConstants";
import {
  UserListHref,
  UserRoleHref,
} from "@/app/src/products/books/constants/user-management/UserManagementConstants";
import { BranchDashboardSpotlightTutorialOpenEvent } from "@/app/src/products/books/data/dashboard/BranchDashboardSpotlightTutorialData";
import { WorkspaceSpotlightTutorialOpenEvent } from "@/app/src/platform/workspace/data/dashboard/WorkspaceSpotlightTutorialData";
import { ChartsOfAccountsSpotlightTutorialOpenEvent } from "@/app/src/products/books/data/financial-maintenance/charts-of-accounts/ChartsOfAccountsSpotlightTutorialData";
import { BranchManagementSpotlightTutorialOpenEvent } from "@/app/src/products/books/data/system-administration/branch-management/BranchManagementSpotlightTutorialData";
import { UserRoleSpotlightTutorialOpenEvent } from "@/app/src/products/books/data/system-administration/user-management/user-role/UserRoleSpotlightTutorialData";
import { UserListSpotlightTutorialOpenEvent } from "@/app/src/products/books/data/system-administration/user-management/users/UserListSpotlightTutorialData";
import { WorkspaceCompaniesHref, WorkspaceUsersManagementHref } from "@/app/src/platform/workspace/constants/WorkspaceCompanyConstants";
import { WorkspaceBillingSubscriptionHref } from "@/app/src/platform/workspace/constants/billing-and-subscription/WorkspaceBillingSubscriptionConstants";
import { WorkspaceBillingSpotlightTutorialOpenEvent } from "@/app/src/platform/workspace/data/billing-and-subscription/WorkspaceBillingSpotlightTutorialData";
import { WorkspaceAuditLogSpotlightTutorialOpenEvent } from "@/app/src/platform/workspace/data/audit-logs/WorkspaceAuditLogSpotlightTutorialData";
import { WorkspaceAuditLogsHref } from "@/app/src/platform/workspace/constants/audit-logs/WorkspaceAuditLogConstants";
import { WorkspaceCompanySpotlightTutorialOpenEvent } from "@/app/src/platform/workspace/data/companies/WorkspaceCompanySpotlightTutorialData";
import { WorkspaceVouchersAndCouponsSpotlightTutorialOpenEvent } from "@/app/src/platform/workspace/data/vouchers-and-coupons/WorkspaceVouchersAndCouponsSpotlightTutorialData";
import { WorkspaceVouchersAndCouponsHref } from "@/app/src/platform/workspace/constants/vouchers-and-coupons/WorkspaceVouchersAndCouponsConstants";
import { WorkspaceUsersSpotlightTutorialOpenEvent } from "@/app/src/platform/workspace/data/users-management/WorkspaceUsersSpotlightTutorialData";
import {
  WorkspaceUserDrawerSpotlightTutorialOpenEvent,
  WorkspaceUserDrawerSpotlightTutorialPathnamePrefixes,
} from "@/app/src/platform/workspace/data/users-management/WorkspaceUserDrawerSpotlightTutorialData";
import {
  MaintenanceAddSpotlightTutorialOpenEvent,
  MaintenanceAddSpotlightTutorialConfigs,
  MaintenanceSpotlightTutorialConfigs,
  MaintenanceSpotlightTutorialOpenEvent,
} from "@/app/src/shared/data/tour/SpotlightTutorialData";

const SpotlightTutorialEventsByHref: Readonly<Record<string, string>> = {
  ...Object.fromEntries(
    MaintenanceSpotlightTutorialConfigs.map(({ href }) => [
      href,
      MaintenanceSpotlightTutorialOpenEvent,
    ]),
  ),
  "/books/dashboard": BranchDashboardSpotlightTutorialOpenEvent,
  "/master/dashboard": WorkspaceSpotlightTutorialOpenEvent,
  "/workspace/dashboard": WorkspaceSpotlightTutorialOpenEvent,
  [WorkspaceBillingSubscriptionHref]: WorkspaceBillingSpotlightTutorialOpenEvent,
  [WorkspaceAuditLogsHref]: WorkspaceAuditLogSpotlightTutorialOpenEvent,
  [WorkspaceCompaniesHref]: WorkspaceCompanySpotlightTutorialOpenEvent,
  [WorkspaceVouchersAndCouponsHref]:
    WorkspaceVouchersAndCouponsSpotlightTutorialOpenEvent,
  [WorkspaceUsersManagementHref]: WorkspaceUsersSpotlightTutorialOpenEvent,
  [BranchManagementHref]: BranchManagementSpotlightTutorialOpenEvent,
  [ChartsOfAccountsHref]: ChartsOfAccountsSpotlightTutorialOpenEvent,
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
      : null)
  );
}


