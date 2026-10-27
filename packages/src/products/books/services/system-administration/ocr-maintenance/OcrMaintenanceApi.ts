import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type {
  OcrMaintenanceFormValues,
  OcrModuleConfigRecord,
} from "@gr8books/frontend/products/books/types/system-administration/ocr-maintenance/OcrMaintenanceTypes";

export async function GetOcrMaintenanceRecords(): Promise<OcrModuleConfigRecord[]> {
  const response = await ApiClient.get<{
    records: OcrModuleConfigRecord[];
  }>("/system-administration/ocr-maintenance");

  return response.data.records;
}

export async function GetOcrMaintenanceRecord(
  id: string,
): Promise<OcrModuleConfigRecord> {
  const response = await ApiClient.get<{
    record: OcrModuleConfigRecord;
  }>(`/system-administration/ocr-maintenance/${id}`);

  return response.data.record;
}

export async function CreateOcrMaintenanceRecord(
  payload: OcrMaintenanceFormValues,
): Promise<OcrModuleConfigRecord> {
  const response = await ApiClient.post<{
    record: OcrModuleConfigRecord;
  }>("/system-administration/ocr-maintenance", payload);

  return response.data.record;
}

export async function UpdateOcrMaintenanceRecord(
  id: string,
  payload: OcrMaintenanceFormValues,
): Promise<OcrModuleConfigRecord> {
  const response = await ApiClient.put<{
    record: OcrModuleConfigRecord;
  }>(`/system-administration/ocr-maintenance/${id}`, payload);

  return response.data.record;
}

export async function UpdateOcrMaintenanceStatus(
  id: string,
  status: "Active" | "Inactive",
): Promise<OcrModuleConfigRecord> {
  const response = await ApiClient.patch<{
    record: OcrModuleConfigRecord;
  }>(`/system-administration/ocr-maintenance/${id}/status`, { status });

  return response.data.record;
}

export async function DeleteOcrMaintenanceRecord(
  id: string,
): Promise<{ success: boolean; message: string }> {
  const response = await ApiClient.delete<{
    success: boolean;
    message: string;
  }>(`/system-administration/ocr-maintenance/${id}`);

  return response.data;
}

export async function ResetOcrMaintenanceDefaults(): Promise<OcrModuleConfigRecord[]> {
  const response = await ApiClient.post<{
    records: OcrModuleConfigRecord[];
  }>("/system-administration/ocr-maintenance/reset");

  return response.data.records;
}
