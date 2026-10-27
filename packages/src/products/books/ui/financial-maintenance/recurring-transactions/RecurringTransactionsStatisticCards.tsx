"use client";

import { AlertTriangle, Calendar, FileCheck, FileText } from "lucide-react";
import type { RecurringTransactionsStatistics } from "@gr8books/frontend/products/books/types/financial-maintenance/recurring-transactions/RecurringTransactionsTypes";
import { ModuleStatisticCards, type ModuleStatisticCardItem } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";

interface RecurringTransactionsStatisticCardsProps {
  statistics: RecurringTransactionsStatistics;
}

export function RecurringTransactionsStatisticCards({ statistics }: RecurringTransactionsStatisticCardsProps) {
  const items: ModuleStatisticCardItem[] = [
    { icon: FileText, label: "Active Templates", value: statistics.activeTemplates, summary: `of ${statistics.totalTemplates} total templates`, tone: "blue" },
    { icon: Calendar, label: "Due Today", value: statistics.dueToday, summary: "Scheduled to run today", tone: "amber" },
    { icon: FileCheck, label: "Generated This Month", value: statistics.generatedThisMonth, summary: "Transactions generated", tone: "emerald" },
    { icon: AlertTriangle, label: "Paused / Exceptions", value: statistics.pausedTemplates + statistics.withAlerts, summary: `${statistics.pausedTemplates} paused · ${statistics.withAlerts} with alerts`, tone: "red" },
  ];

  return <ModuleStatisticCards compact items={items} className="!gap-3 xl:grid-cols-4" />;
}