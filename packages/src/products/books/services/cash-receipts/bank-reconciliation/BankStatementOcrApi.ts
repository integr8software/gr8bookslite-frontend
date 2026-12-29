import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";

export async function extractBankStatementRows(file: File): Promise<string[][]> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await ApiClient.post<{ rows: string[][] }>(
    "/cash-receipts/bank-reconciliation/statement/extract",
    formData,
    { headers: { "Content-Type": "multipart/form-data" }, timeout: 60000 },
  );
  return response.data.rows;
}
