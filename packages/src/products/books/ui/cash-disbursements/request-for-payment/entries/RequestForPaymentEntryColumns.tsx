import { calculateRequestForPaymentItemTaxFields } from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentData";
import { getRequestForPaymentLineSupplierAutoFill } from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentLineTaxData";
import type {
  RequestForPaymentItem,
  RequestForPaymentItemColumnId,
  RequestForPaymentItemColumnsParams,
} from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";
import type { ModuleDataEntryColumn } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";
import { ModuleDataEntryDropdownCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryDropdownCell";
import { ModuleDataEntryInputCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryInputCell";
import { ModuleDataEntryMoneyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryMoneyCell";
import { ModuleDataEntryReadonlyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import { ModuleDataEntryRemarksCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryRemarksCell";
import { AtcTreatmentSelectionOptions } from "@gr8books/frontend/shared/data/tax/TaxData";
import { parseAmount } from "@gr8books/frontend/shared/utils/number.util";

function isPurchaseTaxTransactionType(transactionType: string) {
  const normalized = transactionType.trim().toLowerCase();
  return !normalized || normalized === "purchases" || normalized.includes("purchase") || normalized.includes("disbursement");
}

/** Payment Request Items columns. Same cells and behavior as the Petty Cash Voucher detail table. */
export function createRequestForPaymentItemColumns({
  canAddDisbursementType,
  canAddResponsibilityCenter,
  canAddSupplier,
  columnLabels,
  columnWidths,
  disbursementTypeOptions,
  ewtOptions,
  hasItemErrors,
  isReadonly,
  onDisbursementTypeLookupOpen,
  onDisbursementTypeSearchChange,
  onOpenDisbursementTypeDrawer,
  onOpenResponsibilityCenterDrawer,
  onOpenSupplierDrawer,
  onResponsibilityCenterLookupOpen,
  onResponsibilityCenterSearchChange,
  onSupplierLookupOpen,
  onSupplierSearchChange,
  onTaxLookupOpen,
  responsibilityCenterOptions,
  supplierOptions,
  taxCodes,
  updateItem,
  vatOptions,
}: RequestForPaymentItemColumnsParams): Record<RequestForPaymentItemColumnId, ModuleDataEntryColumn<RequestForPaymentItem>> {
  const base = (id: RequestForPaymentItemColumnId) => ({
    header: columnLabels[id],
    id,
    width: columnWidths[id],
    widthClassName: "w-auto",
  });

  const calculated = (id: RequestForPaymentItemColumnId): ModuleDataEntryColumn<RequestForPaymentItem> => ({
    ...base(id),
    preserveWidth: true,
    renderCell: (row) => <ModuleDataEntryReadonlyCell align="right" value={String(row[id as keyof RequestForPaymentItem] ?? "")} />,
  });

  const recalculate = (row: RequestForPaymentItem, updates: Partial<RequestForPaymentItem>) =>
    updateItem(row.id, { ...updates, ...calculateRequestForPaymentItemTaxFields({ ...row, ...updates }, taxCodes) });

  return {
    supplierName: {
      ...base("supplierName"),
      renderCell: (row, _index, context) => {
        // Copied PO/APV lines stay on the header payee (enforced again by the server).
        const isLocked = isReadonly || Boolean(row.sourceModule);
        return (
          <ModuleDataEntryDropdownCell
            id={context.fieldId}
            name={context.fieldName}
            value={row.supplierCode || row.supplierName}
            readOnly={isLocked}
            options={supplierOptions}
            placeholder=""
            searchPlaceholder="Search Vendor Name"
            title={row.sourceModule ? "Copied lines use the Request for Payment payee." : undefined}
            addAction={
              !isLocked && canAddSupplier && onOpenSupplierDrawer
                ? { label: "Add Vendor", onClick: () => onOpenSupplierDrawer(row.id) }
                : undefined
            }
            onOpen={onSupplierLookupOpen}
            onSearchChange={onSupplierSearchChange}
            onChange={(value) => {
              const selected = supplierOptions.find((option) => option.value === value || option.name === value || option.label === value);
              const autoFill = getRequestForPaymentLineSupplierAutoFill(selected, row, {
                responsibilityCenters: responsibilityCenterOptions,
                vatOptions,
                ewtOptions,
                taxCodes,
              });
              updateItem(row.id, autoFill);
            }}
          />
        );
      },
    },
    disbursementType: {
      ...base("disbursementType"),
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.disbursementType}
          readOnly={isReadonly}
          options={disbursementTypeOptions}
          placeholder=""
          searchPlaceholder="Search Disbursement Type"
          isInvalid={hasItemErrors && !row.disbursementType.trim()}
          title={hasItemErrors && !row.disbursementType.trim() ? "Disbursement Type is required." : undefined}
          addAction={
            !isReadonly && canAddDisbursementType && onOpenDisbursementTypeDrawer
              ? { label: "Add Disbursement Type", onClick: () => onOpenDisbursementTypeDrawer(row.id) }
              : undefined
          }
          onOpen={onDisbursementTypeLookupOpen}
          onSearchChange={onDisbursementTypeSearchChange}
          onChange={(value) => {
            const selected = disbursementTypeOptions.find((option) => option.value === value || option.name === value || option.label === value);
            updateItem(row.id, {
              disbursementType: value,
              disbursementTypeId: String(selected?.id ?? ""),
              accountCode: (selected?.accountCode as string) || selected?.label || "",
              accountTitle: (selected?.accountTitle as string) || selected?.description || "",
            });
          }}
        />
      ),
    },
    amount: {
      ...base("amount"),
      renderCell: (row, _index, context) => {
        const isInvalid = hasItemErrors && (parseAmount(row.amount) ?? 0) <= 0;
        return (
          <ModuleDataEntryMoneyCell
            id={context.fieldId}
            name={context.fieldName}
            value={row.amount}
            readOnly={isReadonly}
            placeholder=""
            isInvalid={isInvalid}
            title={isInvalid ? "Amount must be greater than zero." : undefined}
            onChange={(value) => recalculate(row, { amount: value })}
          />
        );
      },
    },
    vatType: {
      ...base("vatType"),
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.vatType}
          readOnly={isReadonly}
          options={vatOptions}
          placeholder=""
          searchPlaceholder="Search VAT Type"
          onOpen={onTaxLookupOpen}
          onChange={(value) =>
            recalculate(row, {
              vatType: value,
              vatTypeId: String(
                taxCodes.find(
                  (taxCode) =>
                    taxCode.taxCode === value &&
                    taxCode.taxType.toUpperCase() === "INPUT VAT" &&
                    isPurchaseTaxTransactionType(taxCode.transactionType),
                )?.id ?? "",
              ),
            })
          }
        />
      ),
    },
    // Gross Amount is computed from the entered Amount by the EWT treatment (equal under Inclusive, grossed up under Gross Up).
    grossAmount: calculated("grossAmount"),
    vatPercent: calculated("vatPercent"),
    vatAmount: calculated("vatAmount"),
    netAmount: calculated("netAmount"),
    atcTreatment: {
      ...base("atcTreatment"),
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.atcTreatment === "None" ? "" : (row.atcTreatment ?? "")}
          readOnly={isReadonly}
          options={AtcTreatmentSelectionOptions}
          isSearchable={false}
          menuMinWidth={140}
          placeholder=""
          onChange={(value) =>
            recalculate(
              row,
              value === "Inclusive" || value === "Gross Up"
                ? { atcTreatment: value }
                : { atcTreatment: "None", atcCode: "", atcTaxId: "", atcPercent: "" },
            )
          }
        />
      ),
    },
    atcCode: {
      ...base("atcCode"),
      preserveWidth: true,
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.atcCode}
          readOnly={isReadonly}
          disabled={!row.atcTreatment || row.atcTreatment === "None"}
          // Keep the cell white like its neighbours when disabled (no EWT treatment) or read-only.
          className="[&_.app-advanced-dropdown-control[aria-disabled='true']]:!bg-transparent"
          options={ewtOptions}
          optionViewToggle
          placeholder=""
          searchPlaceholder="Search EWT name, code, rate, or description"
          onOpen={onTaxLookupOpen}
          onChange={(value) => {
            if (!row.atcTreatment || row.atcTreatment === "None") return;
            recalculate(row, {
              atcCode: value,
              atcTaxId: String(
                taxCodes.find(
                  (taxCode) =>
                    (taxCode.officialAtcCode || taxCode.taxCode) === value &&
                    taxCode.taxType.trim().toUpperCase() === "EWT" &&
                    isPurchaseTaxTransactionType(taxCode.transactionType),
                )?.id ?? "",
              ),
            });
          }}
        />
      ),
    },
    atcPercent: calculated("atcPercent"),
    atcAmount: calculated("atcAmount"),
    disburseAmount: calculated("disburseAmount"),
    responsibilityCenterName: {
      ...base("responsibilityCenterName"),
      renderCell: (row, _index, context) => (
        <ModuleDataEntryDropdownCell
          id={context.fieldId}
          name={context.fieldName}
          value={row.responsibilityCenterCode}
          readOnly={isReadonly}
          options={responsibilityCenterOptions}
          placeholder=""
          searchPlaceholder="Search Responsibility Center"
          addAction={
            !isReadonly && canAddResponsibilityCenter && onOpenResponsibilityCenterDrawer
              ? { label: "Add Responsibility Center", onClick: () => onOpenResponsibilityCenterDrawer(row.id) }
              : undefined
          }
          onOpen={onResponsibilityCenterLookupOpen}
          onSearchChange={onResponsibilityCenterSearchChange}
          onChange={(value) => {
            const selected = responsibilityCenterOptions.find((option) => option.value === value);
            updateItem(row.id, {
              responsibilityCenterCode: String(selected?.value ?? ""),
              responsibilityCenterName: selected?.name ?? "",
            });
          }}
        />
      ),
    },
    particulars: {
      ...base("particulars"),
      renderCell: (row, _index, context) => (
        <ModuleDataEntryRemarksCell
          inputId={context.fieldId}
          inputName={context.fieldName}
          isReadonly={isReadonly}
          dialogTitle="Particulars"
          placeholder=""
          value={row.particulars}
          textareaId={`${context.fieldId}-dialog`}
          onChange={(value) => updateItem(row.id, { particulars: value })}
        />
      ),
    },
    date: {
      ...base("date"),
      renderCell: (row, _index, context) => (
        <ModuleDataEntryInputCell
          formattedDate
          id={context.fieldId}
          name={context.fieldName}
          type="date"
          value={row.date}
          readOnly={isReadonly}
          placeholder=""
          onChange={(value) => updateItem(row.id, { date: value })}
        />
      ),
    },
  };
}
