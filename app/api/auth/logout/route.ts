import { NextResponse } from "next/server";
import { FetchBackend } from "@gr8books/frontend/platform/services/auth/AuthBackendServer";
import { ClearAuthAccessTokenCookie } from "@gr8books/frontend/platform/services/auth/AuthCookieServer";

export async function POST() {
  await FetchBackend("/auth/logout", {
    method: "POST",
  }).catch(() => null);
  await ClearAuthAccessTokenCookie();

  return NextResponse.json({ message: "Logged out." });
}
