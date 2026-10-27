import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";

export async function GetImageBlob(imageUrl: string): Promise<Blob> {
  const response = await ApiClient.get<Blob>(imageUrl, { responseType: "blob" });
  return response.data;
}
