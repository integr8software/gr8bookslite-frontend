"use client";

import { useRouter } from "next/navigation";
import { CashVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import { DisbursementVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import type { Fund } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

export const getFundGiveFundsHref = (fund: Fund, voucher: "CV" | "DV") =>
  `${voucher === "CV" ? CashVoucherAddLink : DisbursementVoucherAddLink}?sourceFundId=${encodeURIComponent(fund.id)}`;

export function FundGiveFundsDialog({
  fund,
  canCreateCv,
  canCreateDv,
  title,
  description,
  cancelLabel,
  onCancel,
}: {
  fund: Fund;
  canCreateCv: boolean;
  canCreateDv: boolean;
  title: string;
  description: string;
  /** Without a label the dialog closes with an X at the top right instead of a cancel button. */
  cancelLabel?: string;
  onCancel: () => void;
}) {
  const router = useRouter();
  return (
    <AppDialog
      isOpen
      actionButtonClassName="w-48"
      title={title}
      description={description}
      confirmLabel={canCreateCv ? "Cash Voucher" : "Disbursement Voucher"}
      cancelLabel={cancelLabel}
      showCancel={Boolean(cancelLabel)}
      showCloseButton={!cancelLabel}
      iconTone="save"
      tone="default"
      secondaryAction={canCreateCv && canCreateDv ? { label: "Disbursement Voucher", onClick: () => router.push(getFundGiveFundsHref(fund, "DV")) } : undefined}
      onCancel={onCancel}
      onConfirm={() => router.push(getFundGiveFundsHref(fund, canCreateCv ? "CV" : "DV"))}
    />
  );
}
