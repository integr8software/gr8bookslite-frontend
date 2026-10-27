import bwipjs from "bwip-js/browser";
import type { CustomizeReportCodeFormat } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

export function createCustomizeReportCodeDataUrl(format: CustomizeReportCodeFormat, value: string) {
  const normalizedValue = value.trim();

  if (!normalizedValue) {
    return "";
  }

  try {
    const svg = bwipjs.toSVG({
      bcid: format === "qrcode" ? "qrcode" : "code128",
      text: normalizedValue,
      scale: format === "qrcode" ? 3 : 2,
      ...(format === "qrcode" ? { eclevel: "M", padding: 2 } : { height: 12 }),
    });

    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  } catch {
    return "";
  }
}
