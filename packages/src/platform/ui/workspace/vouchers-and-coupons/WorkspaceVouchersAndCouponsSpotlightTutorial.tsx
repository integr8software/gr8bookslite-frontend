"use client";

import { WorkspaceVouchersAndCouponsHref } from "@gr8books/frontend/platform/constants/workspace/vouchers-and-coupons/WorkspaceVouchersAndCouponsConstants";
import {
  WorkspaceVouchersAndCouponsSpotlightTutorialOpenEvent,
  WorkspaceVouchersAndCouponsSpotlightTutorialSteps,
  WorkspaceVouchersAndCouponsSpotlightTutorialStorageKey,
} from "@gr8books/frontend/platform/data/workspace/vouchers-and-coupons/WorkspaceVouchersAndCouponsSpotlightTutorialData";
import { useSpotlightTutorial } from "@gr8books/frontend/shared/hooks/tour/useSpotlightTutorial";
import {
  SpotlightTour,
  SpotlightTourBadge,
} from "@gr8books/frontend/shared/ui/tour/SpotlightTour";

export function WorkspaceVouchersAndCouponsSpotlightTutorial() {
  const { completeTutorial, isOpen, skipTutorial } = useSpotlightTutorial({
    href: WorkspaceVouchersAndCouponsHref,
    openEvent: WorkspaceVouchersAndCouponsSpotlightTutorialOpenEvent,
    storageKey: WorkspaceVouchersAndCouponsSpotlightTutorialStorageKey,
  });

  return (
    <SpotlightTour
      ariaLabel="Workspace vouchers and coupons tutorial"
      badge={<SpotlightTourBadge>Vouchers and coupons guide</SpotlightTourBadge>}
      isOpen={isOpen}
      steps={WorkspaceVouchersAndCouponsSpotlightTutorialSteps}
      onComplete={completeTutorial}
      onSkip={skipTutorial}
    />
  );
}
