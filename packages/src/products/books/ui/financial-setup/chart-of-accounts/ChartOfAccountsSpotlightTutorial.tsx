"use client";

import { useCallback } from "react";
import {
  MaintenanceAddDrawerSpotlightTutorialCloseEvent,
  MaintenanceAddDrawerSpotlightTutorialOpenEvent,
} from "@gr8books/frontend/shared/data/tour/SpotlightTutorialData";
import { ChartOfAccountsSpotlightTutorialSteps } from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsSpotlightTutorialData";
import { useChartOfAccountsSpotlightTutorial } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccountsSpotlightTutorial";
import { SpotlightTour, SpotlightTourBadge } from "@gr8books/frontend/shared/ui/tour/SpotlightTour";

export function ChartOfAccountsSpotlightTutorial() {
  const { completeTutorial, isOpen, skipTutorial } = useChartOfAccountsSpotlightTutorial();
  const handleStepEnter = useCallback((_: unknown, index: number) => {
    if (index === 5) {
      window.dispatchEvent(new Event(MaintenanceAddDrawerSpotlightTutorialOpenEvent));
    }

    if (index === 4) {
      closeMaintenanceAddDrawer();
    }
  }, []);

  return (
    <SpotlightTour
      ariaLabel="Chart of accounts tutorial"
      badge={<SpotlightTourBadge>Charts of accounts guide</SpotlightTourBadge>}
      isOpen={isOpen}
      steps={ChartOfAccountsSpotlightTutorialSteps}
      onComplete={() => {
        closeMaintenanceAddDrawer();
        completeTutorial();
      }}
      onStepEnter={handleStepEnter}
      onSkip={() => {
        closeMaintenanceAddDrawer();
        skipTutorial();
      }}
    />
  );
}

function closeMaintenanceAddDrawer() {
  window.dispatchEvent(new Event(MaintenanceAddDrawerSpotlightTutorialCloseEvent));
}
