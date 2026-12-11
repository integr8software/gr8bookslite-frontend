export const TransactionUploaderHref = "/books/others/transaction-uploader";
export const TransactionUploaderAddHref = `${TransactionUploaderHref}/add`;
export const getTransactionUploaderViewHref = (id: string) => `${TransactionUploaderHref}/view/${id}`;

// Each entry is a verified POST /api/v1/<path> create controller. Module-specific DTOs
// and permissions remain authoritative; this module never writes journal tables itself.
export const TransactionUploadTargets = [
  ["JV", "Journal Voucher", "general-journal/journal-voucher"],
  ["DM", "Debit Memo", "general-journal/debit-memo"],
  ["CM", "Credit Memo", "general-journal/credit-memo"],
  ["DV", "Disbursement Voucher", "cash-disbursement/disbursement-voucher"],
  ["CV", "Cash Voucher", "cash-disbursement/cash-voucher"],
  ["CA", "Cash Advance", "cash-disbursement/cash-advance"],
  ["PCV", "Petty Cash Voucher", "cash-disbursement/petty-cash-voucher"],
  ["PCR", "Petty Cash Replenishment", "cash-disbursement/petty-cash-replenishment"],
  ["RF", "Revolving Fund", "cash-disbursement/revolving-fund"],
  ["RFR", "Revolving Fund Replenishment", "cash-disbursement/revolving-fund-replenishment"],
  ["RFP", "Request for Payment", "cash-disbursement/request-for-payment"],
  ["ATS", "Advances to Suppliers", "cash-disbursement/advances-to-suppliers"],
  ["PRCS", "PCF/RF Count Sheet", "cash-disbursement/pcf-rf-count-sheet"],
  ["APV", "Accounts Payable Voucher", "accounts-payable/accounts-payable-voucher"],
  ["OR", "Official Receipt", "cash-receipt/official-receipt"],
  ["CR", "Collection Receipt", "cash-receipt/collection-receipt"],
  ["AR", "Acknowledgement Receipt", "cash-receipt/acknowledgement-receipt"],
  ["PVR", "Provisional Receipt", "cash-receipt/provisional-receipt"],
  ["BD", "Bank Deposit", "cash-receipt/bank-deposit"],
  ["SQ", "Sales Quotation", "sales/sales-quotation"],
  ["SO", "Sales Order", "sales/sales-order"],
  ["SI", "Sales Invoice", "sales/sales-invoice"],
  ["B", "Billing", "sales/billing"],
  ["BS", "Billing Statement", "sales/billing-statement"],
  ["BI", "Billing Invoice", "sales/billing-invoice"],
  ["SVI", "Service Invoice", "sales/service-invoice"],
  ["DR", "Delivery Receipt", "inventory/delivery-receipt"],
  ["PR", "Purchase Request", "purchasing/purchase-request"],
  ["PO", "Purchase Order", "purchasing/purchase-order"],
  ["PJ", "Purchase Journal", "purchasing/purchase-journal"],
] as const;

export type TransactionUploadCode = (typeof TransactionUploadTargets)[number][0];
export const TransactionUploadTargetByCode = new Map(TransactionUploadTargets.map(([code, name, path]) => [code, { code, name, path }]));
