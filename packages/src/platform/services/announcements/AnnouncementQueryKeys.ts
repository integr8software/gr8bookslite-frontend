export const AnnouncementQueryKeys = {
  active: (companyId?: number | null) => ["announcements", companyId ?? "no-company", "active"] as const,
};
