"use client";

import { WorkspaceSpotlightTutorialSteps } from "@gr8books/frontend/platform/data/workspace/dashboard/WorkspaceSpotlightTutorialData";
import { useWorkspaceSpotlightTutorial } from "@gr8books/frontend/platform/hooks/workspace/dashboard/useWorkspaceSpotlightTutorial";
import {
  SpotlightTour,
  SpotlightTourBadge,
} from "@gr8books/frontend/shared/ui/tour/SpotlightTour";

export function WorkspaceSpotlightTutorial() {
  const { completeTutorial, isOpen, skipTutorial } =
    useWorkspaceSpotlightTutorial();

  return (
    <SpotlightTour
      ariaLabel="Workspace tutorial"
      badge={
        <SpotlightTourBadge>
          New account guide
        </SpotlightTourBadge>
      }
      isOpen={isOpen}
      steps={WorkspaceSpotlightTutorialSteps}
      onComplete={completeTutorial}
      onSkip={skipTutorial}
    />
  );
}
