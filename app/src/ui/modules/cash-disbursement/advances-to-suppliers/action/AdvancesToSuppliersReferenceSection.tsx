"use client";

import { useAdvancesToSuppliersReferenceRows } from "@/app/src/hooks/modules/cash-disbursement/advances-to-suppliers/useAdvancesToSuppliersReferenceRows";
import { ModuleReferenceTable } from "@/app/src/ui/shared/module/transaction-layout/ModuleReferenceTable";

export function AdvancesToSuppliersReferenceSection({ poReference }: { poReference: string }) {
  const rows = useAdvancesToSuppliersReferenceRows(poReference);

  return <ModuleReferenceTable collapsible rows={rows} number={3} matchDataEntrySizing />;
}
