import { useMemo, useState } from "react";
import {
  formatPurchaseTypesFromSelection,
  parsePurchaseTypesToSelection,
} from "@gr8books/frontend/products/books/data/party-management/PartyPurchaseTypeData";
import { CalendarClock } from "lucide-react";
import {
  PurchaseOrderCurrencyOptions,
  PurchaseOrderStatusOptions,
  PurchaseOrderTypeOptions,
} from "@gr8books/frontend/products/books/constants/purchasing/purchase-order/PurchaseOrderConstants";
import { generateDefaultPaymentSchedule, getPurchaseOrderTotals } from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import { useTermDropdownOptions } from "@gr8books/frontend/products/books/hooks/financial-maintenance/terms-maintenance/useTermDropdownOptions";
import type {
  PurchaseOrderFieldUpdater,
  PurchaseOrderFormValues,
  PurchaseOrderStatus,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import {
  DateField,
  FieldShell,
  PurchaseOrderFieldClassName,
  SelectField,
  TextField,
} from "@gr8books/frontend/products/books/ui/purchasing/purchase-order/form/PurchaseOrderFieldControls";
import { PurchaseOrderPaymentScheduleModal } from "@gr8books/frontend/products/books/ui/purchasing/purchase-order/form/PurchaseOrderPaymentScheduleModal";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

export type PurchaseOrderSupplierFieldsProps = {
  isReadonly: boolean;
  isTransactionNumberReadonly: boolean;
  isCopyLocked?: boolean;
  partyOptions: AppAdvancedDropdownOption[];
  projectOptions: AppAdvancedDropdownOption[];
  values: PurchaseOrderFormValues;
  onSelectParty: (partyCode: string) => void;
  onSelectProject: (projectCode: string) => void;
  onUpdateField: PurchaseOrderFieldUpdater<PurchaseOrderFormValues>;
  onUpdateVatInclusiveMode?: (mode: "VAT Inc" | "VAT Ex") => void;
};

export function PurchaseOrderSupplierFields({
  isReadonly,
  isTransactionNumberReadonly,
  isCopyLocked = false,
  partyOptions,
  projectOptions,
  onSelectParty,
  onSelectProject,
  onUpdateField,
  onUpdateVatInclusiveMode,
  values,
}: PurchaseOrderSupplierFieldsProps) {
  const [showPaymentScheduleModal, setShowPaymentScheduleModal] = useState(false);
  const { options: termOptions, terms } = useTermDropdownOptions();
  const totals = useMemo(() => getPurchaseOrderTotals(values), [values]);
  const sourceReadOnly = isReadonly || isCopyLocked;
  const selectedPartyOption = partyOptions.find((p) => p.value === values.vceCode);
  const partyDisplayName = selectedPartyOption
    ? `${selectedPartyOption.name}${selectedPartyOption.value ? ` - ${selectedPartyOption.value}` : ""}`
    : values.vceName
      ? `${values.vceName}${values.vceCode ? ` - ${values.vceCode}` : ""}`
      : values.vceCode;
  const purchaseTypeSelection = parsePurchaseTypesToSelection(values.purchaseType);
  const purchaseTypeDropdownValue =
    values.purchaseType.trim().toLowerCase() === "mixed" ||
    (purchaseTypeSelection.includes("Goods") && purchaseTypeSelection.includes("Services"))
      ? "Goods & Services"
      : purchaseTypeSelection[0] ?? "";

  const mergedTermOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const list = [...termOptions];
    if (
      values.termsOfPayment &&
      !list.some((opt) => opt.name.trim().toLowerCase() === values.termsOfPayment.trim().toLowerCase() || opt.value === values.termId)
    ) {
      list.unshift({
        description: "Current Term",
        name: values.termsOfPayment,
        value: values.termId || values.termsOfPayment,
      });
    }
    return list;
  }, [termOptions, values.termId, values.termsOfPayment]);

  return (
    <div className="grid min-w-0 gap-4 lg:grid-cols-2">
      <TransactionSection number={1} title="Supplier Information" collapsible>
        <div className="transaction-compact-fields transaction-square-compact-fields grid min-w-0 content-start gap-2.5 md:grid-cols-2" data-po-copy-locked={isCopyLocked || undefined}>
          <div className="md:col-span-2">
            {isReadonly || (isCopyLocked && Boolean(values.vceCode)) ? (
              <TextField
                id="purchase-order-party-name"
                label="Party Name"
                isRequired
                readOnly
                value={partyDisplayName}
                onChange={() => undefined}
              />
            ) : (
              <FieldShell controlId="purchase-order-party-name" label="Party Name" isRequired>
                <AppAdvancedDropdown
                  id="purchase-order-party-name"
                  className="w-full min-w-0"
                  value={values.vceCode}
                  readOnly={false}
                  options={partyOptions}
                  placeholder={isCopyLocked && values.vceName ? `${values.vceName} — select a Vendor` : "Select Party Name"}
                  searchPlaceholder="Search Party Name"
                  showSelectedDetails
                  onChange={(value) => onSelectParty(String(value))}
                />
                {isCopyLocked && values.vceName && !values.vceCode ? (
                  <p className="mt-1 text-xs text-amber-700">PR suggested supplier: {values.vceName}. Select an active Vendor for this PO.</p>
                ) : null}
              </FieldShell>
            )}
          </div>
          <div className="md:col-span-2">
            <FieldShell controlId="purchase-order-project-name" label="Project Name">
              <AppLookupDropdown
                id="purchase-order-project-name"
                className={sourceReadOnly ? "po-project-readonly" : undefined}
                value={values.projectCode}
                readOnly={isReadonly || Boolean(values.copyFromSource)}
                options={projectOptions}
                placeholder="Select Project Name"
                searchPlaceholder="Search Project Name"
                showSelectedDetails
                onChange={onSelectProject}
              />
            </FieldShell>
          </div>
          <div className="md:col-span-2">
            <TextField
              id="purchase-order-address"
              label="Address"
              readOnly={sourceReadOnly}
              value={values.address}
              onChange={(value) => onUpdateField("address", value)}
            />
          </div>
          <div className="md:col-span-2">
            <TextField
              id="purchase-order-email-address"
              label="Email Address"
              readOnly={isReadonly}
              value={values.emailAddress}
              onChange={(value) => onUpdateField("emailAddress", value)}
            />
          </div>
          <TextField
            id="purchase-order-contact-person"
            label="Contact Person"
            readOnly={isReadonly}
            value={values.contactPerson}
            onChange={(value) => onUpdateField("contactPerson", value)}
          />
          <TextField
            id="purchase-order-contact-no"
            label="Contact No."
            readOnly={isReadonly}
            value={values.contactNo}
            onChange={(value) => onUpdateField("contactNo", value)}
          />
          <div className="md:col-span-2">
            <FieldShell controlId="purchase-order-remarks" label="Remarks">
              <textarea
                id="purchase-order-remarks"
                value={values.remarks ?? ""}
                readOnly={isReadonly}
                maxLength={500}
                placeholder="Enter remarks (optional)..."
                onChange={(event) => onUpdateField("remarks", event.target.value)}
                className={`${PurchaseOrderFieldClassName} min-h-20 py-3`}
              />
            </FieldShell>
          </div>
        </div>
      </TransactionSection>
      <TransactionSection number={2} title="Purchase Order Information" collapsible>
        <div className="transaction-compact-fields transaction-square-compact-fields grid min-w-0 gap-2.5 xl:grid-cols-2">
          <div className="grid min-w-0 content-start gap-2.5">
            <FieldShell
              controlId="purchase-order-purchase-type"
              label="Purchase Type"
              isRequired
            >
              <AppAdvancedDropdown
                id="purchase-order-purchase-type"
                centerContent
                controlStyle={{ display: "flex", alignItems: "center" }}
                readOnly={isReadonly}
                isSearchable={false}
                value={purchaseTypeDropdownValue}
                options={PurchaseOrderTypeOptions.map((option) => ({
                  name: option === "Mixed" ? "Goods & Services" : option,
                  value: option === "Mixed" ? "Goods & Services" : option,
                }))}
                placeholder="--Select Purchase Type--"
                onChange={(selected) => {
                  const purchaseType = String(selected);
                  onUpdateField(
                    "purchaseType",
                    purchaseType === "Goods & Services" ? purchaseType : formatPurchaseTypesFromSelection([purchaseType]),
                  );
                }}
              />
            </FieldShell>
            <SelectField
              id="purchase-order-vat-inclusive"
              label="VAT Inclusive"
              readOnly={isReadonly}
              value={(values.vatInclusiveMode ?? "VAT Inc") === "VAT Inc" ? "Yes" : "No"}
              options={["Yes", "No"]}
              onChange={(value) => {
                const nextMode = value === "Yes" ? "VAT Inc" : "VAT Ex";
                onUpdateField("vatInclusiveMode", nextMode);
                onUpdateVatInclusiveMode?.(nextMode);
              }}
            />
            <TextField
              id="purchase-order-delivery-address"
              label="Delivery Address"
              readOnly={isReadonly}
              value={values.deliveryAddress}
              onChange={(value) => onUpdateField("deliveryAddress", value)}
            />
            <TextField
              id="purchase-order-delivery-location"
              label="Delivery Location"
              readOnly={isReadonly}
              value={values.deliveryLocation}
              onChange={(value) => onUpdateField("deliveryLocation", value)}
            />
            <CurrencyExchangeRateField
              isReadonly={isReadonly}
              currency={values.currency}
              exchangeRate={values.exchangeRate}
              onCurrencyChange={(value) => onUpdateField("currency", value)}
              onExchangeRateChange={(value) => onUpdateField("exchangeRate", value)}
            />
          </div>
          <div className="grid min-w-0 content-start gap-2.5">
            <TextField
              id="purchase-order-trans-no"
              label="PO No."
              isRequired
              readOnly={isReadonly || isTransactionNumberReadonly}
              value={values.transNo}
              onChange={(value) => onUpdateField("transNo", value)}
            />
            <DateField
              id="purchase-order-document-date"
              label="PO Date"
              isRequired
              readOnly={isReadonly}
              value={values.documentDate}
              onChange={(value) => onUpdateField("documentDate", value)}
            />
            <DateField
              id="purchase-order-delivery-date"
              label="Date Needed"
              readOnly={isReadonly}
              value={values.deliveryDate}
              onChange={(value) => onUpdateField("deliveryDate", value)}
            />
            <SelectField
              id="purchase-order-status"
              label="Status"
              readOnly
              value={values.status}
              options={PurchaseOrderStatusOptions}
              onChange={(value) => onUpdateField("status", value as PurchaseOrderStatus)}
            />
            <SelectField
              id="purchase-order-partial-delivery"
              label="Partial Delivery"
              readOnly={isReadonly}
              value={values.partialDelivery ? "Yes" : "No"}
              options={["Yes", "No"]}
              onChange={(value) => onUpdateField("partialDelivery", value === "Yes")}
            />
          </div>
          <div className="xl:col-span-2 flex min-w-0 items-start gap-2">
            <div className="min-w-0 flex-1">
              <FieldShell controlId="purchase-order-terms-of-payment" label="Terms of Payment">
                <AppAdvancedDropdown
                  id="purchase-order-terms-of-payment"
                  readOnly={isReadonly}
                  value={values.termId || values.termsOfPayment}
                  options={mergedTermOptions}
                  placeholder="--Select Terms--"
                  searchPlaceholder="Search Terms"
                  showSelectedDetails
                  onChange={(val) => {
                    const selectedId = String(val);
                    const matchedOption = mergedTermOptions.find((opt) => opt.value === selectedId);
                    const selectedName = matchedOption?.name ?? selectedId;
                    onUpdateField("termId", selectedId);
                    onUpdateField("termsOfPayment", selectedName);
                    const nextSchedules = generateDefaultPaymentSchedule(
                      values.documentDate,
                      selectedId || selectedName,
                      totals.grossAmount,
                      terms,
                    );
                    onUpdateField("paymentSchedules", nextSchedules);
                  }}
                />
                {values.termsOfPayment ? (
                  <p className="mt-1 truncate text-xs text-darknavy/65" title={values.termsOfPayment}>
                    {values.termsOfPayment}
                  </p>
                ) : null}
              </FieldShell>
            </div>
            <button
              type="button"
              onClick={() => setShowPaymentScheduleModal(true)}
              className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-darknavy/15 bg-white px-3 text-xs font-semibold text-darknavy shadow-sm transition hover:border-skyblue hover:bg-skyblue/10 hover:text-skyblue active:scale-95"
              title="Open Payment Schedule"
            >
              <CalendarClock className="h-4 w-4 text-skyblue" />
              <span className="hidden sm:inline">Payment Schedule</span>
            </button>
          </div>
        </div>
      </TransactionSection>

      <PurchaseOrderPaymentScheduleModal
        availableTerms={terms}
        isOpen={showPaymentScheduleModal}
        isReadonly={isReadonly}
        poDate={values.documentDate}
        schedules={values.paymentSchedules ?? []}
        termId={values.termId}
        termsOfPayment={values.termsOfPayment}
        totalAmount={totals.grossAmount}
        onClose={() => setShowPaymentScheduleModal(false)}
        onSave={(schedules) => onUpdateField("paymentSchedules", schedules)}
      />
    </div>
  );
}

function CurrencyExchangeRateField({
  currency,
  exchangeRate,
  isReadonly,
  onCurrencyChange,
  onExchangeRateChange,
}: {
  currency: string;
  exchangeRate: number;
  isReadonly: boolean;
  onCurrencyChange: (value: string) => void;
  onExchangeRateChange: (value: number) => void;
}) {
  return (
    <>
      <FieldShell controlId="purchase-order-currency" label="Currency">
        <AppAdvancedDropdown
          id="purchase-order-currency"
          className="w-full min-w-0"
          value={currency ?? ""}
          readOnly={isReadonly}
          isClearable={false}
          options={PurchaseOrderCurrencyOptions.map((option) => ({
            name: option,
            value: option,
          }))}
          placeholder="PHP"
          onChange={(value) => onCurrencyChange(String(value))}
        />
      </FieldShell>
      <FieldShell controlId="purchase-order-exchange-rate" label="Exchange Rate">
        <MoneyNumberField
          id="purchase-order-exchange-rate"
          value={String(exchangeRate ?? "")}
          readOnly
          onValueChange={(value) => onExchangeRateChange(Number(value) || 0)}
          className={`${PurchaseOrderFieldClassName} text-right tabular-nums`}
        />
      </FieldShell>
    </>
  );
}
