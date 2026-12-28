"use client";

import { useEffect, useState } from "react";
import { SpotlightTour, SpotlightTourBadge } from "@gr8books/frontend/shared/ui/tour/SpotlightTour";
import { useSpotlightTutorial } from "@gr8books/frontend/shared/hooks/tour/useSpotlightTutorial";
import type { SpotlightTourStep } from "@gr8books/frontend/shared/types/tour/SpotlightTourTypes";
import { AccountingSetupHref } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupStatus";
import {
  AccountingSetupProblemSelector,
  AccountingSetupSpotlightOpenEvent,
  AccountingSetupTroubleStepKey,
  accountingSetupSpotlightStorageKey,
  accountingSetupSpotlightTours,
  type AccountingSetupTourId,
} from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupSpotlightData";

/** Each screen's tour shows once, the first time it opens; the topbar Sparkles button replays it. */
export function AccountingSetupSpotlightTutorial({ tourId, ownChart }: { tourId: AccountingSetupTourId; ownChart: boolean }) {
  const { completeTutorial, isOpen, skipTutorial } = useSpotlightTutorial({
    href: AccountingSetupHref,
    openEvent: AccountingSetupSpotlightOpenEvent,
    storageKey: accountingSetupSpotlightStorageKey(tourId, ownChart),
  });

  if (!isOpen) return null;
  return <AccountingSetupTour key={`${tourId}:${ownChart}`} tourId={tourId} ownChart={ownChart} onComplete={completeTutorial} onSkip={skipTutorial} />;
}

type AccountingSetupTourProps = { tourId: AccountingSetupTourId; ownChart: boolean; onComplete: () => void; onSkip: () => void };

function AccountingSetupTour({ tourId, ownChart, onComplete, onSkip }: AccountingSetupTourProps) {
  const [steps, setSteps] = useState<SpotlightTourStep[] | null>(null);

  // After the step has rendered, leave out cards whose target is not on the page,
  // such as a toolbar hidden without create permission or a table still loading.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const tour = accountingSetupSpotlightTours(ownChart)[tourId];
      const shown = tour.filter((step) => step.selectors.some((selector) => document.querySelector(selector)));
      const trouble = tour.find((step) => step.key === AccountingSetupTroubleStepKey);
      // A problem on the screen now comes first, with its card on the notice itself.
      setSteps(
        trouble && document.querySelector(AccountingSetupProblemSelector)
          ? [{ ...trouble, selectors: [AccountingSetupProblemSelector] }, ...shown.filter((step) => step !== trouble)]
          : shown,
      );
    });
    return () => window.cancelAnimationFrame(frame);
  }, [tourId, ownChart]);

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
