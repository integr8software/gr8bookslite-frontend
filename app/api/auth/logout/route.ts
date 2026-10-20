import { NextResponse } from "next/server";
import { FetchBackend } from "@/app/src/platform/auth/services/AuthBackendServer";
import { ClearAuthAccessTokenCookie } from "@/app/src/platform/auth/services/AuthCookieServer";

export async function POST() {
  await FetchBackend("/auth/logout", {
    method: "POST",
  }).catch(() => null);
  await ClearAuthAccessTokenCookie();

  return NextResponse.json({ message: "Logged out." });
}
