export async function fetchAppOrigin() {
  try {
    const response = await fetch("/api/app-origin", { cache: "no-store" });
    const result: unknown = response.ok ? await response.json() : null;

    if (result && typeof result === "object" && "origin" in result && typeof result.origin === "string") {
      return new URL(result.origin).origin;
    }
  } catch {
    // Keep report generation available when app-origin discovery fails.
  }

  return window.location.origin;
}
