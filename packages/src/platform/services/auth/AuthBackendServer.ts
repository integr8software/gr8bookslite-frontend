import { GetAuthAccessTokenCookie } from "@gr8books/frontend/platform/services/auth/AuthCookieServer";
import { BuildApiUrl } from "@gr8books/frontend/shared/services/api/ApiUrl";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";

const HopByHopHeaders = new Set([
  "connection",
  "content-length",
  "host",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
]);

export function BuildBackendApiUrl(path: string) {
  return BuildApiUrl(path);
}

export async function CreateBackendHeaders(
  inputHeaders?: Headers,
  initHeaders?: HeadersInit,
) {
  const headers = new Headers();

  inputHeaders?.forEach((value, key) => {
    if (!HopByHopHeaders.has(key.toLowerCase()) && key.toLowerCase() !== "cookie") {
      headers.set(key, value);
    }
  });

  new Headers(initHeaders).forEach((value, key) => {
    if (!HopByHopHeaders.has(key.toLowerCase()) && key.toLowerCase() !== "cookie") {
      headers.set(key, value);
    }
  });

  const accessToken = await GetAuthAccessTokenCookie();

  if (accessToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  return headers;
}

export async function FetchBackend(
  path: string,
  init: RequestInit & { inputHeaders?: Headers } = {},
) {
  const headers = await CreateBackendHeaders(init.inputHeaders, init.headers);
  const response = await ApiClient.request<string>({
    url: path,
    method: init.method ?? "GET",
    headers: Object.fromEntries(headers.entries()),
    data: init.body,
    signal: init.signal ?? undefined,
    timeout: 0,
    responseType: "text",
    transformResponse: [(data) => data],
    validateStatus: () => true,
  });

  const responseHeaders = new Headers();
  for (const [name, value] of Object.entries(response.headers)) {
    if (
      value == null ||
      HopByHopHeaders.has(name.toLowerCase()) ||
      name.toLowerCase() === "content-encoding"
    ) {
      continue;
    }

    for (const item of Array.isArray(value) ? value : [value]) {
      responseHeaders.append(name, String(item));
    }
  }
  responseHeaders.set("Cache-Control", "no-store");

  return new Response(
    init.method === "HEAD" || [204, 205, 304].includes(response.status)
      ? null
      : response.data,
    {
      headers: responseHeaders,
      status: response.status,
      statusText: response.statusText,
    },
  );
}
