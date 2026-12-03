import type { ActiveAnnouncementDtoSeverity } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export const AnnouncementSeverityLabels: Record<ActiveAnnouncementDtoSeverity, string> = {
  INFO: "Info",
  WARNING: "Warning",
  CRITICAL: "Critical",
};

// Full class strings so Tailwind can see them.
export const AnnouncementSeverityBadgeClassNames: Record<ActiveAnnouncementDtoSeverity, string> = {
  INFO: "bg-skyblue/15 text-darknavy",
  WARNING: "bg-citron/25 text-darknavy",
  CRITICAL: "bg-coralpink/20 text-darknavy",
};

export const AnnouncementBannerClassNames = {
  WARNING: "border-citron/60 bg-citron/15",
  CRITICAL: "border-coralpink/60 bg-coralpink/15",
  INFO: "border-skyblue/60 bg-skyblue/15",
} as const satisfies Record<ActiveAnnouncementDtoSeverity, string>;
