"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { GoodsIssueHref } from "@gr8books/frontend/products/books/constants/inventory/goods-issue/GoodsIssueConstants";
import { GoodsIssueMaterialRequestCopyRecords } from "@gr8books/frontend/products/books/data/inventory/goods-issue/GoodsIssueData";
import { useGoodsIssueActionForm } from "@gr8books/frontend/products/books/hooks/inventory/goods-issue/useGoodsIssue";
import type { GoodsIssueActionMode } from "@gr8books/frontend/products/books/types/inventory/goods-issue/GoodsIssueTypes";
import { GoodsIssueDetailsForm } from "@gr8books/frontend/products/books/ui/inventory/goods-issue/action/GoodsIssueDetailsForm";
import { GoodsIssueFormHeader } from "@gr8books/frontend/products/books/ui/inventory/goods-issue/action/GoodsIssueFormHeader";
import { GoodsIssueEntrySection } from "@gr8books/frontend/products/books/ui/inventory/goods-issue/entries/GoodsIssueEntrySection";
import { GoodsIssueNotFound } from "@gr8books/frontend/products/books/ui/inventory/goods-issue/overview/GoodsIssueNotFound";
import { openGoodsIssuePdf } from "@gr8books/frontend/products/books/ui/inventory/goods-issue/reports/GoodsIssuePdf";
import { GoodsIssueReportPreview } from "@gr8books/frontend/products/books/ui/inventory/goods-issue/reports/GoodsIssueReportPreview";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";

export function GoodsIssueActionPage() {
  const params = useParams<{ recordId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const issueForm = useGoodsIssueActionForm(mode, recordId, () => {
    router.push(GoodsIssueHref);
  });
  const copyFromRecords = useMemo<AppCopyFromRecord[]>(
    () =>
      GoodsIssueMaterialRequestCopyRecords.map((record) => ({
        documentDate: record.documentDate,
        id: record.id,
        partyName: record.partyName,
        remarks: record.remarks,
        source: record.source,
        sourceNo: record.sourceNo,
      })),
    [],
  );

  if (issueForm.isRecordMissing) {
    return <GoodsIssueNotFound />;
  }

  return (
    <>
      <section className="grid gap-5">
        <GoodsIssueFormHeader
          copyFromRecords={copyFromRecords}
          mode={mode}
          onCopyFromMaterialRequest={issueForm.copyFromMaterialRequests}
          onPreview={() => setIsReportPreviewOpen(true)}
          values={issueForm.values}
          onSubmit={issueForm.submitIssue}
        />
        <p role="note" className="rounded-md border border-skyblue/30 bg-skyblue/10 px-3 py-2 text-sm text-darknavy">
          Sales deliveries are recorded on Delivery Receipts. Use Goods Issue only for non-sales issues (internal use, damage, variance).
        </p>
        <GoodsIssueDetailsForm isReadonly={isReadonly} values={issueForm.values} onUpdateField={issueForm.updateField} />
        <GoodsIssueEntrySection
          isReadonly={isReadonly}
          accountingRows={issueForm.values.accountingEntries}
          rows={issueForm.values.lineEntries}
          onAccountingRowsChange={issueForm.updateAccountingEntries}
          onRowsChange={issueForm.updateLineEntries}
        />
      </section>
      <GoodsIssueReportPreview
        isOpen={isReportPreviewOpen}
        values={issueForm.values}
        onClose={() => setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openGoodsIssuePdf(issueForm.values)}
      />
    </>
  );
}

function getModeFromPathname(pathname: string): GoodsIssueActionMode {
  if (pathname.includes("/view/")) return "view";
  if (pathname.includes("/edit/")) return "edit";

  return "add";
}
