"use client";

import { BranchManagementSpotlightTutorialSteps } from "@/app/src/products/accounting/data/system-administration/branch-management/BranchManagementSpotlightTutorialData";
import { useBranchManagementSpotlightTutorial } from "@/app/src/products/accounting/hooks/system-administration/branch-management/useBranchManagementSpotlightTutorial";
import {
  SpotlightTour,
  SpotlightTourBadge,
} from "@/app/src/shared/ui/tour/SpotlightTour";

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
