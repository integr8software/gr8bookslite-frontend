"use client";

import {
  PostDatedCheckApiPath,
  PostDatedCheckRowNumberColumnWidth,
} from "@gr8books/frontend/products/books/constants/cash-receipts/post-dated-check/PostDatedCheckConstants";
import {
  TransactionAttachmentMaxFileSizeBytes,
  TransactionAttachmentMaxTotalSizeBytes,
} from "@gr8books/frontend/products/books/constants/transaction-setup/TransactionAttachmentConstants";
import { getPostDatedCheckTotal } from "@gr8books/frontend/products/books/data/cash-receipts/post-dated-check/PostDatedCheckData";
import { useApprovalSubmissionPreview } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalSubmissionPreview";
import {
  usePostDatedCheckForm,
  type UsePostDatedCheckFormOptions,
} from "@gr8books/frontend/products/books/hooks/cash-receipts/post-dated-check/usePostDatedCheckForm";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { PostDatedCheckActionHeader } from "@gr8books/frontend/products/books/ui/cash-receipts/post-dated-check/action/PostDatedCheckActionHeader";
import { PostDatedCheckDetailsFields } from "@gr8books/frontend/products/books/ui/cash-receipts/post-dated-check/action/PostDatedCheckDetailsFields";
import { PostDatedCheckEntrySection } from "@gr8books/frontend/products/books/ui/cash-receipts/post-dated-check/entries/PostDatedCheckEntrySection";
import { PostDatedCheckReleaseSection } from "@gr8books/frontend/products/books/ui/cash-receipts/post-dated-check/entries/PostDatedCheckReleaseSection";
import { PostDatedCheckSpotlightTutorial } from "@gr8books/frontend/products/books/ui/cash-receipts/post-dated-check/PostDatedCheckSpotlightTutorial";
import { PartiesDrawer } from "@gr8books/frontend/products/books/ui/parties/dialogs/PartiesDrawer";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";
import { SalesDocumentSupportSections } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesDocumentSupportSections";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

export function PostDatedCheckForm(props: UsePostDatedCheckFormOptions) {
  const form = usePostDatedCheckForm(props);
  const partyStore = usePartiesStore();
  const totalAmount = getPostDatedCheckTotal(form.values.details);
  const { message: approvalMessage, completesOnSave } = useApprovalSubmissionPreview({
    moduleCode: "PDCW",
    amount: totalAmount,
    enabled: form.isConfirmingSubmit,
    documentLabel: "post dated check",
    completedVerb: "post",
  });

  return (
    <section className="grid gap-5">
      {props.scope.mode === "view" ? null : <PostDatedCheckSpotlightTutorial tourId="form" />}
      <PostDatedCheckActionHeader
        title={form.title}
        mode={props.scope.mode}
        canSubmit={form.canSubmit}
        editHref={form.editHref}
        hasDiscardableChanges={form.hasDiscardableChanges}
        isReadonly={form.isReadonly}
        isSaving={form.isSaving}
        onDiscard={form.discardChanges}
        onSaveDraft={form.saveDraft}
        onSubmit={form.requestSubmit}
      />
      {form.notice ? (
        <p role="status" className="rounded-lg border border-skyblue/30 bg-skyblue/10 p-3 text-sm font-semibold text-darknavy">
          {form.notice}
        </p>
      ) : null}
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (!form.isReadonly && !form.isSaving) form.saveDraft();
        }}
      >
        <PostDatedCheckDetailsFields
          values={form.values}
          errors={form.errors}
          isReadonly={form.isReadonly}
          isLoadingParties={form.isLoadingParties}
          isNumberReadonly={form.isNumberReadonly}
          partiesError={form.partiesError}
          partyOptions={form.partyOptions}
          registryNo={form.registryNo}
          status={form.savedRecordId ? form.status : "Open"}
          onAddParty={!form.isReadonly && partyStore.permissions.canCreate ? form.openPartyDrawer : undefined}
          onChangeType={form.changeType}
          onSelectParty={form.selectParty}
          onUpdateField={form.updateField}
        />
        <div className="min-w-0" data-spotlight-id="post-dated-check-references">
          <ModuleReferenceTable
            collapsible
            matchDataEntrySizing
            number={3}
            rowNumberColumnWidth={PostDatedCheckRowNumberColumnWidth}
            rows={form.referenceRows}
            emptyMessage={form.referencesMessage}
          />
        </div>
        <div className="min-w-0" data-spotlight-id="post-dated-check-checks">
          {form.values.type === "Release" && !form.isReadonly ? (
            <PostDatedCheckReleaseSection
              checks={form.releaseChecks}
              error={form.errors.details}
              hasParty={Boolean(form.values.partyId)}
              isLoading={form.isLoadingAvailableChecks}
              loadError={form.availableChecksError}
              selectedChecks={form.values.details}
              selectedSourceIds={form.selectedSourceIds}
              unavailableSourceIds={form.unavailableSourceIds}
              onRetry={form.retryAvailableChecks}
              onToggle={form.toggleReleaseCheck}
            />
          ) : (
            <PostDatedCheckEntrySection
              rows={form.values.details}
              isReadonly={form.isReadonly}
              error={form.errors.details}
              detailErrors={form.errors.detailErrors}
              onCheckNumberBlur={form.checkDuplicateCheckNumber}
              onAddRows={form.addRows}
              onClearRow={form.clearRow}
              onRemoveRow={form.removeRow}
              onDuplicateRow={form.duplicateRow}
              onInsertRow={form.insertRow}
              onMoveRow={form.moveRow}
              onUpdateRow={form.updateRow}
            />
          )}
        </div>
      </form>
      <div className="min-w-0" data-spotlight-id="post-dated-check-support">
        <SalesDocumentSupportSections
          moduleCode="PDCW"
          moduleName="Post Dated Check"
          apiPath={PostDatedCheckApiPath}
          recordId={form.savedRecordId}
          status={form.status}
          number={5}
          attachments={
            <TransactionFileAttachmentFields
              attachments={form.attachments}
              compact
              enableOcr={form.values.type === "Lodgment"}
              inputId="post-dated-check-file-attachments"
              inputName="postDatedCheckAttachments"
              isReadonly={form.isReadonly}
              maxFileSizeBytes={TransactionAttachmentMaxFileSizeBytes}
              maxTotalFileSizeBytes={TransactionAttachmentMaxTotalSizeBytes}
              moduleCode="PDCW"
              preserveDataUrl
              uploadTitle="Attach Post Dated Check Files"
              onAttachmentsChange={form.setAttachments}
              onOcrApply={form.applyOcr}
            />
          }
        />
      </div>
      <AppDialog
        isOpen={form.isConfirmingSubmit}
        isPending={form.isSaving}
        title="Save Post Dated Check?"
        description={
          approvalMessage
            ? `${approvalMessage} Once posted, it can no longer be changed.`
            : "The draft is saved first. An applicable approval rule will route it for approval. Otherwise, it will post now and can no longer be changed."
        }
        confirmLabel="Save"
        tone="question"
        onCancel={form.cancelSubmit}
        onConfirm={() => form.confirmSubmit()}
        secondaryAction={completesOnSave ? { label: "Save and Approve", onClick: () => form.confirmSubmit(true) } : undefined}
      />
      <PartiesDrawer
        isOpen={!form.isReadonly && form.isPartyDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        onAddRecord={partyStore.addRecord}
        onClose={form.closePartyDrawer}
        onCreateParty={(party) => void form.selectCreatedParty(party.id)}
      />
    </section>
  );
}
