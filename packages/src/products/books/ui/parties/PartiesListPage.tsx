"use client";

import { ModuleImportHistory } from "@gr8books/frontend/products/books/ui/import-history/ModuleImportHistory";
import { usePartiesListPage } from "@gr8books/frontend/products/books/hooks/parties/usePartiesListPage";
import { PartyInformationHeader } from "@gr8books/frontend/products/books/ui/parties/overview/PartyInformationHeader";
import { PartyInformationTable } from "@gr8books/frontend/products/books/ui/parties/overview/table/PartyInformationTable";
import { PartiesImportDialog } from "@gr8books/frontend/products/books/ui/parties/dialogs/PartiesImportDialog";
import { PartiesStatisticCards } from "@gr8books/frontend/products/books/ui/parties/overview/PartiesStatisticCards";
import { useState } from "react";

export function PartiesListPage() {
  const [isImportOpen, setIsImportOpen] = useState(false);
  const page = usePartiesListPage();

  return (
    <section className="grid gap-3">
      <PartyInformationHeader canCreate={page.permissions.canCreate} canImport={page.permissions.canImport} onImport={() => setIsImportOpen(true)} />
      <PartiesStatisticCards analytics={page.analytics} />
      <PartyInformationTable
        isLoading={page.isLoading}
        isRefreshing={page.isRefreshing}
        lastSyncedAt={page.lastSyncedAt}
        records={page.records}
        onRefresh={page.refreshRecords}
      />
      <ModuleImportHistory moduleKey="party-management" />
      <PartiesImportDialog
        existingParties={page.records}
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImportParties={page.addRecords}
      />
    </section>
  );
}
