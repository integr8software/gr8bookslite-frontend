"use client";

import { BranchManagementSpotlightTutorialSteps } from "@gr8books/frontend/products/books/data/system-administration/branch-management/BranchManagementSpotlightTutorialData";
import { useBranchManagementSpotlightTutorial } from "@gr8books/frontend/products/books/hooks/system-administration/branch-management/useBranchManagementSpotlightTutorial";
import {
  SpotlightTour,
  SpotlightTourBadge,
} from "@gr8books/frontend/shared/ui/tour/SpotlightTour";

export function BranchManagementSpotlightTutorial() {
  const { completeTutorial, isOpen, skipTutorial } =
    useBranchManagementSpotlightTutorial();

  return (
    <SpotlightTour
      ariaLabel="Branch management tutorial"
      badge={
        <SpotlightTourBadge>
          Branch management guide
        </SpotlightTourBadge>
      }
      isOpen={isOpen}
      steps={BranchManagementSpotlightTutorialSteps}
      onComplete={completeTutorial}
      onSkip={skipTutorial}
    />
  );
}
