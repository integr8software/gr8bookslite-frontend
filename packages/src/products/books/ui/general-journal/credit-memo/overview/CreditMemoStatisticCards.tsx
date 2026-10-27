"use client";

import {
  CheckCircle2,
  Clock3,
  FileText,
  PackageCheck,
  XCircle,
} from "lucide-react";
import type {
  CreditMemoStatistics,
  CreditMemoStatusFilter,
} from "@gr8books/frontend/products/books/types/general-journal/credit-memo/CreditMemoTypes";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { formatPartOfTotalPercentage } from "@gr8books/frontend/shared/utils/percentage.util";

type CreditMemoStatisticCardsProps = {
  isLoading: boolean;
  onStatusFilterChange: (status: CreditMemoStatusFilter) => void;
  statistics: CreditMemoStatistics;
  statusFilter: CreditMemoStatusFilter;
};

export function CreditMemoStatisticCards({
  isLoading,
  onStatusFilterChange,
  statistics,
  statusFilter,
}: CreditMemoStatisticCardsProps) {
  const totalCount = statistics.totalVouchers;
  const cards = [
    {
      label: "Total Transaction",
      value: totalCount,
      summary: "All time",
      icon: FileText,
      iconClassName: "bg-skyblue/20 text-skyblue",
      isActive: statusFilter === "all",
      onClick: () => onStatusFilterChange("all"),
    },
    {
      label: "Draft",
      value: statistics.draftVouchers,
      summary: formatPartOfTotalPercentage(statistics.draftVouchers, totalCount),
      icon: Clock3,
      iconClassName: "bg-offwhite text-darknavy",
      isActive: statusFilter === "Draft",
      onClick: () => onStatusFilterChange("Draft"),
    },
    {
      label: "For Approval",
      value: statistics.forApprovalVouchers,
      summary: formatPartOfTotalPercentage(statistics.forApprovalVouchers, totalCount),
      icon: CheckCircle2,
      iconClassName: "bg-emerald-50 text-emerald-700",
      isActive: statusFilter === "For Approval",
      onClick: () => onStatusFilterChange("For Approval"),
    },
    {
      label: "Posted",
      value: statistics.postedVouchers,
      summary: formatPartOfTotalPercentage(statistics.postedVouchers, totalCount),
      icon: PackageCheck,
      iconClassName: "bg-skyblue/20 text-darknavy",
      isActive: statusFilter === "Posted",
      onClick: () => onStatusFilterChange("Posted"),
    },
    {
      label: "Disapproved",
      value: statistics.disapprovedVouchers,
      summary: formatPartOfTotalPercentage(statistics.disapprovedVouchers, totalCount),
      icon: XCircle,
      iconClassName: "bg-coralpink/15 text-coralpink",
      isActive: statusFilter === "Disapproved",
      onClick: () => onStatusFilterChange("Disapproved"),
    },
    {
      label: "Cancelled",
      value: statistics.cancelledVouchers,
      summary: formatPartOfTotalPercentage(statistics.cancelledVouchers, totalCount),
      icon: XCircle,
      iconClassName: "bg-slate-100 text-slate-700",
      isActive: statusFilter === "Cancelled",
      onClick: () => onStatusFilterChange("Cancelled"),
    },
  ];

  return <ModuleStatisticCards items={cards} isLoading={isLoading} className="2xl:grid-cols-6" />;
}
