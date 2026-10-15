import { ApiClient } from "@/app/src/shared/services/api/ApiClient";
import type { OcrExtractionResultDto } from "@/app/src/products/accounting/types/system-administration/ocr-maintenance/OcrResultTypes";

export async function extractOcrDocumentApi({
  file,
  moduleCode,
}: {
  file: File | Blob;
  moduleCode: string;
}): Promise<OcrExtractionResultDto> {
  const formData = new FormData();
  const fileName = file instanceof File ? file.name : "document.pdf";
  formData.append("file", file, fileName);
  formData.append("moduleCode", moduleCode.trim().toUpperCase());

  const response = await ApiClient.post<OcrExtractionResultDto>(
    "/ocr/extract",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      timeout: 60000,
    },
  );

  return response.data;
}
