import {
  calculateSalesInvoiceTotals,
  getSalesInvoiceItemAmounts,
  recalculateSalesInvoiceLineItem,
} from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceData";
import { normalizeSalesInvoiceStatus } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceStatusData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type {
  SalesInvoiceAccountEntry,
  SalesInvoiceFormValues,
  SalesInvoiceLineItem,
  SalesInvoiceRecord,
} from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import type { ItemCategoryTableRowData, ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { Discount } from "@gr8books/frontend/products/books/types/financial-maintenance/discount-maintenance/DiscountMaintenanceTypes";
import type { TaxDefaultAccountOption } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { TermsMaintenance } from "@gr8books/frontend/products/books/types/financial-maintenance/terms-maintenance/TermsMaintenanceTypes";
import { calculateAccountsPayableVoucherDueDate } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherData";

// Official due date basis: SI Date + payment terms (business decision 2026-11-20).
// The DR due date (Delivery Date + terms) is only an estimate and is not copied to the SI.
export function calculateSalesInvoiceDueDate(
  values: Pick<SalesInvoiceFormValues, "documentDate" | "terms">,
  terms: Pick<TermsMaintenance, "name" | "datemode" | "period">[],
) {
  const term = terms.find((record) => record.name === values.terms) ?? null;
  return calculateAccountsPayableVoucherDueDate(values.documentDate, term);
}

export function createBlankSalesInvoiceLineItem(overrides: Partial<SalesInvoiceLineItem> = {}): SalesInvoiceLineItem {
  return {
    id: `si-line-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    itemId: "",
    amountDue: "0.00",
    barcode: "",
    discount: "0.00",
    ewtAmount: "0.00",
    ewtType: "0.00",
    itemCode: "",
    name: "",
    price: "0.0000",
    quantity: "1.0000",
    refNo: "",
    resCenter: "",
    returnQuantity: "0.0000",
    totalSales: "0.00",
    uom: "",
    vatable: "False",
    vatAmount: "0.00",
    vatInc: "False",
    vatRate: "12.00",
    vatType: "",
    withEwt: "False",
    ...overrides,
  };
}

export function createBlankSalesInvoiceAccountEntry(overrides: Partial<SalesInvoiceAccountEntry> = {}): SalesInvoiceAccountEntry {
  return {
    id: `si-account-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    accountCode: "",
    accountTitle: "",
    debit: "0.00",
    credit: "0.00",
    ...overrides,
  };
}

export function resolveSalesInvoiceAccountEntries(
  entries: SalesInvoiceAccountEntry[],
  accounts: Pick<SalesInvoiceAccountEntry, "accountCode" | "accountTitle">[],
): SalesInvoiceAccountEntry[] {
  const byCode = new Map(accounts.map((account) => [account.accountCode.trim(), account]));
  const byTitle = new Map<string, typeof accounts>();
  accounts.forEach((account) => {
    const title = account.accountTitle.trim().toLowerCase();
    byTitle.set(title, [...(byTitle.get(title) ?? []), account]);
  });

  return entries.map((entry) => {
    const code = entry.accountCode.trim();
    const title = entry.accountTitle.trim();
    const titleMatches = byTitle.get(title.toLowerCase()) ?? [];
    const account = (code && byCode.get(code)) || (!code && byCode.get(title)) || (!code && titleMatches.length === 1 && titleMatches[0]);
    if (!account || (entry.accountCode === account.accountCode && entry.accountTitle === account.accountTitle)) return entry;
    return { ...entry, accountCode: account.accountCode, accountTitle: account.accountTitle };
  });
}

export type SalesInvoiceAccount = Pick<SalesInvoiceAccountEntry, "accountCode" | "accountTitle">;

/**
 * Configured accounts used to fill SI accounting entry codes.
 * Sales and Sales Discount resolve per line (item category / discount maintenance),
 * so lines with different accounts produce one entry per account.
 */
export type SalesInvoiceAccountContext = {
  outputVat?: SalesInvoiceAccount;
  creditableWithholdingTax?: SalesInvoiceAccount;
  salesAccountFor?: (line: SalesInvoiceLineItem) => SalesInvoiceAccount | undefined;
  discountAccountFor?: (line: SalesInvoiceLineItem) => SalesInvoiceAccount | undefined;
};

type StandardSalesInvoiceEntry = { id: string; accountTitle: string; accountCode?: string; debit: number; credit: number };
type SplitSalesInvoiceEntry = { id: string; accountTitle: string; accountCode?: string; amount: number };

const SalesInvoiceSalesEntryId = "sales";
const SalesInvoiceSalesDiscountEntryId = "sales-discount";

function roundSalesInvoiceEntryMoney(amount: number) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function getSalesInvoiceLineDiscountExVat(item: SalesInvoiceLineItem) {
  const discount = getSalesInvoiceItemAmounts(item).discountAmount;
  const isVatable = String(item.vatable).toLowerCase() === "true" || item.vatType === "VATable";
  const isVatInclusive = isVatable && String(item.vatInc).toLowerCase() === "true";
  return isVatInclusive ? discount / 1.12 : discount;
}

/**
 * Splits `total` across lines grouped by resolved account. Unresolved lines share the base entry.
 * The largest group absorbs the rounding remainder so the split always sums to `total`.
 */
function splitSalesInvoiceAmountByAccount(
  lineItems: SalesInvoiceLineItem[],
  total: number,
  amountFor: (line: SalesInvoiceLineItem) => number,
  accountFor: ((line: SalesInvoiceLineItem) => SalesInvoiceAccount | undefined) | undefined,
  baseId: string,
  baseTitle: string,
): SplitSalesInvoiceEntry[] {
  const groups = new Map<string, SplitSalesInvoiceEntry>();
  for (const line of lineItems) {
    const amount = amountFor(line);
    if (amount <= 0) continue;
    const account = accountFor?.(line);
    const code = account?.accountCode.trim();
    const key = code ? `${baseId}:${code}` : baseId;
    const group = groups.get(key) ?? (code ? { id: key, accountTitle: account!.accountTitle, accountCode: code, amount: 0 } : { id: baseId, accountTitle: baseTitle, amount: 0 });
    group.amount += amount;
    groups.set(key, group);
  }
  const entries = [...groups.values()].map((group) => ({ ...group, amount: roundSalesInvoiceEntryMoney(group.amount) }));
  if (entries.length === 0) return [{ id: baseId, accountTitle: baseTitle, amount: total }];
  const remainder = roundSalesInvoiceEntryMoney(total - entries.reduce((sum, entry) => sum + entry.amount, 0));
  if (remainder !== 0) {
    const largest = entries.reduce((max, entry) => (entry.amount > max.amount ? entry : max), entries[0]);
    largest.amount = roundSalesInvoiceEntryMoney(largest.amount + remainder);
  }
  return entries;
}

function toSalesInvoiceAccount(code: string | null | undefined, title: string | null | undefined): SalesInvoiceAccount | undefined {
  const accountCode = code?.trim();
  return accountCode ? { accountCode, accountTitle: title?.trim() || accountCode } : undefined;
}

function findTaxDefaultAccount(options: TaxDefaultAccountOption[]) {
  const usable = options.filter((option) => option.status === "ACTIVE" && option.defaultAccountCode?.trim());
  const preferred = usable.find((option) => !option.taxExempt) ?? usable[0];
  return preferred ? toSalesInvoiceAccount(preferred.defaultAccountCode, preferred.defaultAccountTitle) : undefined;
}

function findPostingAccountByTitle(accounts: SalesInvoiceAccount[], title: string) {
  const matches = accounts.filter((account) => account.accountTitle.trim().toLowerCase() === title.toLowerCase());
  return matches.length === 1 ? matches[0] : undefined;
}

/**
 * Builds the SI account context from configured setup:
 * - Output VAT / CWT: Tax Maintenance default accounts (`output-sales`, `sales-cwt`), else posting `Output VAT`.
 * - Sales: the item's primary category effective Sales account, else posting `VAT Sales` for VATable lines.
 * - Sales Discount: the line's Discount Maintenance account; otherwise left for the user to pick.
 */
export function createSalesInvoiceAccountContext({
  items,
  categories,
  discounts,
  outputVatOptions,
  cwtOptions,
  postingAccounts,
}: {
  items: ItemRecord[];
  categories: ItemCategoryTableRowData[];
  discounts: Discount[];
  outputVatOptions: TaxDefaultAccountOption[];
  cwtOptions: TaxDefaultAccountOption[];
  postingAccounts: SalesInvoiceAccount[];
}): SalesInvoiceAccountContext {
  const itemById = new Map(items.map((item) => [item.id, item]));
  const itemByCode = new Map(items.filter((item) => item.code).map((item) => [item.code, item]));
  const categoryById = new Map(categories.map((category) => [category.id, category.record]));
  const discountById = new Map(discounts.map((discount) => [discount.id, discount]));
  const vatSales = findPostingAccountByTitle(postingAccounts, "VAT Sales");

  return {
    outputVat: findTaxDefaultAccount(outputVatOptions) ?? findPostingAccountByTitle(postingAccounts, "Output VAT"),
    creditableWithholdingTax: findTaxDefaultAccount(cwtOptions),
    salesAccountFor: (line) => {
      const item = (line.itemId && itemById.get(line.itemId)) || itemByCode.get(line.itemCode.trim());
      const salesAccount = item ? categoryById.get(item.primaryCategory)?.effectiveAccountEntries?.salesAccount : undefined;
      const isVatable = String(line.vatable).toLowerCase() === "true" || line.vatType === "VATable";
      return toSalesInvoiceAccount(salesAccount?.accountCode, salesAccount?.accountTitle) ?? (isVatable ? vatSales : undefined);
    },
    discountAccountFor: (line) => {
      const discount = line.discountMaintenanceId ? discountById.get(line.discountMaintenanceId) : undefined;
      return toSalesInvoiceAccount(discount?.accountCode, discount?.accountTitle);
    },
  };
}

function isStandardSalesInvoiceEntryId(id: string) {
  return (
    id === "accounts-receivable" ||
    id === "creditable-withholding-tax" ||
    id === "output-tax" ||
    id === SalesInvoiceSalesEntryId ||
    id === SalesInvoiceSalesDiscountEntryId ||
    id.startsWith(`${SalesInvoiceSalesEntryId}:`) ||
    id.startsWith(`${SalesInvoiceSalesDiscountEntryId}:`)
  );
}

export function createSalesInvoiceAccountingEntries(
  lineItems: SalesInvoiceLineItem[],
  existingEntries: SalesInvoiceAccountEntry[] = [],
  context: SalesInvoiceAccountContext = {},
): SalesInvoiceAccountEntry[] {
  const totals = calculateSalesInvoiceTotals(lineItems);
  const salesDiscount = roundSalesInvoiceEntryMoney(lineItems.reduce((sum, item) => sum + getSalesInvoiceLineDiscountExVat(item), 0));
  const discountEntries = splitSalesInvoiceAmountByAccount(
    lineItems,
    salesDiscount,
    getSalesInvoiceLineDiscountExVat,
    context.discountAccountFor,
    SalesInvoiceSalesDiscountEntryId,
    "Sales Discount",
  );
  const salesEntries = splitSalesInvoiceAmountByAccount(
    lineItems,
    roundSalesInvoiceEntryMoney(totals.netOfVatAmount + salesDiscount),
    (line) => getSalesInvoiceItemAmounts(line).netOfVatAmount + getSalesInvoiceLineDiscountExVat(line),
    context.salesAccountFor,
    SalesInvoiceSalesEntryId,
    "Sales",
  );
  const standardEntries: StandardSalesInvoiceEntry[] = [
    {
      id: "accounts-receivable",
      accountTitle: "Accounts Receivable - Trade",
      debit: totals.netAmount,
      credit: 0,
    },
    ...discountEntries.map(({ amount, ...entry }) => ({ ...entry, debit: amount, credit: 0 })),
    ...(totals.ewtAmount > 0
      ? [{
          id: "creditable-withholding-tax",
          accountTitle: context.creditableWithholdingTax?.accountTitle || "Creditable Withholding Tax",
          accountCode: context.creditableWithholdingTax?.accountCode,
          debit: totals.ewtAmount,
          credit: 0,
        }]
      : []),
    {
      id: "output-tax",
      accountTitle: context.outputVat?.accountTitle || "Output Tax",
      accountCode: context.outputVat?.accountCode,
      debit: 0,
      credit: totals.vatAmount,
    },
    ...salesEntries.map(({ amount, ...entry }) => ({ ...entry, debit: 0, credit: amount })),
  ];
  const standardIds = new Set(standardEntries.map((entry) => entry.id));
  const matchedExistingEntries = new Set<SalesInvoiceAccountEntry>();
  const generatedEntries = standardEntries.map((entry, index) => {
    const byId = existingEntries.find((candidate) => !matchedExistingEntries.has(candidate) && candidate.id === entry.id);
    const byTitle = existingEntries.find(
      (candidate) => !matchedExistingEntries.has(candidate) && candidate.accountTitle.trim().toLowerCase() === entry.accountTitle.toLowerCase(),
    );
    const indexCandidate = existingEntries[index];
    const indexCandidateIsAnotherStandardAccount = standardEntries.some(
      (standardEntry) => standardEntry.id !== entry.id && standardEntry.accountTitle.toLowerCase() === indexCandidate?.accountTitle.trim().toLowerCase(),
    );
    const previousEntry = byId ?? byTitle ?? (
      indexCandidate && !matchedExistingEntries.has(indexCandidate) && !indexCandidateIsAnotherStandardAccount
        ? indexCandidate
        : undefined
    );
    if (previousEntry) matchedExistingEntries.add(previousEntry);

    // A code already on the same entry (picked by the user or resolved earlier) wins.
    // Otherwise the configured account fills it; title-only behavior stays as before.
    const keepsPreviousAccount = Boolean(previousEntry?.accountCode.trim()) && (!entry.accountCode || previousEntry?.id === entry.id);
    const account = keepsPreviousAccount
      ? { accountCode: previousEntry!.accountCode, accountTitle: previousEntry!.accountTitle }
      : entry.accountCode
        ? { accountCode: entry.accountCode, accountTitle: entry.accountTitle }
        : { accountCode: previousEntry?.accountCode ?? "", accountTitle: previousEntry?.accountTitle || entry.accountTitle };

    return createBlankSalesInvoiceAccountEntry({
      ...previousEntry,
      ...account,
      id: entry.id,
      debit: entry.debit.toFixed(2),
      credit: entry.credit.toFixed(2),
    });
  });
  const customEntries = existingEntries.filter(
    (entry) => !matchedExistingEntries.has(entry) && !standardIds.has(entry.id) && !isStandardSalesInvoiceEntryId(entry.id),
  );

  return [...generatedEntries, ...customEntries];
}

export function createSalesInvoiceFormValues(transactionNo = ""): SalesInvoiceFormValues {
  const lineItems = [createBlankSalesInvoiceLineItem()];

  return {
    accountEntries: createSalesInvoiceAccountingEntries(lineItems),
    attachments: [],
    address: "",
    amountDue: "0.00",
    billToCode: "",
    billToName: "",
    branch: "",
    commAmount: "0.00",
    commRemarks: "",
    contactNo: "",
    contactPerson: "",
    currency: "PHP",
    defaultAccount: "",
    discount: "0.00",
    documentDate: "2026-07-15",
    drNo: "",
    dueDate: "",
    ewtAmount: "0.00",
    exchangeRate: "1.0000",
    grNo: "",
    icrNo: "",
    invoiceNo: transactionNo,
    poNo: "",
    projectName: "",
    projectRef: "",
    referenceNo: "",
    remarks: "",
    resCenter: "",
    salesPersonnel: "",
    sjNo: "",
    soDate: "",
    soNo: "",
    status: "Draft",
    terms: "",
    totalSales: "0.00",
    transNo: transactionNo,
    vatAmount: "0.00",
    vceCode: "",
    vceName: "",
    lineItems,
  };
}

export function createSalesInvoiceFormValuesFromRecord(record: SalesInvoiceRecord): SalesInvoiceFormValues {
  if (record.formValues) {
    const lineItems = record.formValues.lineItems.map(recalculateSalesInvoiceLineItem);
    const existingEntries = record.formValues.accountEntries ?? [];
    const hasSavedAmounts = existingEntries.some((entry) => Number(entry.debit.replaceAll(",", "")) > 0 || Number(entry.credit.replaceAll(",", "")) > 0);

    return {
      ...createSalesInvoiceFormValues(),
      ...record.formValues,
      status: record.status,
      accountEntries: hasSavedAmounts
        ? existingEntries.map((entry) => ({ ...createBlankSalesInvoiceAccountEntry(), ...entry }))
        : createSalesInvoiceAccountingEntries(lineItems, existingEntries),
      lineItems,
    };
  }

  const lineItems = [
    createBlankSalesInvoiceLineItem({
      amountDue: record.amount.toFixed(2),
      name: "Sales item",
      price: record.amount.toFixed(4),
      totalSales: record.amount.toFixed(2),
    }),
  ];

  return {
    ...createSalesInvoiceFormValues(),
    accountEntries: createSalesInvoiceAccountingEntries(lineItems),
    amountDue: record.amount.toFixed(2),
    billToName: record.customerName,
    dueDate: record.dueDate,
    documentDate: record.invoiceDate,
    invoiceNo: record.invoiceNo,
    referenceNo: record.referenceNo,
    status: record.status,
    totalSales: record.amount.toFixed(2),
    transNo: record.invoiceNo,
    vceName: record.customerName,
    lineItems,
  };
}

export function createSalesInvoiceRecordFromForm(values: SalesInvoiceFormValues, existingRecord?: SalesInvoiceRecord): SalesInvoiceRecord {
  const totals = calculateSalesInvoiceTotals(values.lineItems);

  return {
    id: existingRecord?.id ?? `si-${Date.now()}`,
    amount: totals.netAmount,
    customerName: values.vceName || values.billToName,
    dueDate: values.dueDate,
    formValues: {
      ...values,
      lineItems: values.lineItems.map(recalculateSalesInvoiceLineItem),
    },
    invoiceDate: values.documentDate,
    invoiceNo: values.transNo || values.invoiceNo,
    referenceNo: values.referenceNo,
    status: normalizeSalesInvoiceStatus(values.status),
  };
}
