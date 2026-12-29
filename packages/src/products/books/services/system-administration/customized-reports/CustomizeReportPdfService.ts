import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type { CustomizeReportPaperFormat } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

type CustomizeReportRenderPdfPayload = {
  data?: Record<string, unknown>;
  documentTitle?: string;
  fileName?: string;
  page?: {
    format?: CustomizeReportPaperFormat;
    height?: number;
    landscape?: boolean;
    width?: number;
  };
  template: string;
};

/** Remote images (company logo, etc.) are embedded on the server before rendering; see CustomizeReportImageInliner. */
export async function RenderCustomizeReportPdf(payload: CustomizeReportRenderPdfPayload) {
  const response = await ApiClient.post<Blob>("/api/customize-report/render", payload, {
    baseURL: "",
    responseType: "blob",
    timeout: 130000,
  });

  return response.data;
}
