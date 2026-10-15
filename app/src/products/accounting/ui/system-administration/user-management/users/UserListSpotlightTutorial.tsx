"use client";

import { UserListSpotlightTutorialSteps } from "@/app/src/products/accounting/data/system-administration/user-management/users/UserListSpotlightTutorialData";
import { useUserListSpotlightTutorial } from "@/app/src/products/accounting/hooks/system-administration/user-management/users/useUserListSpotlightTutorial";
import {
  SpotlightTour,
  SpotlightTourBadge,
} from "@/app/src/shared/ui/tour/SpotlightTour";

export function UserListSpotlightTutorial() {
  const { completeTutorial, isOpen, skipTutorial } =
    useUserListSpotlightTutorial();

  return (
    <SpotlightTour
      ariaLabel="User management tutorial"
      badge={<SpotlightTourBadge>User management guide</SpotlightTourBadge>}
      isOpen={isOpen}
      steps={UserListSpotlightTutorialSteps}
      onComplete={completeTutorial}
      onSkip={skipTutorial}
    />
  );
}
