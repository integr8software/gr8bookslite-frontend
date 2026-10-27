import { NextResponse } from "next/server";
import { FetchBackend } from "@gr8books/frontend/platform/services/auth/AuthBackendServer";
import type { AuthProfile } from "@gr8books/frontend/platform/types/auth/AuthTypes";

export async function GET() {
  const response = await FetchBackend("/auth/me", {
    method: "GET",
  });
  const payload = (await response.json().catch(() => null)) as AuthProfile | { message?: string } | null;

  if (!response.ok) {
    return NextResponse.json(payload ?? { message: "No active session." }, { status: response.status });
  }

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
