import { fetchTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/services/tax/TaxApi";
import type { TaxDefaultAccountOptionGroup } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import { findTaxDefaultAccount } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";

export type ReceiptAccount = { accountCode: string; accountTitle: string };

/** Receipt CWT and Output VAT accounts, from Default Accounts (Tax section). Unset accounts stay blank for the user to pick. */
export type ReceiptTaxAccounts = { cwt?: ReceiptAccount; outputVat?: ReceiptAccount };

export function toReceiptTaxAccounts(cwtGroups: TaxDefaultAccountOptionGroup[] | undefined, outputVatGroups: TaxDefaultAccountOptionGroup[] | undefined): ReceiptTaxAccounts {
  return {
    cwt: findTaxDefaultAccount(cwtGroups?.flatMap((group) => group.options) ?? []),
    outputVat: findTaxDefaultAccount(outputVatGroups?.flatMap((group) => group.options) ?? []),
  };
}

export async function fetchReceiptTaxAccounts(): Promise<ReceiptTaxAccounts> {
  const [cwt, outputVat] = await Promise.all([fetchTaxDefaultAccountOptionGroups("sales-cwt"), fetchTaxDefaultAccountOptionGroups("output-sales")]);
  return toReceiptTaxAccounts(cwt, outputVat);
}
