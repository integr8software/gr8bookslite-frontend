/** Makes locally stored image links saved with localhost usable from another PC. */
export function resolveLocalStorageUrl(value: string | null | undefined): string | null {
  if (!value) return null;

  try {
    const imageUrl = new URL(value);
    if (
      !["localhost", "127.0.0.1"].includes(imageUrl.hostname) ||
      !imageUrl.pathname.startsWith("/storage/")
    ) {
      return value;
    }

    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
    if (!apiBaseUrl) return value;

    const apiOrigin = new URL(apiBaseUrl).origin;
    return `${apiOrigin}${imageUrl.pathname}${imageUrl.search}${imageUrl.hash}`;
  } catch {
    return value;
  }
}
