"use client";

import {
  WorkspaceCompanySpotlightTutorialOpenEvent,
  WorkspaceCompanySpotlightTutorialSteps,
  WorkspaceCompanySpotlightTutorialStorageKey,
} from "@gr8books/frontend/platform/data/workspace/companies/WorkspaceCompanySpotlightTutorialData";
import { WorkspaceCompaniesHref } from "@gr8books/frontend/platform/constants/workspace/WorkspaceCompanyConstants";
import { useSpotlightTutorial } from "@gr8books/frontend/shared/hooks/tour/useSpotlightTutorial";
import {
  SpotlightTour,
  SpotlightTourBadge,
} from "@gr8books/frontend/shared/ui/tour/SpotlightTour";

export function WorkspaceCompanySpotlightTutorial() {
  const { completeTutorial, isOpen, skipTutorial } = useSpotlightTutorial({
    href: WorkspaceCompaniesHref,
    openEvent: WorkspaceCompanySpotlightTutorialOpenEvent,
    storageKey: WorkspaceCompanySpotlightTutorialStorageKey,
  });

  return (
    <SpotlightTour
      ariaLabel="Workspace company management tutorial"
      badge={<SpotlightTourBadge>Company management guide</SpotlightTourBadge>}
      isOpen={isOpen}
      steps={WorkspaceCompanySpotlightTutorialSteps}
      onComplete={completeTutorial}
      onSkip={skipTutorial}
    />
  );
}
