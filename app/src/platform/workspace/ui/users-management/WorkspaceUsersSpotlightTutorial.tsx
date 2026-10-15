"use client";

import { useCallback } from "react";
import { WorkspaceUsersManagementHref } from "@/app/src/platform/workspace/constants/WorkspaceCompanyConstants";
import {
  WorkspaceUsersSpotlightTutorialOpenEvent,
  WorkspaceUsersListSpotlightTutorialStepCount,
  WorkspaceUsersSpotlightTutorialSteps,
  WorkspaceUsersSpotlightTutorialStorageKey,
} from "@/app/src/platform/workspace/data/users-management/WorkspaceUsersSpotlightTutorialData";
import { useSpotlightTutorial } from "@/app/src/shared/hooks/tour/useSpotlightTutorial";
import {
  SpotlightTour,
  SpotlightTourBadge,
} from "@/app/src/shared/ui/tour/SpotlightTour";

export function WorkspaceUsersSpotlightTutorial({
  onCloseAddDrawer,
  onOpenAddDrawer,
}: {
  onCloseAddDrawer: () => void;
  onOpenAddDrawer: () => void;
}) {
  const { completeTutorial, isOpen, skipTutorial } = useSpotlightTutorial({
    href: WorkspaceUsersManagementHref,
    openEvent: WorkspaceUsersSpotlightTutorialOpenEvent,
    storageKey: WorkspaceUsersSpotlightTutorialStorageKey,
  });
  const handleStepEnter = useCallback(
    (_: unknown, index: number) => {
      if (index === WorkspaceUsersListSpotlightTutorialStepCount) {
        onOpenAddDrawer();
      }

      if (index === WorkspaceUsersListSpotlightTutorialStepCount - 1) {
        onCloseAddDrawer();
      }
    },
    [onCloseAddDrawer, onOpenAddDrawer],
  );

  return (
    <SpotlightTour
      ariaLabel="Workspace user management tutorial"
      badge={<SpotlightTourBadge>Workspace users guide</SpotlightTourBadge>}
      isOpen={isOpen}
      steps={WorkspaceUsersSpotlightTutorialSteps}
      onComplete={() => {
        onCloseAddDrawer();
        completeTutorial();
      }}
      onStepEnter={handleStepEnter}
      onSkip={() => {
        onCloseAddDrawer();
        skipTutorial();
      }}
    />
  );
}
