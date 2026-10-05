import { ApiClient } from "@/app/src/services/shared/api/ApiClient";

export async function GetImageBlob(imageUrl: string): Promise<Blob> {
  const response = await ApiClient.get<Blob>(imageUrl, { responseType: "blob" });
  return response.data;
}
