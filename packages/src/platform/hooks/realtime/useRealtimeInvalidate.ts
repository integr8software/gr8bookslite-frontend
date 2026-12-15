"use client";

import { useEffect } from "react";
import { useQueryClient, type QueryKey } from "@tanstack/react-query";
import { RealtimeSocket } from "@gr8books/frontend/platform/services/realtime/RealtimeSocket";
import type { RealtimeEventName } from "@gr8books/frontend/platform/types/realtime/RealtimeTypes";

export function useRealtimeInvalidate(event: RealtimeEventName, queryKey: QueryKey, scope?: string) {
  const queryClient = useQueryClient();
  const serializedKey = JSON.stringify(queryKey);

  useEffect(
    () =>
      RealtimeSocket.on(event, (payload) => {
        if (scope && (payload as { scope?: unknown } | null)?.scope !== scope) return;
        void queryClient.invalidateQueries({ queryKey: JSON.parse(serializedKey) as QueryKey });
      }),
    [event, queryClient, scope, serializedKey],
  );
}
