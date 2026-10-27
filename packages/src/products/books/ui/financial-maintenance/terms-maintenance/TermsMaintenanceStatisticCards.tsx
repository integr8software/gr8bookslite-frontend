"use client";

import { useMemo } from "react";
import { Banknote, CalendarDays, CheckCircle2, CirclePause, Coins, CreditCard } from "lucide-react";
import type { TermsMaintenanceStatisticCardsProps } from "@gr8books/frontend/products/books/types/financial-maintenance/terms-maintenance/TermsMaintenanceTypes";
import { ModuleStatisticCards, type ModuleStatisticCardItem } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";

export function TermsMaintenanceStatisticCards({ isLoading, statistics }: TermsMaintenanceStatisticCardsProps) {
  const statisticCards = useMemo<ModuleStatisticCardItem[]>(
    () => [
      {
        icon: CalendarDays,
        iconClassName: "bg-skyblue/20 text-skyblue",
        label: "Total Terms",
        summary: "All term definitions",
        value: statistics.totalTerms,
      },
      {
        icon: CheckCircle2,
        iconClassName: "bg-emerald-50 text-emerald-700",
        label: "Active Terms",
        summary: "Available for selection",
        value: statistics.activeTerms,
      },
      {
        icon: CirclePause,
        iconClassName: "bg-amber-50 text-amber-700",
        label: "Inactive Terms",
        summary: "Currently inactive",
        value: statistics.inactiveTerms,
      },
    ],
    [statistics],
  );

  return <ModuleStatisticCards compact items={statisticCards} isLoading={isLoading} className="!gap-3 xl:grid-cols-3" />;
}
