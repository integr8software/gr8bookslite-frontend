import { createAccountsPayableVoucherExpenseLine } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherData";
import {
  getPurchaseOrderItemAmounts,
  getPurchaseOrderItemNetAmount,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import { getEwtPercentFromCode, getVatRateFromCode, parsePercentage } from "@gr8books/frontend/shared/data/tax/TaxData";
import type { AccountsPayableVoucherLookupAccount } from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import type { ItemCategoryAccountEntry, ItemRecord, ItemSetupRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { PurchaseOrderItem, PurchaseOrderRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";

function resolveInputVatCode(taxCodes: AlphanumericTaxCode[] = []): string {
  const match = taxCodes.find(
    (tax) =>
      tax.transactionType === "Purchases" &&
      (tax.taxType === "INPUT VAT" || tax.taxType === "VAT" || (tax.taxType || "").includes("VAT")) &&
      Number(tax.taxRate) === 12,
  );
  return match?.taxCode ?? "VAT-12";
}

export type PurchaseOrderItemInventoryAccountResolver = (item: PurchaseOrderItem) => ItemCategoryAccountEntry | null | undefined;

// Copied PO lines post to the item's Inventory Account, inherited from its primary item category.
export function createPurchaseOrderItemInventoryAccountResolver(
  items: Pick<ItemRecord, "id" | "code" | "primaryCategory">[],
  categories: Pick<ItemSetupRecord, "id" | "effectiveAccountEntries">[],
): PurchaseOrderItemInventoryAccountResolver {
  const itemById = new Map(items.map((item) => [item.id, item]));
  const itemByCode = new Map(items.filter((item) => item.code).map((item) => [item.code.trim().toLowerCase(), item]));
  const categoryById = new Map(categories.map((category) => [category.id, category]));

  return (poItem) => {
    const item = (poItem.itemId && itemById.get(poItem.itemId)) || itemByCode.get(poItem.itemCode.trim().toLowerCase());
    const inventoryAccount = item ? categoryById.get(item.primaryCategory)?.effectiveAccountEntries?.inventoryAccount : undefined;
    return inventoryAccount?.accountCode.trim() ? inventoryAccount : undefined;
  };
}

export function createAccountsPayableVoucherPurchaseOrderLines(
  order: PurchaseOrderRecord,
  accounts: AccountsPayableVoucherLookupAccount[],
  taxCodes: AlphanumericTaxCode[] = [],
  inventoryAccountFor?: PurchaseOrderItemInventoryAccountResolver,
) {
  const debitEntries = order.accountingEntries.filter(
    (entry) => entry.accountCode.trim() && Number(entry.debit) > 0 && Number(entry.credit) === 0,
  );

  return order.items
    .filter((item) => item.itemCode.trim() || item.itemName.trim() || Math.abs(getPurchaseOrderItemNetAmount(item)) > 0)
    .map((item, index) => {
      const name = item.itemName.trim().toLowerCase();
      const sourceEntry = debitEntries.find((entry) => entry.particulars.trim().toLowerCase() === name);
      const namedAccounts = accounts.filter((account) => account.status === "Active" && account.accountName.trim().toLowerCase() === name);
      // Purchase orders fetched from the API may have no journal entries.
      // Resolve the displayed payable type to the same real account used by manual entry.
      const inventoryAccount = inventoryAccountFor?.(item);
      const inventoryLookupAccount = inventoryAccount
        ? accounts.find((option) => option.accountNumber === inventoryAccount.accountCode.trim())
        : undefined;
      const account = inventoryLookupAccount ?? (sourceEntry
        ? accounts.find((option) => option.status === "Active" && option.accountNumber === sourceEntry.accountCode)
        : namedAccounts.length === 1
          ? namedAccounts[0]
          : undefined);

      const amounts = getPurchaseOrderItemAmounts(item);
      const atcCode = (item.atcCode ?? "").trim();
      const atcPercent = (atcCode ? getEwtPercentFromCode(atcCode, taxCodes) : 0) || parsePercentage(item.ewt);
      const isVatable = String(item.vatable ?? "").toLowerCase() === "true";
      const vatCode = isVatable ? (item.vatType?.trim() || resolveInputVatCode(taxCodes)) : "";
      const vatPercent = isVatable ? parsePercentage(getVatRateFromCode(vatCode, taxCodes)) : 0;
      const isVatInclusive = String(item.vatInclusive ?? "").toLowerCase() === "true";
      const invoiceAmount = amounts.grossAfterDiscount + (isVatable && !isVatInclusive ? amounts.vatAmount : 0);

      return createAccountsPayableVoucherExpenseLine(index + 1, {
        amount: invoiceAmount,
        currencyCode: order.currency,
        atc: atcCode,
        atcAmount: amounts.ewtAmount,
        atcPercent,
        exchangeRate: order.exchangeRate,
        expenseAccountId: account?.id,
        expenseAccountCode: account?.accountNumber ?? inventoryAccount?.accountCode ?? sourceEntry?.accountCode ?? "",
        expenseType: account?.accountName ?? inventoryAccount?.accountTitle ?? sourceEntry?.accountTitle ?? "",
        netAmount: amounts.netOfVatAmount,
        particulars: item.itemName.trim() || sourceEntry?.particulars || "",
        partyCode: order.vceCode,
        partyId: order.partyId,
        partyName: order.vceName,
        purchaseOrderEntryId: item.id,
        referenceNo: order.transNo,
        responsibilityCenterId: item.responsibilityCenterId,
        responsibilityCenter: item.responsibilityCenter,
        totalAmountDue: amounts.netAmount,
        vat: vatCode,
        vatAmount: amounts.vatAmount,
        vatPercent,
      });
    });
}
