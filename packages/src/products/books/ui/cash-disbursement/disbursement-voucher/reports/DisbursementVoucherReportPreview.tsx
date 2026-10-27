"use client";

import { useEffect, useMemo, useState } from "react";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useWorkspaceCompanyRecord } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyRecord";
import { usePartyLookup } from "@gr8books/frontend/products/books/hooks/party-management/usePartyLookup";
import type { DisbursementVoucherReportPreviewProps } from "@gr8books/frontend/products/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import type { CustomizeReportLayout } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import {
  createDisbursementVoucherPreviewHtml,
  loadDisbursementVoucherLayout,
  openDisbursementVoucherCustomizedPdf,
} from "@gr8books/frontend/products/books/ui/cash-disbursement/disbursement-voucher/reports/DisbursementVoucherCustomizedReport";

export function DisbursementVoucherReportPreview({ isOpen, onClose, values }: DisbursementVoucherReportPreviewProps) {
  const accessToken = useAppStore((state) => state.accessToken);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeCompanyName = useAppStore((state) => state.activeCompanyName);
  const profileQuery = useAuthProfileQuery({ accessToken });
  const activeCompany = profileQuery.data?.companies?.find(
    (company) => company.companyId === (activeCompanyId ?? profileQuery.data?.activeCompanyId),
  );
  const companyQuery = useWorkspaceCompanyRecord(isOpen && activeCompany?.companyId ? String(activeCompany.companyId) : undefined);
  const company = companyQuery.data;
  const [loadedReport, setLoadedReport] = useState<{ branchId: number | null; layout: CustomizeReportLayout } | null>(null);
  const [layoutError, setLayoutError] = useState("");
  const layout = loadedReport?.branchId === activeBranchId ? loadedReport.layout : null;
  const partyQuery = usePartyLookup(
    { detail: "complete", search: values.partyCode },
    { enabled: isOpen && Boolean(values.partyCode), staleTime: 0 },
  );
  const currentPartyName = partyQuery.data?.find((party) => party.partyCode === values.partyCode)?.partyName;
  const reportValues = useMemo(() => currentPartyName
    ? {
        ...values,
        partyName: currentPartyName,
        lineEntries: values.lineEntries.map((entry) => entry.partyCode === values.partyCode
          ? { ...entry, partyName: currentPartyName }
          : entry),
      }
    : values, [currentPartyName, values]);
  const isResolvingParty = Boolean(values.partyCode) && partyQuery.isFetching;
  const context = useMemo(() => ({
    companyName: company?.name ?? activeCompany?.companyName ?? activeCompanyName,
    companyAddress: company?.address ?? "",
    companyTin: company?.tin ?? "",
    companyContactNumber: company?.contactNumber ?? "",
    companyWebsite: company?.website ?? "",
    companyLogoUrl: company?.logoUrl || activeCompany?.logoPublicUrl || "",
  }), [activeCompany?.companyName, activeCompany?.logoPublicUrl, activeCompanyName, company]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setLoadedReport(null);
    setLayoutError("");
    void loadDisbursementVoucherLayout(activeBranchId).then((nextLayout) => {
      if (!cancelled) setLoadedReport({ branchId: activeBranchId, layout: nextLayout });
    }).catch((error: unknown) => {
      if (!cancelled) setLayoutError(error instanceof Error ? error.message : "Unable to load the saved report layout.");
    });
    return () => { cancelled = true; };
  }, [activeBranchId, isOpen]);

  const previewHtml = useMemo(
    () => isOpen && layout && !isResolvingParty ? createDisbursementVoucherPreviewHtml(reportValues, layout, context) : "",
    [context, isOpen, isResolvingParty, layout, reportValues],
  );

  return (
    <ReportPreviewDrawer
      className="disbursement-voucher-report-preview-drawer"
      description="Review the saved Customize Report layout for this disbursement voucher."
      eyebrow="Cash disbursement"
      isOpen={isOpen}
      onClose={onClose}
      onGeneratePdf={layout && !isResolvingParty ? () => void openDisbursementVoucherCustomizedPdf(reportValues, layout, context) : undefined}
      title="Disbursement Voucher Preview"
    >
      {layout && !isResolvingParty ? (
        <iframe
          title={`Customized DV preview for ${values.voucherNo || "draft"}`}
          srcDoc={previewHtml}
          className="h-[760px] w-full rounded-lg border border-darknavy/10 bg-slate-100"
        />
      ) : (
        <div className="flex h-96 items-center justify-center text-sm text-slate-500">{layoutError || (isResolvingParty ? "Loading party name..." : "Loading report layout...")}</div>
      )}
    </ReportPreviewDrawer>
  );
}
