"use client";

import { useMemo } from "react";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";
import { toReceiptTaxAccounts, type ReceiptTaxAccounts } from "@gr8books/frontend/products/books/data/cash-receipts/ReceiptTaxAccountsData";

export function useReceiptTaxAccounts(): ReceiptTaxAccounts {
  const cwt = useTaxDefaultAccountOptionGroups("sales-cwt");
  const outputVat = useTaxDefaultAccountOptionGroups("output-sales");
  return useMemo(() => toReceiptTaxAccounts(cwt.data, outputVat.data), [cwt.data, outputVat.data]);
}
