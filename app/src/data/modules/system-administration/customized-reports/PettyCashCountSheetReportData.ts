import type { WorkspaceCompanyRecord } from "@/app/src/types/workspace/WorkspaceCompanyTypes";
import type { FormSignatoryRow } from "@/app/src/types/modules/system-administration/form-signatory/FormSignatoryTypes";
import { formatCurrency } from "@/app/src/utils/currency.util";

function money(value: string | number | undefined, currency = "PHP") {
  const amount = typeof value === "number" ? value : Number((value || "0").toString().replace(/,/g, ""));
  return formatCurrency(Number.isFinite(amount) ? amount : 0, currency);
}

function getSignatory(signatories: FormSignatoryRow[], label: string) {
  return signatories.find((row) => row.label.toLowerCase().includes(label)) ?? null;
}

export function createPettyCashCountSheetReportData(
  values: Partial<Record<
    "currency" | "fundType" | "companyName" | "companyAddress" | "companyTinLine" | "companyContactLine" | "logoImageUrl" |
    "pettyCashFundName" | "custodianName" | "fundCode" | "countedBy" | "countDate" | "countTime" |
    "location" | "remarks" | "preparedByName" | "preparedByTitle" | "preparedAt" |
    "witnessedByName" | "witnessedByTitle" | "witnessedAt" | "approvedByName" | "approvedByTitle" |
    "approvedAt", string
  >> & Partial<Record<
    "totalCashOnHand" | "totalChecksOnHand" | "totalCashAndChecks" | "totalOutstandingPcvs" |
    "actualPettyCashOnHand" | "authorizedFundAmount" | "overShortAmount", string | number
  >> & { denominations?: unknown[]; checks?: unknown[]; vouchers?: unknown[] } = {},
  company?: WorkspaceCompanyRecord,
  signatories: FormSignatoryRow[] = [],
): Record<string, unknown> {
  const currency = values.currency || company?.baseCurrencyCode || "PHP";
  const isRevolving = values.fundType === "REVOLVING_FUND";
  const prepared = getSignatory(signatories, "prepared");
  const witnessed = getSignatory(signatories, "witnessed") ?? getSignatory(signatories, "checked");
  const approved = getSignatory(signatories, "approved");

  return {
    companyName: company?.name || values.companyName || "FORD COMPUTE JISUN",
    companyAddress: company?.address || values.companyAddress || "123 Business Park, Malvar, Batangas 4233",
    companyTinLine: company?.tin ? `VAT REG TIN: ${company.tin}` : values.companyTinLine || "VAT REG TIN: 345-345-534-534",
    companyContactLine:
      [company?.contactNumber, company?.email || company?.website].filter(Boolean).join(" | ") ||
      values.companyContactLine ||
      "Tel: (02) 8123-4567 | www.fordcomputejisun.com",
    logoImageUrl: company?.logoUrl || values.logoImageUrl || "",
    reportTitle: isRevolving ? "REVOLVING FUND COUNT SHEET" : "PETTY CASH COUNT SHEET",
    fundLabel: isRevolving ? "Revolving Fund" : "Petty Cash Fund",
    outstandingSectionLabel: isRevolving ? "C. OUTSTANDING REVOLVING FUNDS (NOT YET REPLENISHED)" : "C. OUTSTANDING PETTY CASH VOUCHERS (NOT YET REIMBURSED)",
    voucherNoLabel: isRevolving ? "RF No." : "PCV No.",
    outstandingTotalLabel: isRevolving ? "Total Outstanding RFs" : "Total Outstanding PCVs",
    outstandingLessLabel: isRevolving ? "Less: Outstanding RFs" : "Less: Outstanding PCVs",
    actualFundLabel: isRevolving ? "Actual Revolving Fund on Hand" : "Actual Petty Cash on Hand",
    pettyCashFundName: values.pettyCashFundName || "Petty Cash Fund - Main",
    custodianName: values.custodianName || "Dandel Crusem",
    fundCode: values.fundCode || "PCF-001",
    countedBy: values.countedBy || "Accounting Department",
    countDate: values.countDate || "September 22, 2026",
    countTime: values.countTime || "2:00 PM",
    location: values.location || "Head Office",
    remarks: values.remarks || "For replenishment",
    totalCashOnHand: money(values.totalCashOnHand ?? 4910, currency),
    totalChecksOnHand: money(values.totalChecksOnHand ?? 810, currency),
    totalCashAndChecks: money(values.totalCashAndChecks ?? 5720, currency),
    totalOutstandingPcvs: money(values.totalOutstandingPcvs ?? 700, currency),
    actualPettyCashOnHand: money(values.actualPettyCashOnHand ?? 5020, currency),
    authorizedFundAmount: money(values.authorizedFundAmount ?? 5000, currency),
    overShortAmount: money(values.overShortAmount ?? 20, currency),
    summaryRemarks: values.remarks || "Cash on hand is in order and ready for replenishment.",
    preparedByName: prepared?.name || values.preparedByName || "Dandel Crusem",
    preparedByTitle: prepared?.position || values.preparedByTitle || "Accounting Staff",
    preparedAtFormatted: values.preparedAt || "Sep 22, 2026 2:00 PM",
    witnessedByName: witnessed?.name || values.witnessedByName || "Maria Santos",
    witnessedByTitle: witnessed?.position || values.witnessedByTitle || "Accounting Supervisor",
    witnessedAtFormatted: values.witnessedAt || "Sep 22, 2026 2:10 PM",
    approvedByName: approved?.name || values.approvedByName || "Randel Crusem",
    approvedByTitle: approved?.position || values.approvedByTitle || "Finance Manager",
    approvedAtFormatted: values.approvedAt || "Sep 22, 2026 2:30 PM",
    denominations: values.denominations || [],
    checks: values.checks || [],
    vouchers: values.vouchers || [],
  };
}
