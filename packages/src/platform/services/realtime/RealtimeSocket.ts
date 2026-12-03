import { io, type Socket } from "socket.io-client";
import { RealtimeNamespace } from "@gr8books/frontend/platform/constants/realtime/RealtimeConstants";
import { GetRealtimeTicket } from "@gr8books/frontend/platform/services/realtime/RealtimeApi";
import type { RealtimeEventName } from "@gr8books/frontend/platform/types/realtime/RealtimeTypes";

type RealtimeHandler = (payload: unknown) => void;

let socket: Socket | null = null;
let hasWarnedMissingUrl = false;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let retryCount = 0;
let stableTimer: ReturnType<typeof setTimeout> | null = null;
const StableConnectionMs = 10_000;
const RetryDelaysMs = [5_000, 15_000, 30_000, 60_000, 60_000];
const handlers = new Map<RealtimeEventName, Set<RealtimeHandler>>();

function BindHandlers(target: Socket) {
  handlers.forEach((set, event) => set.forEach((handler) => target.on(event, handler)));
}

function CancelStableTimer() {
  if (stableTimer) {
    clearTimeout(stableTimer);
    stableTimer = null;
  }
}

function CancelRetry() {
  if (retryTimer) {
    clearTimeout(retryTimer);
    retryTimer = null;
  }
}

// socket.io does not auto-reconnect after a server-initiated disconnect (e.g. `unauthorized`),
// so retry manually; connect() re-runs `auth` and fetches a fresh ticket.
function ScheduleRetry(target: Socket, reconnect: () => void) {
  if (socket !== target || retryTimer || retryCount >= RetryDelaysMs.length) {
    return;
  }

  retryTimer = setTimeout(() => {
    retryTimer = null;
    if (socket === target) {
      reconnect();
    }
  }, RetryDelaysMs[retryCount]);
  retryCount += 1;
}

export const RealtimeSocket = {
  connect() {
    if (socket) {
      return;
    }

    const baseUrl = process.env.NEXT_PUBLIC_REALTIME_URL;

    if (!baseUrl) {
      if (!hasWarnedMissingUrl) {
        hasWarnedMissingUrl = true;
        console.warn("[realtime] NEXT_PUBLIC_REALTIME_URL is not set; realtime updates are disabled.");
      }
      return;
    }

    // The auth callback runs on every (re)connect, so each handshake gets a fresh ticket (reusable within its 60s lifetime).
    const created: Socket = io(`${baseUrl}${RealtimeNamespace}`, {
      autoConnect: false,
      auth: (callback) => {
        GetRealtimeTicket()
          .then((ticket) => {
            if (socket === created) {
              callback({ ticket });
            }
          })
          .catch(() => {
            // No handshake is sent without a ticket; drop the pending attempt and retry.
            ScheduleRetry(created, () => {
              created.disconnect();
              created.connect();
            });
          });
      },
    });

    socket = created;
    created.on("connect", () => {
      CancelRetry();
      // The server may reject the ticket right after `connect`, so only a connection that
      // survives a while resets the backoff; otherwise a rejected ticket would retry forever.
      CancelStableTimer();
      stableTimer = setTimeout(() => {
        stableTimer = null;
        if (socket === created) {
          retryCount = 0;
        }
      }, StableConnectionMs);
    });
    created.on("disconnect", (reason) => {
      CancelStableTimer();
      if (reason === "io server disconnect") {
        ScheduleRetry(created, () => created.connect());
      }
    });
    created.on("connect_error", () => {
      // Transport errors are retried by socket.io itself while `active`; handshake rejections are not.
      if (!created.active) {
        ScheduleRetry(created, () => created.connect());
      }
    });
    BindHandlers(created);
    created.connect();
  },

  disconnect() {
    CancelRetry();
    CancelStableTimer();
    retryCount = 0;
    socket?.disconnect();
    socket = null;
  },

  on(event: RealtimeEventName, handler: RealtimeHandler) {
    const set = handlers.get(event) ?? new Set<RealtimeHandler>();

    set.add(handler);
    handlers.set(event, set);
    socket?.on(event, handler);

    return () => {
      set.delete(handler);
      socket?.off(event, handler);
    };
  },
};
