"use client";
import { usePersistedColumnVisibility } from "@gr8books/frontend/shared/hooks/module/usePersistedColumnVisibility";
import { AtcTreatmentSelectionOptions } from "@gr8books/frontend/shared/data/tax/TaxData";

import {
  AccountsPayableVoucherExpenseColumnIds,
  AccountsPayableVoucherExpenseColumnLabels,
  AccountsPayableVoucherExpenseColumnWidths,
  AccountsPayableVoucherExpenseDefaultVisibleColumnIds,
  AccountsPayableVoucherExpenseProtectedColumnIds,
  AccountsPayableVoucherExpenseReadonlyVisibleColumnIds,
  AccountsPayableVoucherPurchaseTransactionType,
} from "@gr8books/frontend/products/books/constants/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
import { createAccountsPayableVoucherExpenseLine, formatAccountsPayableVoucherAmount, syncAccountsPayableVoucherExpenseTaxAmounts } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherData";
import {
  createDisbursementTypeLookupAccounts,
  getDisbursementTypeLookupChartAccountId,
  getLookupAccountEmptyMessage,
} from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherDataEntryTableLookups";
import {
  useAccountsPayableVoucherPartyOptions,
  useAccountsPayableVoucherResponsibilityCenterOptions,
} from "@gr8books/frontend/products/books/hooks/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucher";
import { useDisbursementTypeLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/disbursement-types/useDisbursementTypeLookup";
import type { DisbursementTypeLookupOption } from "@gr8books/frontend/products/books/types/financial-setup/disbursement-types/DisbursementTypeLookupTypes";
import type { useAccountsPayableVoucherFormPage } from "@gr8books/frontend/products/books/hooks/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucherFormPage";
import { useTaxes } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";
import type { AccountsPayableVoucherDataEntryPanelProps } from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherDataEntryTableTypes";
import type {
  AccountsPayableVoucherExpenseColumnId,
  AccountsPayableVoucherExpenseLine,
  AccountsPayableVoucherExpenseLineField,
  AccountsPayableVoucherLookupAccount,
  AccountsPayableVoucherLookupParty,
} from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import {
  applyExpenseLinePartyTaxDefaults,
  calculateExpenseColumnFitWidth,
  createPartyOptions,
  createResponsibilityCenterOptions,
  entryDropdownClassName,
  ExpenseDetailValue,
  findPartyRecordByCode,
  getExpenseColumnTotal,
  isExpenseColumnId,
  LineAmountInput,
  LineInput,
  moveColumnId,
  PartyDropdown,
  ResponsibilityCenterDropdown,
  updateVisibleColumnIds,
} from "@gr8books/frontend/products/books/ui/accounts-payable/accounts-payable-voucher/entries/AccountsPayableVoucherDataEntryTableHelpers";
import { AppAdvancedDropdown, type AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ChartAccountDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/ChartAccountDropdown";
import {
  ModuleDataEntry,
  type ModuleDataEntryColumn,
  type ModuleDataEntryColumnOption,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { clampColumnWidth } from "@gr8books/frontend/shared/utils/entry-table-state.util";
import { createCsv } from "@gr8books/frontend/shared/utils/csv.util";
import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";
import {
  createEwtOptions,
  createVatOptions,
  getEwtPercentFromCode,
  getVatPercentFromRate,
  getVatRateFromCode,
} from "@gr8books/frontend/shared/data/tax/TaxRateDialogData";
import { useMemo, useState } from "react";
import { VoucherDetailImportPanel } from "@gr8books/frontend/products/books/ui/transactions/imports/VoucherDetailImportPanel";

const PurchaseTaxCodeQuery = {
  transactionType: AccountsPayableVoucherPurchaseTransactionType,
} as const;

export function AccountsPayableVoucherExpenseTable({
  canAddPartyName,
  onAddPartyName,
  page,
  title,
}: AccountsPayableVoucherDataEntryPanelProps) {
  const isReadonly = page.isExpenseDetailsReadonly;
  const [columnOrder, setColumnOrder] = useState<AccountsPayableVoucherExpenseColumnId[]>([...AccountsPayableVoucherExpenseColumnIds]);
  const [visibleColumnIds, setVisibleColumnIds, resetVisibleColumnIds] = usePersistedColumnVisibility<AccountsPayableVoucherExpenseColumnId>(
    "accounts-payable-voucher:details",
    page.mode === "view" ? AccountsPayableVoucherExpenseReadonlyVisibleColumnIds : AccountsPayableVoucherExpenseDefaultVisibleColumnIds,
  );
  const [columnLabels, setColumnLabels] = useState<Record<AccountsPayableVoucherExpenseColumnId, string>>({
    ...AccountsPayableVoucherExpenseColumnLabels,
  });
  const [columnWidths, setColumnWidths] = useState<Record<AccountsPayableVoucherExpenseColumnId, number>>({
    ...AccountsPayableVoucherExpenseColumnWidths,
  });
  const partyOptionsQuery = useAccountsPayableVoucherPartyOptions();
  const disbursementTypeQuery = useDisbursementTypeLookup();
  const disbursementTypeOptions = useMemo(() => disbursementTypeQuery.data ?? [], [disbursementTypeQuery.data]);
  const responsibilityCenterOptionsQuery = useAccountsPayableVoucherResponsibilityCenterOptions();
  const partyRecords = useMemo(() => partyOptionsQuery.data ?? [], [partyOptionsQuery.data]);
  const supplierRecord = partyRecords.find((party) =>
    (page.values.partyCode && party.partyCodeNo === page.values.partyCode) ||
    (page.values.partyName && party.name.trim().toLowerCase() === page.values.partyName.trim().toLowerCase()),
  );
  const responsibilityCenters = useMemo(() => responsibilityCenterOptionsQuery.data ?? [], [responsibilityCenterOptionsQuery.data]);
  const expenseTypeAccounts = useMemo(
    () => createDisbursementTypeLookupAccounts(disbursementTypeOptions, page.values.expenseLines),
    [disbursementTypeOptions, page.values.expenseLines],
  );
  const expenseTypeEmptyMessage = getLookupAccountEmptyMessage(disbursementTypeQuery, "No expense/disbursement types found.");
  const taxCodesQuery = useTaxes(PurchaseTaxCodeQuery);
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);
  const vatOptions = useMemo(() => createVatOptions(taxCodes), [taxCodes]);
  const ewtOptions = useMemo(() => createEwtOptions(taxCodes), [taxCodes]);
  const partyOptions = useMemo<AppAdvancedDropdownOption[]>(
    () =>
      createPartyOptions(partyRecords, [
        ...page.values.expenseLines,
        ...page.values.accountingEntries,
        {
          partyCode: page.values.partyCode,
          partyName: page.values.partyName,
        },
      ]),
    [page.values.accountingEntries, page.values.expenseLines, page.values.partyCode, page.values.partyName, partyRecords],
  );
  const responsibilityCenterOptions = useMemo<AppAdvancedDropdownOption[]>(
    () => createResponsibilityCenterOptions(responsibilityCenters, page.values.expenseLines),
    [page.values.expenseLines, responsibilityCenters],
  );
  const visibleColumnOrder = columnOrder.filter((columnId) => visibleColumnIds.includes(columnId));
  const columns: ModuleDataEntryColumn<AccountsPayableVoucherExpenseLine>[] = visibleColumnOrder.map((columnId, index) => ({
    header: columnLabels[columnId],
    id: columnId,
    isRemovable: !AccountsPayableVoucherExpenseProtectedColumnIds.has(columnId),
    stickyLeft: index < 2,
    renderCell: (line) =>
      renderExpenseCell(
        page,
        line,
        columnId,
        expenseTypeAccounts,
        disbursementTypeOptions,
        expenseTypeEmptyMessage,
        partyOptions,
        partyRecords,
        responsibilityCenterOptions,
        vatOptions,
        ewtOptions,
        taxCodes,
        canAddPartyName,
        () => {
          void partyOptionsQuery.refetch();
        },
        (lineId) => onAddPartyName({ kind: "expense", id: lineId }),
      ),
    width: columnWidths[columnId],
    widthClassName: "",
    widthMode: "fixed",
  }));
  const columnOptions: ModuleDataEntryColumnOption[] = columnOrder.map((columnId) => ({
    id: columnId,
    isHideable: !AccountsPayableVoucherExpenseProtectedColumnIds.has(columnId),
    isVisible: visibleColumnIds.includes(columnId),
    label: columnLabels[columnId],
    width: columnWidths[columnId],
    widthMode: "fixed",
  }));

  function updateColumnHeader(columnId: string, header: string) {
    if (!isExpenseColumnId(columnId)) {
      return;
    }

    setColumnLabels((currentLabels) => ({
      ...currentLabels,
      [columnId]: header,
    }));
  }

  function updateColumnWidth(columnId: string, width: number) {
    if (!isExpenseColumnId(columnId)) {
      return;
    }

    setColumnWidths((currentWidths) => ({
      ...currentWidths,
      [columnId]: clampColumnWidth(width),
    }));
  }

  function fitColumnWidth(columnId: string) {
    if (!isExpenseColumnId(columnId)) {
      return;
    }

    updateColumnWidth(
      columnId,
      calculateExpenseColumnFitWidth({
        columnId,
        columnLabels,
        lines: page.values.expenseLines,
      }),
    );
  }

  function moveColumn(fromColumnId: string, toColumnId: string) {
    if (!isExpenseColumnId(fromColumnId) || !isExpenseColumnId(toColumnId)) {
      return;
    }

    setColumnOrder((currentOrder) => moveColumnId(currentOrder, fromColumnId, toColumnId));
  }

  function resetColumns() {
    setColumnOrder([...AccountsPayableVoucherExpenseColumnIds]);
    resetVisibleColumnIds();
    setColumnLabels({ ...AccountsPayableVoucherExpenseColumnLabels });
    setColumnWidths({ ...AccountsPayableVoucherExpenseColumnWidths });
  }

  function toggleColumnVisibility(columnId: string, isVisible: boolean) {
    if (!isExpenseColumnId(columnId)) {
      return;
    }

    if (!isVisible && AccountsPayableVoucherExpenseProtectedColumnIds.has(columnId)) {
      return;
    }

    setVisibleColumnIds((currentVisibleIds) => updateVisibleColumnIds(currentVisibleIds, columnOrder, columnId, isVisible));
  }

  function exportVisibleRows() {
    const csvRows = [
      visibleColumnOrder.map((columnId) => columnLabels[columnId]),
      ...page.values.expenseLines.map((line) =>
        visibleColumnOrder.map((columnId) =>
          String(line[columnId] ?? ""),
        ),
      ),
    ];
    downloadBlob(new Blob([createCsv(csvRows)], { type: "text/csv;charset=utf-8" }), "apv-payable-details.csv");
  }

  return (
      <ModuleDataEntry
        headerActions={<VoucherDetailImportPanel
          isReadonly={isReadonly}
          partyOptions={partyRecords.map((party) => ({
            name: party.name,
            label: party.partyCodeNo,
            value: party.partyCodeNo,
            defaultPurchaseInputVatTaxSourceKey: party.defaultPurchaseInputVatTaxSourceKey,
            defaultPurchaseEwtTaxSourceKey: party.defaultPurchaseEwtTaxSourceKey,
            defaultTaxTreatment: party.defaultTaxTreatment,
          }))}
          taxCodes={taxCodes}
          formPartyCode={page.values.partyCode}
          formPartyName={page.values.partyName}
          accountMode
          supplierParty={supplierRecord ? {
            name: supplierRecord.name,
            label: supplierRecord.partyCodeNo,
            value: supplierRecord.partyCodeNo,
            defaultPurchaseInputVatTaxSourceKey: supplierRecord.defaultPurchaseInputVatTaxSourceKey,
            defaultPurchaseEwtTaxSourceKey: supplierRecord.defaultPurchaseEwtTaxSourceKey,
            defaultTaxTreatment: supplierRecord.defaultTaxTreatment,
          } : undefined}
          defaultAccounts={expenseTypeAccounts.map((account) => ({
            id: account.id,
            disbursementTypeName: account.accountName,
            accountCode: account.accountNumber,
            status: account.status,
            type: "EXPENSE",
          }))}
          storageKey="gr8books:accounts-payable-voucher-import-mappings"
          detailLabel="Account Title"
          title="Import Payable Details"
          onImport={(imported) => page.importExpenseLines(imported.map((entry, index) => {
            const account = expenseTypeAccounts.find((option) => option.id === entry.disbursementTypeId);
            return syncAccountsPayableVoucherExpenseTaxAmounts(createAccountsPayableVoucherExpenseLine(index + 1, {
              expenseAccountId: account?.id,
              expenseAccountCode: account?.accountNumber ?? "",
              expenseType: entry.disbursementType ?? "",
              enteredAmount: entry.debit,
              partyCode: entry.partyCode ?? "",
              partyName: entry.partyName ?? "",
              particulars: entry.particulars,
              referenceNo: entry.refId ?? "",
              vat: entry.vatType ?? "",
              vatPercent: entry.taxDetails.vatPercent,
              atc: entry.atcCode ?? "",
              atcPercent: entry.taxDetails.atcPercent,
              atcTreatment: entry.taxDetails.atcTreatment,
            }));
          }))}
        />}
        canConfigureColumnsWhenReadonly
        isSquare
        isRowNumberColumnFixed
        columns={columns}
        columnResetLabel="Default"
        columnOptions={columnOptions}
        description={page.mode === "edit" && !page.isReadonly && isReadonly
          ? "Payable Details are read-only while this APV has Accounting Entries instead of payable lines."
          : ""}
        emptyRowLabel="APV row"
        error={page.errors.expenseLines}
        isDraggable
        isReadonly={isReadonly}
        rows={page.values.expenseLines}
        summaryCells={{
          amount: formatAccountsPayableVoucherAmount(getExpenseColumnTotal(page.values.expenseLines, "amount")),
          atcAmount: formatAccountsPayableVoucherAmount(getExpenseColumnTotal(page.values.expenseLines, "atcAmount")),
          netAmount: formatAccountsPayableVoucherAmount(getExpenseColumnTotal(page.values.expenseLines, "netAmount")),
          totalAmountDue: formatAccountsPayableVoucherAmount(getExpenseColumnTotal(page.values.expenseLines, "totalAmountDue")),
          vatAmount: formatAccountsPayableVoucherAmount(getExpenseColumnTotal(page.values.expenseLines, "vatAmount")),
        }}
        summaryRowHeader="Totals"
        title={title}
        onAddRows={page.addExpenseLines}
        onAutoColumnWidth={fitColumnWidth}
        onClearRows={page.clearExpenseLines}
        onDuplicateRow={page.duplicateExpenseLine}
        onExport={exportVisibleRows}
        onFitColumnWidth={fitColumnWidth}
        onInsertRow={page.insertExpenseLine}
        onMoveColumn={moveColumn}
        onMoveRow={page.moveExpenseLine}
        onRemoveRow={page.removeExpenseLine}
        onResetColumns={resetColumns}
        onToggleColumnVisibility={toggleColumnVisibility}
        onUpdateColumnHeader={updateColumnHeader}
        onUpdateColumnWidth={updateColumnWidth}
      />
  );
}

function renderExpenseCell(
  page: ReturnType<typeof useAccountsPayableVoucherFormPage>,
  line: AccountsPayableVoucherExpenseLine,
  columnId: AccountsPayableVoucherExpenseColumnId,
  expenseTypeAccounts: AccountsPayableVoucherLookupAccount[],
  disbursementTypeOptions: DisbursementTypeLookupOption[],
  expenseTypeEmptyMessage: string,
  partyOptions: AppAdvancedDropdownOption[],
  partyRecords: AccountsPayableVoucherLookupParty[],
  responsibilityCenterOptions: AppAdvancedDropdownOption[],
  vatOptions: AppAdvancedDropdownOption[],
  ewtOptions: AppAdvancedDropdownOption[],
  taxCodes: Parameters<typeof createVatOptions>[0],
  canAddPartyName: boolean,
  onOpenPartyName: () => void,
  onAddPartyName: (lineId: string) => void,
) {
  const lineErrors = page.errors.expenseLineErrors?.[line.id] ?? {};
  const isReadonly = page.isExpenseDetailsReadonly;

  switch (columnId) {
    case "expenseType":
      return (
        <ChartAccountDropdown
          accounts={expenseTypeAccounts}
          emptyMessage={expenseTypeEmptyMessage}
          value={line.expenseType}
          valueField="accountName"
          readOnly={isReadonly || page.isExpenseLineAccountLocked(line)}
          isClearable
          className={entryDropdownClassName(lineErrors.expenseType || lineErrors.expenseAccountCode)}
          ariaInvalid={Boolean(lineErrors.expenseType || lineErrors.expenseAccountCode)}
          placeholder="Select account / allocation"
          searchPlaceholder="Search expense/disbursement type or account code"
          onChange={() => undefined}
          onSelectAccount={(account) => {
            page.updateExpenseLine(line.id, "expenseAccountId", getDisbursementTypeLookupChartAccountId(account, disbursementTypeOptions));
            page.updateExpenseLine(line.id, "expenseAccountCode", account?.accountNumber ?? "");
            page.updateExpenseLine(line.id, "expenseType", account?.accountName ?? "");
          }}
        />
      );
    case "particulars":
      return (
        <LineInput
          error={lineErrors.particulars}
          value={line.particulars}
          readOnly={isReadonly}
          onChange={(value) => page.updateExpenseLine(line.id, "particulars", value)}
        />
      );
    case "amount":
      return (
        <LineAmountInput
          disabled={isReadonly}
          error={lineErrors.amount}
          value={line.atcTreatment === "Gross Up" ? line.enteredAmount ?? line.totalAmountDue : line.amount}
          onChange={(value) => page.updateExpenseLine(line.id, "enteredAmount", value)}
        />
      );
    case "vatAmount":
    case "netAmount":
    case "atcAmount":
    case "totalAmountDue":
      return <ExpenseDetailValue value={line[columnId]} />;
    case "partyCode":
      return <LineInput value={line.partyCode} onChange={() => undefined} readOnly />;
    case "vatPercent":
    case "atcPercent":
      return <ExpenseDetailValue value={line[columnId]} suffix="%" />;
    case "vat": {
      const lineVatOptions =
        line.vat && !vatOptions.some((opt) => opt.value.trim().toLowerCase() === line.vat.trim().toLowerCase())
          ? [{ name: line.vat, value: line.vat }, ...vatOptions]
          : vatOptions;
      return (
        <AppAdvancedDropdown
          value={line.vat}
          readOnly={isReadonly}
          options={lineVatOptions}
          placeholder="Select VAT"
          searchPlaceholder="Search VAT rate or description"
          className={entryDropdownClassName(lineErrors.vat)}
          ariaInvalid={Boolean(lineErrors.vat)}
          onChange={(value) => {
            const vat = String(value);
            const taxRate = getVatRateFromCode(vat, taxCodes ?? []);

            page.updateExpenseLine(line.id, "vat", vat);
            page.updateExpenseLine(line.id, "vatPercent", getVatPercentFromRate(taxRate));
          }}
        />
      );
    }
    case "atc": {
      const lineEwtOptions =
        line.atc &&
        !ewtOptions.some(
          (opt) =>
            opt.value.trim().toLowerCase() === line.atc.trim().toLowerCase() ||
            opt.name.trim().toLowerCase().includes(line.atc.trim().toLowerCase()),
        )
          ? [{ name: line.atc, value: line.atc }, ...ewtOptions]
          : ewtOptions;
      return (
        <AppAdvancedDropdown
          value={line.atc}
          readOnly={isReadonly}
          disabled={!line.atcTreatment || line.atcTreatment === "None"}
          options={lineEwtOptions}
          placeholder="Select EWT"
          searchPlaceholder="Search EWT code, rate, or description"
          className={entryDropdownClassName(lineErrors.atc)}
          ariaInvalid={Boolean(lineErrors.atc)}
          onChange={(value) => {
            const ewt = String(value);

            page.updateExpenseLine(line.id, "atc", ewt);
            page.updateExpenseLine(line.id, "atcPercent", getEwtPercentFromCode(ewt, taxCodes ?? []));
          }}
        />
      );
    }
    case "atcTreatment":
      return (
        <AppAdvancedDropdown
          value={line.atcTreatment === "None" ? "" : line.atcTreatment ?? ""}
          readOnly={isReadonly}
          options={AtcTreatmentSelectionOptions}
          isSearchable={false}
          menuMinWidth={140}
          placeholder=""
          className={entryDropdownClassName()}
          onChange={(value) => page.updateExpenseLine(line.id, "atcTreatment", String(value || "None"))}
        />
      );
    case "partyName":
      return (
        <PartyDropdown
          canAddPartyName={canAddPartyName}
          isReadonly={isReadonly}
          options={partyOptions}
          partyCode={line.partyCode}
          partyName={line.partyName}
          onAddPartyName={() => onAddPartyName(line.id)}
          onOpen={onOpenPartyName}
          onSelect={(partyCode, partyName) => {
            page.updateExpenseLine(line.id, "partyCode", partyCode);
            page.updateExpenseLine(line.id, "partyName", partyName);
            applyExpenseLinePartyTaxDefaults(page, line.id, findPartyRecordByCode(partyRecords, partyCode), taxCodes);
          }}
        />
      );
    case "responsibilityCenter":
      return (
        <ResponsibilityCenterDropdown
          isReadonly={isReadonly}
          options={responsibilityCenterOptions}
          value={line.responsibilityCenter}
          onChange={(value) => page.updateExpenseLine(line.id, "responsibilityCenter", value)}
        />
      );
    default:
      return (
        <LineInput
          disabled={isReadonly}
          error={lineErrors[columnId as keyof typeof lineErrors]}
          value={String(line[columnId] ?? "")}
          onChange={(value) => page.updateExpenseLine(line.id, columnId as AccountsPayableVoucherExpenseLineField, value)}
        />
      );
  }
}
