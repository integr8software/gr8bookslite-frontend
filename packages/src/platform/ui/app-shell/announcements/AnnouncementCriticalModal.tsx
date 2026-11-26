"use client";

import type { ActiveAnnouncementsState } from "@gr8books/frontend/platform/hooks/app-shell/useActiveAnnouncements";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

type AnnouncementCriticalModalProps = Pick<ActiveAnnouncementsState, "criticalAnnouncement" | "hasAcknowledgeError" | "isAcknowledging" | "acknowledge">;

// AppDialog already provides alertdialog semantics, focus trap and initial focus on the confirm button.
export function AnnouncementCriticalModal({ criticalAnnouncement, hasAcknowledgeError, isAcknowledging, acknowledge }: AnnouncementCriticalModalProps) {
  if (!criticalAnnouncement) return null;

  return (
    <AppDialog
      isOpen
      tone="danger"
      title={criticalAnnouncement.title}
      description={<span className="whitespace-pre-line">{criticalAnnouncement.body}</span>}
      confirmLabel="Acknowledge"
      pendingLabel="Acknowledging..."
      isPending={isAcknowledging}
      showCancel={false}
      closeOnBackdrop={false}
      closeOnEscape={false}
      onCancel={() => undefined}
      onConfirm={() => acknowledge(criticalAnnouncement.id)}
      content={
        hasAcknowledgeError ? (
          <p role="alert" className="text-center text-sm font-medium text-coralpink">
            Could not acknowledge this announcement. Please try again.
          </p>
        ) : undefined
      }
    />
  );
}
