export const TransactionUploaderHref = "/books/others/transaction-uploader";
export const TransactionUploaderAddHref = `${TransactionUploaderHref}/add`;
export const getTransactionUploaderViewHref = (id: string) => `${TransactionUploaderHref}/view/${id}`;

// Each entry is a verified POST /api/v1/<path> create controller. Module-specific DTOs
// and permissions remain authoritative; this module never writes journal tables itself.
export const TransactionUploadTargets = [
  ["JV", "Journal Voucher", "general-journal/journal-voucher"],
  ["DM", "Debit Memo", "general-journal/debit-memo"],
  ["CM", "Credit Memo", "general-journal/credit-memo"],
  ["DV", "Disbursement Voucher", "cash-disbursements/disbursement-voucher"],
  ["CV", "Cash Voucher", "cash-disbursements/cash-voucher"],
  ["CA", "Cash Advance", "cash-disbursements/cash-advance"],
  ["PCV", "Petty Cash Voucher", "cash-disbursements/petty-cash-voucher"],
  ["PCR", "Petty Cash Replenishment", "cash-disbursements/petty-cash-replenishment"],
  ["RF", "Revolving Fund", "cash-disbursements/revolving-fund"],
  ["RFR", "Revolving Fund Replenishment", "cash-disbursements/revolving-fund-replenishment"],
  ["RFP", "Request for Payment", "cash-disbursements/request-for-payment"],
  ["ATS", "Advances to Suppliers", "cash-disbursements/advances-to-suppliers"],
  ["PRCS", "PCF/RF Count Sheet", "cash-disbursements/pcf-rf-count-sheet"],
  ["APV", "Accounts Payable Voucher", "accounts-payable/accounts-payable-voucher"],
  ["OR", "Official Receipt", "cash-receipts/official-receipt"],
  ["CR", "Collection Receipt", "cash-receipts/collection-receipt"],
  ["AR", "Acknowledgement Receipt", "cash-receipts/acknowledgement-receipt"],
  ["PVR", "Provisional Receipt", "cash-receipts/provisional-receipt"],
  ["BD", "Bank Deposit", "cash-receipts/bank-deposit"],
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
