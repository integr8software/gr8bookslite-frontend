"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ChartOfAccountsHref } from "@gr8books/frontend/products/books/constants/financial-setup/chart-of-accounts/ChartOfAccountsConstants";
import {
  ChartOfAccountsSpotlightTutorialOpenEvent,
  ChartOfAccountsSpotlightTutorialStorageKey,
} from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsSpotlightTutorialData";

type SpotlightStorageValue = {
  status: "completed" | "skipped";
  updatedAt: string;
};

export function useChartOfAccountsSpotlightTutorial() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    let frameId: number | null = null;

    function scheduleVisibilityChange(nextIsOpen: boolean) {
      frameId = window.requestAnimationFrame(() => {
        setIsOpen(nextIsOpen);
      });
    }

    if (pathname !== ChartOfAccountsHref) {
      scheduleVisibilityChange(false);
      return () => {
        if (frameId !== null) {
          window.cancelAnimationFrame(frameId);
        }
      };
    }

    const storedValue = window.localStorage.getItem(ChartOfAccountsSpotlightTutorialStorageKey);

    if (!storedValue) {
      scheduleVisibilityChange(true);
      return () => {
        if (frameId !== null) {
          window.cancelAnimationFrame(frameId);
        }
      };
    }

    try {
      const parsedValue = JSON.parse(storedValue) as SpotlightStorageValue;

      if (parsedValue.status === "completed" || parsedValue.status === "skipped") {
        scheduleVisibilityChange(false);
      } else {
        scheduleVisibilityChange(false);
      }
    } catch {
      window.localStorage.removeItem(ChartOfAccountsSpotlightTutorialStorageKey);
      scheduleVisibilityChange(true);
    }

    return () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [pathname]);

  useEffect(() => {
    if (pathname !== ChartOfAccountsHref) {
      return;
    }

    function handleOpenTutorial() {
      setIsOpen(true);
    }

    window.addEventListener(ChartOfAccountsSpotlightTutorialOpenEvent, handleOpenTutorial);

    return () => {
      window.removeEventListener(ChartOfAccountsSpotlightTutorialOpenEvent, handleOpenTutorial);
    };
  }, [pathname]);

  function completeTutorial() {
    persistStatus("completed");
    setIsOpen(false);
  }

  function skipTutorial() {
    persistStatus("skipped");
    setIsOpen(false);
  }

  return {
    completeTutorial,
    isOpen,
    skipTutorial,
  };

  function persistStatus(status: SpotlightStorageValue["status"]) {
    const value: SpotlightStorageValue = {
      status,
      updatedAt: new Date().toISOString(),
    };

    window.localStorage.setItem(ChartOfAccountsSpotlightTutorialStorageKey, JSON.stringify(value));
  }
}
