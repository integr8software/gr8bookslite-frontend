"use client";

import { useAdvancesToSuppliersReferenceRows } from "@/app/src/products/accounting/hooks/cash-disbursement/advances-to-suppliers/useAdvancesToSuppliersReferenceRows";
import { ModuleReferenceTable } from "@/app/src/products/accounting/ui/transaction-screen/ModuleReferenceTable";

export function AdvancesToSuppliersReferenceSection({ poReference }: { poReference: string }) {
  const rows = useAdvancesToSuppliersReferenceRows(poReference);

  return <ModuleReferenceTable collapsible rows={rows} number={3} matchDataEntrySizing />;
}
