// Server-only: used by the PDF render API route (Node runtime).
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import axios from "axios";

/**
 * Chrome waits for every image before it prints, so one slow or unreachable logo URL (company logo storage,
 * an expired link) used to hold the PDF preview for 20s+ per image. Before rendering, remote images used by
 * the template are downloaded here in parallel with a short timeout, cached, and embedded as data URLs.
 * An image that fails is replaced by a blank pixel so the PDF still renders right away.
 */

const ImageFetchTimeoutMs = 4000;
const MaxImageBytes = 5 * 1024 * 1024;
const CacheTtlMs = 10 * 60 * 1000;
const MaxCacheEntries = 50;
const BlankImageDataUrl = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

const imageCache = new Map<string, { dataUrl: string; expiresAt: number }>();

function isRemoteUrl(value: unknown): value is string {
  return typeof value === "string" && /^https?:\/\//i.test(value.trim());
}

function isPrivateAddress(address: string) {
  if (isIP(address) === 6) {
    const normalized = address.toLowerCase();
    if (normalized.startsWith("::ffff:")) return isPrivateAddress(normalized.slice(7));
    return normalized === "::1" || normalized === "::" || /^f[cd]/.test(normalized) || /^fe[89ab]/.test(normalized);
  }

  const [a, b] = address.split(".").map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
}

/** Refuse internal addresses so a template can't make the server fetch from its own network. */
async function isAllowedImageUrl(url: URL) {
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;

  try {
    const host = url.hostname.replace(/^\[|\]$/g, "");
    const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
    return addresses.length > 0 && addresses.every(({ address }) => !isPrivateAddress(address));
  } catch {
    return false;
  }
}

async function downloadImageAsDataUrl(rawUrl: string) {
  const cached = imageCache.get(rawUrl);
  if (cached && cached.expiresAt > Date.now()) return cached.dataUrl;

  let dataUrl = BlankImageDataUrl;

  try {
    const url = new URL(rawUrl);
    if (await isAllowedImageUrl(url)) {
      // Plain Axios, not ApiClient: these are external hosts, so no API cookies or session-expired handling.
      const response = await axios.get<ArrayBuffer>(url.href, {
        maxContentLength: MaxImageBytes,
        maxRedirects: 0,
        proxy: false,
        responseType: "arraybuffer",
        signal: AbortSignal.timeout(ImageFetchTimeoutMs),
      });
      const contentType = String(response.headers["content-type"] ?? "").split(";")[0].trim();

      if (contentType.startsWith("image/")) {
        dataUrl = `data:${contentType};base64,${Buffer.from(response.data).toString("base64")}`;
      }
    }
  } catch {
    // Timeout, network error, redirect, oversized image, bad URL: fall back to the blank image.
  }

  if (imageCache.size >= MaxCacheEntries) {
    imageCache.delete(imageCache.keys().next().value as string);
  }
  imageCache.set(rawUrl, { dataUrl, expiresAt: Date.now() + CacheTtlMs });
  return dataUrl;
}

/** Returns the template and data with every remote image source replaced by an embedded copy. */
export async function inlineCustomizeReportImages(template: string, data?: Record<string, unknown>) {
  const literalSources = [...template.matchAll(/\bsrc\s*=\s*"(https?:\/\/[^"]+)"/gi)].map((match) => match[1]);
  const boundKeys = new Set([...template.matchAll(/\bsrc\s*=\s*"\{\{\s*([\w.]+)\s*\}\}"/gi)].map((match) => match[1]));
  const boundEntries = [...boundKeys]
    .map((key) => [key, data?.[key]] as const)
    .filter((entry): entry is readonly [string, string] => isRemoteUrl(entry[1]));
  const urls = [...new Set([...literalSources, ...boundEntries.map(([, url]) => url)])];

  if (urls.length === 0) {
    return { data, template };
  }

  const embedded = new Map(await Promise.all(urls.map(async (url) => [url, await downloadImageAsDataUrl(url)] as const)));
  const nextTemplate = template.replace(
    /(\bsrc\s*=\s*")(https?:\/\/[^"]+)(")/gi,
    (match, start: string, url: string, end: string) => `${start}${embedded.get(url) ?? url}${end}`,
  );
  const nextData = data ? { ...data } : data;

  for (const [key, url] of boundEntries) {
    if (nextData) nextData[key] = embedded.get(url) ?? url;
  }

  return { data: nextData, template: nextTemplate };
}
