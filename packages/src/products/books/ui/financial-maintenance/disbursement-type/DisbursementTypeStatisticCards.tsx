"use client";

import { useMemo } from "react";
import { CheckCircle2, CirclePause, FileCog, WalletCards } from "lucide-react";
import type { DisbursementTypeStatisticCardsProps } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import { ModuleStatisticCards, type ModuleStatisticCardItem } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";

export function DisbursementTypeStatisticCards({ isLoading, statistics }: DisbursementTypeStatisticCardsProps) {
  const statisticCards = useMemo<ModuleStatisticCardItem[]>(
    () => [
      {
        helper: "All disbursement types",
        icon: FileCog,
        label: "Total",
        value: statistics.totalDisbursementTypes,
      },
      {
        helper: "Available for setup",
        icon: CheckCircle2,
        label: "Active",
        tone: "emerald",
        value: statistics.activeDisbursementTypes,
      },
      {
        helper: "Hidden from selection",
        icon: CirclePause,
        label: "Inactive",
        tone: "amber",
        value: statistics.inactiveDisbursementTypes,
      },
      {
        helper: "Expense templates",
        icon: WalletCards,
        label: "Expenses",
        tone: "violet",
        value: statistics.expenseDisbursementTypes,
      },
    ],
    [statistics],
  );

  return <ModuleStatisticCards compact items={statisticCards} isLoading={isLoading} className="!gap-3 xl:grid-cols-4" />;
}
