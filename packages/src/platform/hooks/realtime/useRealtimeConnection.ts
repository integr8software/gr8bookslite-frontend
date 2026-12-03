"use client";

import { useEffect } from "react";
import { RealtimeSocket } from "@gr8books/frontend/platform/services/realtime/RealtimeSocket";

export function useRealtimeConnection(companyId: number | null, enabled: boolean) {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    // Reconnect per company: the server joins company rooms at handshake time.
    RealtimeSocket.disconnect();
    RealtimeSocket.connect();

    return () => RealtimeSocket.disconnect();
  }, [companyId, enabled]);
}
