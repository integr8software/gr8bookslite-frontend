"use client";

import { useMemo } from "react";
import { CheckCircle2, CirclePause, Folder } from "lucide-react";
import type { ProjectMaintenanceStatisticCardsProps } from "@gr8books/frontend/products/books/types/financial-maintenance/project-maintenance/ProjectMaintenanceTypes";
import { ModuleStatisticCards, type ModuleStatisticCardItem } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";

export function ProjectMaintenanceStatisticCards({ isLoading, statistics }: ProjectMaintenanceStatisticCardsProps) {
  const statisticCards = useMemo<ModuleStatisticCardItem[]>(
    () => [
      {
        icon: Folder,
        iconClassName: "bg-skyblue/20 text-skyblue",
        label: "Total Projects",
        summary: "All project records",
        value: statistics.totalProjects,
      },
      {
        icon: CheckCircle2,
        iconClassName: "bg-emerald-50 text-emerald-700",
        label: "Active Projects",
        summary: "Available for selection",
        value: statistics.activeProjects,
      },
      {
        icon: CirclePause,
        iconClassName: "bg-amber-50 text-amber-700",
        label: "Inactive Projects",
        summary: "Currently inactive",
        value: statistics.inactiveProjects,
      },
    ],
    [statistics],
  );

  return <ModuleStatisticCards compact items={statisticCards} isLoading={isLoading} className="!gap-3 xl:grid-cols-3" />;
}
