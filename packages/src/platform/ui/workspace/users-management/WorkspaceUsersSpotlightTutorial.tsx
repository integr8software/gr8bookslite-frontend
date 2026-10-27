"use client";

import { useCallback } from "react";
import { WorkspaceUsersManagementHref } from "@gr8books/frontend/platform/constants/workspace/WorkspaceCompanyConstants";
import {
  WorkspaceUsersSpotlightTutorialOpenEvent,
  WorkspaceUsersListSpotlightTutorialStepCount,
  WorkspaceUsersSpotlightTutorialSteps,
  WorkspaceUsersSpotlightTutorialStorageKey,
} from "@gr8books/frontend/platform/data/workspace/users-management/WorkspaceUsersSpotlightTutorialData";
import { useSpotlightTutorial } from "@gr8books/frontend/shared/hooks/tour/useSpotlightTutorial";
import {
  SpotlightTour,
  SpotlightTourBadge,
} from "@gr8books/frontend/shared/ui/tour/SpotlightTour";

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
