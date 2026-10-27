"use client";

import { useEffect, useMemo, useState } from "react";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useWorkspaceCompanyRecord } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyRecord";
import type { AccountsPayableVoucherFormValues } from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import type { CustomizeReportLayout } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import { ReportPreviewDrawer } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import {
  createAccountsPayableVoucherCustomizeReportPreviewHtml,
  getStoredAccountsPayableVoucherCustomizeReportLayout,
  loadAccountsPayableVoucherCustomizeReportLayout,
  openAccountsPayableVoucherCustomizedReportPdf,
} from "@gr8books/frontend/products/books/ui/accounts-payable/accounts-payable-voucher/reports/AccountsPayableVoucherCustomizedReport";

type AccountsPayableVoucherReportPreviewProps = {
  isOpen: boolean;
  onClose: () => void;
  values: AccountsPayableVoucherFormValues;
};

export function AccountsPayableVoucherReportPreview({ isOpen, onClose, values }: AccountsPayableVoucherReportPreviewProps) {
  const accessToken = useAppStore((state) => state.accessToken);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeBranchName = useAppStore((state) => state.activeBranchName);
  const activeCompanyName = useAppStore((state) => state.activeCompanyName);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const activeCompany = authProfileQuery.data?.companies?.find(
    (company) => company.companyId === (activeCompanyId ?? authProfileQuery.data?.activeCompanyId),
  );
  const workspaceCompanyQuery = useWorkspaceCompanyRecord(isOpen && activeCompany?.companyId ? String(activeCompany.companyId) : undefined);
  const workspaceCompany = workspaceCompanyQuery.data;
  const [layout, setLayout] = useState<CustomizeReportLayout>(() => getStoredAccountsPayableVoucherCustomizeReportLayout());
  const context = useMemo(
    () => ({
      branchName: activeBranchName,
      companyName: workspaceCompany?.name ?? activeCompany?.companyName ?? activeCompanyName,
      companyAddress: workspaceCompany?.address ?? "",
      companyContactNumber: workspaceCompany?.contactNumber ?? "",
      companyWebsite: workspaceCompany?.website ?? "",
      companyLogoUrl: workspaceCompany?.logoUrl || activeCompany?.logoPublicUrl || "",
      companyTin: workspaceCompany?.tin ?? "",
    }),
    [activeBranchName, activeCompany?.companyName, activeCompany?.logoPublicUrl, activeCompanyName, workspaceCompany],
  );

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    void loadAccountsPayableVoucherCustomizeReportLayout(activeBranchId).then((nextLayout) => {
      if (!cancelled) setLayout(nextLayout);
    });
    return () => {
      cancelled = true;
    };
  }, [activeBranchId, isOpen]);

  const previewHtml = useMemo(
    () => (isOpen ? createAccountsPayableVoucherCustomizeReportPreviewHtml(values, layout, context) : ""),
    [context, isOpen, layout, values],
  );

  return (
    <ReportPreviewDrawer
      className="accounts-payable-voucher-report-preview-drawer"
      description="Review the saved Customize Reports layout for this accounts payable voucher."
      eyebrow="Accounts payable"
      isOpen={isOpen}
      onClose={onClose}
      onGeneratePdf={() => void openAccountsPayableVoucherCustomizedReportPdf(values, activeBranchId, context)}
      title="Accounts Payable Voucher Preview"
    >
      <iframe
        title={`Customized APV preview for ${values.transactionNo || "draft"}`}
        srcDoc={previewHtml}
        className="h-[760px] w-full rounded-lg border border-darknavy/10 bg-slate-100"
      />
    </ReportPreviewDrawer>
  );
}
