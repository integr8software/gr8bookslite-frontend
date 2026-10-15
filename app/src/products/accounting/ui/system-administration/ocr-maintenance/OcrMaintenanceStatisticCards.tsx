"use client";

import { CheckCircle2, FileSliders, ScanText, ShieldAlert } from "lucide-react";
import {
  type ModuleStatisticCardItem,
  ModuleStatisticCards,
} from "@/app/src/shared/ui/modules/screen-elements/ModuleStatisticCards";
import type { OcrMaintenanceStatistics } from "@/app/src/products/accounting/types/system-administration/ocr-maintenance/OcrMaintenanceTypes";

export function OcrMaintenanceStatisticCards({
  statistics,
  isLoading = false,
}: {
  statistics: OcrMaintenanceStatistics;
  isLoading?: boolean;
}) {
  const items: ModuleStatisticCardItem[] = [
    {
      label: "Total Configurations",
      value: statistics.totalConfigurations,
      summary: "Supported document types",
      icon: FileSliders,
      tone: "blue",
    },
    {
      label: "Active Configurations",
      value: statistics.activeConfigurationsCount,
      summary: "Usable in company transactions",
      icon: CheckCircle2,
      tone: "emerald",
    },
    {
      label: "Review Required",
      value: statistics.reviewRequiredCount,
      summary: "Mandatory human review",
      icon: ShieldAlert,
      tone: "amber",
    },
    {
      label: "Inactive Configurations",
      value: statistics.inactiveConfigurationsCount,
      summary: "Paused document scanning",
      icon: ScanText,
      tone: "slate",
    },
  ];

  return <ModuleStatisticCards items={items} isLoading={isLoading} />;
}
