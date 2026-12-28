"use client";

import {
  AccountsPayableVoucherActionCopy,
  AccountsPayableVoucherHref,
  canEditAccountsPayableVoucherStatus,
} from "@gr8books/frontend/products/books/constants/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
import type { useAccountsPayableVoucherFormPage } from "@gr8books/frontend/products/books/hooks/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucherFormPage";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";
import { ModuleTransactionViewActions } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionViewActions";
import { ArrowLeft, Ban, Save } from "lucide-react";
import Link from "next/link";

type AccountsPayableVoucherHeaderPageProps = {
  onPreview?: () => void;
  page: ReturnType<typeof useAccountsPayableVoucherFormPage>;
};

export function AccountsPayableVoucherHeaderPage({ onPreview, page }: AccountsPayableVoucherHeaderPageProps) {
  const copy = AccountsPayableVoucherActionCopy[page.mode];
  const transactionLabel = page.existingRecord?.transactionNo || page.values.transactionNo || "Accounts payable voucher";
  const title =
    page.mode === "view"
      ? page.existingRecord?.transactionNo
        ? `View Accounts Payable Voucher | ${page.existingRecord.transactionNo}`
        : copy.title
      : page.mode === "edit"
        ? page.existingRecord?.transactionNo
          ? `Edit Accounts Payable Voucher | ${page.existingRecord.transactionNo}`
          : copy.title
        : copy.title;

  return (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      title={title}
      description={page.mode === "edit" && page.isReadonly
        ? `This APV is ${page.existingRecord?.status ?? "in a non-editable state"} and cannot be edited. Open an editable draft or approval-pending APV to save changes.`
        : copy.description}
      eyebrow={transactionLabel}
      actionsClassName="items-center gap-1"
      actions={
        <>
          {page.mode === "view" ? (
            <ModuleTransactionViewActions
              backHref={AccountsPayableVoucherHref}
              onPreview={onPreview}
              editHref={page.existingRecord && canEditAccountsPayableVoucherStatus(page.existingRecord.status)
                ? `${AccountsPayableVoucherHref}/edit/${page.existingRecord.id}`
                : undefined}
            />
          ) : (
            <>
              <Link href={AccountsPayableVoucherHref} className={moduleHeaderActionClassNames.secondary}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </Link>
              {onPreview ? <ReportPreviewAction onPreview={onPreview} /> : null}
              {!page.isReadonly ? (
                <>
                  <TransactionCopyFromDropdown
                    isSourceApplied={page.isCopyFromApplied}
                    lockedPartyName={page.values.partyName || undefined}
                    records={page.purchaseOrderCopyRecords}
                    restrictToSameParty
                    selectionMode="multiple"
                    isLoading={page.isCopyFromLoading}
                    sources={["Purchase Request", "Purchase Order"]}
                    onOpen={page.refreshCopyFromRecords}
                    onApply={page.copyFromPurchaseOrder}
                  />
                  {page.mode === "edit" ? (
                    <button type="button" className={moduleHeaderActionClassNames.danger} onClick={() => page.setIsCancelDialogOpen(true)}>
                      <Ban className="h-4 w-4" aria-hidden="true" />
                      Cancel
                    </button>
                  ) : null}
                  <button type="submit" className={moduleHeaderActionClassNames.primary} disabled={page.isMutating}>
                    <Save className="h-4 w-4" aria-hidden="true" />
                    Save
                  </button>
                </>
              ) : null}
            </>
          )}
        </>
      }
    />
  );
}
