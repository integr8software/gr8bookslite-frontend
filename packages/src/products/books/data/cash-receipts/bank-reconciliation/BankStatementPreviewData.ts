export type BankStatementLine = {
  row: number;
  date: string;
  reference: string;
  description: string;
  debit: number;
  credit: number;
  error: string;
};

export type DepositMatchCandidate = {
  id: string;
  depositNo: string;
  depositSlipNo: string | null;
  totalAmount: number;
};

export type BankStatementMatch = {
  line: BankStatementLine;
  status: "exact" | "ambiguous" | "unmatched" | "unsupported" | "invalid" | "after-cutoff";
  depositId?: string;
  depositNo?: string;
  reason: string;
};

export type CheckMatchCandidate = { id: string; voucherId: string; voucherNo: string; checkNo: string; amount: number };
export type BankStatementCheckSuggestion = {
  row: number;
  status: "suggested" | "ambiguous" | "unmatched";
  checkId?: string;
  voucherId?: string;
  voucherNo?: string;
  reason: string;
};

const normalizeHeader = (value: string) => value.normalize("NFKC").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
const normalizeReference = (value: string) => value.normalize("NFKC").trim().toUpperCase().replace(/\s+/g, " ");
const moneyCents = (value: number) => Math.round(value * 100);

function columnIndex(headers: string[], aliases: string[]): number {
  return headers.findIndex((header) => aliases.includes(normalizeHeader(header)));
}

function parseAmount(raw: string): number {
  const text = raw.trim().replace(/[,₱$\s]/g, "");
  if (!text) return 0;
  const normalized = text.startsWith("(") && text.endsWith(")") ? `-${text.slice(1, -1)}` : text;
  if (!/^-?\d+(\.\d{1,2})?$/.test(normalized)) return NaN;
  return Number(normalized);
}

function parseDate(raw: string): string {
  const value = raw.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value ? value : "";
}

export function parseBankStatementRows(rows: string[][]): BankStatementLine[] {
  if (rows.length < 2) throw new Error("The statement needs a header and at least one transaction row.");
  const headers = rows[0];
  const dateColumn = columnIndex(headers, ["date", "transactiondate", "statementdate"]);
  const referenceColumn = columnIndex(headers, ["reference", "referenceno", "referencenumber", "refno", "transactionno"]);
  const descriptionColumn = columnIndex(headers, ["description", "details", "particulars"]);
  const debitColumn = columnIndex(headers, ["debit", "withdrawal", "withdrawals"]);
  const creditColumn = columnIndex(headers, ["credit", "deposit", "deposits"]);
  if (dateColumn < 0 || referenceColumn < 0 || debitColumn < 0 || creditColumn < 0) {
    throw new Error("Use Date, Reference, Debit, and Credit columns in the statement header.");
  }
  return rows.slice(1).map((cells, index) => ({ cells, row: index + 2 }))
    .filter(({ cells }) => cells.some((cell) => cell.trim()))
    .map(({ cells, row }) => {
    const date = parseDate(cells[dateColumn] ?? "");
    const reference = (cells[referenceColumn] ?? "").trim();
    const debit = parseAmount(cells[debitColumn] ?? "");
    const credit = parseAmount(cells[creditColumn] ?? "");
    const error = !date ? "Date must be YYYY-MM-DD."
      : !Number.isFinite(debit) || !Number.isFinite(credit) || debit < 0 || credit < 0
        ? "Debit and Credit must be nonnegative amounts with up to two decimals."
        : (debit > 0 && credit > 0) || (debit === 0 && credit === 0)
          ? "Enter an amount in either Debit or Credit."
          : "";
    return {
      row,
      date,
      reference,
      description: descriptionColumn < 0 ? "" : (cells[descriptionColumn] ?? "").trim(),
      debit,
      credit,
      error,
    };
  });
}

export function matchStatementDeposits(
  lines: BankStatementLine[],
  deposits: DepositMatchCandidate[],
  endingDate: string,
): BankStatementMatch[] {
  const initial = lines.map((line): BankStatementMatch => {
    if (line.error) return { line, status: "invalid", reason: line.error };
    if (line.date > endingDate) return { line, status: "after-cutoff", reason: "Statement date is after the BR date." };
    if (line.debit > 0) return { line, status: "unsupported", reason: "Withdrawals will be matched with checks in a later step." };
    if (!line.reference) return { line, status: "unmatched", reason: "No bank reference to compare." };
    const reference = normalizeReference(line.reference);
    const candidates = deposits.filter((deposit) =>
      moneyCents(deposit.totalAmount) === moneyCents(line.credit) &&
      [deposit.depositSlipNo, deposit.depositNo].some((value) => value && normalizeReference(value) === reference),
    );
    if (candidates.length === 0) return { line, status: "unmatched", reason: "No posted deposit has this reference and amount." };
    if (candidates.length > 1) return { line, status: "ambiguous", reason: "Multiple posted deposits have this reference and amount." };
    return { line, status: "exact", depositId: candidates[0].id, depositNo: candidates[0].depositNo, reason: "Unique reference and amount match." };
  });
  const uses = new Map<string, number>();
  for (const match of initial) {
    if (match.status === "exact" && match.depositId) uses.set(match.depositId, (uses.get(match.depositId) ?? 0) + 1);
  }
  return initial.map((match) =>
    match.status === "exact" && match.depositId && (uses.get(match.depositId) ?? 0) > 1
      ? { line: match.line, status: "ambiguous", reason: "Multiple statement lines point to the same deposit." }
      : match,
  );
}

export function suggestStatementChecks(lines: BankStatementLine[], checks: CheckMatchCandidate[], endingDate: string): BankStatementCheckSuggestion[] {
  const initial = lines.filter((line) => !line.error && line.date <= endingDate && line.debit > 0).map((line): BankStatementCheckSuggestion => {
    if (!line.reference) return { row: line.row, status: "unmatched", reason: "No check number in the bank reference." };
    const reference = normalizeReference(line.reference);
    const candidates = checks.filter((check) => normalizeReference(check.checkNo) === reference && moneyCents(check.amount) === moneyCents(line.debit));
    if (candidates.length === 0) return { row: line.row, status: "unmatched", reason: "No released check has this number and amount." };
    if (candidates.length > 1) return { row: line.row, status: "ambiguous", reason: "Multiple released checks have this number and amount." };
    return { row: line.row, status: "suggested", checkId: candidates[0].id, voucherId: candidates[0].voucherId, voucherNo: candidates[0].voucherNo, reason: "Unique check number and amount candidate; confirmation required." };
  });
  const uses = new Map<string, number>();
  for (const match of initial) if (match.checkId) uses.set(match.checkId, (uses.get(match.checkId) ?? 0) + 1);
  return initial.map((match) => match.checkId && (uses.get(match.checkId) ?? 0) > 1
    ? { row: match.row, status: "ambiguous", reason: "Multiple statement lines point to the same check." }
    : match);
}
