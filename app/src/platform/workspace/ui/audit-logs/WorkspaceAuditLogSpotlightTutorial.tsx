"use client";

import { WorkspaceAuditLogsHref } from "@/app/src/platform/workspace/constants/audit-logs/WorkspaceAuditLogConstants";
import {
  WorkspaceAuditLogSpotlightTutorialOpenEvent,
  WorkspaceAuditLogSpotlightTutorialSteps,
  WorkspaceAuditLogSpotlightTutorialStorageKey,
} from "@/app/src/platform/workspace/data/audit-logs/WorkspaceAuditLogSpotlightTutorialData";
import { useSpotlightTutorial } from "@/app/src/shared/hooks/tour/useSpotlightTutorial";
import {
  SpotlightTour,
  SpotlightTourBadge,
} from "@/app/src/shared/ui/tour/SpotlightTour";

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
