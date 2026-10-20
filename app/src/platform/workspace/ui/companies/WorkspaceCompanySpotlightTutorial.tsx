"use client";

import {
  WorkspaceCompanySpotlightTutorialOpenEvent,
  WorkspaceCompanySpotlightTutorialSteps,
  WorkspaceCompanySpotlightTutorialStorageKey,
} from "@/app/src/platform/workspace/data/companies/WorkspaceCompanySpotlightTutorialData";
import { WorkspaceCompaniesHref } from "@/app/src/platform/workspace/constants/WorkspaceCompanyConstants";
import { useSpotlightTutorial } from "@/app/src/shared/hooks/tour/useSpotlightTutorial";
import {
  SpotlightTour,
  SpotlightTourBadge,
} from "@/app/src/shared/ui/tour/SpotlightTour";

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
