import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateSalesInvoiceDueDate,
  calculateSalesInvoiceReceiptLineBalances,
  createBlankSalesInvoiceLineItem,
  findSalesInvoiceMemoAdjustments,
  resolveSalesInvoiceReceivableAccount,
  resolveSalesInvoiceItemVatClass,
  resolveSalesInvoiceLineCwt,
  resolveSalesInvoiceLineVat,
  createSalesInvoiceAccountContext,
  createSalesInvoiceAccountingEntries,
  createSalesInvoiceLineFromDeliveryReceipt,
  resolveSalesInvoiceDefaultTerms,
} from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";
import { getSalesInvoiceItemAmounts, recalculateSalesInvoiceLineItem } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceData";
import { ItemInitialFormValues, createItemRecord } from "@gr8books/frontend/products/books/data/item-management/items/ItemManagementData";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { Discount } from "@gr8books/frontend/products/books/types/financial-maintenance/discount-maintenance/DiscountMaintenanceTypes";
import type { TaxDefaultAccountOption } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { SalesInvoiceAccountEntry, SalesInvoiceLineItem, SalesInvoiceRecord } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";

function line(overrides: Partial<SalesInvoiceLineItem>) {
  return createBlankSalesInvoiceLineItem({ quantity: "1", price: "1000.0000", vatable: "True", vatInc: "False", ...overrides });
}

function item(id: string, primaryCategory: string): ItemRecord {
  return { ...createItemRecord({ ...ItemInitialFormValues, name: id }), id, code: id, primaryCategory };
}

function category(id: string, accountCode: string, accountTitle: string) {
  return { id, effectiveAccountEntries: { salesAccount: { accountCode, accountTitle } } } as never;
}

const outputVat = {
  defaultAccountCode: "2010002005",
  defaultAccountTitle: "Output VAT",
  status: "ACTIVE",
  taxExempt: false,
} as TaxDefaultAccountOption;

const fixedDiscount = { id: "disc-1", accountCode: "4010003011", accountTitle: "Sales Discount - Fixed Amount" } as Discount;

const context = createSalesInvoiceAccountContext({
  items: [item("GPU", "cat-a"), item("MON", "cat-b")],
  categories: [category("cat-a", "4010002001", "Item Sales - Computer"), category("cat-b", "4010002002", "Item Sales - Display")],
  discounts: [fixedDiscount],
  outputVatOptions: [outputVat],
  cwtOptions: [],
  postingAccounts: [{ accountCode: "4010000001", accountTitle: "VAT Sales" }],
});

function byId(entries: SalesInvoiceAccountEntry[], id: string) {
  return entries.find((entry) => entry.id === id);
}

function sum(entries: SalesInvoiceAccountEntry[], field: "debit" | "credit") {
  return Math.round(entries.reduce((total, entry) => total + Number(entry[field]), 0) * 100) / 100;
}

test("fills Output VAT, Sales, and Sales Discount codes from configured setup", () => {
  const entries = createSalesInvoiceAccountingEntries([line({ itemId: "GPU", itemCode: "GPU", discount: "100.00", discountMaintenanceId: "disc-1" })], [], context);

  assert.equal(byId(entries, "output-tax")?.accountCode, "2010002005");
  assert.equal(byId(entries, "output-tax")?.accountTitle, "Output VAT");
  assert.equal(byId(entries, "sales:4010002001")?.accountTitle, "Item Sales - Computer");
  assert.equal(byId(entries, "sales-discount:4010003011")?.debit, "100.00");
  assert.equal(sum(entries, "debit"), sum(entries, "credit"));
});

test("splits Sales per item category account and stays balanced", () => {
  const entries = createSalesInvoiceAccountingEntries(
    [line({ itemId: "GPU", itemCode: "GPU", price: "333.3333" }), line({ itemId: "MON", itemCode: "MON", price: "666.6667" })],
    [],
    context,
  );

  assert.equal(byId(entries, "sales:4010002001")?.credit, "333.33");
  assert.equal(byId(entries, "sales:4010002002")?.credit, "666.67");
  assert.equal(sum(entries, "debit"), sum(entries, "credit"));
});

test("falls back to VAT Sales for a VATable line without a category account", () => {
  const entries = createSalesInvoiceAccountingEntries([line({ itemCode: "UNKNOWN" })], [], context);

  assert.equal(byId(entries, "sales:4010000001")?.accountTitle, "VAT Sales");
});

test("keeps an account code the user already picked on the same entry", () => {
  const first = createSalesInvoiceAccountingEntries([line({ itemId: "GPU", itemCode: "GPU" })], [], context);
  const edited = first.map((entry) => (entry.id === "output-tax" ? { ...entry, accountCode: "2010002099", accountTitle: "Output VAT - Branch" } : entry));
  const next = createSalesInvoiceAccountingEntries([line({ itemId: "GPU", itemCode: "GPU", quantity: "2" })], edited, context);

  assert.equal(byId(next, "output-tax")?.accountCode, "2010002099");
  assert.equal(byId(next, "output-tax")?.credit, "240.00");
});

test("without a context the entries keep the original titles and blank codes", () => {
  const entries = createSalesInvoiceAccountingEntries([line({ discount: "100.00" })]);

  assert.deepEqual(
    entries.map((entry) => [entry.id, entry.accountTitle, entry.accountCode]),
    [
      ["accounts-receivable", "Accounts Receivable - Trade", ""],
      ["sales-discount", "Sales Discount", ""],
      ["output-tax", "Output Tax", ""],
      ["sales", "Sales", ""],
    ],
  );
});

test("default payment terms prefer the linked Delivery Receipt, then the customer, and only active terms", () => {
  const terms = [
    { name: "30 Days", status: "Active" as const },
    { name: "60 Days", status: "Active" as const },
    { name: "Old Terms", status: "Inactive" as const },
  ];

  assert.equal(resolveSalesInvoiceDefaultTerms({ receiptTerms: "60 Days", partyTermName: "30 Days" }, terms), "60 Days");
  assert.equal(resolveSalesInvoiceDefaultTerms({ receiptTerms: "", partyTermName: "30 Days" }, terms), "30 Days");
  assert.equal(resolveSalesInvoiceDefaultTerms({ partyTermName: "Old Terms" }, terms), "");
  assert.equal(resolveSalesInvoiceDefaultTerms({}, terms), "");
});

test("due date is SI Date + payment terms (17 Nov 2026 + 120 days = 17 Mar 2027)", () => {
  const terms = [
    { name: "120 Days", datemode: "Day" as const, period: "120" },
    { name: "1 Month", datemode: "Month" as const, period: "1" },
  ];

  assert.equal(calculateSalesInvoiceDueDate({ documentDate: "2026-11-17", terms: "120 Days" }, terms), "2027-03-17");
  assert.equal(calculateSalesInvoiceDueDate({ documentDate: "2027-01-31", terms: "1 Month" }, terms), "2027-02-28");
  assert.equal(calculateSalesInvoiceDueDate({ documentDate: "2026-11-17", terms: "" }, terms), "2026-11-17");
});

test("DR Qty and Unserved DR Qty count other approved invoices only", () => {
  const receipt = {
    transactionNo: "DR-0001",
    lineEntries: [
      { id: "dr-line-a", itemCode: "A", uom: "PC", quantity: "10" },
      { id: "dr-line-b", itemCode: "B", uom: "PC", quantity: "5" },
    ],
  };
  const invoiceLine = (id: string, overrides: Partial<SalesInvoiceLineItem>) =>
    createBlankSalesInvoiceLineItem({ id, refNo: "DR-0001", uom: "PC", ...overrides });
  const invoice = (id: string, status: SalesInvoiceRecord["status"], lineItems: SalesInvoiceLineItem[]) =>
    ({ id, status, formValues: { lineItems } }) as unknown as SalesInvoiceRecord;
  const invoices = [
    invoice("1", "Posted", [invoiceLine("p1", { itemCode: "A", quantity: "4", sourceDeliveryReceiptLineId: "dr-line-a" })]),
    invoice("2", "Draft", [invoiceLine("d1", { itemCode: "A", quantity: "3", sourceDeliveryReceiptLineId: "dr-line-a" })]),
    // Older line without a source id still matches by a unique item + UOM.
    invoice("3", "Closed", [invoiceLine("c1", { itemCode: "B", quantity: "2" })]),
  ];
  const current = [
    invoiceLine("x1", { itemCode: "A", quantity: "6", sourceDeliveryReceiptLineId: "dr-line-a" }),
    invoiceLine("x2", { itemCode: "B", quantity: "3", sourceDeliveryReceiptLineId: "dr-line-b" }),
    createBlankSalesInvoiceLineItem({ id: "manual", itemCode: "Z", quantity: "1" }),
  ];

  const balances = calculateSalesInvoiceReceiptLineBalances(current, [receipt], invoices, "9");
  assert.deepEqual(balances.x1, { drQty: 10, unservedQty: 6 });
  assert.deepEqual(balances.x2, { drQty: 5, unservedQty: 3 });
  assert.equal(balances.manual, undefined);

  // Editing invoice 1: its own qty does not reduce what it can take.
  assert.deepEqual(calculateSalesInvoiceReceiptLineBalances(current, [receipt], invoices, "1").x1, { drQty: 10, unservedQty: 10 });
});

test("copy from DR keeps item, qty, UOM and source refs, and prices from the SO line before the item master", () => {
  const lineEntry = { id: "dr-line-1", itemId: "", itemCode: "A", barcode: "111", name: "Item A", description: "", uom: "BOX", responsibilityCenter: "RC1" };
  const salesOrderItem = {
    id: "so-1",
    itemId: "item-a",
    itemCode: "A",
    barcode: "111",
    itemName: "Item A",
    itemCategory: "",
    quantity: 10,
    uom: "BOX",
    itemPrice: 100,
    vatAmount: 0,
    ewtRate: 2,
    ewtAmount: 0,
    discountValueType: "Fixed" as const,
    discountAmount: 50,
    vatable: "True" as const,
    vatInclusive: "False" as const,
    vatType: "VATable",
    responsibilityCenter: "RC1",
  };

  const fromOrder = createSalesInvoiceLineFromDeliveryReceipt({ lineEntry, quantity: 4, receiptNo: "DR-0001", salesOrderItem });
  assert.equal(fromOrder.itemCode, "A");
  assert.equal(fromOrder.itemId, "item-a");
  assert.equal(fromOrder.quantity, "4");
  assert.equal(fromOrder.uom, "BOX");
  assert.equal(fromOrder.refNo, "DR-0001");
  assert.equal(fromOrder.sourceDeliveryReceiptLineId, "dr-line-1");
  assert.equal(fromOrder.resCenter, "RC1");
  assert.equal(fromOrder.price, "100.0000");
  assert.equal(fromOrder.discount, "20.00"); // 50 prorated to 4 of 10
  assert.equal(fromOrder.vatType, "VATable");
  assert.equal(fromOrder.withEwt, "True");

  const itemRecord = { ...item("A", ""), sellingPrice: 75, taxTreatment: "VAT Exempt" };
  const fromItemMaster = createSalesInvoiceLineFromDeliveryReceipt({ lineEntry, quantity: 4, receiptNo: "DR-0001", itemRecord });
  assert.equal(fromItemMaster.price, "75.0000");
  assert.equal(fromItemMaster.vatType, "VAT Exempt");

  assert.equal(createSalesInvoiceLineFromDeliveryReceipt({ lineEntry, quantity: 4, receiptNo: "DR-0001" }).price, "0.0000");
});

test("VAT follows company, customer and item tax settings with inclusive/exclusive treatment", () => {
  const taxDefinitions = [
    { id: "services", name: "Services", percentage: "12", treatment: "STANDARD" as const },
    { id: "reduced", name: "Reduced 10%", percentage: "10", treatment: "REDUCED" as const },
    { id: "exempt", name: "VAT Exempt", percentage: "0", treatment: "EXEMPT" as const },
  ];
  const base = { vatRegistered: true, pricesVatInclusive: false, taxDefinitions };
  const services = resolveSalesInvoiceItemVatClass("services", taxDefinitions);
  const priced = (vat: ReturnType<typeof resolveSalesInvoiceLineVat>, price: string) =>
    getSalesInvoiceItemAmounts(createBlankSalesInvoiceLineItem({ quantity: "1", price, ...vat }));

  // Item Services 12%, exclusive: 1,000 -> VAT 120, total 1,120.
  const exclusive = resolveSalesInvoiceLineVat(base, services);
  assert.deepEqual(exclusive, { vatType: "VATable", vatable: "True", vatInc: "False", vatRate: "12.00" });
  assert.equal(priced(exclusive, "1000").vatAmount, 120);
  assert.equal(priced(exclusive, "1000").lineTotal, 1120);

  // Customer "Inclusive": 1,120 -> VAT 120, net 1,000.
  const inclusive = resolveSalesInvoiceLineVat({ ...base, customerTreatment: "Inclusive" }, services);
  assert.equal(inclusive.vatInc, "True");
  assert.equal(priced(inclusive, "1120").vatAmount, 120);
  assert.equal(priced(inclusive, "1120").netOfVatAmount, 1000);

  // SI setting used when the customer has no Inclusive treatment.
  assert.equal(resolveSalesInvoiceLineVat({ ...base, pricesVatInclusive: true, customerTreatment: "None" }, services).vatInc, "True");

  // Company Non-VAT: no VAT at all.
  const nonVat = resolveSalesInvoiceLineVat({ ...base, vatRegistered: false }, services);
  assert.equal(nonVat.vatable, "False");
  assert.equal(priced(nonVat, "1000").vatAmount, 0);

  // Customer Output VAT Exempt / Zero Rated overrides a VATable item.
  assert.equal(resolveSalesInvoiceLineVat({ ...base, customerOutputVat: { taxRate: "0", taxExempt: true } }, services).vatType, "VAT Exempt");
  assert.equal(resolveSalesInvoiceLineVat({ ...base, customerOutputVat: { taxRate: "0", taxExempt: false } }, services).vatType, "Zero Rated");

  // Item classes: exempt item, legacy text names, non-12% rate.
  assert.equal(resolveSalesInvoiceLineVat(base, resolveSalesInvoiceItemVatClass("exempt", taxDefinitions)).vatType, "VAT Exempt");
  assert.equal(resolveSalesInvoiceLineVat(base, resolveSalesInvoiceItemVatClass("Zero Rated", [])).vatType, "Zero Rated");
  assert.equal(resolveSalesInvoiceLineVat(base, resolveSalesInvoiceItemVatClass("VAT 12% Inclusive", [])).vatInc, "True");
  const reduced = resolveSalesInvoiceLineVat(base, resolveSalesInvoiceItemVatClass("reduced", taxDefinitions));
  assert.equal(priced(reduced, "1000").vatAmount, 100);

  // A linked Sales Order line keeps its own VAT type and inclusive flag.
  const fromOrder = resolveSalesInvoiceLineVat({ ...base, customerTreatment: "Inclusive" }, services, { vatType: "VATable", vatable: "True", vatInclusive: "False" });
  assert.equal(fromOrder.vatInc, "False");
});

test("line discount type/rate/value recomputes net, VAT and totals", () => {
  const vat = { vatType: "VATable", vatable: "True", vatRate: "12.00" };
  const amounts = (overrides: Partial<SalesInvoiceLineItem>) =>
    getSalesInvoiceItemAmounts(createBlankSalesInvoiceLineItem({ quantity: "1", price: "1000", ...vat, vatInc: "False", ...overrides }));

  // 10% on 1,000 exclusive: discount 100, VAT 108, total 1,008.
  const percent = amounts({ discountValueType: "Percentage", discountRate: "10" });
  assert.equal(percent.discountAmount, 100);
  assert.equal(percent.vatAmount, 108);
  assert.equal(percent.lineTotal, 1008);

  // 10% on 1,120 inclusive: discount 112, net 900, VAT 108.
  const inclusive = amounts({ price: "1120", vatInc: "True", discountValueType: "Percentage", discountRate: "10" });
  assert.equal(inclusive.discountAmount, 112);
  assert.equal(inclusive.netOfVatAmount, 900);
  assert.equal(inclusive.vatAmount, 108);

  // Fixed 50, and older lines with no type keep their typed amount.
  assert.equal(amounts({ discountValueType: "Fixed", discount: "50" }).discountAmount, 50);
  assert.equal(amounts({ discountValueType: undefined, discount: "75" }).discountAmount, 75);
  // Never more than the gross.
  assert.equal(amounts({ discountValueType: "Percentage", discountRate: "150" }).discountAmount, 1000);
});

test("copy from DR keeps a percentage Sales Order discount", () => {
  const lineEntry = { id: "dr-line-1", itemId: "", itemCode: "A", barcode: "", name: "Item A", description: "", uom: "PC", responsibilityCenter: "" };
  const salesOrderItem = {
    id: "so-1", itemCode: "A", barcode: "", itemName: "Item A", itemCategory: "", quantity: 10, uom: "PC", itemPrice: 100,
    vatAmount: 0, ewtAmount: 0, discountValueType: "Percentage" as const, discountPercent: 10, discountAmount: 0,
    vatable: "False" as const, vatInclusive: "False" as const, vatType: "", responsibilityCenter: "",
  };
  const line = createSalesInvoiceLineFromDeliveryReceipt({ lineEntry, quantity: 4, receiptNo: "DR-1", salesOrderItem });
  assert.equal(line.discountValueType, "Percentage");
  assert.equal(line.discountRate, "10.00");
  assert.equal(line.discount, "40.00");
});

test("CWT: applicable rate, net expected collection and receivable debit", () => {
  const vat = { vatType: "VATable", vatable: "True", vatRate: "12.00", vatInc: "False" };
  const line = (cwt: ReturnType<typeof resolveSalesInvoiceLineCwt>) =>
    recalculateSalesInvoiceLineItem(createBlankSalesInvoiceLineItem({ id: "cwt-line", quantity: "1", price: "1000", ...vat, ...cwt }));

  // Customer Default Sales CWT 2%: 1,000 net + 120 VAT -> CWT 20, expected collection 1,100.
  const customerCwt = resolveSalesInvoiceLineCwt({ cwtRate: 2 });
  assert.deepEqual(customerCwt, { ewtType: "2.00", withEwt: "True" });
  const amounts = getSalesInvoiceItemAmounts(line(customerCwt));
  assert.equal(amounts.ewtAmount, 20);
  assert.equal(amounts.lineTotal, 1120);
  assert.equal(amounts.netAmount, 1100);

  // The linked Sales Order line rate wins; no customer CWT means none.
  assert.equal(resolveSalesInvoiceLineCwt({ cwtRate: 2 }, { ewtRate: 1 }).ewtType, "1.00");
  assert.deepEqual(resolveSalesInvoiceLineCwt({}), { ewtType: "0.00", withEwt: "False" });

  // Journal: Dr AR 1,100 + Dr CWT receivable 20 = Cr Output VAT 120 + Cr Sales 1,000.
  const context = createSalesInvoiceAccountContext({
    items: [],
    categories: [],
    discounts: [],
    outputVatOptions: [],
    cwtOptions: [
      {
        defaultAccountCode: "2010002001", defaultAccountRole: "CREDITABLE_WITHHOLDING_TAX_ACCOUNT", defaultAccountTitle: "Creditable Withholding Tax",
        displayCode: "WC158", natureOfIncome: null, sourceKey: "CWT-2", status: "ACTIVE", taxCode: "WC158", taxDescription: "", taxExempt: false,
        taxRate: "2", taxType: "CWT", transactionType: "Sales",
      },
    ],
    postingAccounts: [
      { accountCode: "2010002001", accountTitle: "Creditable Withholding Tax", accountType: "LIABILITY" },
      { accountCode: "1010104008", accountTitle: "Creditable Withholding Tax", accountType: "ASSET" },
    ],
  });
  const entries = createSalesInvoiceAccountingEntries([line(customerCwt)], [], context);
  const byId = (id: string) => entries.find((entry) => entry.id === id);
  assert.equal(byId("accounts-receivable")?.debit, "1100.00");
  // A liability CWT account falls back to the asset (receivable) account.
  assert.equal(byId("creditable-withholding-tax")?.accountCode, "1010104008");
  assert.equal(byId("creditable-withholding-tax")?.debit, "20.00");
  // CWT is a debit to the CWT receivable, never a credit; AR is the total less CWT (deducted once).
  assert.equal(Number(byId("creditable-withholding-tax")?.credit || 0), 0);
  assert.equal(Number(byId("accounts-receivable")?.debit) + 20, 1120);
  assert.equal(byId("output-tax")?.credit, "120.00");
  const debit = entries.reduce((sum, entry) => sum + Number(entry.debit || 0), 0);
  const credit = entries.reduce((sum, entry) => sum + Number(entry.credit || 0), 0);
  assert.equal(Math.round(debit * 100), Math.round(credit * 100));
});

test("auto accounting entries: customer AR account and a balanced VAT + discount + CWT journal", () => {
  const postingAccounts = [
    { accountId: "11", accountCode: "1010103001", accountTitle: "Accounts Receivable - Trade" },
    { accountId: "12", accountCode: "1010103002", accountTitle: "Accounts Receivable - Others" },
    { accountId: "50", accountCode: "1010104008", accountTitle: "Creditable Withholding Tax", accountType: "ASSET" },
  ];
  // Customer receivable account wins; otherwise the single "Accounts Receivable - Trade".
  assert.deepEqual(resolveSalesInvoiceReceivableAccount("12", postingAccounts), { accountCode: "1010103002", accountTitle: "Accounts Receivable - Others" });
  assert.deepEqual(resolveSalesInvoiceReceivableAccount("", postingAccounts), { accountCode: "1010103001", accountTitle: "Accounts Receivable - Trade" });

  const context = {
    ...createSalesInvoiceAccountContext({ items: [], categories: [], discounts: [], outputVatOptions: [], cwtOptions: [], postingAccounts }),
    accountsReceivable: resolveSalesInvoiceReceivableAccount("12", postingAccounts),
  };
  const line = recalculateSalesInvoiceLineItem(
    createBlankSalesInvoiceLineItem({
      quantity: "1", price: "1000", vatType: "VATable", vatable: "True", vatRate: "12.00", vatInc: "False",
      discountValueType: "Percentage", discountRate: "10", ewtType: "2.00", withEwt: "True",
    }),
  );
  const entries = createSalesInvoiceAccountingEntries([line], [], context);
  const amount = (id: string, side: "debit" | "credit") => Number(entries.find((entry) => entry.id === id)?.[side] ?? 0);
  // 1,000 - 10% = 900 net; VAT 108; CWT 18 (2% of 900); expected collection 990.
  assert.equal(amount("accounts-receivable", "debit"), 990);
  assert.equal(entries.find((entry) => entry.id === "accounts-receivable")?.accountCode, "1010103002");
  assert.equal(amount("creditable-withholding-tax", "debit"), 18);
  assert.equal(amount("output-tax", "credit"), 108);
  const debit = entries.reduce((sum, entry) => sum + Number(entry.debit || 0), 0);
  const credit = entries.reduce((sum, entry) => sum + Number(entry.credit || 0), 0);
  assert.equal(Math.round(debit * 100), Math.round(credit * 100));

  // Changing the customer moves AR to the new receivable account even though an AR code was set before.
  const next = createSalesInvoiceAccountingEntries([line], entries, { ...context, accountsReceivable: resolveSalesInvoiceReceivableAccount("11", postingAccounts) });
  assert.equal(next.find((entry) => entry.id === "accounts-receivable")?.accountCode, "1010103001");
});

test("journal classification: 55,000 sales + 6,600 VAT - 1,100 CWT posts to Sales - Computers & Accessories", () => {
  // Item in an INHERIT subcategory; the options lookup gives the parent's Sales account as its effective account.
  const computerSales = { accountCode: "4010200002", accountTitle: "Sales - Computers & Accessories" };
  const ticketContext = createSalesInvoiceAccountContext({
    items: [item("GPU", "cat-components")],
    categories: [{ id: "cat-components", effectiveAccountEntries: { salesAccount: computerSales } } as never],
    discounts: [],
    outputVatOptions: [outputVat],
    cwtOptions: [
      { defaultAccountCode: "1010104008", defaultAccountTitle: "Creditable Withholding Tax", status: "ACTIVE", taxExempt: false } as TaxDefaultAccountOption,
    ],
    postingAccounts: [{ accountCode: "4010001001", accountTitle: "VAT Sales" }],
  });
  const sale = line({ itemId: "GPU", itemCode: "GPU", price: "55000.0000", vatType: "VATable", vatRate: "12.00", ewtType: "2.00", withEwt: "True" });
  const entries = createSalesInvoiceAccountingEntries([recalculateSalesInvoiceLineItem(sale)], [], {
    ...ticketContext,
    accountsReceivable: { accountCode: "1010103001", accountTitle: "Accounts Receivable - Trade" },
  });
  const posted = entries
    .filter((entry) => Number(entry.debit) > 0 || Number(entry.credit) > 0)
    .map((entry) => [entry.accountCode, entry.accountTitle, Number(entry.debit), Number(entry.credit)]);
  assert.deepEqual(posted, [
    ["1010103001", "Accounts Receivable - Trade", 60500, 0],
    ["1010104008", "Creditable Withholding Tax", 1100, 0],
    ["2010002005", "Output VAT", 0, 6600],
    ["4010200002", "Sales - Computers & Accessories", 0, 55000],
  ]);
});

test("credit and debit memo adjustments match the SI No and only posted memos change the balance", () => {
  const memo = (id: string, status: string, amount: number, referenceNo: string, entryRefNo = "") => ({
    id,
    transactionNo: `M-${id}`,
    documentDate: `2026-11-${id.padStart(2, "0")}`,
    amount,
    referenceNo,
    status,
    accountingEntries: [{ refNo: entryRefNo }],
  });
  const creditMemos = [
    memo("1", "Posted", 100, "SI-0001"),
    memo("2", "Draft", 50, "", "SI-0001"),
    memo("3", "Cancelled", 999, "SI-0001"),
    memo("4", "Posted", 70, "SI-0002"),
  ];
  const debitMemos = [memo("5", "Posted", 30, "PO-9; SI-0001")];

  const result = findSalesInvoiceMemoAdjustments("SI-0001", 1000, creditMemos, debitMemos);
  assert.deepEqual(result.rows.map((row) => row.transactionNo), ["M-1", "M-2", "M-5"]);
  assert.equal(result.postedCredit, 100);
  assert.equal(result.postedDebit, 30);
  assert.equal(result.adjustedBalance, 930);
  assert.equal(findSalesInvoiceMemoAdjustments("", 1000, creditMemos, debitMemos).rows.length, 0);
});
