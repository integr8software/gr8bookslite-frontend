/**
 * Character limits for typed account number fields. Each matches the column that stores it,
 * so the form stops input the database would reject.
 */
// Cash Advance to_account_no is VarChar(80); Disbursement Voucher keeps the same limit (stored in payment_details JSON).
export const DisbursementAccountNumberMaxLength = 80;
// Official, Acknowledgement, Provisional and Collection Receipt to_account_no are VarChar(120).
export const ReceiptAccountNumberMaxLength = 120;
