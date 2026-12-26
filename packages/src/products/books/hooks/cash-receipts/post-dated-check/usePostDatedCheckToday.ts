"use client";

import { useSyncExternalStore } from "react";
import { todayDateValue } from "@gr8books/frontend/shared/utils/date.util";

const RefreshIntervalMs = 60_000;

export function usePostDatedCheckToday() {
  return useSyncExternalStore(subscribe, todayDateValue, todayDateValue);
}

function subscribe(onChange: () => void) {
  const interval = window.setInterval(onChange, RefreshIntervalMs);
  window.addEventListener("focus", onChange);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.clearInterval(interval);
    window.removeEventListener("focus", onChange);
    document.removeEventListener("visibilitychange", onChange);
  };
}
