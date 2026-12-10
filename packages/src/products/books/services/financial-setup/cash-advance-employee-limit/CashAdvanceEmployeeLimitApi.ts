import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";

export type EmployeeCashAdvanceLimit = { id: string; code: string; name: string; limit: number | null };

export async function fetchEmployeeCashAdvanceLimits(): Promise<EmployeeCashAdvanceLimit[]> {
  return (
    await ApiClient.get<{ records: EmployeeCashAdvanceLimit[] }>("/system-administration/module-settings/cash-advance/employee-limits")
  ).data.records;
}

export async function saveEmployeeCashAdvanceLimit(id: string, limit: number | null): Promise<EmployeeCashAdvanceLimit> {
  return (
    await ApiClient.put<{ record: EmployeeCashAdvanceLimit }>(`/system-administration/module-settings/cash-advance/employee-limits/${id}`, {
      limit,
    })
  ).data.record;
}
