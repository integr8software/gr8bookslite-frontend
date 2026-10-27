import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type { CustomizeReportLayout } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

type CustomizedReportLayoutRecord = {
  id: string;
  companyId: number;
  branchUnitId: number;
  moduleCode: string;
  layout: CustomizeReportLayout;
  version: number;
  createdAt: string;
  updatedAt: string;
};

export async function GetCustomizedReportLayout(moduleCode: string, branchUnitId: number) {
  const response = await ApiClient.get<{ report: CustomizedReportLayoutRecord | null }>(
    `/system-administration/customized-reports/${moduleCode}`,
    { params: { branchUnitId } },
  );

  return response.data.report;
}

export async function SaveCustomizedReportLayout(moduleCode: string, branchUnitId: number, layout: CustomizeReportLayout) {
  const response = await ApiClient.put<{ report: CustomizedReportLayoutRecord }>(
    `/system-administration/customized-reports/${moduleCode}`,
    { branchUnitId, layout },
  );

  return response.data.report;
}
