import { useEffect, useState } from "react";
import { GetCustomizedReportLayout } from "@/app/src/services/modules/system-administration/customized-reports/CustomizeReportApi";
import { ApiClientError } from "@/app/src/services/shared/api/ApiClient";
import type { CustomizeReportLayout } from "@/app/src/types/modules/system-administration/customized-reports/CustomizeReportTypes";
import { isSavedLayout } from "@/app/src/ui/modules/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";

type LayoutState =
  | { status: "loading"; layout: null }
  | { status: "saved"; layout: CustomizeReportLayout }
  | { status: "unconfigured"; layout: null }
  | { status: "error"; layout: null };

export function useCurrentCustomizedReportLayout(moduleCode: string, isOpen: boolean, branchUnitId: number | null, companyId: number | null) {
  const [result, setResult] = useState<{ key: string; state: LayoutState } | null>(null);
  const key = `${companyId ?? "none"}:${moduleCode}:${branchUnitId ?? "none"}`;

  useEffect(() => {
    if (!isOpen) {
      setResult(null);
      return;
    }
    if (!branchUnitId || !companyId) return;
    let cancelled = false;
    setResult(null);
    void GetCustomizedReportLayout(moduleCode, branchUnitId)
      .then((report) => {
        if (cancelled) return;
        setResult({ key, state: !report ? { status: "unconfigured", layout: null } : isSavedLayout(report.layout) ? { status: "saved", layout: report.layout } : { status: "error", layout: null } });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const status = error instanceof ApiClientError && error.status === 404 ? "unconfigured" : "error";
        setResult({ key, state: { status, layout: null } });
      });
    return () => { cancelled = true; };
  }, [branchUnitId, companyId, isOpen, key, moduleCode]);

  if (!branchUnitId || !companyId) return { status: "error", layout: null } as const;
  return result?.key === key && isOpen ? result.state : { status: "loading", layout: null } as const;
}
