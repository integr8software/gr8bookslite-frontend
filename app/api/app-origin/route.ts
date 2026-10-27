import { NextResponse, type NextRequest } from "next/server";
import { getConfiguredAppOrigin } from "@gr8books/frontend/shared/constants/app/AppUrl";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  const configuredOrigin = getConfiguredAppOrigin();
  const origin = configuredOrigin ?? getRequestOrigin(request);

  return NextResponse.json({ origin }, { headers: { "Cache-Control": "no-store" } });
}

function getRequestOrigin(request: NextRequest) {
  const host = getFirstHeaderValue(request.headers.get("x-forwarded-host")) ?? request.headers.get("host");
  const protocol = getFirstHeaderValue(request.headers.get("x-forwarded-proto")) ?? request.nextUrl.protocol.replace(":", "");

  if (host && (protocol === "http" || protocol === "https")) {
    const origin = parseHttpOrigin(`${protocol}://${host}`);
    if (origin) return origin;
  }

  return request.nextUrl.origin;
}

function getFirstHeaderValue(value: string | null) {
  return value?.split(",", 1)[0]?.trim() || undefined;
}

function parseHttpOrigin(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.origin : null;
  } catch {
    return null;
  }
}
