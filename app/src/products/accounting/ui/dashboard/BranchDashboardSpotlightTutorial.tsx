"use client";

import { BranchDashboardSpotlightTutorialSteps } from "@/app/src/products/accounting/data/dashboard/BranchDashboardSpotlightTutorialData";
import { useBranchDashboardSpotlightTutorial } from "@/app/src/products/accounting/hooks/dashboard/useBranchDashboardSpotlightTutorial";
import {
  SpotlightTour,
  SpotlightTourBadge,
} from "@/app/src/shared/ui/tour/SpotlightTour";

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
