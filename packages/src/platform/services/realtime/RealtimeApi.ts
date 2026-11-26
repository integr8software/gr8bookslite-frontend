import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type { RealtimeTicketResponse } from "@gr8books/frontend/platform/types/realtime/RealtimeTypes";

export async function GetRealtimeTicket() {
  const response = await ApiClient.post<RealtimeTicketResponse>("/realtime/ticket");

  return response.data.ticket;
}
