"use client";

import { Suspense, useMemo } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { FileText } from "lucide-react";
import { SalesQuotationActionPageCopy } from "@/app/src/constants/modules/sales/sales-quotation/SalesQuotationConstants";
import { useSalesQuotationActionPage } from "@/app/src/hooks/modules/sales/sales-quotation/useSalesQuotationActionPage";
import { ModuleHeader } from "@/app/src/ui/shared/module/layout/ModuleHeader";
import { SalesQuotationEntrySection } from "@/app/src/ui/modules/sales/sales-quotation/entries/SalesQuotationEntrySection";
import { SalesQuotationNotFound } from "@/app/src/ui/modules/sales/sales-quotation/action/SalesQuotationNotFound";
import { SalesQuotationReportPreview } from "@/app/src/ui/modules/sales/sales-quotation/reports/SalesQuotationReportPreview";
import { SalesQuotationDetailsFields } from "@/app/src/ui/modules/sales/sales-quotation/action/SalesQuotationDetailsFields";
import { SalesQuotationActionHeader } from "@/app/src/ui/modules/sales/sales-quotation/action/SalesQuotationActionHeader";
import { SalesQuotationHref } from "@/app/src/constants/modules/sales/sales-quotation/SalesQuotationConstants";
import { SalesOrderHref } from "@/app/src/constants/modules/sales/sales-order/SalesOrderConstants";
import { ModuleTransactionTracker } from "@/app/src/ui/shared/module/transaction-layout/ModuleTransactionTracker";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";
import { showApprovalRequiredToast } from "@/app/src/ui/shared/module/transaction-layout/ApprovalRequiredToast";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import { getPartyDisplayName } from "@/app/src/data/modules/party-management/PartyManagementData";
import { useItemManagementStore } from "@/app/src/hooks/modules/item-management/items/useItemManagement";
import type { ItemRecord } from "@/app/src/types/modules/item-management/items/ItemManagementTypes";

export function SalesQuotationActionPage() {
  return (
    <Suspense fallback={<SalesQuotationFormSkeleton />}>
      <SalesQuotationActionPageInner />
    </Suspense>
  );
}

function SalesQuotationActionPageInner() {
  const page = useSalesQuotationActionPage();
  const router = useRouter();
  const parties = usePartyManagementStore((state) => state.records);
  const sellableItems = useItemManagementStore(selectSellableItems);
  const partyOptions = useMemo(() => {
    const options = parties
      .filter((party) => party.status === "Active" && party.partyCodeNo.trim())
      .map((party) => ({
        label: party.partyCodeNo,
        name: getPartyDisplayName(party),
        selectedDetails: party.partyCodeNo,
        value: party.partyCodeNo,
      }));

    if (page.values.partyCode && !options.some((option) => option.value === page.values.partyCode)) {
      options.unshift({
        label: page.values.partyCode,
        name: page.values.partyName || page.values.partyCode,
        selectedDetails: page.values.partyCode,
        value: page.values.partyCode,
      });
    }

    return options;
  }, [parties, page.values.partyCode, page.values.partyName]);
  const title = getSalesQuotationTitle(page.mode, page.existingRequest?.transNo);

  function selectParty(partyCode: string, partyName: string) {
    const party = parties.find((record) => record.partyCodeNo === partyCode);
    const address = party?.addresses.find((item) => item.isBilling) ?? party?.addresses.find((item) => item.isDefault) ?? party?.address;

    page.updateField("partyCode", partyCode);
    page.updateField("partyName", partyName);
    page.updateField(
      "partyAddress",
      address
        ? [address.addressLine1, address.addressLine2, address.barangay, address.cityMunicipality, address.province, address.region]
            .map((part) => part.trim())
            .filter(Boolean)
            .join(", ")
        : "",
    );
  }

  async function handleTrackerStepClick(step: { code: string }) {
    if (step.code !== "SO") return;

    const quotation = page.isReadonly || page.values.status === "For Approval"
      ? page.existingRequest
      : await page.handleSubmit(false);
    if (!quotation) return;

    const nextStep = new URL(`${SalesOrderHref}/add`, window.location.origin);
    nextStep.searchParams.set("sourceSalesQuotationId", quotation.id);

    if (quotation.status === "Approved") {
      router.push(`${nextStep.pathname}${nextStep.search}`);
      return;
    }

    showApprovalRequiredToast({
      moduleCode: "SQ",
      moduleLabel: "Sales Quotation",
      documentNo: quotation.transNo,
      referenceId: quotation.id,
      returnTo: `${nextStep.pathname}${nextStep.search}`,
      navigate: router.push,
    });
  }

  if (page.needsRecord && page.isLoading) {
    return <SalesQuotationFormSkeleton />;
  }

  if (page.needsRecord && !page.existingRequest) {
    return <SalesQuotationNotFound />;
  }

  return (
    <section className="sales-quotation-form-page grid gap-5">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={title}
        description={SalesQuotationActionPageCopy[page.mode].description}
        eyebrow={
          <>
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Sales document
          </>
        }
        actions={<SalesQuotationActionHeader page={page} />}
      />

      <ModuleTransactionTracker
        currentStep="SQ"
        onStepClick={handleTrackerStepClick}
        steps={[
          {
            code: "SQ",
            label: "Sales Quotation",
            documentNo: page.values.transNo,
            href: page.existingRequest ? `${SalesQuotationHref}/view/${page.existingRequest.id}` : undefined,
          },
          { code: "SO", label: "Sales Order", href: SalesOrderHref },
        ]}
      />

      <div className="grid min-w-0 gap-4 xl:grid-cols-2">
        <ModuleSection number={1} title="Customer Information" collapsible>
          <SalesQuotationDetailsFields
            section="customer"
            isReadonly={page.isReadonly}
            partyOptions={partyOptions}
            values={page.values}
            onSelectParty={selectParty}
            onUpdateField={page.updateField}
          />
        </ModuleSection>
        <ModuleSection number={2} title="Quotation Information" collapsible>
          <SalesQuotationDetailsFields
            section="quotation"
            isReadonly={page.isReadonly}
            isTransactionNumberReadonly={page.isTransactionNumberReadonly}
            partyOptions={partyOptions}
            values={page.values}
            onSelectParty={selectParty}
            onUpdateField={page.updateField}
          />
        </ModuleSection>
      </div>
      <ModuleSection number={3} title="Quotation Items" collapsible flush>
        <SalesQuotationEntrySection
          error={page.errors.items}
          isReadonly={page.isReadonly}
          itemOptions={sellableItems}
          rows={page.values.items}
          onRowsChange={page.updateItems}
        />
      </ModuleSection>

      <SalesQuotationReportPreview isOpen={page.showPreview} onClose={() => page.setShowPreview(false)} record={page.previewRecord} />
    </section>
  );
}

function selectSellableItems({ items }: { items: ItemRecord[] }) {
  return items.filter((item) => item.status === "Active" && item.sellable);
}

function SalesQuotationFormSkeleton() {
  return (
    <section className="grid gap-5">
      <div className="h-36 animate-pulse rounded-xl bg-white shadow-sm" />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="h-96 animate-pulse rounded-lg bg-white shadow-sm" />
        <div className="h-64 animate-pulse rounded-lg bg-white shadow-sm" />
      </div>
    </section>
  );
}

function getSalesQuotationTitle(mode: string, transNo?: string) {
  if (mode === "add") {
    return SalesQuotationActionPageCopy.add.title;
  }

  if (mode === "edit") {
    return `${SalesQuotationActionPageCopy.edit.title} ${transNo ?? ""}`;
  }

  return `${SalesQuotationActionPageCopy.view.title} ${transNo ?? ""}`;
}
