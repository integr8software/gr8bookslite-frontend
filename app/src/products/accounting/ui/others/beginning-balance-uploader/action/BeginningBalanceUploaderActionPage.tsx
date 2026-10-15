"use client";

import { Suspense, useState } from "react";
import { useParams } from "next/navigation";
import {
  BeginningBalanceUploaderDetailsTabs,
} from "@/app/src/products/accounting/constants/others/beginning-balance-uploader/BeginningBalanceUploaderConstants";
import { useBeginningBalanceUploaderActionPage } from "@/app/src/products/accounting/hooks/others/beginning-balance-uploader/useBeginningBalanceUploaderActionPage";
import { usePartyManagementStore } from "@/app/src/products/accounting/hooks/party-management/usePartyManagement";
import type { BeginningBalanceUploaderActionMode } from "@/app/src/products/accounting/types/others/beginning-balance-uploader/BeginningBalanceUploaderTypes";
import type { PartyInformationRecord } from "@/app/src/products/accounting/types/party-management/PartyManagementTypes";
import { BeginningBalanceUploaderActionHeader } from "@/app/src/products/accounting/ui/others/beginning-balance-uploader/action/BeginningBalanceUploaderActionHeader";
import { BeginningBalanceUploaderDetailsFields } from "@/app/src/products/accounting/ui/others/beginning-balance-uploader/action/BeginningBalanceUploaderDetailsFields";
import { BeginningBalanceUploaderFileAttachmentFields } from "@/app/src/products/accounting/ui/others/beginning-balance-uploader/action/BeginningBalanceUploaderFileAttachmentFields";
import { BeginningBalanceUploaderNotFound } from "@/app/src/products/accounting/ui/others/beginning-balance-uploader/action/BeginningBalanceUploaderNotFound";
import { BeginningBalanceUploaderEntrySection } from "@/app/src/products/accounting/ui/others/beginning-balance-uploader/entries/BeginningBalanceUploaderEntrySection";
import { openBeginningBalanceUploaderPdf } from "@/app/src/products/accounting/ui/others/beginning-balance-uploader/reports/BeginningBalanceUploaderPdf";
import { BeginningBalanceUploaderReportPreview } from "@/app/src/products/accounting/ui/others/beginning-balance-uploader/reports/BeginningBalanceUploaderReportPreview";
import { PartyManagementDrawer } from "@/app/src/products/accounting/ui/party-management/dialogs/PartyManagementDrawer";
import { AppSkeleton } from "@/app/src/shared/ui/feedback/AppSkeleton";
import { ModuleTabs } from "@/app/src/shared/ui/modules/screen-elements/ModuleTabs";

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
  const partyStore = usePartyManagementStore();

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

      <PartyManagementDrawer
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
