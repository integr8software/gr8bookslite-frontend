"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { showApprovalRequiredToast } from "@/app/src/ui/shared/module/transaction-layout/ApprovalRequiredToast";
import { SalesQuotationHref } from "@/app/src/constants/modules/sales/sales-quotation/SalesQuotationConstants";
import { DeliveryReceiptHref } from "@/app/src/constants/modules/inventory/delivery-receipt/DeliveryReceiptConstants";
import { SalesOrderHref } from "@/app/src/constants/modules/sales/sales-order/SalesOrderConstants";
import { ModuleReferenceTable } from "@/app/src/ui/shared/module/transaction-layout/ModuleReferenceTable";
import { ModuleTransactionTracker } from "@/app/src/ui/shared/module/transaction-layout/ModuleTransactionTracker";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";
import { useSalesOrderActionPage } from "@/app/src/hooks/modules/sales/sales-order/useSalesOrderActionPage";
import { SalesOrderEntrySection } from "@/app/src/ui/modules/sales/sales-order/entries/SalesOrderEntrySection";
import { SalesOrderReportPreview } from "@/app/src/ui/modules/sales/sales-order/reports/SalesOrderReportPreview";
import { SalesOrderDetailsFields } from "@/app/src/ui/modules/sales/sales-order/action/SalesOrderDetailsFields";
import { SalesOrderActionHeader } from "@/app/src/ui/modules/sales/sales-order/action/SalesOrderActionHeader";
import { SalesOrderNotFound } from "@/app/src/ui/modules/sales/sales-order/action/SalesOrderNotFound";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import { getPartyDisplayName } from "@/app/src/data/modules/party-management/PartyManagementData";

export function SalesOrderActionPage() {
  const page = useSalesOrderActionPage();
  const router = useRouter();
  const parties = usePartyManagementStore((state) => state.records);
  const [showPreview, setShowPreview] = useState(false);
  const sourceQuotation = page.allQuotations.find((quotation) => quotation.transNo === page.values.referenceNo);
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
    page.updateField("contactPerson", party?.contactPerson ?? "");
    page.updateField("contactNo", party?.contactNo ?? "");
  }

  async function handleTrackerStepClick(step: { code: string; href?: string }) {
    if (step.code !== "DR") {
      if (step.href) router.push(step.href);
      return;
    }
    const order = page.isReadonly ? page.existingOrder : await page.save(false);
    if (!order) return;
    const nextStep = new URL(`${DeliveryReceiptHref}/add`, window.location.origin);
    nextStep.searchParams.set("sourceSalesOrderId", order.id);
    if (order.status === "Approved") {
      router.push(`${nextStep.pathname}${nextStep.search}`);
      return;
    }
    showApprovalRequiredToast({
      moduleCode: "SO",
      moduleLabel: "Sales Order",
      documentNo: order.transNo,
      referenceId: order.id,
      returnTo: `${nextStep.pathname}${nextStep.search}`,
      navigate: router.push,
    });
  }

  if (page.needsRecord && !page.isLoading && !page.existingOrder) {
    return <SalesOrderNotFound />;
  }

  if (page.needsRecord && page.isLoading && !page.existingOrder) {
    return <div className="rounded-lg border border-darknavy/10 bg-white p-6 text-sm text-slate-500">Loading sales order…</div>;
  }

  return (
    <section className="grid gap-5">
      <SalesOrderActionHeader page={page} isPreviewOpen={showPreview} onTogglePreview={() => setShowPreview((current) => !current)} />
      <ModuleTransactionTracker
        currentStep="SO"
        onStepClick={handleTrackerStepClick}
        steps={[
          {
            code: "SQ",
            label: "Sales Quotation",
            documentNo: page.values.referenceNo || undefined,
            href: sourceQuotation ? `${SalesQuotationHref}/view/${sourceQuotation.id}` : SalesQuotationHref,
          },
          {
            code: "SO",
            label: "Sales Order",
            documentNo: page.values.transNo,
            href: page.existingOrder ? `${SalesOrderHref}/view/${page.existingOrder.id}` : undefined,
          },
          { code: "DR", label: "Delivery Receipt", href: DeliveryReceiptHref },
        ]}
      />
      <div className="grid min-w-0 gap-4 xl:grid-cols-2">
        <ModuleSection number={1} title="Customer Information" collapsible>
          <SalesOrderDetailsFields
            section="customer"
            isReadonly={page.isReadonly}
            partyOptions={partyOptions}
            values={page.values}
            onSelectParty={selectParty}
            onUpdateField={page.updateField}
          />
        </ModuleSection>
        <ModuleSection number={2} title="Order Information" collapsible>
          <SalesOrderDetailsFields
            section="order"
            isReadonly={page.isReadonly}
            partyOptions={partyOptions}
            values={page.values}
            onSelectParty={selectParty}
            onUpdateField={page.updateField}
          />
        </ModuleSection>
      </div>
      <ModuleReferenceTable
        number={3}
        collapsible
        rows={
          page.values.referenceNo
            ? [
                {
                  moduleRefNo: page.values.referenceNo,
                  sourceModule: "Sales Quotation",
                  referenceDate: sourceQuotation?.prDate,
                  onView: sourceQuotation ? () => router.push(`${SalesQuotationHref}/view/${sourceQuotation.id}`) : undefined,
                },
              ]
            : []
        }
      />
      <ModuleSection number={4} title="Order Items" collapsible flush>
        <SalesOrderEntrySection
          error={page.errors.items}
          isReadonly={page.isReadonly}
          rows={page.values.items}
          onRowsChange={(items) => page.updateField("items", items)}
        />
      </ModuleSection>
      <SalesOrderReportPreview isOpen={showPreview} onClose={() => setShowPreview(false)} record={page.previewRecord} />
    </section>
  );
}
