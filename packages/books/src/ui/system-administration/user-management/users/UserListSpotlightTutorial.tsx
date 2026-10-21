"use client";

import { UserListSpotlightTutorialSteps } from "@gr8books/books/data/system-administration/user-management/users/UserListSpotlightTutorialData";
import { useUserListSpotlightTutorial } from "@gr8books/books/hooks/system-administration/user-management/users/useUserListSpotlightTutorial";
import {
  SpotlightTour,
  SpotlightTourBadge,
} from "@gr8books/shared/ui/tour/SpotlightTour";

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
