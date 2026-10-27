"use client";

import Link from "next/link";
import { ClipboardList, Plus, Search } from "lucide-react";
import {
  CanvassFormHref,
  CanvassFormTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/purchasing/canvass-form/CanvassFormConstants";
import { useCanvassFormOverviewPage } from "@gr8books/frontend/products/books/hooks/purchasing/canvass-form/useCanvassFormPage";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { CanvassFormRecordActions } from "@gr8books/frontend/products/books/ui/purchasing/canvass-form/overview/CanvassFormRecordActions";

export function CanvassFormOverviewPage() {
  const {
    handleConfirmDelete,
    handleQueryChange,
    isMutating,
    lastSyncedAt,
    pendingDeleteForm,
    query,
    setPendingDeleteForm,
    table,
  } = useCanvassFormOverviewPage();

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Canvass Order"
        description="Compare supplier quotations and select the best supplier cost."
        eyebrow={
          <>
            <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
            Purchasing document
          </>
        }
        actions={
          <Link href={`${CanvassFormHref}/add`} className={moduleHeaderActionClassNames.primary}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Canvass Order
          </Link>
        }
      />
      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
        <ModuleTable
          variant="embedded"
          emptyDescription="Try another trans no., requester, type, or status."
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          emptyTitle="No canvass orders found"
          lastSyncedAt={lastSyncedAt}
          minWidthClassName="min-w-[64rem]"
          paginationStorageKey={CanvassFormTablePaginationStorageKey}
          table={table}
          tableTitle="Canvass Order"
          toolbar={
            <ModuleTableToolbar className="lg:grid-cols-[minmax(18rem,1fr)]">
              <ModuleTableSearch
                label="Search canvass forms"
                value={query}
                onChange={handleQueryChange}
                placeholder="Search by trans no., requester, type, or status"
              />
            </ModuleTableToolbar>
          }
          renderRow={({ id, original }) => (
            <CanvassFormRecordActions
              key={id}
              form={original}
              onDeleteForm={setPendingDeleteForm}
            />
          )}
        />
      </div>
      <AppDialog
        isOpen={Boolean(pendingDeleteForm)}
        isPending={isMutating}
        title="Delete canvass form?"
        description={`This will remove ${pendingDeleteForm?.transNo ?? "the selected form"}.`}
        confirmLabel="Delete Form"
        tone="danger"
        onCancel={() => setPendingDeleteForm(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
