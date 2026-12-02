import type { FundOpening, FundOpeningCandidate } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import type { SaveFundOpeningDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { FundOpeningDraft, FundOpeningItemDraft } from "@gr8books/frontend/products/books/types/financial-maintenance/fund-maintenance/FundMaintenanceTypes";
import type { ModuleFileAttachment } from "@gr8books/frontend/shared/types/module/ModuleFileAttachmentTypes";

const amountText = (value?: number | null) => (value === undefined || value === null ? "" : String(value));
const amountValue = (value: string) => Number(String(value).replace(/,/g, "").trim() || "0");
let itemKey = 0;
const nextKey = () => `opening-item-${++itemKey}`;

/** `YYYY-MM-DDTHH:mm` in Asia/Manila for a stored ISO time. */
export function toManilaDateTimeInput(iso: string) {
  const manila = new Date(new Date(iso).getTime() + 8 * 60 * 60 * 1000);
  return manila.toISOString().slice(0, 16);
}

export function createExternalOpeningItem(): FundOpeningItemDraft {
  return {
    key: nextKey(),
    sourceType: "EXTERNAL",
    voucherId: "",
    voucherNo: "",
    externalReferenceNo: "",
    voucherDate: "",
    supplierName: "",
    description: "",
    grossAmount: "",
    vatAmount: "",
    atcAmount: "",
    netPayableAmount: "",
    remainingAmount: "",
    attachments: [],
  };
}

/** An adopted app voucher is outstanding for its full amount (partly replenished vouchers cannot be adopted). */
export function createAppOpeningItem(candidate: FundOpeningCandidate): FundOpeningItemDraft {
  return {
    ...createExternalOpeningItem(),
    sourceType: "APP_VOUCHER",
    voucherId: candidate.id,
    voucherNo: candidate.voucherNo,
    voucherDate: candidate.documentDate,
    supplierName: candidate.partyName,
    description: candidate.remarks ?? "",
    remainingAmount: String(candidate.amount),
  };
}

export function createFundOpeningDraft(opening?: FundOpening | null): FundOpeningDraft {
  if (!opening) return { openingCutoffAt: "", authorizedAmount: "", cashAmount: "", remarks: "", attachments: [], items: [] };
  return {
    openingCutoffAt: toManilaDateTimeInput(opening.openingCutoffAt),
    authorizedAmount: amountText(opening.authorizedAmount),
    cashAmount: amountText(opening.cashAmount),
    remarks: opening.remarks ?? "",
    attachments: opening.attachments as unknown as ModuleFileAttachment[],
    items: opening.items.map((item) => ({
      key: nextKey(),
      sourceType: item.sourceType,
      voucherId: item.sourceType === "APP_VOUCHER" ? (item.voucherId ?? "") : "",
      voucherNo: item.voucherNo ?? "",
      externalReferenceNo: item.externalReferenceNo ?? "",
      voucherDate: item.voucherDate,
      supplierName: item.supplierName,
      description: item.description ?? "",
      grossAmount: amountText(item.grossAmount),
      vatAmount: amountText(item.vatAmount),
      atcAmount: amountText(item.atcAmount),
      netPayableAmount: amountText(item.netPayableAmount),
      remainingAmount: amountText(item.remainingAmount),
      attachments: item.attachments as unknown as ModuleFileAttachment[],
    })),
  };
}

export function toFundOpeningPayload(draft: FundOpeningDraft, submit: boolean): SaveFundOpeningDto {
  return {
    openingCutoffAt: draft.openingCutoffAt,
    authorizedAmount: amountValue(draft.authorizedAmount),
    cashAmount: amountValue(draft.cashAmount),
    remarks: draft.remarks.trim() || undefined,
    attachments: draft.attachments as unknown as SaveFundOpeningDto["attachments"],
    submit,
    items: draft.items.map((item) =>
      item.sourceType === "APP_VOUCHER"
        ? { sourceType: item.sourceType, voucherId: item.voucherId, remainingAmount: amountValue(item.remainingAmount) }
        : {
            sourceType: item.sourceType,
            externalReferenceNo: item.externalReferenceNo.trim(),
            voucherDate: item.voucherDate,
            supplierName: item.supplierName.trim(),
            description: item.description.trim() || undefined,
            grossAmount: amountValue(item.grossAmount),
            vatAmount: amountValue(item.vatAmount),
            atcAmount: amountValue(item.atcAmount),
            // Blank means "same as remaining"; a typed zero is sent as zero.
            ...(item.netPayableAmount.trim() ? { netPayableAmount: amountValue(item.netPayableAmount) } : {}),
            remainingAmount: amountValue(item.remainingAmount),
            attachments: item.attachments as unknown as Record<string, unknown>[],
          },
    ),
  };
}

/**
 * A replenishment line of a historical fund opening voucher has no expense type: the server charges it to the fund
 * account (the expense, VAT and withholding are already booked). Paying it debits that stored account, not an expense.
 */
export function getHistoricalReplenishmentAccount(detail: { disbursementType?: string | null; accountCodeSnapshot?: string | null; accountTitleSnapshot?: string | null }) {
  if (detail.disbursementType?.trim() || !detail.accountCodeSnapshot?.trim()) return null;
  return { accountCode: detail.accountCodeSnapshot.trim(), accountName: detail.accountTitleSnapshot?.trim() || detail.accountCodeSnapshot.trim() };
}
