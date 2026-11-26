"use client";

import { X } from "lucide-react";
import type { ActiveAnnouncement } from "@gr8books/frontend/platform/services/announcements/AnnouncementApi";
import { AnnouncementBannerClassNames } from "@gr8books/frontend/platform/constants/app-shell/AnnouncementConstants";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";

type AnnouncementBannerProps = {
  announcements: ActiveAnnouncement[];
  onDismiss: (id: string) => void;
};

export function AnnouncementBanner({ announcements, onDismiss }: AnnouncementBannerProps) {
  if (!announcements.length) return null;

  return (
    <div className="mb-3 grid gap-2">
      {announcements.map((announcement) => (
        <div
          key={announcement.id}
          role="status"
          className={joinClasses(
            "flex items-start gap-3 rounded-md border px-3 py-2.5 text-darknavy",
            AnnouncementBannerClassNames[announcement.severity],
          )}
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{announcement.title}</p>
            <p className="mt-0.5 whitespace-pre-line text-sm text-darknavy/75">{announcement.body}</p>
          </div>
          <button
            type="button"
            aria-label="Dismiss announcement"
            onClick={() => onDismiss(announcement.id)}
            className="rounded p-1 text-darknavy/60 transition hover:bg-darknavy/10 hover:text-darknavy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
