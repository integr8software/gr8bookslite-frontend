"use client";

import { useEffect, useState } from "react";
import { SpotlightTour, SpotlightTourBadge } from "@gr8books/frontend/shared/ui/tour/SpotlightTour";
import {
  AccountingSetupSpotlightSteps,
  AccountingSetupSpotlightStorageKey,
} from "@gr8books/frontend/products/books/data/accounting-setup/AccountingSetupSpotlightData";

/** Shown once, the first time someone opens Accounting Setup. */
export function AccountingSetupSpotlightTutorial() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setIsOpen(!window.localStorage.getItem(AccountingSetupSpotlightStorageKey)));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const close = (status: "completed" | "skipped") => {
    window.localStorage.setItem(AccountingSetupSpotlightStorageKey, JSON.stringify({ status, updatedAt: new Date().toISOString() }));
    setIsOpen(false);
  };

  return (
    <SpotlightTour
      ariaLabel="Accounting setup tutorial"
      badge={<SpotlightTourBadge>Accounting setup guide</SpotlightTourBadge>}
      isOpen={isOpen}
      steps={AccountingSetupSpotlightSteps}
      onComplete={() => close("completed")}
      onSkip={() => close("skipped")}
    />
  );
}
