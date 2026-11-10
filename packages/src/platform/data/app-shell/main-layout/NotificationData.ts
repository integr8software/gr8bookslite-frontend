import type { MainNotificationTab } from "@gr8books/frontend/platform/types/app-shell/MainLayoutTypes";
import type { MainNotification } from "@gr8books/frontend/platform/types/app-shell/MainLayoutDomainTypes";
import type { ApprovalTransactionApiRecord } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";
import { getApprovalTransactionSourceHref } from "@gr8books/frontend/products/books/data/approval-management/ApprovalTransactionData";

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
      isRead: previous.get(id)?.body === body ? previous.get(id)!.isRead : false,
    }];
  });
}

export function getEmptyNotificationText(tab: MainNotificationTab) {
  if (tab === "all") return "Notifications will appear here.";
  return tab === "unread"
    ? "Unread notifications will appear here."
    : "Read notifications will appear here.";
}
