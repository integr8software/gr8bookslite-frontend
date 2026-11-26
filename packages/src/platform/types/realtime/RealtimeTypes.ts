import type { RealtimeEvents } from "@gr8books/frontend/platform/constants/realtime/RealtimeConstants";

export type RealtimeEventName = (typeof RealtimeEvents)[keyof typeof RealtimeEvents];

export type RealtimeTicketResponse = {
  ticket: string;
  expiresIn: number;
};
