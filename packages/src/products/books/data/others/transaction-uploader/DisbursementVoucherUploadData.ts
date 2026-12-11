import { createVoucherImportedDetail } from "@gr8books/frontend/products/books/data/transactions/imports/VoucherImportedDetailData";
import { matchVoucherImportType } from "@gr8books/frontend/products/books/data/transactions/imports/VoucherImportTypeMatchData";
import type { DisbursementType } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import type { PartyLookupOption } from "@gr8books/frontend/products/books/types/party-management/PartyLookupTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";

export type DisbursementVoucherUploadLookups = {
  types: DisbursementType[];
  parties: PartyLookupOption[];
  taxCodes: AlphanumericTaxCode[];
};

export type DisbursementVoucherUploadConfirmations = {
  parties?: Record<number, string>;
  types?: Record<number, string>;
};

export function getVoucherUploadReviewValue(payload: Record<string, unknown> | null, completed: Record<string, unknown> | undefined, lineIndex: number, field: string) {
  const detail = (completed?.details as Array<Record<string, unknown>> | undefined)?.[lineIndex];
  if (detail) return detail[field];
  return field === "grossAmount" ? (payload?.details as Array<Record<string, unknown>> | undefined)?.[lineIndex]?.debit : undefined;
}

const partyKey = (value: unknown) => String(value ?? "").normalize("NFKC").replace(/\u00a0/g, " ").replace(/[.,]/g, " ").trim().replace(/\s+/g, " ").toLocaleLowerCase();

function editDistance(left: string, right: string) {
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let i = 1; i <= left.length; i += 1) {
    let diagonal = previous[0]; previous[0] = i;
    for (let j = 1; j <= right.length; j += 1) {
      const above = previous[j];
      previous[j] = Math.min(previous[j] + 1, previous[j - 1] + 1, diagonal + (left[i - 1] === right[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return previous[right.length];
}

export function getDisbursementVoucherUploadMatches(payload: Record<string, unknown>, lookups: DisbursementVoucherUploadLookups, confirmed: DisbursementVoucherUploadConfirmations = {}) {
  const lines = payload.details as Array<Record<string, unknown>>;
  const activeTypes = lookups.types.filter((type) => type.status === "Active" && type.type === "EXPENSE"
    && type.generatedAccounts.some((account) => account.role === "EXPENSE" && account.status === "ACTIVE"));
  const activeParties = lookups.parties.filter((party) => party.status !== "Inactive");
  return lines.map((line, index) => {
    const typeName = String(line.disbursementTypeSnapshot ?? "");
    const typeMatch = matchVoucherImportType(typeName, activeTypes, confirmed.types?.[index]);
    const partyName = String(line.partyName || payload.partyName || "");
    const input = partyKey(partyName);
    const exact = activeParties.filter((party) => [party.name, party.label, party.value].some((value) => partyKey(value) === input));
    const inputTokens = input.split(" ").filter(Boolean);
    const shortened = input && !exact.length ? activeParties.filter((party) => {
      const tokens = partyKey(party.name).split(" ").filter(Boolean);
      return tokens.some((_, start) => inputTokens.every((token, offset) => tokens[start + offset] === token));
    }) : [];
    const close = !exact.length && !shortened.length && input.length >= 6
      ? activeParties.filter((party) => editDistance(input, partyKey(party.name).slice(0, input.length)) <= 1) : [];
    const generic = new Set(["company", "group", "trading", "enterprise", "enterprises", "inc", "corp", "corporation", "limited", "ltd"]);
    const distinctive = inputTokens.filter((token) => token.length >= 5 && !generic.has(token));
    const related = !exact.length && !shortened.length && !close.length
      ? activeParties.filter((party) => partyKey(party.name).split(" ").some((token) => distinctive.includes(token))) : [];
    const partySuggestions = exact.length ? exact : shortened.length ? shortened : close.length ? close : related.length ? related : activeParties;
    const automaticParty = exact.length === 1 ? exact[0] : shortened.length === 1 && inputTokens.length >= 2 && partyKey(shortened[0].name).startsWith(input) ? shortened[0] : undefined;
    const party = automaticParty ?? partySuggestions.find((candidate) => candidate.value === confirmed.parties?.[index]);
    return { typeName, type: typeMatch.match, typeSuggestions: typeMatch.suggestions, partyName, party, partySuggestions: automaticParty ? [] : partySuggestions.slice(0, 20) };
  });
}

export function completeDisbursementVoucherUpload(payload: Record<string, unknown>, lookups: DisbursementVoucherUploadLookups, confirmed: DisbursementVoucherUploadConfirmations = {}) {
  const lines = payload.details as Array<Record<string, unknown>>;
  const matches = getDisbursementVoucherUploadMatches(payload, lookups, confirmed);
  const details = lines.map((line, index) => {
    const { typeName, type, partyName, party } = matches[index];
    if (!type) throw new Error(`Line ${index + 1}: Disbursement Type “${typeName}” must match one active type.`);
    const expenseAccount = type.generatedAccounts.find((account) => account.role === "EXPENSE" && account.status === "ACTIVE");
    if (!expenseAccount) throw new Error(`Line ${index + 1}: Disbursement Type “${typeName}” has no active expense account.`);
    if (!party) throw new Error(`Line ${index + 1}: confirm an existing Party Name for “${partyName}”.`);
    const entry = createVoucherImportedDetail({
      amount: Number(line.debit),
      amountBasis: "gross",
      disbursementType: { ...type, accountCode: expenseAccount.accountCode, accountTitle: expenseAccount.accountTitle },
      party,
      particulars: String(line.particulars ?? ""),
      taxCodes: lookups.taxCodes,
    });
    return {
      lineNumber: index + 1,
      accountId: expenseAccount.chartAccountId,
      accountCode: entry.accountCode || undefined,
      accountTitle: entry.accountName,
      disbursementTypeId: entry.disbursementTypeId,
      disbursementTypeSnapshot: entry.disbursementType,
      partyCode: entry.partyCode,
      partyName: entry.partyName,
      particulars: entry.particulars,
      debit: entry.debit,
      credit: entry.credit,
      grossAmount: entry.taxDetails.grossAmount,
      netOfVatAmount: entry.taxDetails.netAmount,
      vatType: entry.taxDetails.vatType,
      vatTypeId: entry.vatTypeId,
      vatCode: entry.taxDetails.vatCode,
      vatPercent: entry.taxDetails.vatPercent,
      vatAmount: entry.taxDetails.vatAmount,
      atcCode: entry.taxDetails.atcCode,
      atcId: entry.atcId,
      atcTreatment: entry.taxDetails.atcTreatment,
      atcRate: entry.taxDetails.atcPercent,
      atcAmount: entry.taxDetails.atcAmount,
      netPayableAmount: entry.taxDetails.amount,
    };
  });
  const amount = Math.round(details.reduce((sum, line) => sum + line.netPayableAmount, 0) * 100) / 100;
  const paymentDetails = payload.paymentDetails && typeof payload.paymentDetails === "object"
    ? { ...payload.paymentDetails, payee: details[0].partyName }
    : undefined;
  return {
    ...payload,
    partyCode: details[0].partyCode,
    partyName: details[0].partyName,
    ...(paymentDetails ? { paymentDetails } : {}),
    details,
    amount,
    status: "DRAFT",
  };
}

export function completeCashVoucherUpload(payload: Record<string, unknown>, lookups: DisbursementVoucherUploadLookups, confirmed: DisbursementVoucherUploadConfirmations = {}) {
  return completeDisbursementVoucherUpload(payload, lookups, confirmed);
}
