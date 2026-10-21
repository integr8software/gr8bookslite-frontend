"use client";

import { WorkspaceAuditLogsHref } from "@gr8books/platform/constants/workspace/audit-logs/WorkspaceAuditLogConstants";
import {
  WorkspaceAuditLogSpotlightTutorialOpenEvent,
  WorkspaceAuditLogSpotlightTutorialSteps,
  WorkspaceAuditLogSpotlightTutorialStorageKey,
} from "@gr8books/platform/data/workspace/audit-logs/WorkspaceAuditLogSpotlightTutorialData";
import { useSpotlightTutorial } from "@gr8books/shared/hooks/tour/useSpotlightTutorial";
import {
  SpotlightTour,
  SpotlightTourBadge,
} from "@gr8books/shared/ui/tour/SpotlightTour";

export function WorkspaceAuditLogSpotlightTutorial() {
  const { completeTutorial, isOpen, skipTutorial } = useSpotlightTutorial({
    href: WorkspaceAuditLogsHref,
    openEvent: WorkspaceAuditLogSpotlightTutorialOpenEvent,
    storageKey: WorkspaceAuditLogSpotlightTutorialStorageKey,
  });

  return (
    <SpotlightTour
      ariaLabel="Workspace audit logs tutorial"
      badge={<SpotlightTourBadge>Audit logs guide</SpotlightTourBadge>}
      isOpen={isOpen}
      steps={WorkspaceAuditLogSpotlightTutorialSteps}
      onComplete={completeTutorial}
      onSkip={skipTutorial}
    />
  );
}
