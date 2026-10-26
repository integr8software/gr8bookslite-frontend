"use client";

import { useAdvancesToSuppliersReferenceRows } from "@gr8books/books/hooks/cash-disbursement/advances-to-suppliers/useAdvancesToSuppliersReferenceRows";
import { ModuleReferenceTable } from "@gr8books/books/ui/transaction-screen/ModuleReferenceTable";

export function AdvancesToSuppliersReferenceSection({ poReference }: { poReference: string }) {
  const rows = useAdvancesToSuppliersReferenceRows(poReference);

  return <ModuleReferenceTable rowNumberColumnWidth={48} collapsible rows={rows} number={3} matchDataEntrySizing />;
}
