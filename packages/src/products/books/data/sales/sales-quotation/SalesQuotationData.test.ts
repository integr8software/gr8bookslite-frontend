import assert from "node:assert/strict";
import test from "node:test";
import {
  emptySalesQuotationItem,
  getSalesQuotationItemDiscountAmount,
  getSalesQuotationItemGrossAmount,
  getSalesQuotationItemGrossOfVat,
  getSalesQuotationItemNetOfVatAmount,
  getSalesQuotationItemVatAmount,
  getSalesQuotationTotals,
  recalculateSalesQuotationItem,
} from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import type { SalesQuotationItem } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";
import { mergeSalesQuotationImportedItems } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationImportData";

function line(overrides: Partial<SalesQuotationItem>): SalesQuotationItem {
  return { ...emptySalesQuotationItem, id: "line-1", quantity: 10, itemPrice: 1000, vatable: "True", ...overrides };
}

test("quotation import fills a trailing row missing its item code or name", () => {
  const complete = line({ id: "complete", itemCode: "A", itemName: "Item A" });
  const imported = [line({ id: "import-1", itemCode: "B", itemName: "Item B" }), line({ id: "import-2", itemCode: "C", itemName: "Item C" })];

  for (const blank of [line({ id: "blank", itemCode: "", itemName: "" }), line({ id: "code-only", itemCode: "A", itemName: "" }), line({ id: "name-only", itemCode: "", itemName: "Item A" })]) {
    assert.deepEqual(mergeSalesQuotationImportedItems([complete, blank], imported), [complete, ...imported]);
  }
  assert.deepEqual(mergeSalesQuotationImportedItems([complete], imported), [complete, ...imported]);
});

test("VAT-exclusive line: discount deducted once, TOTAL AMT = NET AMT + VAT", () => {
  const totals = getSalesQuotationTotals({ items: [line({ vatInclusive: "False", discountValueType: "Percentage", discountPercent: 10 })] });

  assert.equal(totals.grossAmount, 10000);
  assert.equal(totals.discountAmount, 1000);
  assert.equal(totals.netOfVatAmount, 9000);
  assert.equal(totals.vatAmount, 1080);
  assert.equal(totals.totalAmount, 10080);
});

test("VAT-inclusive line: VAT is not added twice, TOTAL AMT = DISCT AMT - LESS DISCR", () => {
  const totals = getSalesQuotationTotals({ items: [line({ vatInclusive: "True", discountValueType: "Percentage", discountPercent: 10 })] });

  assert.equal(totals.grossAmount, 10000);
  assert.equal(totals.discountAmount, 1000);
  assert.equal(totals.totalAmount, 9000);
  assert.equal(Math.round((totals.netOfVatAmount + totals.vatAmount) * 100) / 100, 9000);
});

test("Fixed discount appears once in TOTAL AMT and CWT is not deducted", () => {
  const totals = getSalesQuotationTotals({ items: [line({ vatInclusive: "False", discountValueType: "Fixed", discountAmount: 500, ewtRate: 2 })] });

  assert.equal(totals.discountAmount, 500);
  assert.equal(totals.netOfVatAmount, 9500);
  assert.equal(totals.vatAmount, 1140);
  assert.equal(totals.totalAmount, 10640);
});

const cents = (amount: number) => Math.round(amount * 100) / 100;

function assertSummaryReconciles(items: SalesQuotationItem[]) {
  const totals = getSalesQuotationTotals({ items });
  const allVatExclusive = items.every((item) => item.vatInclusive !== "True");

  if (allVatExclusive) assert.equal(cents(totals.grossAmount - totals.discountAmount), totals.netOfVatAmount, "DISCT AMT - LESS DISCR = NET AMT");
  assert.equal(cents(totals.netOfVatAmount + totals.vatAmount), totals.totalAmount, "NET AMT + VAT = TOTAL AMT");
  assert.equal(cents(items.reduce((sum, item) => sum + getSalesQuotationItemGrossAmount(item), 0)), totals.totalAmount, "grid TOTAL AMT column sum = TOTAL AMT");

  for (const item of items) {
    const amount = getSalesQuotationItemGrossOfVat(item);
    const discount = getSalesQuotationItemDiscountAmount(item);
    const net = getSalesQuotationItemNetOfVatAmount(item);
    const vat = getSalesQuotationItemVatAmount(item);
    for (const value of [amount, discount, net, vat]) assert.equal(cents(value), value, "line amounts are whole centavos");
    if (item.vatInclusive !== "True") assert.equal(cents(amount - discount), net, "line DISCT - DISCR = line NET");
    assert.equal(cents(net + vat), getSalesQuotationItemGrossAmount(item), "line NET + VAT = line TOTAL");
  }
}

test("Rounding: shown DISCT AMT - LESS DISCR matches NET AMT on known failing quotation", () => {
  assertSummaryReconciles([
    recalculateSalesQuotationItem(line({ id: "a", quantity: 6, itemPrice: 35.058, discountValueType: "Percentage", discountPercent: 8.3 })),
    recalculateSalesQuotationItem(line({ id: "b", quantity: 4, itemPrice: 79.471, discountValueType: "Percentage", discountPercent: 21.9 })),
  ]);
  assertSummaryReconciles([
    recalculateSalesQuotationItem(line({ id: "c", quantity: 4, itemPrice: 70.789, discountValueType: "Percentage", discountPercent: 17.5 })),
  ]);
});

test("Rounding: random quotations always reconcile to the centavo", () => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let quotation = 0; quotation < 500; quotation++) {
    const items = Array.from({ length: 1 + Math.floor(random() * 6) }, (_, index) => {
      const isFixed = random() < 0.3;
      const vatMode = random();
      return recalculateSalesQuotationItem(line({
        id: `q${quotation}-${index}`,
        quantity: 1 + Math.floor(random() * 9),
        itemPrice: Math.round(random() * 99999) / 1000,
        vatable: vatMode < 0.15 ? "False" : "True",
        vatInclusive: vatMode > 0.6 ? "True" : "False",
        discountValueType: isFixed ? "Fixed" : "Percentage",
        discountPercent: isFixed ? 0 : Math.round(random() * 250) / 10,
        discountAmount: isFixed ? Math.round(random() * 5000) / 100 : 0,
      }));
    });
    assertSummaryReconciles(items);
  }
});
