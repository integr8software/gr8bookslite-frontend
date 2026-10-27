const DefaultAppOrigin = "http://localhost:3001";

/** Returns the canonical app origin, accepting NEXT_PUBLIC_APP_URL as a legacy alias. */
export function getConfiguredAppOrigin() {
  const configuredValues = [process.env.NEXT_APP_URL, process.env.NEXT_PUBLIC_APP_URL];

  for (const value of configuredValues) {
    const origin = parseHttpOrigin(value?.trim() ?? "");
    if (origin) return origin;
  }

  return null;
}

export function getDefaultAppOrigin() {
  return getConfiguredAppOrigin() ?? DefaultAppOrigin;
}

function parseHttpOrigin(value: string) {
  if (!value) return null;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.origin : null;
  } catch {
    return null;
  }
}
