import type {
  OcrDocumentCategory,
  OcrMaintenanceTableColumnKey,
  OcrReviewPolicy,
  OcrSupportedModuleOption,
} from "@gr8books/frontend/products/books/types/system-administration/ocr-maintenance/OcrMaintenanceTypes";

export const OcrMaintenanceHref = "/books/system-administration/ocr-maintenance";
export const OcrMaintenancePaginationStorageKey = "system-administration.ocr-maintenance";

export const OcrCategories: readonly OcrDocumentCategory[] = [
  "Accounts Payable",
  "Inventory",
  "Cash Management",
  "Purchasing",
  "Sales",
] as const;

export const OcrCategoryFilterOptions = [
  "All Categories",
  "Accounts Payable",
  "Inventory",
  "Cash Management",
  "Purchasing",
  "Sales",
] as const;

export const OcrStatusFilterOptions = [
  "All",
  "Active",
  "Inactive",
] as const;

export const OcrEngineFilterOptions = [
  "All",
  "Enabled",
  "Disabled",
] as const;

export const OcrReviewPolicyOptions: readonly OcrReviewPolicy[] = [
  "Always Require Review",
  "Review Low-Confidence Fields",
  "Standard Review",
] as const;

export const OcrTableColumns: Array<{
  key: OcrMaintenanceTableColumnKey;
  label: string;
  className?: string;
}> = [
  { key: "moduleName", label: "Module & Document", className: "w-[22rem]" },
  { key: "category", label: "Category", className: "w-[12rem]" },
  { key: "reviewPolicy", label: "Review Policy", className: "w-[15rem]" },
  { key: "defaultConfidenceThreshold", label: "Confidence", className: "w-[12rem] text-center" },
  { key: "configuredFields", label: "Fields", className: "w-[11rem] text-center" },
  { key: "status", label: "Status", className: "w-[9rem] text-center" },
  { key: "updatedAt", label: "Last Updated", className: "w-[12rem]" },
  { key: "actions", label: "Actions", className: "w-[8rem] text-center" },
];

export const SupportedOcrModules: readonly OcrSupportedModuleOption[] = [
  {
    moduleCode: "APV",
    moduleName: "Accounts Payable Voucher",
    defaultDocumentType: "Supplier Invoice / Billing Statement",
    category: "Accounts Payable",
    defaultFieldRules: [
      { id: "apv-1", fieldKey: "supplierName", label: "Supplier Name", dataType: "text", extractionEnabled: true, required: true, confidenceThreshold: 90, autoFill: true },
      { id: "apv-2", fieldKey: "tin", label: "Tax Identification Number (TIN)", dataType: "tin", extractionEnabled: true, required: true, confidenceThreshold: 95, autoFill: true },
      { id: "apv-3", fieldKey: "invoiceNumber", label: "Supplier Invoice Number", dataType: "text", extractionEnabled: true, required: true, confidenceThreshold: 95, autoFill: true },
      { id: "apv-4", fieldKey: "invoiceDate", label: "Invoice Date", dataType: "date", extractionEnabled: true, required: true, confidenceThreshold: 90, autoFill: true },
      { id: "apv-5", fieldKey: "subtotal", label: "Subtotal Amount", dataType: "currency", extractionEnabled: true, required: true, confidenceThreshold: 95, autoFill: true },
      { id: "apv-6", fieldKey: "vatAmount", label: "VAT Amount", dataType: "currency", extractionEnabled: true, required: true, confidenceThreshold: 98, autoFill: true },
      { id: "apv-7", fieldKey: "discount", label: "Discount", dataType: "currency", extractionEnabled: true, required: false, confidenceThreshold: 85, autoFill: true },
      { id: "apv-8", fieldKey: "totalAmount", label: "Total Amount", dataType: "currency", extractionEnabled: true, required: true, confidenceThreshold: 98, autoFill: true },
      { id: "apv-9", fieldKey: "lineItems", label: "Line Items (Table)", dataType: "table", extractionEnabled: true, required: true, confidenceThreshold: 90, autoFill: true },
      { id: "apv-10", fieldKey: "remarks", label: "Remarks / Notes", dataType: "text", extractionEnabled: false, required: false, confidenceThreshold: 75, autoFill: false },
    ],
  },
  {
    moduleCode: "GR",
    moduleName: "Goods Receipt",
    defaultDocumentType: "Delivery Receipt / Packing Slip",
    category: "Inventory",
    defaultFieldRules: [
      { id: "gr-1", fieldKey: "supplierName", label: "Supplier / Vendor Name", dataType: "text", extractionEnabled: true, required: true, confidenceThreshold: 85, autoFill: true },
      { id: "gr-2", fieldKey: "drNumber", label: "Delivery Receipt (DR) Number", dataType: "text", extractionEnabled: true, required: true, confidenceThreshold: 90, autoFill: true },
      { id: "gr-3", fieldKey: "deliveryDate", label: "Delivery Date", dataType: "date", extractionEnabled: true, required: true, confidenceThreshold: 85, autoFill: true },
      { id: "gr-4", fieldKey: "poNumber", label: "Purchase Order (PO) Reference", dataType: "text", extractionEnabled: true, required: false, confidenceThreshold: 85, autoFill: true },
      { id: "gr-5", fieldKey: "lineItems", label: "Item Details & Quantities", dataType: "table", extractionEnabled: true, required: true, confidenceThreshold: 90, autoFill: true },
      { id: "gr-6", fieldKey: "receivedBy", label: "Received By / Signee", dataType: "text", extractionEnabled: true, required: false, confidenceThreshold: 80, autoFill: true },
    ],
  },
  {
    moduleCode: "CV",
    moduleName: "Cash Voucher",
    defaultDocumentType: "Official Receipt / Expense Invoice / Payment Slip",
    category: "Cash Management",
    defaultFieldRules: [
      { id: "cv-1", fieldKey: "merchantName", label: "Merchant / Payee Name", dataType: "text", extractionEnabled: true, required: true, confidenceThreshold: 85, autoFill: true },
      { id: "cv-2", fieldKey: "tin", label: "Payee TIN", dataType: "tin", extractionEnabled: true, required: false, confidenceThreshold: 90, autoFill: true },
      { id: "cv-3", fieldKey: "receiptNumber", label: "Receipt / Reference Number", dataType: "text", extractionEnabled: true, required: true, confidenceThreshold: 85, autoFill: true },
      { id: "cv-4", fieldKey: "receiptDate", label: "Receipt Date", dataType: "date", extractionEnabled: true, required: true, confidenceThreshold: 85, autoFill: true },
      { id: "cv-5", fieldKey: "totalAmount", label: "Total Amount Paid", dataType: "currency", extractionEnabled: true, required: true, confidenceThreshold: 95, autoFill: true },
      { id: "cv-6", fieldKey: "description", label: "Expense Description / Particulars", dataType: "text", extractionEnabled: true, required: false, confidenceThreshold: 75, autoFill: true },
      { id: "cv-7", fieldKey: "lineItems", label: "Expense Line Items", dataType: "table", extractionEnabled: true, required: false, confidenceThreshold: 85, autoFill: true },
    ],
  },
  {
    moduleCode: "PCV",
    moduleName: "Petty Cash Voucher",
    defaultDocumentType: "Receipt / Cash Register Slip",
    category: "Cash Management",
    defaultFieldRules: [
      { id: "pcv-1", fieldKey: "merchantName", label: "Merchant / Vendor Name", dataType: "text", extractionEnabled: true, required: true, confidenceThreshold: 85, autoFill: true },
      { id: "pcv-2", fieldKey: "tin", label: "Merchant TIN", dataType: "tin", extractionEnabled: true, required: false, confidenceThreshold: 90, autoFill: true },
      { id: "pcv-3", fieldKey: "receiptNumber", label: "Receipt / OR Number", dataType: "text", extractionEnabled: true, required: true, confidenceThreshold: 85, autoFill: true },
      { id: "pcv-4", fieldKey: "receiptDate", label: "Receipt Date", dataType: "date", extractionEnabled: true, required: true, confidenceThreshold: 85, autoFill: true },
      { id: "pcv-5", fieldKey: "totalAmount", label: "Total Amount Paid", dataType: "currency", extractionEnabled: true, required: true, confidenceThreshold: 95, autoFill: true },
      { id: "pcv-6", fieldKey: "description", label: "Expense Description", dataType: "text", extractionEnabled: true, required: false, confidenceThreshold: 75, autoFill: true },
    ],
  },
  {
    // Scan-and-store only: matches the backend PRCS default; nothing is auto-filled into the count sheet.
    moduleCode: "PRCS",
    moduleName: "PCF/RF Count Sheet",
    defaultDocumentType: "Cash Count Sheet",
    category: "Cash Management",
    defaultFieldRules: [
      { id: "prcs-1", fieldKey: "documentDate", label: "Date of Count", dataType: "date", extractionEnabled: true, required: false, confidenceThreshold: 85, autoFill: false },
      { id: "prcs-2", fieldKey: "totalAmount", label: "Total Cash Counted", dataType: "currency", extractionEnabled: true, required: false, confidenceThreshold: 90, autoFill: false },
    ],
  },
  {
    moduleCode: "RFP",
    moduleName: "Request for Payment",
    defaultDocumentType: "Billing Statement / Supplier Invoice",
    category: "Cash Management",
    defaultFieldRules: [
      { id: "rfp-1", fieldKey: "payeeName", label: "Payee Name", dataType: "text", extractionEnabled: true, required: true, confidenceThreshold: 90, autoFill: true },
      { id: "rfp-2", fieldKey: "tin", label: "Payee TIN", dataType: "tin", extractionEnabled: true, required: false, confidenceThreshold: 90, autoFill: true },
      { id: "rfp-3", fieldKey: "statementNumber", label: "Billing Statement / Invoice Ref", dataType: "text", extractionEnabled: true, required: true, confidenceThreshold: 90, autoFill: true },
      { id: "rfp-4", fieldKey: "statementDate", label: "Statement Date", dataType: "date", extractionEnabled: true, required: true, confidenceThreshold: 85, autoFill: true },
      { id: "rfp-5", fieldKey: "dueDate", label: "Payment Due Date", dataType: "date", extractionEnabled: true, required: false, confidenceThreshold: 85, autoFill: true },
      { id: "rfp-6", fieldKey: "amountDue", label: "Total Amount Due", dataType: "currency", extractionEnabled: true, required: true, confidenceThreshold: 95, autoFill: true },
      { id: "rfp-7", fieldKey: "particulars", label: "Payment Particulars", dataType: "text", extractionEnabled: true, required: false, confidenceThreshold: 75, autoFill: true },
    ],
  },
  {
    moduleCode: "OR",
    moduleName: "Official Receipt",
    defaultDocumentType: "Official Receipt / Collection Receipt",
    category: "Cash Management",
    defaultFieldRules: [
      { id: "or-1", fieldKey: "payorName", label: "Payor / Customer Name", dataType: "text", extractionEnabled: true, required: true, confidenceThreshold: 90, autoFill: true },
      { id: "or-2", fieldKey: "tin", label: "Payor TIN", dataType: "tin", extractionEnabled: true, required: false, confidenceThreshold: 90, autoFill: true },
      { id: "or-3", fieldKey: "orNumber", label: "Official Receipt Number", dataType: "text", extractionEnabled: true, required: true, confidenceThreshold: 95, autoFill: true },
      { id: "or-4", fieldKey: "receiptDate", label: "Receipt Date", dataType: "date", extractionEnabled: true, required: true, confidenceThreshold: 90, autoFill: true },
      { id: "or-5", fieldKey: "amountPaid", label: "Amount Paid", dataType: "currency", extractionEnabled: true, required: true, confidenceThreshold: 98, autoFill: true },
      { id: "or-6", fieldKey: "paymentMode", label: "Payment Mode (Cash/Cheque)", dataType: "text", extractionEnabled: true, required: false, confidenceThreshold: 80, autoFill: true },
    ],
  },
  {
    moduleCode: "SI",
    moduleName: "Sales Invoice",
    defaultDocumentType: "Signed Customer Invoice / Order",
    category: "Sales",
    defaultFieldRules: [
      { id: "si-1", fieldKey: "customerName", label: "Customer Name", dataType: "text", extractionEnabled: true, required: true, confidenceThreshold: 90, autoFill: true },
      { id: "si-2", fieldKey: "tin", label: "Customer TIN", dataType: "tin", extractionEnabled: true, required: true, confidenceThreshold: 95, autoFill: true },
      { id: "si-3", fieldKey: "invoiceNumber", label: "Sales Invoice Number", dataType: "text", extractionEnabled: true, required: true, confidenceThreshold: 95, autoFill: true },
      { id: "si-4", fieldKey: "invoiceDate", label: "Invoice Date", dataType: "date", extractionEnabled: true, required: true, confidenceThreshold: 90, autoFill: true },
      { id: "si-5", fieldKey: "totalAmount", label: "Total Amount", dataType: "currency", extractionEnabled: true, required: true, confidenceThreshold: 98, autoFill: true },
      { id: "si-6", fieldKey: "lineItems", label: "Line Items", dataType: "table", extractionEnabled: true, required: true, confidenceThreshold: 90, autoFill: true },
    ],
  },
  {
    moduleCode: "PR",
    moduleName: "Purchase Request",
    defaultDocumentType: "Material Requisition / Price Quotation",
    category: "Purchasing",
    defaultFieldRules: [
      { id: "pr-1", fieldKey: "supplierName", label: "Suggested Supplier / Vendor", dataType: "text", extractionEnabled: true, required: false, confidenceThreshold: 85, autoFill: true },
      { id: "pr-2", fieldKey: "tin", label: "Supplier TIN", dataType: "tin", extractionEnabled: true, required: false, confidenceThreshold: 90, autoFill: true },
      { id: "pr-3", fieldKey: "prDate", label: "Request / Quotation Date", dataType: "date", extractionEnabled: true, required: true, confidenceThreshold: 85, autoFill: true },
      { id: "pr-4", fieldKey: "totalAmount", label: "Estimated Amount", dataType: "currency", extractionEnabled: true, required: false, confidenceThreshold: 90, autoFill: true },
      { id: "pr-5", fieldKey: "lineItems", label: "Requested Line Items", dataType: "table", extractionEnabled: true, required: true, confidenceThreshold: 85, autoFill: true },
      { id: "pr-6", fieldKey: "remarks", label: "Remarks / Notes", dataType: "text", extractionEnabled: true, required: false, confidenceThreshold: 75, autoFill: true },
    ],
  },
  {
    moduleCode: "PO",
    moduleName: "Purchase Order",
    defaultDocumentType: "Vendor Quotation / Proforma Invoice",
    category: "Purchasing",
    defaultFieldRules: [
      { id: "po-1", fieldKey: "vendorName", label: "Vendor Name", dataType: "text", extractionEnabled: true, required: true, confidenceThreshold: 90, autoFill: true },
      { id: "po-2", fieldKey: "quotationNumber", label: "Quotation / Proforma Ref", dataType: "text", extractionEnabled: true, required: true, confidenceThreshold: 90, autoFill: true },
      { id: "po-3", fieldKey: "date", label: "Quotation Date", dataType: "date", extractionEnabled: true, required: true, confidenceThreshold: 85, autoFill: true },
      { id: "po-4", fieldKey: "totalAmount", label: "Quotation Amount", dataType: "currency", extractionEnabled: true, required: true, confidenceThreshold: 95, autoFill: true },
      { id: "po-5", fieldKey: "lineItems", label: "Quoted Line Items", dataType: "table", extractionEnabled: true, required: true, confidenceThreshold: 85, autoFill: true },
    ],
  },
] as const;
