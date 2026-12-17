import { calculateSalesInvoiceTotals, getSalesInvoiceItemAmounts } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceData";
import { parseInvoiceReportAmount, type InvoiceCustomizedReportValues } from "@gr8books/frontend/products/books/data/sales/shared/InvoiceCustomizedReportData";
import type { SalesInvoiceFormValues } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";

/** Maps a Sales Invoice form to the shared invoice Customized Reports values. */
export function createSalesInvoiceReportValues(values: SalesInvoiceFormValues): InvoiceCustomizedReportValues {
  const totals = calculateSalesInvoiceTotals(values.lineItems);

  return {
    documentNo: values.invoiceNo || values.transNo,
    documentDate: values.documentDate,
    dueDate: values.dueDate,
    status: values.status,
    customerCode: values.vceCode || values.billToCode,
    customerName: values.vceName || values.billToName,
    customerAddress: values.address,
    contactPerson: values.contactPerson,
    businessStyle: "",
    terms: values.terms,
    referenceNo: values.poNo || values.referenceNo,
    remarks: values.remarks,
    preparedBy: values.salesPersonnel,
    currency: values.currency,
    lines: values.lineItems
      .filter((item) => item.itemCode || item.name)
      .map((item) => {
        const amounts = getSalesInvoiceItemAmounts(item);
        return {
          itemCode: item.itemCode,
          description: item.name,
          uom: item.uom,
          quantity: parseInvoiceReportAmount(item.quantity),
          unitPrice: parseInvoiceReportAmount(item.price),
          discountAmount: amounts.discountAmount,
          vatAmount: amounts.vatAmount,
          amount: amounts.grossAmount,
        };
      }),
    grossAmount: totals.grossAmount,
    discountAmount: totals.discount,
    netOfVatAmount: totals.netOfVatAmount,
    vatAmount: totals.vatAmount,
    ewtAmount: totals.ewtAmount,
    totalAmount: totals.netAmount,
  };
}
