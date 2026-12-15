import { getCashAdvanceRecipientLine } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceData";
import { fetchPettyCashVoucherCopyDocument, fetchPettyCashVoucherCopyDocuments } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-voucher/PettyCashVoucherCopyFromService";
import { fetchCashAdvanceById, fetchCashAdvanceList } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceApi";
import type { CashAdvanceRecord } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";
import type { PettyCashVoucherCopyDocument } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherCopyFromData";
import type { RevolvingFundCopyDocument } from "@gr8books/frontend/products/books/data/cash-disbursements/revolving-fund/RevolvingFundCopyFromData";

function cashAdvance(record: CashAdvanceRecord): RevolvingFundCopyDocument {
  return {
    id: record.id,
    source: "Cash Advance",
    sourceNo: record.transNo,
    documentDate: record.documentDate,
    partyCode: record.partyCode,
    partyName: record.partyName,
    currency: record.currency || "PHP",
    exchangeRate: record.exchangeRate,
    amount: record.amount,
    remarks: record.remarks,
    projectCode: record.projectCode,
    projectName: record.projectName,
    responsibilityCenterName: record.costCenter,
    lines: (record.formValues ? [getCashAdvanceRecipientLine(record.formValues, record.id)] : undefined)?.map((item) => ({
      amount: Number(item.amount) || 0,
      particulars: item.particulars || record.remarks,
      disbursementType: item.disbursementType,
      supplierCode: item.partyCode || record.partyCode,
      supplierName: item.partyName || record.partyName,
      responsibilityCenterName: item.responsibilityCenter,
    })),
  };
}

export async function fetchRevolvingFundCopyDocuments(branchUnitId?: number | null): Promise<RevolvingFundCopyDocument[]> {
  const settled = await Promise.allSettled([
    fetchPettyCashVoucherCopyDocuments(branchUnitId),
    fetchCashAdvanceList({ page: 1, limit: 100 }),
  ]);
  const vouchers = settled[0].status === "fulfilled" ? settled[0].value : [];
  const advances = settled[1].status === "fulfilled"
    ? settled[1].value.data.filter((record) => ["Saved", "Closed"].includes(record.status)).map(cashAdvance)
    : [];
  return [...vouchers, ...advances].filter((document) => document.amount > 0);
}

export async function fetchRevolvingFundCopyDocument(document: RevolvingFundCopyDocument, branchUnitId?: number | null): Promise<RevolvingFundCopyDocument> {
  if (document.source === "Cash Advance") return cashAdvance(await fetchCashAdvanceById(document.id));
  return fetchPettyCashVoucherCopyDocument(document as PettyCashVoucherCopyDocument, branchUnitId);
}
