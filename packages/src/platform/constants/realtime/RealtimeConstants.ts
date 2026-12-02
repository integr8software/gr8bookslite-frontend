export const RealtimeEvents = {
  notificationsChanged: "notifications.changed",
  approvalsChanged: "approvals.changed",
  announcementsChanged: "announcements.changed",
  dataChanged: "data.changed",
} as const;

// Referenced directly so Next inlines it at build time.
export const RealtimeEnabled = Boolean(process.env.NEXT_PUBLIC_REALTIME_URL?.trim());

export const RealtimeNamespace = "/realtime";
