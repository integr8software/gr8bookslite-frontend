import type { MainNotificationTab } from "@gr8books/frontend/platform/types/app-shell/MainLayoutTypes";
import type { MainNotification } from "@gr8books/frontend/platform/types/app-shell/MainLayoutDomainTypes";
import type { ApprovalTransactionApiRecord } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";
import type { ApprovalOutcomeNotificationRecord } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import type { ActiveAnnouncement } from "@gr8books/frontend/platform/services/announcements/AnnouncementApi";
import type { WorkspaceInvitation } from "@gr8books/frontend/platform/services/workspace/users/WorkspaceInvitationApi";
import { WorkspaceUsersManagementHref } from "@gr8books/frontend/platform/constants/workspace/WorkspaceCompanyConstants";
import { getApprovalTransactionSourceHref } from "@gr8books/frontend/products/books/data/approval-management/ApprovalTransactionData";

// Matches the backend scope for notifications about managing workspace users.
const WorkspaceUserNotificationScope = "WORKSPACE_USER";
const ApprovalTransactionsHref = "/books/system-administration/approval-management/approval-transactions";

export function getApprovalNotifications(
  transactions: ApprovalTransactionApiRecord[],
  current: MainNotification[],
): MainNotification[] {
  const previous = new Map(current.map((notification) => [notification.id, notification]));

  return transactions.flatMap((transaction) => {
    if (!transaction.canUpdateStatus) return [];
    const status = transaction.status.trim().toUpperCase();
    if (status === "APPROVED" || status === "DISAPPROVED") return [];

    const href = getApprovalTransactionSourceHref({ moduleScope: transaction.moduleScope, referenceId: transaction.referenceId })
      ?? ApprovalTransactionsHref;

    const id = `approval-transaction-${transaction.id}`;
    const body = `${transaction.referenceNo} needs your approval.`;
    return [{
      id,
      title: `${transaction.moduleName || transaction.moduleScope} approval`,
      body,
      href,
      time: "Pending",
      sortAt: Date.parse(transaction.requestedAt),
      isRead: previous.get(id)?.body === body ? previous.get(id)!.isRead : false,
    }];
  });
}

export function getApprovalOutcomeNotifications(records: ApprovalOutcomeNotificationRecord[]): MainNotification[] {
  return records.map((record) => ({
    id: `approval-outcome-${record.id}`,
    title: record.title,
    body: record.body,
    href:
      record.moduleScope === WorkspaceUserNotificationScope
        ? WorkspaceUsersManagementHref
        : (getApprovalTransactionSourceHref({ moduleScope: record.moduleScope, referenceId: record.referenceId }) ??
          ApprovalTransactionsHref),
    time: new Date(record.createdAt).toLocaleString(),
    sortAt: Date.parse(record.createdAt),
    isRead: record.isRead,
  }));
}

export function getAnnouncementNotifications(records: ActiveAnnouncement[]): MainNotification[] {
  return records.map((record) => ({
    id: `announcement-${record.id}`,
    title: record.title,
    body: record.body,
    href: undefined,
    time: new Date(record.publishAt).toLocaleString(),
    sortAt: Date.parse(record.publishAt),
    isRead: record.isRead,
    tag: "Announcement",
    severity: record.severity,
  }));
}

export function getInvitationNotifications(records: WorkspaceInvitation[], current: MainNotification[]): MainNotification[] {
  return records.map((record) => {
    // The invitation time is part of the id, so inviting the person again shows as unread.
    const id = `invitation-${record.companyId}-${record.invitedAt}`;
    return {
      id,
      title: `Invitation to join ${record.companyName}`,
      body: `${record.invitedByName ?? "An admin"} invited you to this company. You get access after you accept.`,
      time: new Date(record.invitedAt).toLocaleString(),
      sortAt: Date.parse(record.invitedAt),
      isRead: current.find((notification) => notification.id === id)?.isRead ?? false,
      invitation: { companyId: record.companyId, companyName: record.companyName },
    };
  });
}

export function sortNotificationsNewestFirst(notifications: MainNotification[]): MainNotification[] {
  return [...notifications].sort((a, b) => (b.sortAt || 0) - (a.sortAt || 0));
}

export function getEmptyNotificationContent(tab: MainNotificationTab) {
  if (tab === "all") {
    return {
      title: "No notifications yet",
      description: "When you receive an update, you'll see it here.",
    };
  }

  if (tab === "unread") {
    return {
      title: "You're all caught up",
      description: "You have no unread notifications.",
    };
  }

  return {
    title: "No read notifications",
    description: "Notifications you mark as read will appear here.",
  };
}
