import axios from "axios";

export async function fetchAppOrigin() {
  try {
    const { data: result } = await axios.get<unknown>("/api/app-origin", {
      headers: { "Cache-Control": "no-store" },
    });

    if (result && typeof result === "object" && "origin" in result && typeof result.origin === "string") {
      return new URL(result.origin).origin;
    }
  } catch {
    // Keep report generation available when app-origin discovery fails.
  }

  return window.location.origin;
}
