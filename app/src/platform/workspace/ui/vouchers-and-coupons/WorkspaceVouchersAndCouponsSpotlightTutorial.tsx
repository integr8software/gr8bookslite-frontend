"use client";

import { WorkspaceVouchersAndCouponsHref } from "@/app/src/platform/workspace/constants/vouchers-and-coupons/WorkspaceVouchersAndCouponsConstants";
import {
  WorkspaceVouchersAndCouponsSpotlightTutorialOpenEvent,
  WorkspaceVouchersAndCouponsSpotlightTutorialSteps,
  WorkspaceVouchersAndCouponsSpotlightTutorialStorageKey,
} from "@/app/src/platform/workspace/data/vouchers-and-coupons/WorkspaceVouchersAndCouponsSpotlightTutorialData";
import { useSpotlightTutorial } from "@/app/src/shared/hooks/tour/useSpotlightTutorial";
import {
  SpotlightTour,
  SpotlightTourBadge,
} from "@/app/src/shared/ui/tour/SpotlightTour";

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
