import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import { createBlankServiceInvoiceLineEntry, createServiceInvoiceFormValues } from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceData";
import { createInvoiceCustomizedReportData, parseInvoiceReportAmount, type InvoiceCustomizedReportValues, type InvoiceReportAdditions } from "@gr8books/frontend/products/books/data/sales/shared/InvoiceCustomizedReportData";
import { ServiceInvoiceDetailsColumnKey } from "@gr8books/frontend/products/books/data/sales/shared/InvoiceStandardDocumentPreset";
import type { ServiceInvoiceFormValues } from "@gr8books/frontend/products/books/types/sales/service-invoice/ServiceInvoiceTypes";
import { FormatTinNumber } from "@gr8books/frontend/shared/data/tax/TaxData";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

function getPrintableEntries(values: ServiceInvoiceFormValues) {
  return values.lineEntries.filter((entry) => entry.description || entry.particulars || parseInvoiceReportAmount(entry.grossAmount));
}

/** Maps a Service Invoice form to the shared invoice Customized Reports values. */
export function createServiceInvoiceReportValues(values: ServiceInvoiceFormValues): InvoiceCustomizedReportValues {
  const lines = getPrintableEntries(values);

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
    preparedBy: values.salesAssociate || values.createdBy,
    currency: values.currency,
    lines: lines.map((entry) => ({
      itemCode: "",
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

function money(value: number) {
  return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Rough count of printed text lines in the 214px Description column, used only to size the on-screen preview. */
function estimateTextLines(text: string) {
  return text.split("\n").reduce((total, part) => total + Math.max(1, Math.ceil(part.length / 32)), 0);
}

/**
 * Bindings used only by the Service Invoice standard layout. Their names differ from the shared invoice
 * bindings, so layouts saved before them print unchanged.
 */
export function createServiceInvoiceReportAdditions(values: ServiceInvoiceFormValues, customerTin: string, company?: WorkspaceCompanyRecord): InvoiceReportAdditions {
  const entries = getPrintableEntries(values);
  const sales = { vatable: 0, zeroRated: 0, vatExempt: 0, vat: 0, discount: 0 };

  for (const entry of entries) {
    const vat = parseInvoiceReportAmount(entry.vatAmount);
    // Stored line "grossAmount" is the final line total with VAT, after discount.
    const netOfVat = parseInvoiceReportAmount(entry.grossAmount) - vat;
    sales.vat += vat;
    sales.discount += parseInvoiceReportAmount(entry.discountAmount);
    if (vat > 0) sales.vatable += netOfVat;
    else if (/zero/i.test(entry.vatType)) sales.zeroRated += netOfVat;
    else sales.vatExempt += netOfVat;
  }

  const salesNetOfVat = sales.vatable + sales.zeroRated + sales.vatExempt + sales.discount;
  const details = entries.map((entry) => [...new Set([entry.description.trim(), entry.particulars.trim()])].filter(Boolean).join("\n"));

  return {
    fields: {
      companyTelephoneLine: company?.contactNumber ? [`Telephone No: ${company.contactNumber}`, company.website].filter(Boolean).join(" | ") : company?.website || "",
      customerTin: customerTin ? FormatTinNumber(customerTin) : "",
      serviceDateFrom: formatTransactionDisplayDate(values.dateFrom) || values.dateFrom,
      serviceDateTo: formatTransactionDisplayDate(values.dateTo) || values.dateTo,
      vatableSales: money(sales.vatable),
      zeroRatedSales: money(sales.zeroRated),
      vatExemptSales: money(sales.vatExempt),
      salesNetOfVat: money(salesNetOfVat),
      salesVatInclusive: money(salesNetOfVat + sales.vat),
    },
    items: details.map((text) => ({ [ServiceInvoiceDetailsColumnKey]: text })),
    // A 30px table row holds two printed lines.
    previewRowCount: details.reduce((total, text) => total + Math.max(1, Math.ceil(estimateTextLines(text) / 2)), 0),
  };
}

/** Sample invoice shown by the Customize Report designer for the Service Invoice standard layout. */
export function createServiceInvoiceSampleReportData(company?: WorkspaceCompanyRecord) {
  const values: ServiceInvoiceFormValues = {
    ...createServiceInvoiceFormValues(),
    transactionNo: "SVI-000001",
    name: "Sample Customer",
    address: "123 Sample Street, Sample City",
    contactPerson: "Sample Contact",
    businessStyle: "Retail",
    terms: "Net 30",
    remarks: "Sample remarks",
    createdBy: "Sample Preparer",
    dateFrom: "2026-01-01",
    dateTo: "2026-01-31",
    netAmount: "11200.00",
    vatAmount: "1200.00",
    ewtAmount: "200.00",
    grossAmount: "11200.00",
    lineEntries: [createBlankServiceInvoiceLineEntry({
      description: "Sample Service",
      particulars: "Sample particulars",
      quantity: "1.00",
      amount: "11200.00",
      netAmount: "11200.00",
      vatAmount: "1200.00",
      netOfVatAmount: "10000.00",
      grossAmount: "11200.00",
      vatInclusive: "True",
    })],
  };

  return createInvoiceCustomizedReportData(
    createServiceInvoiceReportValues(values),
    "SERVICE INVOICE",
    company,
    createServiceInvoiceReportAdditions(values, "000000000000", company),
  );
}
