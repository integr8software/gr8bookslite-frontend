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

export async function RenderCustomizeReportPdf(payload: CustomizeReportRenderPdfPayload) {
  const data = await embedReportLogo(payload.data);
  const response = await ApiClient.post<Blob>("/api/customize-report/render", { ...payload, data }, {
    baseURL: "",
    responseType: "blob",
    timeout: 130000,
  });

  return response.data;
}

async function embedReportLogo(data?: Record<string, unknown>) {
  const logoUrl = data?.logoImageUrl;
  if (typeof logoUrl !== "string" || !logoUrl || logoUrl.startsWith("data:")) return data;

  try {
    // Chrome's repeating PDF header cannot load an external logo URL.
    const response = await ApiClient.get<Blob>(logoUrl, {
      baseURL: "",
      responseType: "blob",
      timeout: 10000,
      withCredentials: false,
      headers: { "Content-Type": undefined },
      // A failed logo download must not trigger the API session-expired handler.
      validateStatus: () => true,
    });
    if (response.status < 200 || response.status >= 300) return data;
    const logo = response.data;
    if (!logo.type.startsWith("image/")) return data;
    const logoImageUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(logo);
    });
    return { ...data, logoImageUrl };
  } catch {
    return data;
  }
}
