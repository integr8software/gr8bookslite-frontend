"use client";

import { useEffect } from "react";
import {
  MaintenanceAddDrawerSpotlightTutorialCloseEvent,
  MaintenanceAddDrawerSpotlightTutorialOpenEvent,
} from "@gr8books/frontend/shared/data/tour/SpotlightTutorialData";

export function useMaintenanceAddDrawerSpotlight(
  onOpen: () => void,
  onClose: () => void,
) {
  useEffect(() => {
    window.addEventListener(
      MaintenanceAddDrawerSpotlightTutorialOpenEvent,
      onOpen,
    );
    window.addEventListener(
      MaintenanceAddDrawerSpotlightTutorialCloseEvent,
      onClose,
    );

    return () => {
      window.removeEventListener(
        MaintenanceAddDrawerSpotlightTutorialOpenEvent,
        onOpen,
      );
      window.removeEventListener(
        MaintenanceAddDrawerSpotlightTutorialCloseEvent,
        onClose,
      );
    };
  }, [onClose, onOpen]);
}
