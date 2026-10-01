import { ApiClient } from "@/app/src/services/shared/api/ApiClient";
import type { CustomizeReportPaperFormat } from "@/app/src/types/modules/system-administration/customized-reports/CustomizeReportTypes";

type CustomizeReportRenderPdfPayload = {
  data?: Record<string, unknown>;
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
  const response = await ApiClient.post<Blob>(
    "/api/customize-report/render",
    { ...payload, data },
    {
      baseURL: "",
      responseType: "blob",
    },
  );

  return response.data;
}

async function embedReportLogo(data?: Record<string, unknown>) {
  const logoUrl = data?.logoImageUrl;
  if (typeof logoUrl !== "string" || !logoUrl || logoUrl.startsWith("data:")) return data;

  try {
    // Chrome's repeating PDF header cannot load an external logo URL.
    const response = await fetch(logoUrl, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) return data;
    const logo = await response.blob();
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
