import {
  creditDebitMaintenanceControllerCreateV1,
  creditDebitMaintenanceControllerFindAllV1,
  creditDebitMaintenanceControllerUpdateStatusV1,
  creditDebitMaintenanceControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/credit-debit-maintenance/credit-debit-maintenance";
import type {
  CreditDebitMaintenanceFormValues,
  CreditDebitMaintenanceListResult,
  CreditDebitMaintenanceRecord,
} from "@gr8books/frontend/products/books/types/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceTypes";

export async function fetchCreditDebitMaintenance(): Promise<CreditDebitMaintenanceListResult> {
  const response = await creditDebitMaintenanceControllerFindAllV1();
  return {
    records: response.records.map((r) => ({
      id: r.id,
      memoKind: r.memoKind,
      memoType: r.memoType,
      purpose: r.purpose,
      defaultAccount: r.defaultAccount,
      status: r.status,
    })),
    permissions: {
      canView: response.permissions?.canView ?? false,
      canCreate: response.permissions?.canCreate ?? false,
      canUpdate: response.permissions?.canUpdate ?? false,
      canExport: response.permissions?.canExport ?? false,
    },
  };
}

export async function saveCreditDebitMaintenance(
  values: CreditDebitMaintenanceFormValues,
  id?: string,
): Promise<CreditDebitMaintenanceRecord> {
  const response = id
    ? await creditDebitMaintenanceControllerUpdateV1(id, values)
    : await creditDebitMaintenanceControllerCreateV1(values);
  return response.record;
}

export async function changeCreditDebitMaintenanceStatus(
  record: CreditDebitMaintenanceRecord,
): Promise<CreditDebitMaintenanceRecord> {
  const nextStatus = record.status === "Active" ? "Inactive" : "Active";
  const response = await creditDebitMaintenanceControllerUpdateStatusV1(record.id, {
    status: nextStatus,
  });
  return response.record;
}

