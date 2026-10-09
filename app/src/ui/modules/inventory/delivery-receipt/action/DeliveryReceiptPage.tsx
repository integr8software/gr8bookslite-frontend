"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { DeliveryReceiptHref } from "@/app/src/constants/modules/inventory/delivery-receipt/DeliveryReceiptConstants";
import { useDeliveryReceiptActionForm } from "@/app/src/hooks/modules/inventory/delivery-receipt/useDeliveryReceipt";
import type { DeliveryReceiptActionMode } from "@/app/src/types/modules/inventory/delivery-receipt/DeliveryReceiptTypes";
import { DeliveryReceiptDetailsForm } from "@/app/src/ui/modules/inventory/delivery-receipt/action/DeliveryReceiptContent";
import { DeliveryReceiptFormHeader } from "@/app/src/ui/modules/inventory/delivery-receipt/action/DeliveryReceiptPageHeader";
import { DeliveryReceiptEntrySection } from "@/app/src/ui/modules/inventory/delivery-receipt/entries/DeliveryReceiptEntrySection";
import { DeliveryReceiptNotFound } from "@/app/src/ui/modules/inventory/delivery-receipt/overview/DeliveryReceiptNotFound";
import { openDeliveryReceiptPdf } from "@/app/src/ui/modules/inventory/delivery-receipt/reports/DeliveryReceiptPdf";
import { DeliveryReceiptReportPreview } from "@/app/src/ui/modules/inventory/delivery-receipt/reports/DeliveryReceiptReportPreview";
import type { AppCopyFromRecord } from "@/app/src/types/shared/transaction-setup/AppCopyFromTypes";
import { SalesOrderHref } from "@/app/src/constants/modules/sales/sales-order/SalesOrderConstants";
import { SalesInvoiceHref } from "@/app/src/constants/modules/sales/sales-invoice/SalesInvoiceConstants";
import { useSalesOrderStore } from "@/app/src/hooks/modules/sales/sales-order/useSalesOrder";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import { getPartyDisplayName } from "@/app/src/data/modules/party-management/PartyManagementData";
import { useProjectMaintenanceLookup } from "@/app/src/hooks/modules/project-maintenance/useProjectMaintenance";
import { createProjectNameLookupOptions } from "@/app/src/data/modules/project-maintenance/ProjectMaintenanceLookupData";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import { ModuleReferenceTable } from "@/app/src/ui/shared/module/transaction-layout/ModuleReferenceTable";
import { ModuleTransactionTracker } from "@/app/src/ui/shared/module/transaction-layout/ModuleTransactionTracker";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";
import { useWarehousesStore } from "@/app/src/hooks/modules/warehouse-management/warehouses/useWarehouses";
import { useTermsMaintenanceStore } from "@/app/src/hooks/modules/financial-maintenance/terms-maintenance/useTermsMaintenance";
import { useResponsibilityCenterLookup } from "@/app/src/hooks/modules/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { fetchUnitsOfMeasurement } from "@/app/src/services/modules/item-management/unit-of-measurement/UnitOfMeasurementApi";
import { UnitOfMeasurementQueryKeys } from "@/app/src/services/modules/item-management/unit-of-measurement/UnitOfMeasurementQueryKeys";
import { useTaxDefinitionOptions } from "@/app/src/hooks/shared/tax/useTaxDefinitionOptions";
import { useTaxes } from "@/app/src/hooks/shared/tax/useTaxOptions";

export function DeliveryReceiptActionPage() {
  const params = useParams<{ recordId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const { isFetching: salesOrdersAreFetching, orders: salesOrders } = useSalesOrderStore();
  const parties = usePartyManagementStore((state) => state.records);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const { warehouses } = useWarehousesStore();
  const { terms } = useTermsMaintenanceStore();
  const responsibilityCentersQuery = useResponsibilityCenterLookup({ status: "Active" });
  const unitsQuery = useQuery({
    enabled: activeCompanyId !== null,
    queryKey: UnitOfMeasurementQueryKeys.list(),
    queryFn: fetchUnitsOfMeasurement,
    retry: false,
  });
  const taxDefinitionOptions = useTaxDefinitionOptions({ transactionScope: "SALE" });
  const taxCodesQuery = useTaxes();
  const projectOptionsQuery = useProjectMaintenanceLookup();
  const [sourceSalesOrderId, setSourceSalesOrderId] = useState<string | null>(null);
  const appliedSourceOrderRef = useRef<string | null>(null);
  const receiptForm = useDeliveryReceiptActionForm(mode, recordId, (savedReceipt) => {
    router.replace(`${DeliveryReceiptHref}/view/${savedReceipt.id}`);
  });
  const copySalesOrderRef = useRef(receiptForm.copyFromSources);
  const copyFromRecords = useMemo<AppCopyFromRecord[]>(() => {
    const salesOrderRecords = salesOrders
      .filter((order) => order.status === "Approved")
      .map((order) => ({
        documentDate: order.prDate,
        id: `sales-order:${order.id}`,
        partyName: order.partyName,
        source: "Sales Order",
        sourceNo: order.transNo,
      }));
    return salesOrderRecords;
  }, [salesOrders]);
  const referencedOrder = useMemo(
    () => salesOrders.find((order) => order.transNo === receiptForm.values.soNo),
    [receiptForm.values.soNo, salesOrders],
  );
  const partyOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = parties
      .filter((party) => party.status === "Active" && party.partyCodeNo.trim())
      .map((party) => ({
        label: party.partyCodeNo,
        name: getPartyDisplayName(party),
        selectedDetails: party.partyCodeNo,
        value: party.partyCodeNo,
      }));

    const code = receiptForm.values.vceCode.trim();
    const name = receiptForm.values.vceName.trim();
    if (name && !options.some((option) => option.value === (code || name))) {
      options.unshift({
        label: code,
        name,
        selectedDetails: code,
        value: code || name,
      });
    }

    return options;
  }, [parties, receiptForm.values.vceCode, receiptForm.values.vceName]);
  const projectOptions = useMemo(
    () =>
      createProjectNameLookupOptions({
        currentProjectCode: receiptForm.values.projectRef,
        currentProjectName: receiptForm.values.projectName,
        options: projectOptionsQuery.data ?? [],
      }),
    [receiptForm.values.projectName, receiptForm.values.projectRef, projectOptionsQuery.data],
  );
  const warehouseOptions = useMemo<AppAdvancedDropdownOption[]>(
    () => [
      { name: "--Select Warehouse--", value: "" },
      ...warehouses
        .filter((warehouse) => warehouse.status === "Active")
        .map((warehouse) => ({ name: warehouse.name, value: warehouse.name, label: warehouse.code })),
    ],
    [warehouses],
  );
  const termOptions = useMemo<AppAdvancedDropdownOption[]>(
    () => [
      { name: "--Select Terms--", value: "" },
      ...terms.filter((term) => term.status === "Active").map((term) => ({ name: term.name, value: term.name })),
    ],
    [terms],
  );
  const responsibilityCenterOptions = useMemo<AppAdvancedDropdownOption[]>(
    () => (responsibilityCentersQuery.data ?? []).map((center) => ({
      name: center.name,
      label: center.code,
      value: center.code,
      selectedDetails: center.code,
    })),
    [responsibilityCentersQuery.data],
  );
  const uomOptions = useMemo<AppAdvancedDropdownOption[]>(
    () => (unitsQuery.data?.records ?? []).filter((unit) => unit.status === "Active").map((unit) => ({
      name: unit.symbol,
      value: unit.symbol,
      label: unit.name,
    })),
    [unitsQuery.data?.records],
  );
  const vatTypeOptions = useMemo<AppAdvancedDropdownOption[]>(
    () => taxDefinitionOptions.options.map((option) => ({ ...option, value: option.value })),
    [taxDefinitionOptions.options],
  );
  const atcCodeOptions = useMemo<AppAdvancedDropdownOption[]>(
    () => {
      const uniqueCodes = new Map<string, AppAdvancedDropdownOption>();
      for (const tax of taxCodesQuery.data ?? []) {
        const code = tax.officialAtcCode?.trim() || "";
        if (code && !uniqueCodes.has(code)) {
          uniqueCodes.set(code, { name: tax.taxDescription || code, label: code, value: code });
        }
      }
      return [...uniqueCodes.values()];
    },
    [taxCodesQuery.data],
  );

  function selectParty(partyCode: string) {
    const party = parties.find((record) => record.partyCodeNo === partyCode || getPartyDisplayName(record) === partyCode);
    const option = partyOptions.find((record) => record.value === partyCode);
    const partyName = party ? getPartyDisplayName(party) : (option?.name ?? partyCode);

    receiptForm.updateField("vceCode", party?.partyCodeNo ?? partyCode);
    receiptForm.updateField("vceName", partyName);
    if (party) {
      const address = party.addresses.find((item) => item.isBilling) ?? party.addresses.find((item) => item.isDefault) ?? party.address;
      receiptForm.updateField(
        "address",
        [address.addressLine1, address.addressLine2, address.barangay, address.cityMunicipality, address.province, address.region]
          .map((part) => part.trim())
          .filter(Boolean)
          .join(", "),
      );
      receiptForm.updateField("contactPerson", party.contactPerson);
      receiptForm.updateField("contactNo", party.contactNo);
    } else if (!partyCode) {
      receiptForm.updateField("address", "");
      receiptForm.updateField("contactPerson", "");
      receiptForm.updateField("contactNo", "");
    }
  }

  function selectProject(projectName: string) {
    const project = (projectOptionsQuery.data ?? []).find((record) => record.projectName.toLowerCase() === projectName.toLowerCase());
    const option = projectOptions.find((record) => record.value === projectName);
    receiptForm.updateField("projectName", projectName);
    receiptForm.updateField("projectRef", project?.projectCode ?? option?.label ?? "");
  }

  useEffect(() => {
    setSourceSalesOrderId(new URLSearchParams(window.location.search).get("sourceSalesOrderId"));
  }, []);

  useEffect(() => {
    if (mode !== "add" || !sourceSalesOrderId || salesOrdersAreFetching || appliedSourceOrderRef.current === sourceSalesOrderId) return;
    const order = salesOrders.find((record) => record.id === sourceSalesOrderId);
    if (!order) {
      appliedSourceOrderRef.current = sourceSalesOrderId;
      toast.error("The selected Sales Order could not be found.");
      return;
    }
    if (order.status !== "Approved") {
      appliedSourceOrderRef.current = sourceSalesOrderId;
      toast.error("Approve the Sales Order before creating a Delivery Receipt.");
      return;
    }
    appliedSourceOrderRef.current = sourceSalesOrderId;
    copySalesOrderRef.current([`sales-order:${order.id}`], salesOrders);
  }, [mode, salesOrders, salesOrdersAreFetching, sourceSalesOrderId]);

  if (receiptForm.isRecordMissing) {
    return <DeliveryReceiptNotFound />;
  }

  if (receiptForm.isLoading) return null;

  return (
    <>
      <section className="grid gap-5">
        <DeliveryReceiptFormHeader
          copyFromRecords={copyFromRecords}
          mode={mode}
          onCopyFrom={(recordIds) => receiptForm.copyFromSources(recordIds, salesOrders)}
          onPreview={() => setIsReportPreviewOpen(true)}
          values={receiptForm.values}
          onSubmit={receiptForm.submitReceipt}
        />
        <ModuleTransactionTracker
          currentStep="DR"
          steps={[
            {
              code: "SO",
              label: "Sales Order",
              documentNo: receiptForm.values.soNo || undefined,
              href: referencedOrder ? `${SalesOrderHref}/view/${referencedOrder.id}` : SalesOrderHref,
            },
            {
              code: "DR",
              label: "Delivery Receipt",
              documentNo: receiptForm.values.transactionNo,
              href: recordId ? `${DeliveryReceiptHref}/view/${recordId}` : undefined,
            },
            { code: "SI", label: "Sales Invoice", href: SalesInvoiceHref },
          ]}
        />
        <div className="grid min-w-0 gap-5 xl:grid-cols-2">
          <ModuleSection number={1} title="Customer & Billing Information" collapsible flush>
            <div className="p-3 sm:p-4">
              <DeliveryReceiptDetailsForm
                isReadonly={isReadonly}
                partyOptions={partyOptions}
                projectOptions={projectOptions}
                onSelectParty={selectParty}
                onSelectProject={selectProject}
                section="customer"
                values={receiptForm.values}
                onUpdateField={receiptForm.updateField}
              />
            </div>
          </ModuleSection>
          <ModuleSection number={2} title="Delivery & Vehicle Information" collapsible flush>
            <div className="p-3 sm:p-4">
              <DeliveryReceiptDetailsForm
                isReadonly={isReadonly}
                isTransactionNumberReadonly={receiptForm.isTransactionNumberReadonly}
                section="delivery"
                values={receiptForm.values}
                warehouseOptions={warehouseOptions}
                termOptions={termOptions}
                responsibilityCenterOptions={responsibilityCenterOptions}
                onUpdateField={receiptForm.updateField}
              />
            </div>
          </ModuleSection>
        </div>
        <ModuleReferenceTable
          number={3}
          collapsible
          rows={
            receiptForm.values.soNo
              ? [
                  {
                    moduleRefNo: receiptForm.values.soNo,
                    sourceModule: "Sales Order",
                    referenceDate: referencedOrder?.prDate,
                    onView: referencedOrder ? () => router.push(`${SalesOrderHref}/view/${referencedOrder.id}`) : undefined,
                  },
                ]
              : []
          }
        />
        <ModuleSection number={4} title="Delivery Details" collapsible flush>
          <DeliveryReceiptEntrySection
            entryView="delivery"
            isReadonly={isReadonly}
            accountingRows={receiptForm.values.accountingEntries}
            rows={receiptForm.values.lineEntries}
            onAccountingRowsChange={receiptForm.updateAccountingEntries}
            onRowsChange={receiptForm.updateLineEntries}
            partyOptions={partyOptions}
            responsibilityCenterOptions={responsibilityCenterOptions}
            uomOptions={uomOptions}
            vatTypeOptions={vatTypeOptions}
            atcCodeOptions={atcCodeOptions}
          />
        </ModuleSection>
        <ModuleSection number={5} title="Accounting Entries" collapsible flush>
          <DeliveryReceiptEntrySection
            entryView="accounting"
            isReadonly={isReadonly}
            accountingRows={receiptForm.values.accountingEntries}
            rows={receiptForm.values.lineEntries}
            onAccountingRowsChange={receiptForm.updateAccountingEntries}
            onRowsChange={receiptForm.updateLineEntries}
            partyOptions={partyOptions}
            responsibilityCenterOptions={responsibilityCenterOptions}
            uomOptions={uomOptions}
            vatTypeOptions={vatTypeOptions}
            atcCodeOptions={atcCodeOptions}
          />
        </ModuleSection>
        <ModuleSection number={6} title="Attachments" collapsible flush>
          <div className="p-3 sm:p-4">
            <DeliveryReceiptDetailsForm
              isReadonly={isReadonly}
              section="attachment"
              values={receiptForm.values}
              onUpdateField={receiptForm.updateField}
            />
          </div>
        </ModuleSection>
      </section>
      <DeliveryReceiptReportPreview
        isOpen={isReportPreviewOpen}
        values={receiptForm.values}
        onClose={() => setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openDeliveryReceiptPdf(receiptForm.values)}
      />
    </>
  );
}

function getModeFromPathname(pathname: string): DeliveryReceiptActionMode {
  if (pathname.includes("/view/")) {
    return "view";
  }

  if (pathname.includes("/edit/")) {
    return "edit";
  }

  return "add";
}
