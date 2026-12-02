"use client";

import { useMemo } from "react";
import { Banknote, CreditCard, Landmark, ReceiptText, WalletCards } from "lucide-react";
import type { PaymentTypeStatisticCardsProps } from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";
import { ModuleStatisticCards, type ModuleStatisticCardItem } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";

export function PaymentTypeStatisticCards({ isLoading, statistics }: PaymentTypeStatisticCardsProps) {
  const statisticCards = useMemo<ModuleStatisticCardItem[]>(
    () => [
      {
        helper: "All payment types",
        icon: CreditCard,
        label: "Total",
        value: statistics.totalPaymentTypes,
      },
      {
        helper: "Paid through Cash Voucher",
        icon: Banknote,
        label: "Cash",
        tone: "emerald",
        value: statistics.cashPaymentTypes ?? 0,
      },
      {
        helper: "Bank transfer types",
        icon: Landmark,
        label: "Bank Transfer",
        tone: "violet",
        value: statistics.bankTransferPaymentTypes,
      },
      {
        helper: "Check payment types",
        icon: ReceiptText,
        label: "Check",
        tone: "slate",
        value: statistics.checkPaymentTypes,
      },
      {
        helper: "Digital wallet types",
        icon: WalletCards,
        label: "Digital Wallet",
        tone: "cyan",
        value: statistics.digitalWalletPaymentTypes,
      },
    ],
    [statistics],
  );

  return <ModuleStatisticCards compact items={statisticCards} isLoading={isLoading} className="!gap-3 xl:grid-cols-5" />;
}
