import {
  calculateSalesInvoiceTotals,
  getSalesInvoiceItemAmounts,
  getSalesInvoiceLineVatRate,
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
import type { ItemRecord, ItemSetupRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { Discount } from "@gr8books/frontend/products/books/types/financial-maintenance/discount-maintenance/DiscountMaintenanceTypes";
import type { TaxDefaultAccountOption } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { TermsMaintenance } from "@gr8books/frontend/products/books/types/financial-maintenance/terms-maintenance/TermsMaintenanceTypes";
import type { DeliveryReceiptLineEntry } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import type { TaxDefinition } from "@gr8books/frontend/shared/types/tax/TaxDefinitionTypes";
import type { SalesQuotationItem } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";
import { getSalesQuotationItemDiscountAmount } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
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

// Default payment terms: first linked Delivery Receipt terms, else the customer master terms.
// Only an active term is used; otherwise the field stays blank. The backend checks the same order.
export function resolveSalesInvoiceDefaultTerms(
  {
    receiptTerms,
    partyTermName,
  }: {
    receiptTerms?: string | null;
    partyTermName?: string | null;
  },
  terms: Pick<TermsMaintenance, "name" | "status">[],
) {
  const activeTermNames = new Set(terms.filter((term) => term.status === "Active").map((term) => term.name));
  const candidate = receiptTerms?.trim() || partyTermName?.trim() || "";
  return activeTermNames.has(candidate) ? candidate : "";
}

// Pricing and tax from the item master, used for manually picked items and for DR lines with no Sales Order line.
export function getSalesInvoiceItemPricing(
  item: ItemRecord,
  vatContext: SalesInvoiceVatContext = DefaultSalesInvoiceVatContext,
): Partial<SalesInvoiceLineItem> {
  return {
    price: item.sellingPrice.toFixed(4),
    discount: "0.00",
    discountMaintenanceId: "",
    discountValueType: "Fixed",
    discountRate: "0.00",
    ...resolveSalesInvoiceLineVat(vatContext, resolveSalesInvoiceItemVatClass(item.taxTreatment, vatContext.taxDefinitions)),
    vatAmount: "0.00",
    ...resolveSalesInvoiceLineCwt(vatContext),
    ewtAmount: "0.00",
  };
}

/**
 * Copy From DR: one Sales Invoice line per DR line with remaining qty.
 * Copies item, UOM, the remaining qty and the source references (DR No. + DR line id).
 * Pricing rules: the linked Sales Order line wins (price, discount prorated to the invoiced qty, VAT, CWT);
 * without one, the item master selling price and tax treatment; otherwise price 0 for the user to fill in.
 */
export function createSalesInvoiceLineFromDeliveryReceipt({
  lineEntry,
  quantity,
  receiptNo,
  salesOrderItem,
  itemRecord,
  vatContext = DefaultSalesInvoiceVatContext,
}: {
  lineEntry: Pick<DeliveryReceiptLineEntry, "id" | "itemId" | "itemCode" | "barcode" | "name" | "description" | "uom" | "responsibilityCenter">;
  quantity: number;
  receiptNo: string;
  salesOrderItem?: SalesQuotationItem;
  itemRecord?: ItemRecord;
  vatContext?: SalesInvoiceVatContext;
}) {
  const base: Partial<SalesInvoiceLineItem> = {
    barcode: lineEntry.barcode,
    itemId: salesOrderItem?.itemId || lineEntry.itemId || itemRecord?.id || "",
    itemCode: lineEntry.itemCode,
    name: lineEntry.name || lineEntry.description,
    quantity: String(quantity),
    refNo: receiptNo,
    sourceDeliveryReceiptLineId: lineEntry.id,
    resCenter: lineEntry.responsibilityCenter,
    uom: lineEntry.uom,
  };
  if (salesOrderItem) {
    const sourceGross = salesOrderItem.quantity * salesOrderItem.itemPrice;
    const deliveredGross = quantity * salesOrderItem.itemPrice;
    const sourceDiscount = getSalesQuotationItemDiscountAmount(salesOrderItem);
    const proratedDiscount = sourceGross > 0 ? (sourceDiscount * deliveredGross) / sourceGross : 0;
    const cwt = resolveSalesInvoiceLineCwt(vatContext, salesOrderItem);
    return recalculateSalesInvoiceLineItem(
      createBlankSalesInvoiceLineItem({
        ...base,
        discountMaintenanceId: salesOrderItem.discountMaintenanceId ?? "",
        // A percentage SO discount keeps its rate; a fixed one is prorated to the invoiced qty.
        ...(salesOrderItem.discountValueType === "Percentage" && Number(salesOrderItem.discountPercent) > 0
          ? { discountValueType: "Percentage" as const, discountRate: Number(salesOrderItem.discountPercent).toFixed(2) }
          : { discountValueType: "Fixed" as const, discountRate: "0.00", discount: proratedDiscount.toFixed(2) }),
        ...cwt,
        price: salesOrderItem.itemPrice.toFixed(4),
        totalSales: deliveredGross.toFixed(2),
        ...resolveSalesInvoiceLineVat(
          vatContext,
          resolveSalesInvoiceItemVatClass(itemRecord?.taxTreatment ?? "", vatContext.taxDefinitions),
          salesOrderItem,
        ),
      }),
    );
  }
  return recalculateSalesInvoiceLineItem(createBlankSalesInvoiceLineItem({ ...base, ...(itemRecord ? getSalesInvoiceItemPricing(itemRecord, vatContext) : {}) }));
}

// Applicable CWT for a line: the linked Sales Order line rate, else the customer's Default Sales CWT, else none.
export function resolveSalesInvoiceLineCwt(
  context: Pick<SalesInvoiceVatContext, "cwtRate">,
  salesOrderItem?: Pick<SalesQuotationItem, "ewtRate">,
): Pick<SalesInvoiceLineItem, "ewtType" | "withEwt"> {
  const salesOrderRate = Number(salesOrderItem?.ewtRate ?? 0);
  const rate = salesOrderRate > 0 ? salesOrderRate : Math.max(Number(context.cwtRate ?? 0), 0);
  return { ewtType: rate.toFixed(2), withEwt: rate > 0 ? "True" : "False" };
}

// ---- VAT resolution (company > customer > item; inclusive from SO line > customer > setting) ----

export type SalesInvoiceVatContext = {
  vatRegistered: boolean;
  pricesVatInclusive: boolean;
  // Customer Default Tax Treatment ("Inclusive" | "Gross Up" | "None").
  customerTreatment?: string;
  // Customer Output VAT tax (from defaultSalesOutputVatTaxSourceKey).
  customerOutputVat?: { taxRate: string; taxExempt: boolean } | null;
  // Customer Default Sales CWT rate (withholding agent), from defaultSalesCwtTaxSourceKey.
  cwtRate?: number;
  taxDefinitions: Pick<TaxDefinition, "id" | "name" | "percentage" | "treatment">[];
};

export const DefaultSalesInvoiceVatContext: SalesInvoiceVatContext = { vatRegistered: true, pricesVatInclusive: false, taxDefinitions: [] };

export type SalesInvoiceItemVatClass = { kind: "VATable" | "VAT Exempt" | "Zero Rated" | "None"; rate: number; inclusiveHint: boolean };

// Item VAT Type holds a Tax Maintenance id or name (Capital Goods 12%, Services 12%, VAT Exempt, Zero Rated, ...).
export function resolveSalesInvoiceItemVatClass(
  taxTreatment: string,
  taxDefinitions: SalesInvoiceVatContext["taxDefinitions"],
): SalesInvoiceItemVatClass {
  const value = taxTreatment.trim();
  if (!value) return { kind: "None", rate: 0, inclusiveHint: false };
  const lower = value.toLowerCase();
  const tax = taxDefinitions.find((definition) => definition.id === value || definition.name.trim().toLowerCase() === lower);
  const inclusiveHint = lower.includes("inclusive");
  if (tax) {
    if (tax.treatment === "EXEMPT") return { kind: "VAT Exempt", rate: 0, inclusiveHint: false };
    if (tax.treatment === "ZERO_RATED") return { kind: "Zero Rated", rate: 0, inclusiveHint: false };
    if (tax.treatment === "OUT_OF_SCOPE") return { kind: "None", rate: 0, inclusiveHint: false };
    const rate = Number(tax.percentage);
    return { kind: "VATable", rate: rate > 0 ? rate : 12, inclusiveHint: inclusiveHint || tax.name.toLowerCase().includes("inclusive") };
  }
  if (lower.includes("exempt")) return { kind: "VAT Exempt", rate: 0, inclusiveHint: false };
  if (lower.includes("zero rated") || lower.includes("zero-rated")) return { kind: "Zero Rated", rate: 0, inclusiveHint: false };
  if (lower.includes("non-vat")) return { kind: "None", rate: 0, inclusiveHint: false };
  return { kind: "VATable", rate: 12, inclusiveHint };
}

/**
 * VAT fields for a Sales Invoice line.
 * 1. Company Non-VAT: no VAT. 2. Customer Output VAT Exempt / Zero Rated overrides the item.
 * 3. Item VAT class (or the linked Sales Order line's VAT type). Inclusive: SO line flag, else customer
 *    "Inclusive" treatment, else a legacy "Inclusive" item VAT type, else the SI setting.
 */
export function resolveSalesInvoiceLineVat(
  context: SalesInvoiceVatContext,
  itemVatClass: SalesInvoiceItemVatClass,
  salesOrderItem?: Pick<SalesQuotationItem, "vatType" | "vatable" | "vatInclusive">,
): Pick<SalesInvoiceLineItem, "vatType" | "vatable" | "vatInc" | "vatRate"> {
  const none = { vatType: "", vatable: "False", vatInc: "False", vatRate: "0.00" };
  if (!context.vatRegistered) return none;
  const customerVat = context.customerOutputVat;
  if (customerVat?.taxExempt) return { ...none, vatType: "VAT Exempt" };
  if (customerVat && Number(customerVat.taxRate) === 0) return { ...none, vatType: "Zero Rated" };
  const salesOrderVatable = salesOrderItem
    ? String(salesOrderItem.vatable).toLowerCase() === "true" || salesOrderItem.vatType === "VATable"
    : undefined;
  const kind = salesOrderItem ? (salesOrderVatable ? "VATable" : salesOrderItem.vatType || "None") : itemVatClass.kind;
  if (kind !== "VATable") return { ...none, vatType: kind === "None" ? "" : kind };
  const customerRate = Number(customerVat?.taxRate);
  const rate = itemVatClass.kind === "VATable" ? itemVatClass.rate : customerRate > 0 ? customerRate : 12;
  const inclusive = salesOrderItem
    ? String(salesOrderItem.vatInclusive).toLowerCase() === "true"
    : context.customerTreatment === "Inclusive" || itemVatClass.inclusiveHint || context.pricesVatInclusive;
  return { vatType: "VATable", vatable: "True", vatInc: inclusive ? "True" : "False", vatRate: rate.toFixed(2) };
}

type SalesInvoiceSourceReceipt = {
  transactionNo: string;
  lineEntries: Pick<DeliveryReceiptLineEntry, "id" | "itemCode" | "uom" | "quantity">[];
};

export type SalesInvoiceReceiptLineBalance = { drQty: number; unservedQty: number };

// Finds the DR line a Sales Invoice line was copied from: by source line id, else a unique item + UOM on that DR (older lines).
function findSourceReceiptLine(
  item: Pick<SalesInvoiceLineItem, "refNo" | "sourceDeliveryReceiptLineId" | "itemCode" | "uom">,
  receipt: SalesInvoiceSourceReceipt,
) {
  if (item.refNo.trim() !== receipt.transactionNo) return undefined;
  if (item.sourceDeliveryReceiptLineId) return receipt.lineEntries.find((line) => line.id === item.sourceDeliveryReceiptLineId);
  const matches = receipt.lineEntries.filter((line) => line.itemCode === item.itemCode && line.uom === item.uom);
  return matches.length === 1 ? matches[0] : undefined;
}

// Qty of a DR line already invoiced on other Sales Invoices. "Posted" here includes backend "Approved" (see SalesInvoiceApi).
export function sumInvoicedDeliveryReceiptLineQuantity(
  receipt: SalesInvoiceSourceReceipt,
  lineId: string,
  invoices: SalesInvoiceRecord[],
  excludeInvoiceId?: string,
) {
  return invoices
    .filter((invoice) => invoice.id !== excludeInvoiceId && (invoice.status === "Posted" || invoice.status === "Closed"))
    .flatMap((invoice) => invoice.formValues?.lineItems ?? [])
    .filter((item) => findSourceReceiptLine(item, receipt)?.id === lineId)
    .reduce((sum, item) => sum + parseMoneyNumberInput(item.quantity), 0);
}

type SalesInvoiceMemoSource = {
  id: string;
  transactionNo: string;
  documentDate: string;
  amount: number;
  referenceNo: string;
  status: string;
  accountingEntries: { refNo: string }[];
};

export type SalesInvoiceMemoAdjustmentRow = {
  id: string;
  kind: "Credit Memo" | "Debit Memo";
  transactionNo: string;
  documentDate: string;
  amount: number;
  status: string;
};

// Credit/Debit Memos have no Sales Invoice link column; they reference the SI No in the header Reference No
// or in an entry Ref No. Cancelled memos are ignored. Only Posted memos change the balance:
// adjusted balance = invoice amount - posted credit memos + posted debit memos.
export function findSalesInvoiceMemoAdjustments(
  invoiceNo: string,
  invoiceAmount: number,
  creditMemos: SalesInvoiceMemoSource[],
  debitMemos: SalesInvoiceMemoSource[],
) {
  const target = invoiceNo.trim();
  const references = (memo: SalesInvoiceMemoSource) =>
    target !== "" &&
    memo.status !== "Cancelled" &&
    (memo.referenceNo.split(/[,;]/).some((value) => value.trim() === target) ||
      memo.accountingEntries.some((entry) => entry.refNo.trim() === target));
  const toRow = (kind: SalesInvoiceMemoAdjustmentRow["kind"]) => (memo: SalesInvoiceMemoSource): SalesInvoiceMemoAdjustmentRow => ({
    id: memo.id,
    kind,
    transactionNo: memo.transactionNo,
    documentDate: memo.documentDate,
    amount: memo.amount,
    status: memo.status,
  });
  const rows = [
    ...creditMemos.filter(references).map(toRow("Credit Memo")),
    ...debitMemos.filter(references).map(toRow("Debit Memo")),
  ].sort((left, right) => left.documentDate.localeCompare(right.documentDate) || left.transactionNo.localeCompare(right.transactionNo));
  const postedTotal = (kind: SalesInvoiceMemoAdjustmentRow["kind"]) =>
    rows.filter((row) => row.kind === kind && row.status === "Posted").reduce((sum, row) => sum + row.amount, 0);
  const postedCredit = postedTotal("Credit Memo");
  const postedDebit = postedTotal("Debit Memo");
  return { rows, postedCredit, postedDebit, adjustedBalance: Math.round((invoiceAmount - postedCredit + postedDebit) * 100) / 100 };
}

// DR Qty and Unserved DR Qty per invoice line. Unserved = DR Qty minus qty invoiced on other Sales Invoices,
// so it is the most this invoice line can take. Lines not copied from a DR get no entry.
export function calculateSalesInvoiceReceiptLineBalances(
  lineItems: SalesInvoiceLineItem[],
  receipts: SalesInvoiceSourceReceipt[],
  invoices: SalesInvoiceRecord[],
  currentInvoiceId?: string,
) {
  const balances: Record<string, SalesInvoiceReceiptLineBalance> = {};
  for (const item of lineItems) {
    const receipt = receipts.find((candidate) => candidate.transactionNo === item.refNo.trim());
    const line = receipt ? findSourceReceiptLine(item, receipt) : undefined;
    if (!receipt || !line) continue;
    const drQty = parseMoneyNumberInput(line.quantity);
    const invoiced = sumInvoicedDeliveryReceiptLineQuantity(receipt, line.id, invoices, currentInvoiceId);
    balances[item.id] = { drQty, unservedQty: Math.max(0, Math.round((drQty - invoiced) * 1e6) / 1e6) };
  }
  return balances;
}

export function createBlankSalesInvoiceLineItem(overrides: Partial<SalesInvoiceLineItem> = {}): SalesInvoiceLineItem {
  return {
    id: `si-line-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    itemId: "",
    amountDue: "0.00",
    barcode: "",
    discount: "0.00",
    discountValueType: "Fixed",
    discountRate: "0.00",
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
  // Customer Default Receivable Account, else the single "Accounts Receivable - Trade" posting account.
  accountsReceivable?: SalesInvoiceAccount;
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
  return isVatInclusive ? discount / (1 + getSalesInvoiceLineVatRate(item) / 100) : discount;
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

export function findTaxDefaultAccount(options: TaxDefaultAccountOption[]) {
  const usable = options.filter((option) => option.status === "ACTIVE" && option.defaultAccountCode?.trim());
  const preferred = usable.find((option) => !option.taxExempt) ?? usable[0];
  return preferred ? toSalesInvoiceAccount(preferred.defaultAccountCode, preferred.defaultAccountTitle) : undefined;
}

// CWT withheld by the customer is a receivable. If the configured account is a liability
// (older seed: 2010002001), use the asset "Creditable Withholding Tax" account instead.
function resolveCreditableWithholdingTaxAccount(
  configured: SalesInvoiceAccount | undefined,
  postingAccounts: (SalesInvoiceAccount & { accountType?: string })[],
) {
  const typeOf = (code: string) => postingAccounts.find((account) => account.accountCode === code)?.accountType?.toUpperCase();
  if (configured && typeOf(configured.accountCode) !== "LIABILITY") return configured;
  const asset = postingAccounts.filter(
    (account) => account.accountType?.toUpperCase() === "ASSET" && account.accountTitle.trim().toLowerCase() === "creditable withholding tax",
  );
  return asset.length === 1 ? toSalesInvoiceAccount(asset[0].accountCode, asset[0].accountTitle) : configured;
}

// AR for the invoice: the customer's Default Receivable Account (a chart account id), else the single
// posting account titled "Accounts Receivable - Trade".
export function resolveSalesInvoiceReceivableAccount(
  receivableAccountId: string | null | undefined,
  postingAccounts: (SalesInvoiceAccount & { accountId?: string })[],
) {
  const id = (receivableAccountId ?? "").trim();
  const customerAccount = id ? postingAccounts.find((account) => account.accountId === id || account.accountCode === id) : undefined;
  if (customerAccount) return toSalesInvoiceAccount(customerAccount.accountCode, customerAccount.accountTitle);
  const trade = findPostingAccountByTitle(postingAccounts, "Accounts Receivable - Trade");
  return trade ? toSalesInvoiceAccount(trade.accountCode, trade.accountTitle) : undefined;
}

export function findPostingAccountByTitle(accounts: SalesInvoiceAccount[], title: string) {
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
  // Category options with the effective (inherited) Sales account, from fetchItemCategoryOptions.
  categories: Pick<ItemSetupRecord, "id" | "effectiveAccountEntries">[];
  discounts: Discount[];
  outputVatOptions: TaxDefaultAccountOption[];
  cwtOptions: TaxDefaultAccountOption[];
  postingAccounts: (SalesInvoiceAccount & { accountType?: string })[];
}): SalesInvoiceAccountContext {
  const itemById = new Map(items.map((item) => [item.id, item]));
  const itemByCode = new Map(items.filter((item) => item.code).map((item) => [item.code, item]));
  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const discountById = new Map(discounts.map((discount) => [discount.id, discount]));
  const vatSales = findPostingAccountByTitle(postingAccounts, "VAT Sales");

  return {
    outputVat: findTaxDefaultAccount(outputVatOptions) ?? findPostingAccountByTitle(postingAccounts, "Output VAT"),
    creditableWithholdingTax: resolveCreditableWithholdingTaxAccount(findTaxDefaultAccount(cwtOptions), postingAccounts),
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
      accountTitle: context.accountsReceivable?.accountTitle || "Accounts Receivable - Trade",
      accountCode: context.accountsReceivable?.accountCode,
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
    // AR follows the customer's receivable account, so a resolved AR account replaces the previous one.
    const followsCustomer = entry.id === "accounts-receivable" && Boolean(entry.accountCode);
    const keepsPreviousAccount =
      !followsCustomer && Boolean(previousEntry?.accountCode.trim()) && (!entry.accountCode || previousEntry?.id === entry.id);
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
