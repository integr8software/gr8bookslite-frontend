import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type { SalesInvoiceLineItem, SalesInvoiceTotals } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";

export type SalesInvoiceItemAmounts = {
  discountAmount: number;
  ewtAmount: number;
  grossAfterDiscount: number;
  grossAmount: number;
  lineTotal: number;
  netAmount: number;
  netOfVatAmount: number;
  vatAmount: number;
};

export function getSalesInvoiceItemAmounts(item: SalesInvoiceLineItem): SalesInvoiceItemAmounts {
  const price = Math.max(parseMoneyNumberInput(item.price), 0);
  const quantity = Math.max(parseMoneyNumberInput(item.quantity), 0);
  const grossAmount = roundSalesInvoiceMoney(price * quantity);
  const discountAmount = roundSalesInvoiceMoney(Math.min(Math.max(parseMoneyNumberInput(item.discount), 0), grossAmount));
  const grossAfterDiscount = roundSalesInvoiceMoney(Math.max(grossAmount - discountAmount, 0));
  const isVatable = String(item.vatable).toLowerCase() === "true" || item.vatType === "VATable";
  const isVatInclusive = isVatable && String(item.vatInc).toLowerCase() === "true";
  const vatAmount = roundSalesInvoiceMoney(
    !isVatable ? 0 : isVatInclusive ? (grossAfterDiscount / 1.12) * 0.12 : grossAfterDiscount * 0.12,
  );
  const netOfVatAmount = roundSalesInvoiceMoney(isVatInclusive ? Math.max(grossAfterDiscount - vatAmount, 0) : grossAfterDiscount);
  const lineTotal = roundSalesInvoiceMoney(isVatable && !isVatInclusive ? grossAfterDiscount + vatAmount : grossAfterDiscount);
  const withEwt = String(item.withEwt).toLowerCase() === "true";
  const ewtRate = Math.max(parseMoneyNumberInput(item.ewtType), 0);
  const storedEwtAmount = Math.max(parseMoneyNumberInput(item.ewtAmount), 0);
  const ewtAmount = roundSalesInvoiceMoney(withEwt && ewtRate > 0 ? netOfVatAmount * (ewtRate / 100) : storedEwtAmount);

  return {
    discountAmount,
    ewtAmount,
    grossAfterDiscount,
    grossAmount,
    lineTotal,
    netAmount: roundSalesInvoiceMoney(Math.max(lineTotal - ewtAmount, 0)),
    netOfVatAmount,
    vatAmount,
  };
}

export function recalculateSalesInvoiceLineItem(item: SalesInvoiceLineItem): SalesInvoiceLineItem {
  const amounts = getSalesInvoiceItemAmounts(item);

  return {
    ...item,
    amountDue: amounts.netAmount.toFixed(2),
    discount: amounts.discountAmount.toFixed(2),
    ewtAmount: amounts.ewtAmount.toFixed(2),
    totalSales: amounts.grossAmount.toFixed(2),
    vatAmount: amounts.vatAmount.toFixed(2),
  };
}

export function calculateSalesInvoiceTotals(lineItems: SalesInvoiceLineItem[]): SalesInvoiceTotals {
  const totals = lineItems.reduce(
    (summary, item) => {
      const amounts = getSalesInvoiceItemAmounts(item);

      return {
        discount: summary.discount + amounts.discountAmount,
        ewtAmount: summary.ewtAmount + amounts.ewtAmount,
        grossAmount: summary.grossAmount + amounts.grossAmount,
        lineTotal: summary.lineTotal + amounts.lineTotal,
        netAmount: summary.netAmount + amounts.netAmount,
        netOfVatAmount: summary.netOfVatAmount + amounts.netOfVatAmount,
        vatAmount: summary.vatAmount + amounts.vatAmount,
      };
    },
    {
      discount: 0,
      ewtAmount: 0,
      grossAmount: 0,
      lineTotal: 0,
      netAmount: 0,
      netOfVatAmount: 0,
      vatAmount: 0,
    },
  );

  return {
    discount: roundSalesInvoiceMoney(totals.discount),
    ewtAmount: roundSalesInvoiceMoney(totals.ewtAmount),
    grossAmount: roundSalesInvoiceMoney(totals.grossAmount),
    lineTotal: roundSalesInvoiceMoney(totals.lineTotal),
    netAmount: roundSalesInvoiceMoney(totals.netAmount),
    netOfVatAmount: roundSalesInvoiceMoney(totals.netOfVatAmount),
    vatAmount: roundSalesInvoiceMoney(totals.vatAmount),
  };
}

export function salesInvoiceLineHasData(item: SalesInvoiceLineItem) {
  return (
    item.amountDue.trim() !== "" ||
    item.barcode.trim() !== "" ||
    item.discount.trim() !== "" ||
    item.ewtAmount.trim() !== "" ||
    item.itemCode.trim() !== "" ||
    item.name.trim() !== "" ||
    item.price.trim() !== "" ||
    item.quantity.trim() !== "" ||
    item.refNo.trim() !== "" ||
    item.resCenter.trim() !== "" ||
    item.returnQuantity.trim() !== "" ||
    item.totalSales.trim() !== "" ||
    item.uom.trim() !== "" ||
    item.vatAmount.trim() !== ""
  );
}

export function salesInvoiceLineIsComplete(item: SalesInvoiceLineItem) {
  return item.name.trim() !== "" && parseMoneyNumberInput(item.quantity) > 0 && parseMoneyNumberInput(item.price) > 0;
}

function roundSalesInvoiceMoney(amount: number) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}
