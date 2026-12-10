"use client";

import { Suspense, useState } from "react";
import { useParams } from "next/navigation";
import {
  BeginningBalanceUploaderDetailsTabs,
} from "@gr8books/frontend/products/books/constants/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderConstants";
import { useBeginningBalanceUploaderActionPage } from "@gr8books/frontend/products/books/hooks/other-transactions/beginning-balance-uploader/useBeginningBalanceUploaderActionPage";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import type { BeginningBalanceUploaderActionMode } from "@gr8books/frontend/products/books/types/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/parties/PartiesTypes";
import { BeginningBalanceUploaderActionHeader } from "@gr8books/frontend/products/books/ui/other-transactions/beginning-balance-uploader/action/BeginningBalanceUploaderActionHeader";
import { BeginningBalanceUploaderDetailsFields } from "@gr8books/frontend/products/books/ui/other-transactions/beginning-balance-uploader/action/BeginningBalanceUploaderDetailsFields";
import { BeginningBalanceUploaderFileAttachmentFields } from "@gr8books/frontend/products/books/ui/other-transactions/beginning-balance-uploader/action/BeginningBalanceUploaderFileAttachmentFields";
import { BeginningBalanceUploaderNotFound } from "@gr8books/frontend/products/books/ui/other-transactions/beginning-balance-uploader/action/BeginningBalanceUploaderNotFound";
import { BeginningBalanceUploaderEntrySection } from "@gr8books/frontend/products/books/ui/other-transactions/beginning-balance-uploader/entries/BeginningBalanceUploaderEntrySection";
import { openBeginningBalanceUploaderPdf } from "@gr8books/frontend/products/books/ui/other-transactions/beginning-balance-uploader/reports/BeginningBalanceUploaderPdf";
import { BeginningBalanceUploaderReportPreview } from "@gr8books/frontend/products/books/ui/other-transactions/beginning-balance-uploader/reports/BeginningBalanceUploaderReportPreview";
import { PartiesDrawer } from "@gr8books/frontend/products/books/ui/parties/dialogs/PartiesDrawer";
import { AppSkeleton } from "@gr8books/frontend/shared/ui/feedback/AppSkeleton";
import { ModuleTabs } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleTabs";

export function BeginningBalanceUploaderActionPage({
  mode,
}: {
  mode: BeginningBalanceUploaderActionMode;
}) {
  return (
    <Suspense fallback={<BeginningBalanceUploaderActionSkeleton />}>
      <BeginningBalanceUploaderActionInner mode={mode} />
    </Suspense>
  );
}

function BeginningBalanceUploaderActionInner({
  mode,
}: {
  mode: BeginningBalanceUploaderActionMode;
}) {
  const params = useParams<{ recordId?: string }>();
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const page = useBeginningBalanceUploaderActionPage(mode, recordId);
  const partyStore = usePartiesStore();

  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [pendingPartyRowId, setPendingPartyRowId] = useState<string | null>(null);
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);

  if (page.isLoading) {
    return <BeginningBalanceUploaderActionSkeleton />;
  }

  if (page.isRecordMissing) {
    return <BeginningBalanceUploaderNotFound />;
  }

  return (
    <>
      <section className="grid gap-5">
        <BeginningBalanceUploaderActionHeader
          onPreview={() => setIsReportPreviewOpen(true)}
          page={page}
        />

        <ModuleTabs
          activeTab={page.activeTab}
          ariaLabel="Beginning balance tabs"
          tabs={BeginningBalanceUploaderDetailsTabs}
          onTabChange={page.setActiveTab}
        />

        {page.activeTab === "details" ? (
          <>
            <BeginningBalanceUploaderDetailsFields
              errors={page.errors}
              isReadonly={page.isReadonly}
              values={page.values}
              onUpdateField={page.updateField}
            />

            <BeginningBalanceUploaderEntrySection
              page={page}
              onOpenPartyDrawer={(rowId) => {
                setPendingPartyRowId(rowId);
                setIsPartyDrawerOpen(true);
              }}
            />
          </>
        ) : (
          <BeginningBalanceUploaderFileAttachmentFields
            attachments={page.values.attachments}
            isReadonly={page.isReadonly}
            onAttachmentsChange={(attachments) => page.updateField("attachments", attachments)}
          />
        )}
      </section>

      <BeginningBalanceUploaderReportPreview
        isOpen={isReportPreviewOpen}
        onClose={() => setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openBeginningBalanceUploaderPdf(page.values)}
        page={page}
      />

      <PartiesDrawer
        isOpen={!page.isReadonly && isPartyDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        title="Add Party"
        onAddRecord={partyStore.addRecord}
        onClose={() => {
          setIsPartyDrawerOpen(false);
          setPendingPartyRowId(null);
        }}
        onCreateParty={(newParty: PartyInformationRecord) => {
          if (pendingPartyRowId && newParty) {
            page.updateRowFields(pendingPartyRowId, {
              partyCode: newParty.partyCodeNo,
              partyName: newParty.tradeName || newParty.partyName,
            });
          }
          setIsPartyDrawerOpen(false);
          setPendingPartyRowId(null);
        }}
      />
    </>
  );
}

function BeginningBalanceUploaderActionSkeleton() {
  return (
    <div className="grid gap-5">
      <AppSkeleton className="h-16 w-full rounded-lg" />
      <AppSkeleton className="h-10 w-64 rounded-md" />
      <AppSkeleton className="h-44 w-full rounded-lg" />
      <AppSkeleton className="h-72 w-full rounded-lg" />
    </div>
  );
}
