"use client";

import { BranchDashboardSpotlightTutorialSteps } from "@gr8books/frontend/products/books/data/dashboard/BranchDashboardSpotlightTutorialData";
import { useBranchDashboardSpotlightTutorial } from "@gr8books/frontend/products/books/hooks/dashboard/useBranchDashboardSpotlightTutorial";
import {
  SpotlightTour,
  SpotlightTourBadge,
} from "@gr8books/frontend/shared/ui/tour/SpotlightTour";

export function BranchDashboardSpotlightTutorial() {
  const { completeTutorial, isOpen, skipTutorial } =
    useBranchDashboardSpotlightTutorial();

  return (
    <SpotlightTour
      ariaLabel="Branch dashboard tutorial"
      badge={
        <SpotlightTourBadge>
          Branch dashboard guide
        </SpotlightTourBadge>
      }
      isOpen={isOpen}
      steps={BranchDashboardSpotlightTutorialSteps}
      onComplete={completeTutorial}
      onSkip={skipTutorial}
    />
  );
}
