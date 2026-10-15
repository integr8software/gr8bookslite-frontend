import type { MainNotificationTab } from "@/app/src/platform/app-shell/types/MainLayoutTypes";

export function getEmptyNotificationText(tab: MainNotificationTab) {
  if (tab === "all") return "Notifications will appear here.";
  return tab === "unread"
    ? "Unread notifications will appear here."
    : "Read notifications will appear here.";
}
