"use client";

import { useEffect, useState } from "react";
import { SpotlightTour, SpotlightTourBadge } from "@gr8books/frontend/shared/ui/tour/SpotlightTour";
import { useSpotlightTutorial } from "@gr8books/frontend/shared/hooks/tour/useSpotlightTutorial";
import type { SpotlightTourStep } from "@gr8books/frontend/shared/types/tour/SpotlightTourTypes";
import { AccountingSetupHref } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupStatus";
import {
  AccountingSetupSpotlightOpenEvent,
  AccountingSetupSpotlightTours,
  accountingSetupSpotlightStorageKey,
  type AccountingSetupTourId,
} from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupSpotlightData";

/** Each screen's tour shows once, the first time it opens; the topbar Sparkles button replays it. */
export function AccountingSetupSpotlightTutorial({ tourId }: { tourId: AccountingSetupTourId }) {
  const { completeTutorial, isOpen, skipTutorial } = useSpotlightTutorial({
    href: AccountingSetupHref,
    openEvent: AccountingSetupSpotlightOpenEvent,
    storageKey: accountingSetupSpotlightStorageKey(tourId),
  });

  if (!isOpen) return null;
  return <AccountingSetupTour key={tourId} tourId={tourId} onComplete={completeTutorial} onSkip={skipTutorial} />;
}

function AccountingSetupTour({ tourId, onComplete, onSkip }: { tourId: AccountingSetupTourId; onComplete: () => void; onSkip: () => void }) {
  const [steps, setSteps] = useState<SpotlightTourStep[] | null>(null);

  // After the step has rendered, leave out cards whose target is not on the page,
  // such as a toolbar hidden without create permission or a table still loading.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() =>
      setSteps(AccountingSetupSpotlightTours[tourId].filter((step) => step.selectors.some((selector) => document.querySelector(selector)))),
    );
    return () => window.cancelAnimationFrame(frame);
  }, [tourId]);

  if (!steps || steps.length === 0) return null;

  return (
    <SpotlightTour
      ariaLabel="Accounting setup tutorial"
      badge={<SpotlightTourBadge>Accounting setup guide</SpotlightTourBadge>}
      isOpen
      steps={steps}
      onComplete={onComplete}
      onSkip={onSkip}
    />
  );
}
