"use client";

import { ModuleImportHistory } from "@gr8books/frontend/products/books/ui/import-history/ModuleImportHistory";

import { usePartyManagementListPage } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagementListPage";
import { PartyInformationHeader } from "@gr8books/frontend/products/books/ui/party-management/overview/PartyInformationHeader";
import { PartyInformationTable } from "@gr8books/frontend/products/books/ui/party-management/overview/table/PartyInformationTable";
import { PartyManagementImportDialog } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementImportDialog";
import { PartyManagementStatisticCards } from "@gr8books/frontend/products/books/ui/party-management/overview/PartyManagementStatisticCards";
import { useState } from "react";

export function PartyManagementListPage() {
  const [isImportOpen, setIsImportOpen] = useState(false);
  const page = usePartyManagementListPage();

  return (
    <section className="grid gap-3">
      <PartyInformationHeader onImport={() => setIsImportOpen(true)} />
      <PartyManagementStatisticCards analytics={page.analytics} />
      <PartyInformationTable
        isLoading={page.isLoading}
        isRefreshing={page.isRefreshing}
        lastSyncedAt={page.lastSyncedAt}
        records={page.records}
        onRefresh={page.refreshRecords}
      />
      <ModuleImportHistory moduleKey="party-management" />
      <PartyManagementImportDialog
        existingParties={page.records}
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImportParties={page.addRecords}
      />
    </section>
  );
}
