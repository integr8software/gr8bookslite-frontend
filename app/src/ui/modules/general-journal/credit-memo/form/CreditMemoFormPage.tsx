"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Ban, Save } from "lucide-react";
import {
  CreditMemoActionCopy,
  CreditMemoCurrencyOptions,
  CreditMemoHref,
} from "@/app/src/constants/modules/general-journal/credit-memo/CreditMemoConstants";
import { createProjectNameLookupOptions } from "@/app/src/data/modules/project-maintenance/ProjectMaintenanceLookupData";
import {
  useAccountsPayableVoucherPartyOptions,
  useAccountsPayableVoucherResponsibilityCenterOptions,
} from "@/app/src/hooks/modules/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucher";
import { useCreditMemoFormPage } from "@/app/src/hooks/modules/general-journal/credit-memo/useCreditMemoFormPage";
import { useProjectMaintenanceLookup } from "@/app/src/hooks/modules/project-maintenance/useProjectMaintenance";
import { fetchCreditDebitMaintenance } from "@/app/src/services/modules/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceApi";
import type { AccountsPayableVoucherLookupParty } from "@/app/src/types/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import {
  AppAdvancedDropdown,
  type AppAdvancedDropdownOption,
} from "@/app/src/ui/shared/advanced-dropdown/AppAdvancedDropdown";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { AppLimitedTextarea } from "@/app/src/ui/shared/app/AppLimitedTextarea";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@/app/src/ui/shared/module/ModuleHeader";
import { CreditMemoDataEntryTable } from "@/app/src/ui/modules/general-journal/credit-memo/entries/CreditMemoDataEntryTable";
import { CreditMemoNotFound } from "@/app/src/ui/modules/general-journal/credit-memo/overview/CreditMemoNotFound";
import { isActiveStatus } from "@/app/src/utils/status.util";

const fieldClassName =
  "app-data-entry-field h-11 min-w-0 w-full rounded-lg border border-darknavy/10 bg-white px-3 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/45 focus:bg-white focus:ring-4 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-white disabled:text-darknavy disabled:opacity-60";
const readOnlyFieldClassName = `${fieldClassName} !bg-darknavy/5 text-darknavy/60`;
const textareaClassName =
  "app-data-entry-field min-h-24 min-w-0 w-full resize-y rounded-lg border border-darknavy/10 bg-white px-3 py-3 text-sm font-medium leading-6 text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/45 focus:bg-white focus:ring-4 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-white disabled:text-darknavy disabled:opacity-60";
const errorClassName = "mt-1.5 block text-xs font-semibold text-coralpink";

export function CreditMemoFormPage() {
  const page = useCreditMemoFormPage();
  const partyOptionsQuery = useAccountsPayableVoucherPartyOptions();
  const partyRecords = useMemo(
    () => partyOptionsQuery.data ?? [],
    [partyOptionsQuery.data],
  );
  const partyOptions = useMemo<AppAdvancedDropdownOption[]>(
    () => createPartyOptions(partyRecords, page.values.partyCode, page.values.partyName),
    [page.values.partyCode, page.values.partyName, partyRecords],
  );

  const copy = CreditMemoActionCopy[page.mode];
  const title =
    page.mode === "view" && page.existingRecord
      ? `View Credit Memo | ${page.existingRecord.transactionNo}`
      : page.mode === "edit" && page.existingRecord
        ? `Edit Credit Memo | ${page.existingRecord.transactionNo}`
        : copy.title;

  const rcQuery = useAccountsPayableVoucherResponsibilityCenterOptions();
  const rcRecords = useMemo(() => rcQuery.data ?? [], [rcQuery.data]);
  const rcOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const list: AppAdvancedDropdownOption[] = rcRecords
      .filter((rc) => isActiveStatus(rc.status))
      .map((rc) => ({
        label: rc.code,
        name: rc.name,
        value: rc.code,
        description: [rc.financialType, rc.classificationName].filter(Boolean).join(" · "),
      }));

    if (page.values.rcCode && !list.some((opt) => opt.value === page.values.rcCode)) {
      list.unshift({
        label: page.values.rcCode,
        name: page.values.rcName || page.values.rcCode,
        value: page.values.rcCode,
      });
    }

    return list;
  }, [page.values.rcCode, page.values.rcName, rcRecords]);

  const projectQuery = useProjectMaintenanceLookup();
  const projectRecords = useMemo(() => projectQuery.data ?? [], [projectQuery.data]);
  const projectOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    return createProjectNameLookupOptions({
      currentProjectCode: page.values.projectCode,
      currentProjectName: page.values.projectName,
      options: projectRecords,
    });
  }, [page.values.projectCode, page.values.projectName, projectRecords]);

  const memoTypesQuery = useQuery({
    queryKey: ["credit-debit-maintenance", "Credit"],
    queryFn: fetchCreditDebitMaintenance,
    staleTime: 5 * 60 * 1000,
  });

  const memoTypeOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const records = memoTypesQuery.data?.records ?? [];
    const creditRecords = records.filter(
      (r) => r.memoKind === "Credit" && r.status === "Active",
    );
    const defaultTypes = [
      "Sales Return",
      "Sales Discount",
      "Price Adjustment",
      "Overbilling Adjustment",
      "Damaged / Defective Goods",
      "Short Shipment",
      "Service Adjustment",
      "Other Customer Credit",
    ];
    const items: AppAdvancedDropdownOption[] =
      creditRecords.length > 0
        ? creditRecords.map((r) => ({
            label: r.memoType,
            name: r.memoType,
            value: r.memoType,
            description: r.purpose,
          }))
        : defaultTypes.map((t) => ({ label: t, name: t, value: t }));

    if (
      page.values.creditMemoType &&
      !items.some((o) => o.value === page.values.creditMemoType)
    ) {
      items.unshift({
        label: page.values.creditMemoType,
        name: page.values.creditMemoType,
        value: page.values.creditMemoType,
      });
    }

    return items;
  }, [memoTypesQuery.data, page.values.creditMemoType]);

  if (page.needsRecord && !page.existingRecord) {
    return <CreditMemoNotFound />;
  }

  function selectParty(
    record: AccountsPayableVoucherLookupParty | null,
    fallbackName = "",
  ) {
    const partyCode = record?.partyCodeNo ?? "";
    const partyName = record ? record.name : fallbackName;

    page.updateHeaderField("partyCode", partyCode);
    page.updateHeaderField("partyName", partyName);
    if (record) {
      page.updateHeaderField("address", formatPartyAddress(record));
      page.updateHeaderField(
        "contactPerson",
        record.contactPerson || (isIndividualParty(record) ? partyName : ""),
      );
      page.updateHeaderField("contactNo", record.contactNo ?? "");
    }
  }

  function selectRc(code: string) {
    const rc = rcRecords.find((r) => r.code === code);
    const option = rcOptions.find((o) => o.value === code);
    page.updateHeaderField("rcCode", code);
    page.updateHeaderField("rcName", rc?.name ?? option?.name ?? code);
  }

  function selectProject(projectNameOrCode: string) {
    const project = projectRecords.find(
      (p) =>
        p.projectName.toLowerCase() === projectNameOrCode.toLowerCase() ||
        p.projectCode.toLowerCase() === projectNameOrCode.toLowerCase(),
    );
    const option = projectOptions.find((o) => o.value === projectNameOrCode);
    page.updateHeaderField(
      "projectName",
      project?.projectName ?? option?.name ?? projectNameOrCode,
    );
    page.updateHeaderField(
      "projectCode",
      project?.projectCode ?? option?.label ?? "",
    );
    page.updateHeaderField(
      "projectId",
      project?.id ? String(project.id) : null,
    );
  }

  return (
    <>
      <form onSubmit={page.handleSubmit} className="grid gap-5">
        <ModuleHeader
          variant="panel"
          titleAs="h1"
          title={title}
          description={copy.description}
          eyebrow={page.values.transactionNo || "Credit memo"}
          actionsClassName="items-center gap-1"
          actions={
            <>
              <Link href={CreditMemoHref} className={moduleHeaderActionClassNames.secondary}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </Link>
              {page.mode === "view" && page.existingRecord ? (
                <Link
                  href={`${CreditMemoHref}/edit/${page.existingRecord.id}`}
                  className={moduleHeaderActionClassNames.primary}
                >
                  Edit
                </Link>
              ) : null}
              {!page.isReadonly && page.mode !== "view" ? (
                <>
                  {page.mode === "edit" ? (
                    <button
                      type="button"
                      className={moduleHeaderActionClassNames.danger}
                      onClick={() => page.setIsCancelDialogOpen(true)}
                    >
                      <Ban className="h-4 w-4" aria-hidden="true" />
                      Cancel
                    </button>
                  ) : null}
                  <button type="submit" className={moduleHeaderActionClassNames.primary}>
                    <Save className="h-4 w-4" aria-hidden="true" />
                    Save
                  </button>
                </>
              ) : null}
            </>
          }
        />

        <section className="min-w-0 rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm shadow-darknavy/5 sm:p-5">
          <div className="grid min-w-0 gap-x-8 gap-y-5 lg:grid-cols-3">
            <div className="grid min-w-0 content-start gap-4">
              <FieldShell
                controlId="credit-memo-party"
                label="Party Name"
                error={page.errors.partyName || page.errors.partyCode}
                isRequired
              >
                <div className="min-w-0">
                  <AppAdvancedDropdown
                    id="credit-memo-party"
                    value={page.values.partyCode}
                    readOnly={page.isReadonly}
                    options={partyOptions}
                    placeholder="Select Party Name"
                    searchPlaceholder="Search Party Name"
                    emptyMessage={getPartyDropdownEmptyMessage(partyOptionsQuery)}
                    showSelectedDetails
                    onChange={(value) => {
                      const code = String(value);
                      const party = partyRecords.find((r) => r.partyCodeNo === code);
                      const option = partyOptions.find((o) => o.value === code);

                      selectParty(party ?? null, option?.name ?? "");
                    }}
                  />
                </div>
              </FieldShell>

              <FieldShell
                controlId="credit-memo-rc"
                label="RC Name"
                error={page.errors.rcName}
              >
                <div className="min-w-0">
                  <AppAdvancedDropdown
                    id="credit-memo-rc"
                    value={page.values.rcCode}
                    readOnly={page.isReadonly}
                    options={rcOptions}
                    placeholder="Select RC Name"
                    searchPlaceholder="Search RC Name"
                    emptyMessage="No responsibility centers found"
                    showSelectedDetails
                    onChange={(value) => selectRc(String(value))}
                  />
                </div>
              </FieldShell>

              <FieldShell
                controlId="credit-memo-project"
                label="Project Name"
                error={page.errors.projectName}
              >
                <div className="min-w-0">
                  <AppAdvancedDropdown
                    id="credit-memo-project"
                    value={page.values.projectName}
                    readOnly={page.isReadonly}
                    options={projectOptions}
                    placeholder="Select Project Name"
                    searchPlaceholder="Search Project Name"
                    emptyMessage="No projects found"
                    showSelectedDetails
                    onChange={(value) => selectProject(String(value))}
                  />
                </div>
              </FieldShell>

              <FieldShell
                controlId="credit-memo-type"
                label="Credit Memo Type"
                error={page.errors.creditMemoType}
                isRequired
              >
                <div className="min-w-0">
                  <AppAdvancedDropdown
                    id="credit-memo-type"
                    value={page.values.creditMemoType}
                    readOnly={page.isReadonly}
                    options={memoTypeOptions}
                    placeholder="Select Credit Memo Type"
                    searchPlaceholder="Search Credit Memo Type"
                    emptyMessage="No credit memo types found"
                    showSelectedDetails
                    onChange={(value) =>
                      page.updateHeaderField("creditMemoType", String(value))
                    }
                  />
                </div>
              </FieldShell>

              <TextareaField
                label="Remarks"
                name="remarks"
                value={page.values.remarks}
                error={page.errors.remarks}
                disabled={page.isReadonly}
                onChange={page.handleInputChange}
              />
            </div>

            <div className="grid min-w-0 content-start gap-4">
              <TextField
                label="Party Code"
                name="partyCode"
                value={page.values.partyCode}
                error={page.errors.partyCode}
                disabled={page.isReadonly}
                readOnly
                isRequired
                onChange={page.handleInputChange}
              />

              <TextField
                label="RC Code"
                name="rcCode"
                value={page.values.rcCode}
                error={page.errors.rcCode}
                disabled={page.isReadonly}
                readOnly
                onChange={page.handleInputChange}
              />

              <TextField
                label="Project Code"
                name="projectCode"
                value={page.values.projectCode}
                error={page.errors.projectCode}
                disabled={page.isReadonly}
                readOnly
                onChange={page.handleInputChange}
              />

              <FieldShell label="Currency" controlId="credit-memo-currency" error={page.errors.currency} isRequired>
                <select
                  id="credit-memo-currency"
                  name="currency"
                  className={fieldClassName}
                  disabled={page.isReadonly}
                  value={page.values.currency}
                  onChange={page.handleInputChange}
                >
                  {CreditMemoCurrencyOptions.map((currency) => (
                    <option key={currency} value={currency}>
                      {currency}
                    </option>
                  ))}
                </select>
              </FieldShell>

              <TextField
                label="Exchange"
                name="exchangeRate"
                type="number"
                min="0"
                step="0.000001"
                value={String(page.values.exchangeRate)}
                error={page.errors.exchangeRate}
                disabled={page.isReadonly}
                isRequired
                onChange={page.handleInputChange}
              />
            </div>

            <div className="grid min-w-0 content-start gap-4">
              <TextField
                label="CM No"
                name="transactionNo"
                value={page.values.transactionNo}
                error={page.errors.transactionNo}
                disabled={page.isReadonly}
                isRequired
                onChange={page.handleInputChange}
              />

              <TextField
                label="CM Date"
                name="documentDate"
                type="date"
                value={page.values.documentDate}
                error={page.errors.documentDate}
                disabled={page.isReadonly}
                isRequired
                onChange={page.handleInputChange}
              />

              <TextField
                label="Status"
                name="status"
                value={page.values.status}
                error={page.errors.status}
                disabled={page.isReadonly}
                readOnly
                onChange={page.handleInputChange}
              />
            </div>
          </div>
        </section>

        <CreditMemoDataEntryTable page={page} />
      </form>

      <AppDialog
        isOpen={page.isSaveDialogOpen}
        isPending={page.isMutating}
        title="Save credit memo?"
        description="Are you sure you want to save this credit memo?"
        confirmLabel="Save"
        tone="question"
        onCancel={page.handleCancelSaveVoucher}
        onConfirm={page.handleConfirmSaveVoucher}
      />

      <AppDialog
        isOpen={page.isCancelDialogOpen}
        isPending={page.isMutating}
        title="Cancel credit memo?"
        description={`This will change ${page.existingRecord?.transactionNo ?? "the selected credit memo"} status to Cancelled.`}
        confirmLabel="Cancel Credit Memo"
        tone="danger"
        onCancel={() => page.setIsCancelDialogOpen(false)}
        onConfirm={page.handleConfirmCancelVoucher}
      />
    </>
  );
}

function createPartyOptions(
  partyRecords: AccountsPayableVoucherLookupParty[],
  currentPartyCode: string,
  currentPartyName: string,
): AppAdvancedDropdownOption[] {
  const options: AppAdvancedDropdownOption[] = partyRecords
    .filter((party) => isActiveStatus(party.status))
    .map((party) => ({
      description: party.partyTypes.join(", "),
      label: party.partyCodeNo,
      name: party.name || party.partyCodeNo,
      value: party.partyCodeNo,
    }));

  if (
    currentPartyCode.trim() &&
    !options.some((option) => option.value === currentPartyCode)
  ) {
    options.push({
      description: "Current voucher value",
      label: currentPartyCode,
      name: currentPartyName || currentPartyCode,
      value: currentPartyCode,
    });
  }

  return options;
}

function formatPartyAddress(record: AccountsPayableVoucherLookupParty) {
  const address = getPrimaryPartyAddress(record);

  return [
    address.addressLine1,
    address.addressLine2,
    address.barangay,
    address.cityMunicipality,
    address.province,
    address.region,
  ]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}

function getPrimaryPartyAddress(record: AccountsPayableVoucherLookupParty) {
  return (
    record.addresses?.find((address) => address.isDefault) ??
    record.addresses?.[0] ??
    record.address ?? {
      addressLine1: "",
      addressLine2: "",
      barangay: "",
      cityMunicipality: "",
      province: "",
      region: "",
    }
  );
}

function isIndividualParty(record: AccountsPayableVoucherLookupParty | null) {
  return record?.classification?.trim()?.toUpperCase() === "INDIVIDUAL";
}

function getPartyDropdownEmptyMessage(query: {
  isError: boolean;
  isFetching: boolean;
  isLoading: boolean;
}) {
  if (query.isLoading || query.isFetching) {
    return "Loading parties...";
  }

  if (query.isError) {
    return "Could not load parties.";
  }

  return "No active parties found.";
}

type TextFieldProps = {
  disabled: boolean;
  error?: string;
  isRequired?: boolean;
  label: string;
  name: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  value: string;
  type?: string;
  min?: string;
  readOnly?: boolean;
  step?: string;
};

function TextField({
  disabled,
  error,
  isRequired = false,
  label,
  min,
  name,
  onChange,
  readOnly = false,
  step,
  type = "text",
  value,
}: TextFieldProps) {
  const controlId = `credit-memo-${name}`;

  return (
    <FieldShell controlId={controlId} error={error} isRequired={isRequired} label={label}>
      <input
        id={controlId}
        className={readOnly ? readOnlyFieldClassName : fieldClassName}
        disabled={disabled}
        min={min}
        name={name}
        onChange={onChange}
        readOnly={readOnly}
        step={step}
        type={type}
        value={value}
      />
    </FieldShell>
  );
}

function TextareaField({
  disabled,
  error,
  label,
  name,
  onChange,
  value,
}: Omit<TextFieldProps, "onChange"> & {
  onChange: React.ChangeEventHandler<HTMLTextAreaElement>;
}) {
  const controlId = `credit-memo-${name}`;

  return (
    <FieldShell controlId={controlId} error={error} label={label}>
      <AppLimitedTextarea
        id={controlId}
        className={textareaClassName}
        disabled={disabled}
        maxLength={500}
        name={name}
        onChange={onChange}
        value={value}
      />
    </FieldShell>
  );
}

function FieldShell({
  children,
  controlId,
  error,
  isRequired = false,
  label,
}: {
  children: React.ReactNode;
  controlId?: string;
  error?: string;
  isRequired?: boolean;
  label: string;
}) {
  return (
    <div className="grid min-w-0 gap-2 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-start">
      {controlId ? (
        <label htmlFor={controlId} className="pt-2 text-sm font-semibold text-darknavy">
          {label}
          {isRequired ? <span className="ml-1 text-coralpink">*</span> : null}
        </label>
      ) : (
        <span className="pt-2 text-sm font-semibold text-darknavy">
          {label}
          {isRequired ? <span className="ml-1 text-coralpink">*</span> : null}
        </span>
      )}
      <div className="min-w-0">
        {children}
        {error ? <span className={errorClassName}>{error}</span> : null}
      </div>
    </div>
  );
}
