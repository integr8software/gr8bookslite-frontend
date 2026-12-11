import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export type PartyLookupOptionAccountingAccount = {
  id?: string;
  accountCode?: string;
  accountTitle?: string;
} | null;

export type PartyLookupOption = AppAdvancedDropdownOption & {
  partyId: string;
  partyCode: string;
  partyName: string;
  partyTypes?: string[];
  status?: string;
  classification?: string;
  contactPerson?: string;
  contactNo?: string;
  email?: string;
  tin?: string;
  cashAdvanceLimit?: string;
  cashAdvanceBalance?: string;
  /** Party payment terms; the lookup API already returns them. */
  termId?: string;
  termName?: string;
  defaultPurchaseInputVatTaxSourceKey?: string;
  defaultPurchaseEwtTaxSourceKey?: string;
  defaultTaxTreatment?: "Gross Up" | "Inclusive" | "None";
  defaultPurchaseFwtTaxSourceKey?: string;
  defaultPurchaseWvatTaxSourceKey?: string;
  defaultSalesOutputVatTaxSourceKey?: string;
  defaultSalesCwtTaxSourceKey?: string;
  defaultSalesWvatTaxSourceKey?: string;
  defaultReceivableAccount?: string;
  customerAdvanceAccount?: string;
  defaultPayableAccount?: string;
  vendorAdvanceAccount?: string;
  employeePayableAccount?: string;
  defaultResponsibilityCenterId?: string;
  defaultResponsibilityCenterName?: string;
  defaultPaymentTypeId?: string;
  defaultPaymentTypeName?: string;
  defaultBankAccountId?: string;
  defaultBank?: string;
  defaultBankAccountNo?: string;
  accountingAccounts?: {
    defaultReceivableAccount?: PartyLookupOptionAccountingAccount;
    customerAdvanceAccount?: PartyLookupOptionAccountingAccount;
    defaultPayableAccount?: PartyLookupOptionAccountingAccount;
    vendorAdvanceAccount?: PartyLookupOptionAccountingAccount;
    employeePayableAccount?: PartyLookupOptionAccountingAccount;
  };
  [key: string]: unknown;
};

export type PartyLookupQuery = {
  detail?: "complete" | "basic";
  partyType?: string;
  partyTypes?: string[];
  search?: string;
};
