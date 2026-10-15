"use client";

import { WorkspaceBillingSubscriptionHref } from "@/app/src/platform/workspace/constants/billing-and-subscription/WorkspaceBillingSubscriptionConstants";
import {
  WorkspaceBillingSpotlightTutorialOpenEvent,
  WorkspaceBillingSpotlightTutorialSteps,
  WorkspaceBillingSpotlightTutorialStorageKey,
} from "@/app/src/platform/workspace/data/billing-and-subscription/WorkspaceBillingSpotlightTutorialData";
import { useSpotlightTutorial } from "@/app/src/shared/hooks/tour/useSpotlightTutorial";
import {
  SpotlightTour,
  SpotlightTourBadge,
} from "@/app/src/shared/ui/tour/SpotlightTour";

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
