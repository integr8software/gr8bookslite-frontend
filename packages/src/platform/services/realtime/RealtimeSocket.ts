import { io, type Socket } from "socket.io-client";
import { RealtimeNamespace } from "@gr8books/frontend/platform/constants/realtime/RealtimeConstants";
import { GetRealtimeTicket } from "@gr8books/frontend/platform/services/realtime/RealtimeApi";
import type { RealtimeEventName } from "@gr8books/frontend/platform/types/realtime/RealtimeTypes";

type RealtimeHandler = (payload: unknown) => void;

let socket: Socket | null = null;
let hasWarnedMissingUrl = false;
const handlers = new Map<RealtimeEventName, Set<RealtimeHandler>>();

function BindHandlers(target: Socket) {
  handlers.forEach((set, event) => set.forEach((handler) => target.on(event, handler)));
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

    // The auth callback runs on every (re)connect, so each handshake gets a fresh single-use ticket.
    socket = io(`${baseUrl}${RealtimeNamespace}`, {
      autoConnect: false,
      auth: (callback) => {
        GetRealtimeTicket()
          .then((ticket) => callback({ ticket }))
          .catch(() => callback({}));
      },
    });
    BindHandlers(socket);
    socket.connect();
  },

  disconnect() {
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
