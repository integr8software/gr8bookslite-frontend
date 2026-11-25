"use client";

import { useMemo } from "react";
import { CheckCircle2, CirclePause, Truck } from "lucide-react";
import type { VehicleTypeStatistics } from "@gr8books/frontend/products/books/types/delivery-vehicle-management/vehicle-types/VehicleTypesTypes";
import { ModuleStatisticCards, type ModuleStatisticCardItem } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";

export function VehicleTypesStatisticCards({ isLoading, statistics }: { isLoading: boolean; statistics: VehicleTypeStatistics }) {
  const items = useMemo<ModuleStatisticCardItem[]>(
    () => [
      { icon: Truck, iconClassName: "bg-skyblue/20 text-skyblue", label: "Total Vehicle Types", summary: "All vehicle types", value: statistics.totalVehicleTypes },
      { icon: CheckCircle2, iconClassName: "bg-emerald-50 text-emerald-700", label: "Active", summary: "Available for selection", value: statistics.activeVehicleTypes },
      { icon: CirclePause, iconClassName: "bg-amber-50 text-amber-700", label: "Inactive", summary: "Hidden from selection", value: statistics.inactiveVehicleTypes },
    ],
    [statistics],
  );

  return <ModuleStatisticCards compact items={items} isLoading={isLoading} className="!gap-3 xl:grid-cols-3" />;
}
