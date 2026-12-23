/**
 * Sub-headings inside a Default Accounts section in Accounting Setup, with their roles (moduleCode:accountRole) in display order
 * (user request 2026-12-22). A section without an entry, or a role not listed here, shows without a sub-heading.
 */
export const AccountDefaultRoleGroups: Record<string, ReadonlyArray<{ title: string; roles: readonly string[] }>> = {
  "Cash and Bank": [
    { title: "Cash on Hand and Bank", roles: ["BM:CASH_ON_HAND_PARENT", "CV:CASH_ON_HAND", "BM:CASH_IN_BANK_PARENT"] },
    { title: "Funds", roles: ["CD:PETTY_CASH_FUND", "CD:REVOLVING_FUND"] },
    { title: "Cash Over and Short", roles: ["CD:CASH_OVER", "CD:CASH_SHORT"] },
  ],
  Parties: [
    { title: "Customers", roles: ["PM:ACCOUNTS_RECEIVABLE_GROUP", "PM:DEFAULT_RECEIVABLE_ACCOUNT", "PM:CUSTOMER_ADVANCE_ACCOUNT"] },
    { title: "Vendors", roles: ["PM:ACCOUNTS_PAYABLE_GROUP", "PM:DEFAULT_PAYABLE_ACCOUNT", "PM:VENDOR_ADVANCE_ACCOUNT"] },
    {
      title: "Employees and Other Liabilities",
      roles: ["PM:EMPLOYEE_ADVANCE_ACCOUNT", "PM:EMPLOYEE_PAYABLE_ACCOUNT", "PM:OTHER_CURRENT_LIABILITIES_GROUP"],
    },
  ],
  Tax: [
    {
      title: "Value Added Tax (VAT)",
      roles: ["TXM:INPUT_TAX_ACCOUNT", "TXM:OUTPUT_VAT_ACCOUNT", "TXM:VAT_PAYABLE", "TXM:DEFERRED_VAT_ACCOUNT"],
    },
    {
      title: "Taxes you withhold from suppliers",
      roles: ["TXM:EXPANDED_WITHHOLDING_TAX_ACCOUNT", "TXM:WITHHOLDING_VAT_PAYABLE", "TXM:FINAL_WITHHOLDING_TAX_ACCOUNT"],
    },
    {
      title: "Taxes customers withhold from you",
      roles: ["TXM:CREDITABLE_WITHHOLDING_TAX_ACCOUNT", "TXM:WITHHOLDING_VATABLE_TAX_ACCOUNT"],
    },
  ],
};
