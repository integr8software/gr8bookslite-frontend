import { useEffect, useState } from "react";
import { getDefaultCustomizeReportLayout } from "@gr8books/frontend/products/books/data/system-administration/customized-reports/CustomizeReportData";
import { normalizeCashAdvanceLayout } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceStandardDocumentPreset";
import { normalizePettyCashReplenishmentLayout } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentStandardDocumentPreset";
import { normalizePettyCashVoucherLayout } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherStandardDocumentPreset";
import { GetCustomizedReportLayout } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportApi";
import type { CustomizeReportLayout } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import { getReportStorageKey, isSavedLayout } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";

type LayoutState =
  | { status: "loading"; layout: null }
  | { status: "saved"; layout: CustomizeReportLayout };

function getDesignerLayout(reportId: string): CustomizeReportLayout {
  const storedLayout = window.localStorage.getItem(getReportStorageKey(reportId));
  if (storedLayout) {
    try {
      const parsedLayout: unknown = JSON.parse(storedLayout);
      if (isSavedLayout(parsedLayout)) return parsedLayout;
    } catch {
      // The designer also returns to its default layout when local data is invalid.
    }
  }
  return getDefaultCustomizeReportLayout(reportId);
}

function getCurrentReportLayout(reportId: string, layout: CustomizeReportLayout): CustomizeReportLayout {
  if (reportId === "cash-disbursements-cash-advance") return normalizeCashAdvanceLayout(layout);
  if (reportId === "cash-disbursements-petty-cash-voucher") return normalizePettyCashVoucherLayout(layout);
  if (reportId === "cash-disbursements-petty-cash-replenishment" || reportId === "cash-disbursements-revolving-fund-replenishment") {
    return normalizePettyCashReplenishmentLayout(layout);
  }
  if (reportId === "cash-disbursements-revolving-fund") return normalizePettyCashVoucherLayout(layout, false);
  return layout;
}

export function useCurrentCustomizedReportLayout(moduleCode: string, reportId: string, isOpen: boolean, branchUnitId: number | null, companyId: number | null) {
  const [result, setResult] = useState<{ key: string; state: LayoutState } | null>(null);
  const key = `${companyId ?? "none"}:${moduleCode}:${branchUnitId ?? "none"}`;

  useEffect(() => {
    if (!isOpen) {
      setResult(null);
      return;
    }
    let cancelled = false;
    setResult(null);
    const fallbackLayout = getCurrentReportLayout(reportId, getDesignerLayout(reportId));
    if (!branchUnitId || !companyId) {
      setResult({ key, state: { status: "saved", layout: fallbackLayout } });
      return;
    }
    void GetCustomizedReportLayout(moduleCode, branchUnitId)
      .then((report) => {
        if (cancelled) return;
        setResult({ key, state: { status: "saved", layout: report && isSavedLayout(report.layout) ? getCurrentReportLayout(reportId, report.layout) : fallbackLayout } });
      })
      .catch(() => {
        if (cancelled) return;
        setResult({ key, state: { status: "saved", layout: fallbackLayout } });
      });
    return () => { cancelled = true; };
  }, [branchUnitId, companyId, isOpen, key, moduleCode, reportId]);

  return result?.key === key && isOpen ? result.state : { status: "loading", layout: null } as const;
}
