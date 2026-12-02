"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  PurchaseJournalAttachmentMaxFileSizeBytes,
  PurchaseJournalHref,
  PurchaseJournalModuleCode,
  PurchaseJournalModuleLabel,
} from "@gr8books/frontend/products/books/constants/purchasing/purchase-journal/PurchaseJournalConstants";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/charts-of-accounts/useChartOfAccountsLookup";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenter";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { usePurchaseJournalFormPage } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-journal/usePurchaseJournalFormPage";
import type { ResponsibilityCenter } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";
import type { PartyAddress, PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import type {
  PurchaseJournalAccountingEntry,
  PurchaseJournalFormValues,
  PurchaseJournalStatus,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-journal/PurchaseJournalTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { PurchaseJournalDetailsFields } from "@gr8books/frontend/products/books/ui/purchasing/purchase-journal/form/PurchaseJournalDetailsFields";
import { PurchaseJournalFormHeader } from "@gr8books/frontend/products/books/ui/purchasing/purchase-journal/form/PurchaseJournalFormHeader";
import {
  PurchaseJournalEntrySection,
  PurchaseJournalTotalsSummary,
} from "@gr8books/frontend/products/books/ui/purchasing/purchase-journal/entries/PurchaseJournalEntrySection";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleApprovalAuditPanel, type ModuleApprovalTimelineItem } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

type PendingAction =
  | { kind: "save"; isDraft: boolean }
  | { kind: "discard" }
  | { kind: "status"; status: PurchaseJournalStatus; title: string; description: string; confirmLabel: string; message: string; tone: "success" | "danger" };

export function PurchaseJournalFormPage() {
  return (
    <Suspense fallback={<PurchaseJournalFormSkeleton />}>
      <PurchaseJournalFormPageInner />
    </Suspense>
  );
}

function PurchaseJournalFormPageInner() {
  const page = usePurchaseJournalFormPage();
  const partyStore = usePartyManagementStore();
  const responsibilityCenterStore = useResponsibilityCenterStore();
  const postingAccountsQuery = usePostingAccountLookup();
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  const partyOptions = useMemo(() => createVendorOptions(partyStore.records, page.values), [partyStore.records, page.values]);
  const responsibilityCenterOptions = useMemo(
    () => createResponsibilityCenterOptions(responsibilityCenterStore.centers),
    [responsibilityCenterStore.centers],
  );
  const lineResponsibilityCenterOptions = useMemo(
    () => responsibilityCenterOptions.map((option) => ({ ...option, value: option.name })),
    [responsibilityCenterOptions],
  );
  const accountOptions = useMemo(
    () => createAccountOptions(postingAccountsQuery.data ?? [], page.values.accountingEntries),
    [page.values.accountingEntries, postingAccountsQuery.data],
  );
  const approvalHistory = useMemo(() => buildApprovalTimeline(page.values.status, Boolean(page.existingRecord)), [page.existingRecord, page.values.status]);

  if (page.isLoading) return <PurchaseJournalFormSkeleton />;
  if (page.needsRecord && !page.existingRecord) return <PurchaseJournalNotFound />;

  function selectParty(partyCode: string, partyName: string) {
    const record = partyStore.records.find((party) => party.partyCodeNo === partyCode);
    page.selectSupplier(partyCode, partyName, record ? formatPartyAddress(getPartyBillingAddress(record)) : "", record?.tin ?? "");
  }

  async function confirmPendingAction() {
    if (!pendingAction) return;
    if (pendingAction.kind === "save") await page.handleSubmit(pendingAction.isDraft);
    if (pendingAction.kind === "discard") await page.handleDiscardDraft();
    if (pendingAction.kind === "status") await page.changeStatus(pendingAction.status, pendingAction.message);
    setPendingAction(null);
  }

  const dialog = getDialogCopy(pendingAction, page.mode);

  return (
    <section className="purchase-journal-form-page grid gap-5">
      <PurchaseJournalFormHeader
        existingRecordId={page.existingRecord?.id}
        isSubmitting={page.isSubmitting}
        mode={page.mode}
        values={page.values}
        onSubmit={() => setPendingAction({ kind: "save", isDraft: false })}
        onSaveAsDraft={() => setPendingAction({ kind: "save", isDraft: true })}
        onDiscardDraft={() => setPendingAction({ kind: "discard" })}
        onApprove={() =>
          setPendingAction({
            kind: "status",
            status: "Posted",
            title: "Approve and post this journal?",
            description: "The purchase journal will be marked Posted and locked from editing.",
            confirmLabel: "Approve & Post",
            message: "Purchase journal posted.",
            tone: "success",
          })
        }
        onDisapprove={() =>
          setPendingAction({
            kind: "status",
            status: "Disapproved",
            title: "Disapprove this journal?",
            description: "The purchase journal will be returned as Disapproved and can be edited and resubmitted.",
            confirmLabel: "Disapprove",
            message: "Purchase journal disapproved.",
            tone: "danger",
          })
        }
        onCancelJournal={() =>
          setPendingAction({
            kind: "status",
            status: "Cancelled",
            title: "Cancel this journal?",
            description: "The posted purchase journal will be marked Cancelled. This cannot be undone.",
            confirmLabel: "Cancel Journal",
            message: "Purchase journal cancelled.",
            tone: "danger",
          })
        }
      />

      <ModuleTransactionTracker
        currentStep="PJ"
        onStepClick={() => undefined}
        steps={[
          { code: "PR", label: "Purchase Request" },
          { code: "PO", label: "Purchase Order", documentNo: page.values.referenceNo || undefined },
          {
            code: "PJ",
            label: "Purchase Journal",
            documentNo: page.values.transNo,
            href: page.existingRecord ? `${PurchaseJournalHref}/view/${page.existingRecord.id}` : undefined,
          },
        ]}
      />

      <PurchaseJournalDetailsFields
        errors={page.errors}
        isReadonly={page.isReadonly}
        isTransactionNumberReadonly={page.isTransactionNumberReadonly}
        partyOptions={partyOptions}
        responsibilityCenterOptions={responsibilityCenterOptions}
        values={page.values}
        onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
        onSelectParty={selectParty}
        onSelectResponsibilityCenter={page.selectResponsibilityCenter}
        onUpdateField={page.updateField}
      />

      <TransactionSection number={3} title="Accounting Entries" flush collapsible className="overflow-hidden">
        <PurchaseJournalEntrySection
          accountOptions={accountOptions}
          error={page.errors.accountingEntries}
          isReadonly={page.isReadonly}
          partyOptions={partyOptions}
          responsibilityCenterOptions={lineResponsibilityCenterOptions}
          rows={page.values.accountingEntries}
          onRowsChange={page.updateAccountingEntries}
        />
      </TransactionSection>

      <PurchaseJournalTotalsSummary currency={page.values.currency} totals={page.totals} />

      <TransactionSection number={5} title="Attachments, Approval & Audit" flush collapsible>
        <ModuleApprovalAuditPanel
          compact
          currentApprover="-"
          approvalLevel="-"
          approvalHistory={approvalHistory}
          moduleName={PurchaseJournalModuleLabel}
          recordId={page.existingRecord?.id}
          isUnsaved={!page.existingRecord}
          attachments={
            <TransactionFileAttachmentFields
              attachments={page.attachments}
              inputId="purchase-journal-file-attachments"
              inputName="purchaseJournalAttachments"
              isReadonly={page.isReadonly}
              compact
              uploadTitle="Attach Purchase Journal Files"
              maxFileSizeBytes={PurchaseJournalAttachmentMaxFileSizeBytes}
              moduleCode={PurchaseJournalModuleCode}
              onAttachmentsChange={page.setAttachments}
            />
          }
        />
      </TransactionSection>

      <AppDialog
        confirmLabel={dialog.confirmLabel}
        description={dialog.description}
        iconTone={dialog.tone === "danger" ? "cancel" : "question"}
        isOpen={pendingAction !== null}
        isPending={page.isSubmitting}
        pendingLabel="Saving..."
        title={dialog.title}
        tone={dialog.tone}
        onCancel={() => setPendingAction(null)}
        onConfirm={confirmPendingAction}
      />
      <PartyManagementDrawer
        isOpen={!page.isReadonly && isPartyDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        suggestedPartyType="Vendor"
        onAddRecord={partyStore.addRecord}
        onClose={() => setIsPartyDrawerOpen(false)}
        onCreateParty={(record) => {
          page.selectSupplier(record.partyCodeNo, getPartyDisplayName(record), formatPartyAddress(getPartyBillingAddress(record)), record.tin);
          setIsPartyDrawerOpen(false);
        }}
      />
    </section>
  );
}

function getDialogCopy(action: PendingAction | null, mode: string) {
  if (action?.kind === "status") return action;
  if (action?.kind === "discard") {
    return {
      title: "Discard this purchase journal draft?",
      description: "This permanently deletes the saved draft and its entries. This action cannot be undone.",
      confirmLabel: "Discard Draft",
      tone: "danger" as const,
    };
  }
  if (action?.kind === "save" && action.isDraft) {
    return {
      title: "Save purchase journal as draft?",
      description: "Save this purchase journal in Draft status?",
      confirmLabel: "Save as Draft",
      tone: "success" as const,
    };
  }
  return {
    title: mode === "edit" ? "Save changes?" : "Save purchase journal?",
    description: "The purchase journal will be submitted for approval.",
    confirmLabel: mode === "edit" ? "Update" : "Save",
    tone: "success" as const,
  };
}

function buildApprovalTimeline(status: PurchaseJournalStatus, hasRecord: boolean): ModuleApprovalTimelineItem[] {
  if (!hasRecord) return [{ label: "Journal not saved", detail: "Approval history will appear after saving.", active: true }];

  const items: ModuleApprovalTimelineItem[] = [{ label: "Journal created", completed: true }];
  if (status === "Draft") items.push({ label: "Submit for approval", detail: "Waiting for the journal to be submitted.", active: true });
  if (status === "For Approval") items.push({ label: "Awaiting approval", active: true });
  if (status === "Posted") items.push({ label: "Approved and posted", completed: true });
  if (status === "Disapproved") items.push({ label: "Disapproved", rejected: true });
  if (status === "Cancelled") items.push({ label: "Approved and posted", completed: true }, { label: "Cancelled", rejected: true });
  return items;
}

function createVendorOptions(
  records: PartyInformationRecord[],
  values: Pick<PurchaseJournalFormValues, "vceCode" | "vceName">,
): AppAdvancedDropdownOption[] {
  const options: AppAdvancedDropdownOption[] = records
    .filter(
      (record) =>
        record.status === "Active" &&
        record.partyCodeNo.trim() &&
        record.partyTypes.some((partyType) => partyType.trim().toUpperCase() === "VENDOR"),
    )
    .map((record) => ({
      description: record.partyTypes.join(", "),
      label: record.partyCodeNo,
      name: getPartyDisplayName(record),
      selectedDetails: record.partyCodeNo,
      value: record.partyCodeNo,
    }));

  if (values.vceCode && !options.some((option) => option.value === values.vceCode)) {
    options.unshift({
      description: "Current supplier",
      label: values.vceCode,
      name: values.vceName || values.vceCode,
      selectedDetails: values.vceCode,
      value: values.vceCode,
    });
  }

  return options;
}

function createResponsibilityCenterOptions(records: ResponsibilityCenter[]): AppAdvancedDropdownOption[] {
  return records
    .filter((record) => record.status === "Active" && record.code.trim())
    .map((record) => ({
      description: `${record.category} · ${record.financialType}`,
      label: record.code,
      name: record.name,
      selectedDetails: record.code,
      value: record.id,
    }));
}

function createAccountOptions(
  accounts: { accountCode: string; accountTitle: string; accountType?: string }[],
  entries: PurchaseJournalAccountingEntry[],
) {
  const options = accounts.map((account) => ({
    accountCode: account.accountCode,
    accountTitle: account.accountTitle,
    description: account.accountType ?? "",
    label: account.accountCode,
    name: account.accountTitle,
    value: account.accountCode,
  }));
  const known = new Set(options.map((option) => option.value));

  for (const entry of entries) {
    if (entry.accountCode && !known.has(entry.accountCode)) {
      known.add(entry.accountCode);
      options.unshift({
        accountCode: entry.accountCode,
        accountTitle: entry.accountTitle,
        description: "Current account",
        label: entry.accountCode,
        name: entry.accountTitle || entry.accountCode,
        value: entry.accountCode,
      });
    }
  }

  return options;
}

function getPartyBillingAddress(record: PartyInformationRecord) {
  return (
    record.addresses.find((address) => address.isBilling) ??
    record.addresses.find((address) => address.isDefault) ??
    record.address
  );
}

function formatPartyAddress(address?: PartyAddress | null) {
  if (!address) return "";
  return [address.addressLine1, address.addressLine2, address.barangay, address.cityMunicipality, address.province, address.region]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}

function PurchaseJournalNotFound() {
  return (
    <section className="grid gap-5">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Purchase Journal Not Found"
        description="The selected purchase journal could not be found."
        actions={
          <Link href={PurchaseJournalHref} className={moduleHeaderActionClassNames.secondary}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to List
          </Link>
        }
      />
    </section>
  );
}

function PurchaseJournalFormSkeleton() {
  return (
    <section className="grid gap-5">
      <div className="h-36 animate-pulse rounded-xl bg-white shadow-sm" />
      <div className="grid gap-5 xl:grid-cols-2">
        <div className="h-80 animate-pulse rounded-lg bg-white shadow-sm" />
        <div className="h-80 animate-pulse rounded-lg bg-white shadow-sm" />
      </div>
      <div className="h-64 animate-pulse rounded-lg bg-white shadow-sm" />
    </section>
  );
}
