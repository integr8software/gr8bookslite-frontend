import assert from "node:assert/strict";
import test from "node:test";
import { createBlankSalesInvoiceLineItem } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";
import { isOfficialSalesInvoiceNumber } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceStatusData";
import {
  validateSalesInvoiceAccountEntries,
  validateSalesInvoiceDiscounts,
  validateSalesInvoiceVoidReason,
  validateSalesInvoiceReceiptQuantities,
} from "@gr8books/frontend/products/books/validations/sales/sales-invoice/SalesInvoiceValidation";

test("blocks a QTY above the Unserved DR Qty", () => {
  const balances = { line: { drQty: 10, unservedQty: 6 } };
  const line = (quantity: string) => createBlankSalesInvoiceLineItem({ id: "line", name: "Item A", quantity });

  assert.equal(validateSalesInvoiceReceiptQuantities([line("6")], balances).isValid, true);
  assert.deepEqual(validateSalesInvoiceReceiptQuantities([line("7")], balances), {
    isValid: false,
    message: "QTY for Item A exceeds the Unserved DR Qty (6).",
  });
  // Lines not copied from a Delivery Receipt are not limited.
  assert.equal(validateSalesInvoiceReceiptQuantities([createBlankSalesInvoiceLineItem({ quantity: "99" })], balances).isValid, true);
});

test("line discount controls: max percent and manual discounts", () => {
  const line = (overrides: Parameters<typeof createBlankSalesInvoiceLineItem>[0]) =>
    createBlankSalesInvoiceLineItem({ id: "l1", name: "Item A", quantity: "1", price: "1000", ...overrides });

  assert.deepEqual(validateSalesInvoiceDiscounts([line({ discount: "200" })], { allowManual: true, maxPercent: 15 }), {
    isValid: false,
    message: "Discount on Item A exceeds the maximum line discount of 15%.",
  });
  assert.equal(validateSalesInvoiceDiscounts([line({ discount: "150" })], { allowManual: true, maxPercent: 15 }).isValid, true);
  assert.deepEqual(validateSalesInvoiceDiscounts([line({ discount: "100" })], { allowManual: false, maxPercent: 0 }), {
    isValid: false,
    message: "Item A has a manual discount; choose a discount from Discount Maintenance.",
  });
  assert.equal(validateSalesInvoiceDiscounts([line({ discount: "100", discountMaintenanceId: "7" })], { allowManual: false, maxPercent: 0 }).isValid, true);
  assert.equal(validateSalesInvoiceDiscounts([line({ discount: "100", sourceDeliveryReceiptLineId: "dr-1" })], { allowManual: false, maxPercent: 0 }).isValid, true);
  // Unchanged from the saved invoice: accepted.
  assert.equal(validateSalesInvoiceDiscounts([line({ discount: "300" })], { allowManual: false, maxPercent: 15 }, [line({ discount: "300" })]).isValid, true);
});

test("SI numbering: official numbers and void reason", () => {
  assert.equal(isOfficialSalesInvoiceNumber("SI000001"), true);
  assert.equal(isOfficialSalesInvoiceNumber("SI-TMP-000003"), false);
  assert.equal(isOfficialSalesInvoiceNumber(""), false);
  assert.equal(validateSalesInvoiceVoidReason("Wrong customer"), null);
  assert.equal(validateSalesInvoiceVoidReason("  x "), "Enter the reason for voiding this Sales Invoice (at least 3 characters).");
  assert.equal(validateSalesInvoiceVoidReason("a".repeat(501)), "Reason must be 500 characters or fewer.");
});

test("accounting entries must exist, have account codes and balance before posting", () => {
  const entry = (accountCode: string, debit: string, credit: string) => ({ id: accountCode || "x", accountCode, accountTitle: "A", debit, credit });
  const lines = [createBlankSalesInvoiceLineItem({ quantity: "1", price: "1000" })];
  assert.equal(validateSalesInvoiceAccountEntries([entry("1010103001", "1120.00", "0"), entry("4010001001", "0", "1,120.00")], lines).isValid, true);
  assert.deepEqual(validateSalesInvoiceAccountEntries([entry("1010103001", "1120.00", "0"), entry("4010001001", "0", "1000.00")], lines), {
    isValid: false,
    message: "Accounting entries are not balanced: debit 1120.00, credit 1000.00.",
  });
  assert.equal(
    validateSalesInvoiceAccountEntries([entry("", "1120.00", "0"), entry("4010001001", "0", "1120.00")], lines).message,
    "Select an account code for every accounting entry with an amount.",
  );
  assert.equal(validateSalesInvoiceAccountEntries([], lines).message, "Add the accounting entries before posting the Sales Invoice.");
});
