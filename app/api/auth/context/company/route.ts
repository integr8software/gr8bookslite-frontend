import { NextResponse } from "next/server";
import { FetchBackend } from "@gr8books/frontend/platform/services/auth/AuthBackendServer";
import { SetAuthAccessTokenCookie } from "@gr8books/frontend/platform/services/auth/AuthCookieServer";
import type { CompanyContextSwitchResult } from "@gr8books/frontend/platform/types/auth/AuthTypes";

export async function POST(request: Request) {
  const body = await request.text();
  const response = await FetchBackend("/auth/context/company", {
    body,
    inputHeaders: request.headers,
    method: "POST",
  });
  const payload = (await response.json().catch(() => null)) as CompanyContextSwitchResult | { message?: string } | null;

  if (!response.ok) {
    return NextResponse.json(payload ?? { message: "Company context switch failed." }, { status: response.status });
  }

  if (payload && "accessToken" in payload && payload.accessToken) {
    await SetAuthAccessTokenCookie(payload.accessToken, false);
  }

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
