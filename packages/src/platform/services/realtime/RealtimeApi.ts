import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type { RealtimeTicketResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export async function GetRealtimeTicket() {
  const response = await ApiClient.post<RealtimeTicketResponseDto>("/realtime/ticket");

  return response.data.ticket;
}
