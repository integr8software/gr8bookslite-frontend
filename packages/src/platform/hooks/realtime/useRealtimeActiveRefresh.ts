"use client";

import { useEffect } from "react";
import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { RealtimeEvents } from "@gr8books/frontend/platform/constants/realtime/RealtimeConstants";
import { RealtimeSocket } from "@gr8books/frontend/platform/services/realtime/RealtimeSocket";

const RefreshDebounceMs = 500;
let pendingRefresh: ReturnType<typeof setTimeout> | null = null;

// One shared timer: several live tables on a page, or a burst of saves, cause one refetch.
function ScheduleActiveRefresh(queryClient: QueryClient) {
  if (pendingRefresh) clearTimeout(pendingRefresh);
  pendingRefresh = setTimeout(() => {
    pendingRefresh = null;
    // Only queries the open page uses refetch; the rest stay cached until they are used again.
    void queryClient.invalidateQueries({ predicate: (query) => query.getObserversCount() > 0 });
  }, RefreshDebounceMs);
}

/** Refetches the open page's queries when anyone in the company saves data (`data.changed`). */
export function useRealtimeActiveRefresh(enabled = true) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) return;
    return RealtimeSocket.on(RealtimeEvents.dataChanged, () => ScheduleActiveRefresh(queryClient));
  }, [enabled, queryClient]);
}
