"use client";

import { useMemo } from "react";
import { CheckCircle2, CirclePause, FileCog, ReceiptText } from "lucide-react";
import type { CollectionTypeStatisticCardsProps } from "@gr8books/frontend/products/books/types/financial-maintenance/collection-type/CollectionTypeTypes";
import { ModuleStatisticCards, type ModuleStatisticCardItem } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";

export function CollectionTypeStatisticCards({ isLoading, statistics }: CollectionTypeStatisticCardsProps) {
  const statisticCards = useMemo<ModuleStatisticCardItem[]>(
    () => [
      {
        helper: "All collection types",
        icon: FileCog,
        label: "Total",
        value: statistics.totalCollectionTypes,
      },
      {
        helper: "Available for setup",
        icon: CheckCircle2,
        label: "Active",
        tone: "emerald",
        value: statistics.activeCollectionTypes,
      },
      {
        helper: "Hidden from selection",
        icon: CirclePause,
        label: "Inactive",
        tone: "amber",
        value: statistics.inactiveCollectionTypes,
      },
      {
        helper: "Revenue templates",
        icon: ReceiptText,
        label: "Collections",
        tone: "cyan",
        value: statistics.collectionCollectionTypes,
      },
    ],
    [statistics],
  );

  return <ModuleStatisticCards compact items={statisticCards} isLoading={isLoading} className="!gap-3 xl:grid-cols-4" />;
}
