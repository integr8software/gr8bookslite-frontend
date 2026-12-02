import axios from "axios";

export function getErrorMessage(error: unknown, fallback = "An unexpected error occurred."): string {
  return error instanceof Error ? error.message : fallback;
}

export function getApiErrorMessage(error: unknown, fallback = "An unexpected error occurred."): string {
  if (axios.isAxiosError<{ message?: unknown }>(error)) {
    const serverMessage = error.response?.data?.message;
    if (typeof serverMessage === "string") return serverMessage;
    if (Array.isArray(serverMessage) && serverMessage.every((message) => typeof message === "string")) {
      return serverMessage.join(" ");
    }
    // No backend message (network failure, empty error body): axios' own text is not user-facing.
    return fallback;
  }

  return getErrorMessage(error, fallback);
}

// A 5xx or a missing HTTP status (network drop, timeout) means the server may have acted on the request.
export function isUnknownApiOutcome(error: unknown): boolean {
  const status = axios.isAxiosError(error) ? error.response?.status : undefined;
  return status === undefined || status >= 500;
}
