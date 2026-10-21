"use client";

import { WorkspaceBillingSubscriptionHref } from "@gr8books/platform/constants/workspace/billing-and-subscription/WorkspaceBillingSubscriptionConstants";
import {
  WorkspaceBillingSpotlightTutorialOpenEvent,
  WorkspaceBillingSpotlightTutorialSteps,
  WorkspaceBillingSpotlightTutorialStorageKey,
} from "@gr8books/platform/data/workspace/billing-and-subscription/WorkspaceBillingSpotlightTutorialData";
import { useSpotlightTutorial } from "@gr8books/shared/hooks/tour/useSpotlightTutorial";
import {
  SpotlightTour,
  SpotlightTourBadge,
} from "@gr8books/shared/ui/tour/SpotlightTour";

export function WorkspaceBillingSpotlightTutorial() {
  const { completeTutorial, isOpen, skipTutorial } = useSpotlightTutorial({
    href: WorkspaceBillingSubscriptionHref,
    openEvent: WorkspaceBillingSpotlightTutorialOpenEvent,
    storageKey: WorkspaceBillingSpotlightTutorialStorageKey,
  });

  return (
    <SpotlightTour
      ariaLabel="Workspace billing and subscription tutorial"
      badge={<SpotlightTourBadge>Billing guide</SpotlightTourBadge>}
      isOpen={isOpen}
      steps={WorkspaceBillingSpotlightTutorialSteps}
      onComplete={completeTutorial}
      onSkip={skipTutorial}
    />
  );
}
