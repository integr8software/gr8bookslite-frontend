"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  createMaintenanceAddSpotlightTutorialSteps,
  createMaintenanceDrawerSpotlightTutorialSteps,
  createMaintenanceSpotlightTutorialSteps,
  createMaintenanceSpotlightTutorialStorageKey,
  getMaintenanceAddSpotlightTutorialConfig,
  getMaintenanceSpotlightTutorialConfig,
  MaintenanceAddSpotlightTutorialOpenEvent,
  MaintenanceAddDrawerSpotlightTutorialCloseEvent,
  MaintenanceAddDrawerSpotlightTutorialOpenEvent,
  MaintenanceSpotlightTutorialOpenEvent,
} from "@gr8books/frontend/shared/data/tour/SpotlightTutorialData";
import { useSpotlightTutorial } from "@gr8books/frontend/shared/hooks/tour/useSpotlightTutorial";
import { SpotlightTour, SpotlightTourBadge } from "@gr8books/frontend/shared/ui/tour/SpotlightTour";

export function MaintenanceSpotlightTutorial() {
  const pathname = usePathname();
  const router = useRouter();
  const addConfig = getMaintenanceAddSpotlightTutorialConfig(pathname);
  const listConfig = getMaintenanceSpotlightTutorialConfig(pathname);
  const config = addConfig ?? listConfig;
  const href = config?.href ?? "";
  const configLabel = config?.label ?? "";
  const includeCreateStep = config?.includeCreateStep !== false;
  const includeFiltersStep = config?.includeFiltersStep !== false;
  const includeImportStep = config?.includeImportStep === true;
  const includeRecordActionSteps = config?.includeRecordActionSteps === true;
  const includeTableStep = config?.includeTableStep !== false;
  const [hasRecordActions, setHasRecordActions] = useState(false);
  const [hasRecordEditAction, setHasRecordEditAction] = useState(false);
  const [hasRecordStatusAction, setHasRecordStatusAction] = useState(false);
  const listAddMode = listConfig?.addMode;
  const tutorialHref = addConfig ? `${href}/add` : href;
  const { completeTutorial, isOpen, skipTutorial } = useSpotlightTutorial({
    href: tutorialHref,
    openEvent: addConfig
      ? MaintenanceAddSpotlightTutorialOpenEvent
      : MaintenanceSpotlightTutorialOpenEvent,
    storageKey: createMaintenanceSpotlightTutorialStorageKey(tutorialHref),
  });
  function handleStepEnter(_: unknown, index: number) {
    const listStepCount = createMaintenanceSpotlightTutorialSteps(
      configLabel,
      includeCreateStep,
      includeFiltersStep,
      includeTableStep,
      includeImportStep,
      includeRecordActionSteps,
      hasRecordActions,
      hasRecordEditAction,
      hasRecordStatusAction,
    ).length;

    if (listAddMode === "drawer" && index === listStepCount) {
      window.dispatchEvent(new Event(MaintenanceAddDrawerSpotlightTutorialOpenEvent));
    }

    if (listAddMode === "drawer" && index === listStepCount - 1) {
      closeMaintenanceAddDrawer();
    }
  }

  useEffect(() => {
    let frameId: number | null = null;

    function scheduleRecordActionStateUpdate(isEnabled = true) {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }

      frameId = window.requestAnimationFrame(() => {
        frameId = null;
        if (!isEnabled) {
          setHasRecordActions(false);
          setHasRecordEditAction(false);
          setHasRecordStatusAction(false);
          return;
        }

        setHasRecordActions(
          Boolean(document.querySelector("[data-spotlight-id='maintenance-record-actions']")),
        );
        setHasRecordEditAction(
          Boolean(document.querySelector("[data-spotlight-id='maintenance-record-edit']")),
        );
        setHasRecordStatusAction(
          Boolean(document.querySelector("[data-spotlight-id='maintenance-record-status']")),
        );
      });
    }

    if (!config || !includeRecordActionSteps) {
      scheduleRecordActionStateUpdate(false);
      return () => {
        if (frameId !== null) {
          window.cancelAnimationFrame(frameId);
        }
      };
    }

    scheduleRecordActionStateUpdate();

    const observer = new MutationObserver(() => {
      scheduleRecordActionStateUpdate();
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
      observer.disconnect();
    };
  }, [config, includeRecordActionSteps, pathname]);

  if (!config) {
    return null;
  }

  return (
    <SpotlightTour
      ariaLabel={`${config.label} tutorial`}
      badge={
        <SpotlightTourBadge>
          {isMaintenanceModuleRoute(href) ? "Maintenance Guide" : "Module Guide"}
        </SpotlightTourBadge>
      }
      isOpen={isOpen}
      steps={
        addConfig
          ? createMaintenanceAddSpotlightTutorialSteps(config.label)
          : listConfig?.addMode === "drawer"
            ? createMaintenanceDrawerSpotlightTutorialSteps(
                config.label,
                includeImportStep,
                includeRecordActionSteps,
                hasRecordActions,
                hasRecordEditAction,
                hasRecordStatusAction,
              )
            : createMaintenanceSpotlightTutorialSteps(
                config.label,
                includeCreateStep,
                includeFiltersStep,
                includeTableStep,
                includeImportStep,
                includeRecordActionSteps,
                hasRecordActions,
                hasRecordEditAction,
                hasRecordStatusAction,
              )
      }
      onStepEnter={handleStepEnter}
      onComplete={() => {
        closeMaintenanceAddDrawer();
        completeTutorial();

        if (listConfig?.addMode === "route") {
          router.push(`${listConfig.href}/add`);
        }
      }}
      onSkip={() => {
        closeMaintenanceAddDrawer();
        skipTutorial();
      }}
    />
  );
}

const MaintenanceModuleRoutePrefixes = [
  "/books/financial-maintenance/",
  "/books/item-management/",
  "/books/party-management",
  "/books/warehouse-management/",
  "/books/delivery-vehicle-management/",
] as const;

function isMaintenanceModuleRoute(href: string) {
  return MaintenanceModuleRoutePrefixes.some((prefix) => href.startsWith(prefix));
}

function closeMaintenanceAddDrawer() {
  window.dispatchEvent(new Event(MaintenanceAddDrawerSpotlightTutorialCloseEvent));
}
