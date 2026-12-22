import type { Fund } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import type { FundCustodianChoice, FundDraft } from "@gr8books/frontend/products/books/types/financial-setup/funds/FundsTypes";
import { FundClassificationLabels, FundStatusLabels } from "@gr8books/frontend/products/books/constants/financial-setup/funds/FundsConstants";
import type { ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

export function createFundDraft(
  record: Fund | undefined,
  baseCurrencyCode: string,
  defaultClassification: FundDraft["classification"] = "PETTY_CASH",
): FundDraft {
  return {
    classification: record?.classification ?? defaultClassification,
    accountingMethod: record?.accountingMethod ?? "IMPREST",
    fundName: record?.fundName ?? "",
    custodianPartyId: record?.custodian.id ?? "",
    custodianName: record?.custodian.name ?? "",
    responsibilityCenterId: record?.responsibilityCenter.id ?? "",
    responsibilityCenterName: record?.responsibilityCenter.name ?? "",
    responsibilityCenterOverridden: Boolean(record),
    fundAccountId: record?.fundAccount.id ?? "",
    fundAccountCode: record?.fundAccount.code ?? "",
    fundAccountTitle: record?.fundAccount.title ?? "",
    cashOverAccountId: record?.cashOverAccount?.id ?? "",
    cashOverAccountCode: record?.cashOverAccount?.code ?? "",
    cashOverAccountTitle: record?.cashOverAccount?.title ?? "",
    cashShortAccountId: record?.cashShortAccount?.id ?? "",
    cashShortAccountCode: record?.cashShortAccount?.code ?? "",
    cashShortAccountTitle: record?.cashShortAccount?.title ?? "",
    projectId: record?.project?.id ?? "",
    projectName: record?.project?.name ?? "",
    currencyCode: record?.currencyCode ?? baseCurrencyCode,
    authorizedLimitAmount: record?.authorizedLimitAmount != null ? String(record.authorizedLimitAmount) : "",
    remarks: record?.remarks ?? "",
  };
}

export function restoreFundDraft(saved: FundDraft & {
  cashOverShortAccountId?: string;
  cashOverShortAccountCode?: string;
  cashOverShortAccountTitle?: string;
}, current: FundDraft): FundDraft {
  const { cashOverShortAccountId, cashOverShortAccountCode, cashOverShortAccountTitle, ...values } = saved;
  const legacyCode = cashOverShortAccountCode ?? cashOverShortAccountTitle?.split(" - ")[0] ?? "";
  const legacyTitle = cashOverShortAccountTitle?.startsWith(`${legacyCode} - `)
    ? cashOverShortAccountTitle.slice(legacyCode.length + 3) : cashOverShortAccountTitle;
  return {
    ...current, ...values,
    cashOverAccountId: values.cashOverAccountId ?? cashOverShortAccountId ?? current.cashOverAccountId,
    cashOverAccountCode: values.cashOverAccountCode ?? (cashOverShortAccountId !== undefined ? legacyCode : current.cashOverAccountCode),
    cashOverAccountTitle: values.cashOverAccountTitle ?? legacyTitle ?? current.cashOverAccountTitle,
  };
}

export function applyFundCustodian(draft: FundDraft, custodian: FundCustodianChoice | null): FundDraft {
  const next = { ...draft, custodianPartyId: custodian?.partyId ?? "", custodianName: custodian?.name ?? "" };
  if (draft.responsibilityCenterOverridden || !custodian?.defaultResponsibilityCenterId) return next;
  return {
    ...next,
    responsibilityCenterId: custodian.defaultResponsibilityCenterId,
    responsibilityCenterName: custodian.defaultResponsibilityCenterName ?? "",
  };
}

export function getFundStatusLabel(fund: Pick<Fund, "status" | "pendingLimitRequest" | "authorizedLimitAmount" | "authorizedAmount">) {
  if (fund.status === "PENDING") return fund.pendingLimitRequest ? "For Approval" : FundStatusLabels.PENDING;
  if (fund.status === "ACTIVE" && fund.authorizedLimitAmount != null && fund.authorizedAmount < fund.authorizedLimitAmount) return "Partially Funded";
  return FundStatusLabels[fund.status];
}

export function isFundFundingLocked(record: Fund | undefined) {
  return Boolean(record && record.status !== "PENDING");
}

export function getFundVoucherAccountingTitle(accountingMethod: string | null | undefined, releaseJournal: { jeno: string; status: string } | null | undefined) {
  if (accountingMethod !== "FLUCTUATING") return "Accounting Entries (Memo Only)";
  return releaseJournal?.status === "Posted" ? `Accounting Entries · Posted (JE ${releaseJournal.jeno})` : "Accounting Entries (Preview · posts on Release Cash)";
}

export function toFundReplenishmentAccountingRows<T extends { id: string; accountCode: string; accountTitle: string; debit: string; credit: string }>(
  rows: T[],
  fund: { accountingMethod?: string | null; fundAccount?: { code: string; title: string } | null } | undefined,
): T[] {
  const cashRow = rows.at(-1);
  if (fund?.accountingMethod !== "FLUCTUATING" || !fund.fundAccount || !cashRow?.id.endsWith("-accounting-cash")) return rows;
  return [
    { ...cashRow, id: cashRow.id.replace(/-cash$/, "-fund"), accountCode: fund.fundAccount.code, accountTitle: fund.fundAccount.title, debit: cashRow.credit, credit: "0.00" },
    cashRow,
  ];
}

export function applyFundReferenceRow(
  rows: ModuleReferenceRow[],
  fund: Pick<Fund, "fundCode" | "fundName" | "classification" | "createdAt"> | null | undefined,
  onView: () => void,
): ModuleReferenceRow[] {
  if (!fund) return rows;
  const fundCode = fund.fundCode.trim().toUpperCase();
  const fundDetails = { referenceDate: formatTransactionDisplayDate(fund.createdAt), onView };
  const isFundRow = (row: ModuleReferenceRow) =>
    [row.moduleRefNo, row.displayRefNo].some((value) => value?.trim().toUpperCase() === fundCode);
  if (rows.some(isFundRow)) return rows.map((row) => (isFundRow(row) ? { ...row, ...fundDetails } : row));
  return [...rows, { moduleRefNo: fund.fundCode, otherRefNo: fund.fundName, sourceModule: FundClassificationLabels[fund.classification], ...fundDetails }];
}
