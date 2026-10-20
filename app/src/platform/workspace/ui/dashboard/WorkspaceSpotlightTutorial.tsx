"use client";

import { WorkspaceSpotlightTutorialSteps } from "@/app/src/platform/workspace/data/dashboard/WorkspaceSpotlightTutorialData";
import { useWorkspaceSpotlightTutorial } from "@/app/src/platform/workspace/hooks/dashboard/useWorkspaceSpotlightTutorial";
import {
  SpotlightTour,
  SpotlightTourBadge,
} from "@/app/src/shared/ui/tour/SpotlightTour";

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
