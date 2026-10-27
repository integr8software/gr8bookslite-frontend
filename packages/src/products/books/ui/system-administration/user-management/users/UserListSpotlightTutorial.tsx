"use client";

import { UserListSpotlightTutorialSteps } from "@gr8books/frontend/products/books/data/system-administration/user-management/users/UserListSpotlightTutorialData";
import { useUserListSpotlightTutorial } from "@gr8books/frontend/products/books/hooks/system-administration/user-management/users/useUserListSpotlightTutorial";
import {
  SpotlightTour,
  SpotlightTourBadge,
} from "@gr8books/frontend/shared/ui/tour/SpotlightTour";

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
