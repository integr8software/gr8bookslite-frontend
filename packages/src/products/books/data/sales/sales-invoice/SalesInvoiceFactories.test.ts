import assert from "node:assert/strict";
import test from "node:test";
import {
  createBlankSalesInvoiceLineItem,
  createSalesInvoiceAccountContext,
  createSalesInvoiceAccountingEntries,
} from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";
import { ItemInitialFormValues, createItemRecord } from "@gr8books/frontend/products/books/data/item-management/items/ItemManagementData";
import type { ItemCategoryTableRowData, ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { Discount } from "@gr8books/frontend/products/books/types/financial-maintenance/discount-maintenance/DiscountMaintenanceTypes";
import type { TaxDefaultAccountOption } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { SalesInvoiceAccountEntry, SalesInvoiceLineItem } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";

function line(overrides: Partial<SalesInvoiceLineItem>) {
  return createBlankSalesInvoiceLineItem({ quantity: "1", price: "1000.0000", vatable: "True", vatInc: "False", ...overrides });
}

function item(id: string, primaryCategory: string): ItemRecord {
  return { ...createItemRecord({ ...ItemInitialFormValues, name: id }), id, code: id, primaryCategory };
}

function category(id: string, accountCode: string, accountTitle: string) {
  return {
    id,
    record: { id, name: id, effectiveAccountEntries: { salesAccount: { accountCode, accountTitle } } },
  } as unknown as ItemCategoryTableRowData;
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
