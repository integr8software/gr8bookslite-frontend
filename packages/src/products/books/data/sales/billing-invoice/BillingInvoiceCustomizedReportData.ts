import { parseInvoiceReportAmount, type InvoiceCustomizedReportValues } from "@gr8books/frontend/products/books/data/sales/shared/InvoiceCustomizedReportData";
import type { BillingInvoiceFormValues } from "@gr8books/frontend/products/books/types/sales/billing-invoice/BillingInvoiceTypes";

/** Maps a Billing Invoice form to the shared invoice Customized Reports values. */
export function createBillingInvoiceReportValues(values: BillingInvoiceFormValues): InvoiceCustomizedReportValues {
  const lines = values.lineEntries.filter((entry) => entry.description || entry.particulars || parseInvoiceReportAmount(entry.grossAmount));

  return {
    documentNo: values.invoiceNo || values.transactionNo,
    documentDate: values.documentDate,
    dueDate: values.dueDate,
    status: values.status,
    customerCode: values.code,
    customerName: values.name || values.billToName,
    customerAddress: values.address,
    contactPerson: values.contactPerson,
    businessStyle: values.businessStyle,
    terms: values.terms,
    referenceNo: values.referenceNo,
    remarks: values.remarks,
    preparedBy: values.salesAssociate,
    currency: values.currency,
    lines: lines.map((entry) => ({
      itemCode: entry.itemNo,
      description: entry.description || entry.particulars,
      uom: "",
      quantity: parseInvoiceReportAmount(entry.quantity),
      unitPrice: parseInvoiceReportAmount(entry.amount),
      discountAmount: parseInvoiceReportAmount(entry.discountAmount),
      vatAmount: parseInvoiceReportAmount(entry.vatAmount),
      // Stored line "netAmount" is quantity x price; "grossAmount" is the final line total with VAT.
      amount: parseInvoiceReportAmount(entry.netAmount),
    })),
    // Header "netAmount" sums quantity x price; header "grossAmount" is the invoice total with VAT.
    grossAmount: parseInvoiceReportAmount(values.netAmount),
    discountAmount: parseInvoiceReportAmount(values.discountAmount),
    netOfVatAmount: lines.reduce((total, entry) => total + parseInvoiceReportAmount(entry.netOfVatAmount), 0),
    vatAmount: parseInvoiceReportAmount(values.vatAmount),
    ewtAmount: parseInvoiceReportAmount(values.ewtAmount),
    totalAmount: Math.max(parseInvoiceReportAmount(values.grossAmount) - parseInvoiceReportAmount(values.ewtAmount), 0),
  };
}
