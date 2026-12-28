import { OrvalApiClient } from "@gr8books/frontend/shared/services/api/OrvalApiClient";

export type ModuleImportKey =
  | "bank-masterfile" | "collection-type" | "disbursement-type" | "discount-maintenance"
  | "payment-type" | "services-maintenance" | "terms-maintenance" | "party-management"
  | "project-maintenance" | "project-template" | "items" | "unit-of-measurement" | "delivery-vehicles"
  | "vehicle-types" | "vehicle-repair-maintenance" | "material-request" | "credit-debit-type";

export type ModuleImportHistoryEntry = {
  id: string;
  fileName: string;
  mode: string;
  attemptedCount: number;
  importedCount: number;
  records: string[];
  failureReason: string | null;
  actorName: string;
  actorEmail: string | null;
  createdAt: string;
};

const path = (moduleKey: ModuleImportKey) => `/api/v1/maintenance/import-history/${moduleKey}`;

export async function fetchModuleImportHistory(moduleKey: ModuleImportKey) {
  return (await OrvalApiClient<{ uploads: ModuleImportHistoryEntry[] }>({ url: path(moduleKey), method: "GET" })).uploads;
}

export async function recordModuleImportHistory(moduleKey: ModuleImportKey, input: {
  fileName: string;
  mode: "all-rows" | "all-valid" | "selected-valid";
  attemptedCount: number;
  records: string[];
  failureReason?: string;
}) {
  await OrvalApiClient({ url: path(moduleKey), method: "POST", data: input });
  window.dispatchEvent(new CustomEvent("module-import-history-recorded", { detail: moduleKey }));
}
