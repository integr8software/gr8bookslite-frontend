export type BankStatementLine = {
  row: number;
  date: string;
  reference: string;
  description: string;
  debit: number;
  credit: number;
  error: string;
};

export type BankStatementColumnRole = "date" | "reference" | "debit" | "credit" | "amount" | "description";
export type BankStatementDateOrder = "auto" | "month-first" | "day-first";
export type BankStatementColumnMapping = Record<BankStatementColumnRole, number | null>;
export type BankStatementMappingProfile = {
  headerSignature: string;
  mapping: BankStatementColumnMapping;
};
export type BankStatementImportSource = {
  rows: string[][];
  headerIndex: number;
  mapping: BankStatementColumnMapping;
  needsMapping: boolean;
};

export type DepositMatchCandidate = {
  id: string;
  depositNo: string;
  depositSlipNo: string | null;
  depositDate: string;
  totalAmount: number;
  alreadyReconciled?: boolean;
};

export type BankStatementMatch = {
  line: BankStatementLine;
  status: "exact" | "suggested" | "already-reconciled" | "ambiguous" | "unmatched" | "unsupported" | "invalid" | "after-cutoff";
  depositId?: string;
  depositNo?: string;
  candidates?: Array<Pick<DepositMatchCandidate, "id" | "depositNo" | "depositSlipNo">>;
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

const normalizeHeader = (value: string) =>
  value
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const mappingStorageKey = (companyId: string, branchId: string, bankId: string) =>
  `gr8books:bank-reconciliation:mapping:${companyId}:${branchId}:${bankId}`;

export function getBankStatementHeaderSignature(headers: string[]): string {
  return headers.map((header) => normalizeHeader(header)).join("|");
}

export function loadBankStatementMappingProfile(
  companyId: string,
  branchId: string,
  bankId: string,
  headers: string[],
): BankStatementColumnMapping | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(mappingStorageKey(companyId, branchId, bankId));
    if (!stored) return null;
    const profile = JSON.parse(stored) as BankStatementMappingProfile;
    if (profile.headerSignature !== getBankStatementHeaderSignature(headers)) return null;
    const roles: BankStatementColumnRole[] = ["date", "reference", "debit", "credit", "amount", "description"];
    if (!roles.every((role) => profile.mapping[role] === null || (Number.isInteger(profile.mapping[role]) && profile.mapping[role]! >= 0))) return null;
    return profile.mapping;
  } catch {
    return null;
  }
}

export function saveBankStatementMappingProfile(
  companyId: string,
  branchId: string,
  bankId: string,
  headers: string[],
  mapping: BankStatementColumnMapping,
): void {
  if (typeof window === "undefined") return;
  const profile: BankStatementMappingProfile = {
    headerSignature: getBankStatementHeaderSignature(headers),
    mapping,
  };
  try {
    window.localStorage.setItem(mappingStorageKey(companyId, branchId, bankId), JSON.stringify(profile));
  } catch {
    // Storage can be unavailable in private browsing or restricted browser contexts.
  }
}
const normalizeReference = (value: string) => value.normalize("NFKC").trim().toUpperCase().replace(/\s+/g, " ");
const moneyCents = (value: number) => Math.round(value * 100);
const depositDateDistance = (first: string, second: string) => {
  const firstTime = Date.parse(`${first}T00:00:00Z`);
  const secondTime = Date.parse(`${second}T00:00:00Z`);
  return Number.isFinite(firstTime) && Number.isFinite(secondTime)
    ? Math.abs(firstTime - secondTime) / 86_400_000
    : Number.POSITIVE_INFINITY;
};
const depositDateWindowDays = 3;

function columnIndex(headers: string[], aliases: string[]): number {
  return headers.findIndex((header) => aliases.includes(normalizeHeader(header)));
}

function parseAmount(raw: string): number {
  const text = raw.trim().replace(/\bPHP\b/gi, "").replace(/[,₱$P\s]/gi, "");
  if (!text || /^[\-–—]+$/.test(text)) return 0;
  const normalized = text.startsWith("(") && text.endsWith(")") ? `-${text.slice(1, -1)}` : text;
  if (!/^-?\d+(\.\d{1,2})?$/.test(normalized)) return NaN;
  return Number(normalized);
}

function parseDate(raw: string, dateOrder: BankStatementDateOrder): string {
  const value = raw.trim();
  const isoValue = /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
  if (isoValue) {
    const date = new Date(`${isoValue}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === isoValue ? isoValue : "";
  }
  const numeric = value.match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2,4})$/);
  if (numeric) {
    const first = Number(numeric[1]);
    const second = Number(numeric[2]);
    const year = Number(numeric[3].length === 2 ? `20${numeric[3]}` : numeric[3]);
    let month: number;
    let day: number;
    if (dateOrder === "month-first") {
      month = first;
      day = second;
    } else if (dateOrder === "day-first") {
      day = first;
      month = second;
    } else if (first > 12 && second <= 12) {
      day = first;
      month = second;
    } else if (second > 12 && first <= 12) {
      month = first;
      day = second;
    } else if (first === second) {
      month = first;
      day = second;
    } else {
      return "";
    }
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
      ? date.toISOString().slice(0, 10)
      : "";
  }
  const compact = value.match(/^(\d{1,2})([a-z]{3,9})(\d{2,4})$/i);
  if (compact) {
    const monthNames = [
      "january",
      "february",
      "march",
      "april",
      "may",
      "june",
      "july",
      "august",
      "september",
      "october",
      "november",
      "december",
    ];
    const monthName = compact[2].toLowerCase();
    const month = monthNames.findIndex((name) => name === monthName || name.slice(0, 3) === monthName);
    const day = Number(compact[1]);
    const year = Number(compact[3].length === 2 ? `20${compact[3]}` : compact[3]);
    const date = new Date(Date.UTC(year, month, day));
    return month >= 0 && date.getUTCFullYear() === year && date.getUTCMonth() === month && date.getUTCDate() === day
      ? date.toISOString().slice(0, 10)
      : "";
  }
  const namedDate = new Date(value);
  if (Number.isNaN(namedDate.getTime())) return "";
  return new Date(Date.UTC(namedDate.getFullYear(), namedDate.getMonth(), namedDate.getDate())).toISOString().slice(0, 10);
}

function isAmbiguousNumericDate(raw: string): boolean {
  const numeric = raw.trim().match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2,4})$/);
  if (!numeric) return false;
  const first = Number(numeric[1]);
  const second = Number(numeric[2]);
  return first >= 1 && first <= 12 && second >= 1 && second <= 12 && first !== second;
}

const columnAliases: Record<BankStatementColumnRole, string[]> = {
  date: [
    "date",
    "transactiondate",
    "statementdate",
    "valuedate",
    "postingdate",
    "bookingdate",
    "transactionpostingdate",
    "txndate",
    "bookdate",
    "transactedon",
    "datetransacted",
    "dateoftransaction",
    "datetransaction",
    "transactiondatetime",
  ],
  reference: [
    "reference",
    "referenceno",
    "referencenumber",
    "refno",
    "ref",
    "transactionno",
    "transactionnumber",
    "transactionreference",
    "checkno",
    "chequeno",
    "documentnumber",
    "entryreference",
    "traceid",
    "trace",
    "transactionid",
    "bankreference",
    "referenceid",
    "checknumber",
    "chequenumber",
    "instrumentno",
    "serialnumber",
  ],
  debit: [
    "debit",
    "withdrawal",
    "withdrawals",
    "debitamount",
    "withdrawalamount",
    "moneyout",
    "paidout",
    "payments",
    "withdrawn",
    "debitamt",
    "outflow",
    "debittransaction",
    "checkpaid",
  ],
  credit: [
    "credit",
    "deposit",
    "deposits",
    "creditamount",
    "depositamount",
    "moneyin",
    "paidin",
    "receipts",
    "received",
    "creditamt",
    "inflow",
    "credittransaction",
    "depositreceived",
  ],
  amount: ["amount", "transactionamount", "signedamount", "netamount", "transactionamt", "amt"],
  description: [
    "description",
    "details",
    "particulars",
    "transactiondescription",
    "narrative",
    "memo",
    "transactiondetails",
    "remarks",
    "paymentdetails",
  ],
};

function findHeaderIndex(rows: string[][]): number {
  return rows.findIndex((candidate) => {
    const normalized = candidate.map(normalizeHeader);
    const hasDate = normalized.some((header) => columnAliases.date.includes(header));
    const hasAmount = normalized.some((header) => columnAliases.amount.includes(header));
    const hasDebitOrCredit = normalized.some((header) => columnAliases.debit.includes(header) || columnAliases.credit.includes(header));
    return hasDate && (hasDebitOrCredit || hasAmount);
  });
}

export function detectBankStatementImport(rows: string[][]): BankStatementImportSource {
  const knownHeaderIndex = findHeaderIndex(rows);
  const headerIndex = knownHeaderIndex >= 0 ? knownHeaderIndex : rows.findIndex((row) => row.filter((cell) => cell.trim()).length >= 3);
  if (headerIndex < 0) throw new Error("Could not find a statement table header. Choose a file with a transaction table.");
  const headers = rows[headerIndex];
  const mapping = Object.fromEntries(
    (Object.keys(columnAliases) as BankStatementColumnRole[]).map((role) => [
      role,
      headers.findIndex((header) => columnAliases[role].includes(normalizeHeader(header))),
    ]),
  ) as BankStatementColumnMapping;
  for (const role of Object.keys(mapping) as BankStatementColumnRole[]) {
    const column = mapping[role];
    if (column !== null && column < 0) mapping[role] = null;
  }
  const hasValueColumn = mapping.amount !== null || mapping.debit !== null || mapping.credit !== null;
  const needsMapping = knownHeaderIndex < 0 || mapping.date === null || !hasValueColumn;
  return { rows, headerIndex, mapping, needsMapping };
}

export function parseBankStatementRows(
  rows: string[][],
  mapping?: BankStatementColumnMapping,
  explicitHeaderIndex?: number,
  dateOrder: BankStatementDateOrder = "auto",
): BankStatementLine[] {
  if (rows.length < 2) throw new Error("The statement needs a header and at least one transaction row.");
  const headerIndex = explicitHeaderIndex ?? findHeaderIndex(rows);
  if (headerIndex < 0) throw new Error("Could not find statement columns for Date, Debit, and Credit.");
  const headers = rows[headerIndex];
  const detected: BankStatementColumnMapping = {
    date: columnIndex(headers, columnAliases.date),
    reference: columnIndex(headers, columnAliases.reference),
    debit: columnIndex(headers, columnAliases.debit),
    credit: columnIndex(headers, columnAliases.credit),
    amount: columnIndex(headers, columnAliases.amount),
    description: columnIndex(headers, columnAliases.description),
  };
  const columns = mapping ?? detected;
  const dateColumn = columns.date ?? -1;
  const referenceColumn = columns.reference ?? -1;
  const descriptionColumn = columns.description ?? -1;
  const debitColumn = columns.debit ?? -1;
  const creditColumn = columns.credit ?? -1;
  const amountColumn = columns.amount ?? -1;
  if (dateColumn < 0 || (amountColumn < 0 && debitColumn < 0 && creditColumn < 0)) {
    throw new Error("Map a Date column and at least one amount column before continuing.");
  }
  return rows
    .slice(headerIndex + 1)
    .map((cells, index) => ({ cells, row: index + headerIndex + 2 }))
    .filter(({ cells }) => cells.some((cell) => cell.trim()))
    .map(({ cells, row }) => {
      const rawDate = cells[dateColumn] ?? "";
      const date = parseDate(rawDate, dateOrder);
      const reference = referenceColumn < 0 ? "" : (cells[referenceColumn] ?? "").trim();
      const signedAmount = amountColumn < 0 ? NaN : parseAmount(cells[amountColumn] ?? "");
      const debit =
        amountColumn >= 0
          ? signedAmount < 0
            ? Math.abs(signedAmount)
            : 0
          : parseAmount(debitColumn < 0 ? "" : (cells[debitColumn] ?? ""));
      const credit =
        amountColumn >= 0 ? (signedAmount > 0 ? signedAmount : 0) : parseAmount(creditColumn < 0 ? "" : (cells[creditColumn] ?? ""));
      const error = !date
        ? dateOrder === "auto" && isAmbiguousNumericDate(rawDate)
          ? "Choose a date format because this numeric date is ambiguous."
          : "Date must be YYYY-MM-DD or use a recognizable month name."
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
    const amountMatches = deposits.filter((deposit) => moneyCents(deposit.totalAmount) === moneyCents(line.credit));
    const reference = normalizeReference(line.reference);
    const exactCandidates = reference
      ? amountMatches.filter((deposit) =>
          [deposit.depositSlipNo, deposit.depositNo].some((value) => value && normalizeReference(value) === reference),
        )
      : [];
    if (exactCandidates.length > 1)
      return { line, status: "ambiguous", candidates: exactCandidates, reason: "Multiple posted deposits have this reference and amount." };
    if (exactCandidates.length === 1 && exactCandidates[0].alreadyReconciled)
      return {
        line,
        status: "already-reconciled",
        candidates: exactCandidates,
        reason: "This deposit was already matched to a saved statement.",
      };
    if (exactCandidates.length === 1)
      return {
        line,
        status: "exact",
        depositId: exactCandidates[0].id,
        depositNo: exactCandidates[0].depositNo,
        candidates: exactCandidates,
        reason: "Unique reference and amount match.",
      };
    const nearbyCandidates = amountMatches.filter(
      (deposit) => depositDateDistance(deposit.depositDate, line.date) <= depositDateWindowDays,
    );
    if (nearbyCandidates.length > 1)
      return {
        line,
        status: "ambiguous",
        candidates: nearbyCandidates,
        reason: `Multiple posted deposits have this amount within ${depositDateWindowDays} days. Review the candidates before clearing.`,
      };
    if (nearbyCandidates.length === 1 && nearbyCandidates[0].alreadyReconciled)
      return {
        line,
        status: "already-reconciled",
        candidates: nearbyCandidates,
        reason: "This deposit was already matched to a saved statement.",
      };
    if (nearbyCandidates.length === 1) {
      return {
        line,
        status: "suggested",
        candidates: nearbyCandidates,
        reason: reference
          ? `The amount and date are within ${depositDateWindowDays} days, but the bank reference does not match. Confirm before clearing.`
          : `The amount and date are within ${depositDateWindowDays} days. Confirm the deposit before clearing.`,
      };
    }
    if (!reference)
      return {
        line,
        status: "unmatched",
        reason: `No posted deposit with this amount was found within ${depositDateWindowDays} days of the statement date.`,
      };
    return { line, status: "unmatched", reason: "No posted deposit matches this reference, amount, and date." };
  });
  const exactUses = new Map<string, number>();
  const suggestedUses = new Map<string, number>();
  const exactIds = new Set(initial.filter((match) => match.status === "exact" && match.depositId).map((match) => match.depositId!));
  for (const match of initial) {
    if (match.status === "exact" && match.depositId) exactUses.set(match.depositId, (exactUses.get(match.depositId) ?? 0) + 1);
    if (match.status === "suggested" || match.status === "ambiguous") {
      for (const id of new Set((match.candidates ?? []).map(({ id }) => id).filter((id) => !exactIds.has(id)))) {
        suggestedUses.set(id, (suggestedUses.get(id) ?? 0) + 1);
      }
    }
  }
  return initial.map((match) => {
    if (match.status === "exact" && match.depositId && (exactUses.get(match.depositId) ?? 0) > 1) {
      return {
        line: match.line,
        status: "ambiguous" as const,
        candidates: match.candidates,
        reason: "Multiple statement lines point to the same deposit. Review before clearing.",
      };
    }
    if ((match.status === "suggested" || match.status === "ambiguous") && match.candidates?.some(({ id }) => exactIds.has(id))) {
      return {
        line: match.line,
        status: "ambiguous" as const,
        candidates: match.candidates,
        reason: "This deposit is already an exact match for another statement line. Review before clearing.",
      };
    }
    if (
      (match.status === "suggested" || match.status === "ambiguous") &&
      match.candidates?.some(({ id }) => (suggestedUses.get(id) ?? 0) > 1)
    ) {
      return {
        line: match.line,
        status: "ambiguous" as const,
        candidates: match.candidates,
        reason: "Multiple statement lines may point to the same deposit. Review before clearing.",
      };
    }
    return match;
  });
}

export function suggestStatementChecks(
  lines: BankStatementLine[],
  checks: CheckMatchCandidate[],
  endingDate: string,
): BankStatementCheckSuggestion[] {
  const initial = lines
    .filter((line) => !line.error && line.date <= endingDate && line.debit > 0)
    .map((line): BankStatementCheckSuggestion => {
      if (!line.reference) return { row: line.row, status: "unmatched", reason: "No check number in the bank reference." };
      const reference = normalizeReference(line.reference);
      const candidates = checks.filter(
        (check) => normalizeReference(check.checkNo) === reference && moneyCents(check.amount) === moneyCents(line.debit),
      );
      if (candidates.length === 0) return { row: line.row, status: "unmatched", reason: "No released check has this number and amount." };
      if (candidates.length > 1)
        return { row: line.row, status: "ambiguous", reason: "Multiple released checks have this number and amount." };
      return {
        row: line.row,
        status: "suggested",
        checkId: candidates[0].id,
        voucherId: candidates[0].voucherId,
        voucherNo: candidates[0].voucherNo,
        reason: "Unique check number and amount candidate; confirmation required.",
      };
    });
  const uses = new Map<string, number>();
  for (const match of initial) if (match.checkId) uses.set(match.checkId, (uses.get(match.checkId) ?? 0) + 1);
  return initial.map((match) =>
    match.checkId && (uses.get(match.checkId) ?? 0) > 1
      ? { row: match.row, status: "ambiguous", reason: "Multiple statement lines point to the same check." }
      : match,
  );
}
