import { isAmountEditableSourceEntry, isCashAdvanceSettlementEntry, isPaymentVoucherSourceLockedEntry } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherCopyFromData";
import { isCashAdvanceReimbursementEntry } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherCopyFromData";
import { CashVoucherAccountingPartyFallbackValuePrefix } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import type { CashVoucherAccountingTableColumnId } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { syncTaxDetailsAmount } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherData";
import {
  getPartyDefaultEwtCode,
  getPartyDefaultVatCode,
  getPartyDefaultVatTaxId,
} from "@gr8books/frontend/shared/data/tax/PartyTaxDefaultsData";
import { isPaymentVoucherCopiedApvEntry } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherCopyFromData";
import type {
  CashVoucherAccountingEntryColumnsParams,
  CashVoucherExpenseEntryColumnsParams,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherDataEntryTypes";
import type { CashVoucherLineEntry, CashVoucherDetailColumnId } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ChartAccountDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/ChartAccountDropdown";
import type { ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { ModuleDataEntryInputCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryInputCell";
import { ModuleDataEntryMoneyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryMoneyCell";
import { ModuleDataEntryReadonlyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import { ModuleDataEntryRemarksCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryRemarksCell";
import { moduleDataEntryDropdownClassName } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryDropdownCell";
import {
  findEwtTaxId,
  getEwtPercentFromCode,
  getEwtTaxOptionValue,
  getEwtTaxSelection,
  AtcTreatmentSelectionOptions,
  getVatPercentFromRate,
  getVatRateFromCode,
  getVatTaxOptionValue,
  getVatTaxSelection,
  parsePercentage,
} from "@gr8books/frontend/shared/data/tax/TaxData";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";

export function createCashVoucherAccountingEntryColumns({
  reimbursementReference,
  canAddPartyName,
  chartAccounts,
  columnLabels,
  columnWidths,
  isReadonly,
  onAddPartyName,
  onAccountTitleLookupOpen,
  onUpdateEntry,
  onUpdateEntryFields,
  partyOptions,
  taxCodes,
}: CashVoucherAccountingEntryColumnsParams): Record<CashVoucherAccountingTableColumnId, ModuleDataEntryColumn<CashVoucherLineEntry>> {
  return {
    accountCode: {
      header: columnLabels.accountCode,
      id: "accountCode",
      preserveWidth: true,
      width: columnWidths.accountCode,
      widthClassName: "w-[12rem]",
      renderCell: (entry, _rowIndex, context) => (
        <ModuleDataEntryInputCell id={context.fieldId} name={context.fieldName} value={entry.accountCode ?? ""} readOnly />
      ),
    },
    accountName: {
      header: columnLabels.accountName,
      id: "accountName",
      width: columnWidths.accountName,
      widthClassName: "w-[18rem]",
      renderCell: (entry) => (
        <ChartAccountDropdown
          accounts={chartAccounts}
          accountCode={entry.accountCode}
          value={entry.accountName}
          valueField="accountName"
          readOnly={isReadonly || isPaymentVoucherSourceLockedEntry(entry)}
          isClearable
          className={moduleDataEntryDropdownClassName}
          placeholder=""
          searchPlaceholder="Search Account Title"
          onOpen={onAccountTitleLookupOpen}
          onChange={() => undefined}
          onSelectAccount={(account) =>
            onUpdateEntryFields(entry.id, {
              accountCode: account?.accountNumber ?? "",
              accountName: account?.accountName ?? "",
              ...(account ? {} : { disbursementType: "" }),
            })
          }
        />
      ),
    },
    debit: {
      header: columnLabels.debit,
      id: "debit",
      preserveWidth: true,
      width: columnWidths.debit,
      widthClassName: "w-[11rem]",
      renderCell: (entry) => (
        <ModuleDataEntryReadonlyCell align="right" value={Number(entry.debit ?? 0) !== 0 ? formatAmount(entry.debit) : null} />
      ),
    },
    credit: {
      header: columnLabels.credit,
      id: "credit",
      preserveWidth: true,
      width: columnWidths.credit,
      widthClassName: "w-[11rem]",
      renderCell: (entry) => (
        <ModuleDataEntryReadonlyCell align="right" value={Number(entry.credit ?? 0) !== 0 ? formatAmount(entry.credit) : null} />
      ),
    },
    particulars: {
      header: columnLabels.particulars,
      id: "particulars",
      width: columnWidths.particulars,
      widthClassName: "w-[16rem]",
      renderCell: (entry, _rowIndex, context) => (
        <ModuleDataEntryRemarksCell
          inputId={context.fieldId}
          inputName={context.fieldName}
          value={entry.particulars ?? entry.remarks ?? ""}
          isReadonly={isReadonly || isPaymentVoucherSourceLockedEntry(entry)}
          dialogTitle="Particulars"
          placeholder=""
          textareaId={`${context.fieldId}-dialog`}
          onChange={(value) => onUpdateEntry(entry.id, "particulars", value)}
        />
      ),
    },
    partyName: {
      header: columnLabels.partyName,
      id: "partyName",
      width: columnWidths.partyName,
      widthClassName: "w-[18rem]",
      renderCell: (entry) => {
        const partyName = (entry.partyName ?? "").trim();
        const selectedOption = partyOptions.find(
          (option) => option.name.toLowerCase() === partyName.toLowerCase() || (entry.partyCode && option.value === entry.partyCode),
        );
        const dropdownValue = selectedOption ? selectedOption.value : partyName ? `${CashVoucherAccountingPartyFallbackValuePrefix}${partyName}` : "";

        return (
          <AppAdvancedDropdown
            addAction={
              canAddPartyName && !isReadonly && !isPaymentVoucherSourceLockedEntry(entry)
                ? {
                    label: "Add Party Name",
                    onClick: onAddPartyName,
                  }
                : undefined
            }
            className={moduleDataEntryDropdownClassName}
            isClearable
            options={partyOptions}
            placeholder=""
            searchPlaceholder="Search Party Name"
            readOnly={isReadonly || isPaymentVoucherSourceLockedEntry(entry)}
            value={dropdownValue}
            onChange={(value) => {
              const selectedParty = partyOptions.find((option) => option.value === value);
              if (isPaymentVoucherCopiedApvEntry(entry)) {
                onUpdateEntryFields(entry.id, {
                  partyCode: selectedParty?.value.startsWith(CashVoucherAccountingPartyFallbackValuePrefix) ? "" : (selectedParty?.label ?? ""),
                  partyName: selectedParty?.name ?? "",
                });
                return;
              }
              const vatCode = getPartyDefaultVatCode(selectedParty, taxCodes);
              const vatTypeId = getPartyDefaultVatTaxId(selectedParty, taxCodes);
              const atcCode = getPartyDefaultEwtCode(selectedParty, taxCodes);
              const nextTaxRate = vatCode ? getVatRateFromCode(vatCode, taxCodes) : "0%";
              const vatPercent = vatCode ? getVatPercentFromRate(getVatRateFromCode(vatCode, taxCodes)) : 0;
              const atcId = findEwtTaxId(taxCodes, atcCode, selectedParty?.defaultPurchaseEwtTaxSourceKey);
              const atcTax = taxCodes.find((tax) => tax.id === atcId);
              const atcPercent = atcTax ? parsePercentage(atcTax.taxRate) : atcCode ? getEwtPercentFromCode(atcCode, taxCodes) : 0;
              const taxDetails = syncTaxDetailsAmount(
                {
                  ...entry.taxDetails,
                  vatCode,
                  vatType: vatCode,
                  vatPercent,
                  atcCode,
                  atcPercent,
                  atcTreatment: atcCode ? "Inclusive" : "None",
                },
                parseMoneyNumberInput(entry.taxDetails?.grossAmount ?? entry.debit ?? entry.credit),
                nextTaxRate,
              );

              onUpdateEntryFields(entry.id, {
                debit: taxDetails.grossAmount,
                partyCode: selectedParty?.value.startsWith(CashVoucherAccountingPartyFallbackValuePrefix) ? "" : (selectedParty?.label ?? ""),
                partyName: selectedParty?.name ?? "",
                atcCode,
                atcId: atcId || undefined,
                taxDetails,
                taxRate: nextTaxRate,
                vatType: vatCode,
                vatTypeId,
              });
            }}
          />
        );
      },
    },
    refId: {
      header: columnLabels.refId,
      id: "refId",
      width: columnWidths.refId,
      widthClassName: "w-[10rem]",
      renderCell: (entry, _rowIndex, context) => isCashAdvanceReimbursementEntry(entry) ? (
        <ModuleDataEntryReadonlyCell value={reimbursementReference ?? ""} />
      ) : (
        // Ref ID is the linked source number (derived from the line link); lines keep no typed reference text.
        <ModuleDataEntryReadonlyCell value={entry.refId ?? ""} />
      ),
    },
  };
}

export function createCashVoucherExpenseEntryColumns({
  accountingColumns,
  canAddDisbursementType,
  canAddResponsibilityCenter,
  ewtOptions,
  disbursementAccounts,
  expenseColumnLabels,
  expenseColumnWidths,
  fundName,
  isCashAdvanceFlow = false,
  isReadonly,
  lineErrors = {},
  onAddDisbursementType,
  onAddResponsibilityCenter,
  onDisbursementTypeLookupOpen,
  onResponsibilityCenterLookupOpen,
  onTaxLookupOpen,
  responsibilityCenterOptions,
  taxCodes,
  updateExpenseEntryFields,
  vatOptions,
}: CashVoucherExpenseEntryColumnsParams): Record<CashVoucherDetailColumnId, ModuleDataEntryColumn<CashVoucherLineEntry>> {
  return {
    partyCode: {
      header: expenseColumnLabels.partyCode,
      id: "partyCode",
      preserveWidth: true,
      width: expenseColumnWidths.partyCode,
      widthClassName: "w-[10rem]",
      renderCell: (entry, _rowIndex, context) => (
        <ModuleDataEntryInputCell id={context.fieldId} name={context.fieldName} value={entry.partyCode ?? ""} readOnly />
      ),
    },
    partyName: {
      ...accountingColumns.partyName,
      header: expenseColumnLabels.partyName,
      id: "partyName",
      width: expenseColumnWidths.partyName,
    },
    disbursementType: {
      header: expenseColumnLabels.disbursementType,
      id: "disbursementType",
      width: expenseColumnWidths.disbursementType,
      widthClassName: "w-[18rem]",
      renderCell: (entry) => {
        // Copied Cash Advance rows: read-only, showing the row's Account Title.
        if (isCashAdvanceFlow && isCashAdvanceSettlementEntry(entry)) {
          return <ModuleDataEntryReadonlyCell value={entry.accountName || entry.disbursementType || ""} />;
        }
        // Fund establishment/increase: the line pays the Fund Account, so it shows the Fund Name (display only).
        if (fundName) return <ModuleDataEntryReadonlyCell value={fundName} />;
        const isInvalid = Boolean(
          lineErrors[entry.id]?.disbursementType || lineErrors[entry.id]?.accountName || lineErrors[entry.id]?.accountCode,
        );

        return (
          <ChartAccountDropdown
            accounts={disbursementAccounts}
            showAccountTypeFallback={false}
            accountCode={entry.accountCode}
            ariaInvalid={isInvalid}
            value={entry.disbursementType || entry.accountName}
            valueField="accountName"
            readOnly={isReadonly || isPaymentVoucherSourceLockedEntry(entry)}
            isClearable
            addAction={
              canAddDisbursementType && !isReadonly && !isPaymentVoucherSourceLockedEntry(entry)
                ? {
                    label: "Add Disbursement Type",
                    onClick: onAddDisbursementType,
                  }
                : undefined
            }
            className={`${moduleDataEntryDropdownClassName} ${isInvalid ? "[&_.app-advanced-dropdown-control]:bg-coralpink/10 [&_.app-advanced-dropdown-control]:ring-2 [&_.app-advanced-dropdown-control]:ring-inset [&_.app-advanced-dropdown-control]:ring-coralpink/50" : ""}`}
            placeholder=""
            searchPlaceholder="Search Disbursement Type"
            onOpen={onDisbursementTypeLookupOpen}
            onChange={() => undefined}
            onSelectAccount={(account) =>
              updateExpenseEntryFields(entry.id, {
                accountCode: account?.accountNumber ?? "",
                accountName: account?.accountTitle || account?.description || account?.accountName || "",
                disbursementType: account?.accountName ?? "",
                disbursementTypeId: account?.maintenanceTypeId ?? "",
                ...(!account ? { particulars: "", remarks: "" } : {}),
              })
            }
          />
        );
      },
    },
    amount: {
      header: expenseColumnLabels.amount,
      id: "amount",
      preserveWidth: true,
      width: expenseColumnWidths.amount,
      widthClassName: "w-[10rem]",
      renderCell: (entry, _rowIndex, context) => {
        const isInvalid = Boolean(lineErrors[entry.id]?.amount || lineErrors[entry.id]?.debit || lineErrors[entry.id]?.credit);

        return (
          <ModuleDataEntryMoneyCell
            id={context.fieldId}
            name={context.fieldName}
            value={entry.taxDetails.atcTreatment === "Gross Up" ? entry.taxDetails.amount : entry.taxDetails.grossAmount}
            placeholder=""
            isInvalid={isInvalid}
            readOnly={isReadonly || (isPaymentVoucherSourceLockedEntry(entry) && !isAmountEditableSourceEntry(entry))}
            onChange={(value) => {
              const numValue = parseMoneyNumberInput(value);
              const taxDetails = syncTaxDetailsAmount(entry.taxDetails, numValue, entry.taxRate);
              updateExpenseEntryFields(entry.id, {
                credit: 0,
                debit: taxDetails.grossAmount,
                taxDetails,
              });
            }}
          />
        );
      },
    },
    // Gross Amount is computed from the entered Amount by the EWT treatment (equal under Inclusive, grossed up under Gross Up).
    grossAmount: {
      header: expenseColumnLabels.grossAmount,
      id: "grossAmount",
      preserveWidth: true,
      width: expenseColumnWidths.grossAmount,
      widthClassName: "w-[9rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={formatAmount(entry.taxDetails.grossAmount)} />,
    },
    netAmount: {
      header: expenseColumnLabels.netAmount,
      id: "netAmount",
      preserveWidth: true,
      width: expenseColumnWidths.netAmount,
      widthClassName: "w-[9rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={formatAmount(entry.taxDetails.netAmount)} />,
    },
    vatCode: {
      header: expenseColumnLabels.vatCode,
      id: "vatCode",
      width: expenseColumnWidths.vatCode,
      widthClassName: "w-[18rem]",
      renderCell: (entry) => {
        const isInvalid = Boolean(lineErrors[entry.id]?.vatCode || lineErrors[entry.id]?.vatType);

        return (
          <AppAdvancedDropdown
            ariaInvalid={isInvalid}
            value={getVatTaxOptionValue(taxCodes, entry.vatTypeId, entry.taxDetails.vatCode)}
            readOnly={isReadonly || isPaymentVoucherSourceLockedEntry(entry)}
            isClearable
            options={vatOptions}
            menuMinWidth={360}
            placeholder=""
            searchPlaceholder="Search VAT Code"
            className={moduleDataEntryDropdownClassName}
            onOpen={onTaxLookupOpen}
            onChange={(value) => {
              const selectedTax = getVatTaxSelection(taxCodes, String(value ?? ""));
              const nextVatCode = selectedTax?.taxCode ?? "";
              const nextTaxRate = selectedTax ? `${getVatPercentFromRate(selectedTax.taxRate)}%` : "0%";
              const nextVatPercent = getVatPercentFromRate(nextTaxRate);
              const nextTaxDetails = syncTaxDetailsAmount(
                {
                  ...entry.taxDetails,
                  vatCode: nextVatCode,
                  vatPercent: nextVatPercent,
                },
                entry.taxDetails.atcTreatment === "Gross Up" ? entry.taxDetails.amount : entry.taxDetails.grossAmount,
                nextTaxRate,
              );

              updateExpenseEntryFields(entry.id, {
                debit: nextTaxDetails.grossAmount,
                taxDetails: nextTaxDetails,
                taxRate: nextTaxRate,
                vatType: nextVatCode,
                vatTypeId: selectedTax?.id,
              });
            }}
          />
        );
      },
    },
    vatPercent: {
      header: expenseColumnLabels.vatPercent,
      id: "vatPercent",
      preserveWidth: true,
      width: expenseColumnWidths.vatPercent,
      widthClassName: "w-[8rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={`${formatAmount(entry.taxDetails.vatPercent)}%`} />,
    },
    vatAmount: {
      header: expenseColumnLabels.vatAmount,
      id: "vatAmount",
      preserveWidth: true,
      width: expenseColumnWidths.vatAmount,
      widthClassName: "w-[9rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={formatAmount(entry.taxDetails.vatAmount)} />,
    },
    atcCode: {
      header: expenseColumnLabels.atcCode,
      id: "atcCode",
      width: expenseColumnWidths.atcCode,
      widthClassName: "w-[12rem]",
      renderCell: (entry) => {
        const isInvalid = Boolean(lineErrors[entry.id]?.atcCode || lineErrors[entry.id]?.atcCode);

        return (
          <AppAdvancedDropdown
            ariaInvalid={isInvalid}
            value={getEwtTaxOptionValue(taxCodes, entry.atcId, entry.atcCode || entry.taxDetails?.atcCode)}
            readOnly={isReadonly || isPaymentVoucherSourceLockedEntry(entry)}
            disabled={!entry.taxDetails.atcTreatment || entry.taxDetails.atcTreatment === "None"}
            isClearable
            options={ewtOptions}
            optionViewToggle
            placeholder=""
            searchPlaceholder="Search tax name, code, rate, or description"
            className={moduleDataEntryDropdownClassName}
            onOpen={onTaxLookupOpen}
            onChange={(value) => {
              const selectedTax = getEwtTaxSelection(taxCodes, String(value ?? ""));
              const nextEwtCode = selectedTax?.officialAtcCode || selectedTax?.atc || selectedTax?.taxCode || "";
              const nextEwtPercent = selectedTax ? parsePercentage(selectedTax.taxRate) : 0;
              const nextTaxDetails = syncTaxDetailsAmount(
                {
                  ...entry.taxDetails,
                  atcCode: nextEwtCode,
                  atcPercent: nextEwtPercent,
                },
                entry.taxDetails.atcTreatment === "Gross Up" ? entry.taxDetails.amount : entry.taxDetails.grossAmount,
                entry.taxRate,
              );

              updateExpenseEntryFields(entry.id, {
                debit: nextTaxDetails.grossAmount,
                atcCode: nextEwtCode,
                atcId: selectedTax?.id,
                taxDetails: nextTaxDetails,
              });
            }}
          />
        );
      },
    },
    atcPercent: {
      header: expenseColumnLabels.atcPercent,
      id: "atcPercent",
      preserveWidth: true,
      width: expenseColumnWidths.atcPercent,
      widthClassName: "w-[8rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={`${formatAmount(entry.taxDetails.atcPercent)}%`} />,
    },
    atcTreatment: {
      header: expenseColumnLabels.atcTreatment,
      id: "atcTreatment",
      width: expenseColumnWidths.atcTreatment,
      widthClassName: "w-[9rem]",
      renderCell: (entry) => (
        <AppAdvancedDropdown
          value={entry.taxDetails.atcTreatment === "None" ? "" : entry.taxDetails.atcTreatment ?? ""}
          readOnly={isReadonly || isPaymentVoucherSourceLockedEntry(entry)}
          options={AtcTreatmentSelectionOptions}
          isSearchable={false}
          menuMinWidth={140}
          placeholder=""
          className={moduleDataEntryDropdownClassName}
          onChange={(value) => {
            const enteredAmount = entry.taxDetails.atcTreatment === "Gross Up" ? entry.taxDetails.amount : entry.taxDetails.grossAmount;
            const taxDetails = syncTaxDetailsAmount(
              {
                ...entry.taxDetails,
                atcTreatment: (value || "None") as CashVoucherLineEntry["taxDetails"]["atcTreatment"],
                ...(value ? {} : { atcCode: "", atcPercent: 0 }),
              },
              enteredAmount,
              entry.taxRate,
            );
            updateExpenseEntryFields(entry.id, {
              debit: taxDetails.grossAmount,
              taxDetails,
              ...(value ? {} : { atcCode: "", atcId: undefined }),
            });
          }}
        />
      ),
    },
    atcAmount: {
      header: expenseColumnLabels.atcAmount,
      id: "atcAmount",
      preserveWidth: true,
      width: expenseColumnWidths.atcAmount,
      widthClassName: "w-[9rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={formatAmount(entry.taxDetails.atcAmount)} />,
    },
    disburseAmount: {
      header: expenseColumnLabels.disburseAmount,
      id: "disburseAmount",
      width: expenseColumnWidths.disburseAmount,
      widthClassName: "w-[10rem]",
      renderCell: (entry) => <ModuleDataEntryReadonlyCell align="right" value={formatAmount(entry.taxDetails.amount)} />,
    },
    particulars: {
      ...accountingColumns.particulars,
      header: expenseColumnLabels.particulars,
      id: "particulars",
      width: expenseColumnWidths.particulars,
      // Copied Cash Advance release/reimbursement rows keep Particulars editable.
      renderCell: (entry, _rowIndex, context) => (
        <ModuleDataEntryRemarksCell
          inputId={context.fieldId}
          inputName={context.fieldName}
          value={entry.particulars ?? entry.remarks ?? ""}
          isReadonly={isReadonly || (isPaymentVoucherSourceLockedEntry(entry) && !isAmountEditableSourceEntry(entry))}
          dialogTitle="Particulars"
          placeholder=""
          textareaId={`${context.fieldId}-dialog`}
          onChange={(value) => updateExpenseEntryFields(entry.id, { particulars: value })}
        />
      ),
    },
    responsibilityCenterCode: {
      header: expenseColumnLabels.responsibilityCenterCode,
      id: "responsibilityCenterCode",
      width: expenseColumnWidths.responsibilityCenterCode,
      widthClassName: "w-[11rem]",
      renderCell: (entry) => {
        const selectedCenter = responsibilityCenterOptions.find((option) => option.value === entry.responsibilityCenter);
        return <ModuleDataEntryReadonlyCell value={selectedCenter?.selectedDetails ?? ""} />;
      },
    },
    responsibilityCenter: {
      header: expenseColumnLabels.responsibilityCenter,
      id: "responsibilityCenter",
      width: expenseColumnWidths.responsibilityCenter,
      widthClassName: "w-[15rem]",
      renderCell: (entry) => {
        const isInvalid = Boolean(lineErrors[entry.id]?.responsibilityCenter);

        return (
          <AppAdvancedDropdown
            addAction={
              canAddResponsibilityCenter && !isReadonly && !isPaymentVoucherSourceLockedEntry(entry)
                ? {
                    label: "Add Responsibility Center",
                    onClick: () => onAddResponsibilityCenter(entry.id),
                  }
                : undefined
            }
            ariaInvalid={isInvalid}
            className={moduleDataEntryDropdownClassName}
            isClearable
            options={responsibilityCenterOptions}
            placeholder=""
            searchPlaceholder="Search Responsibility Center"
            readOnly={isReadonly || isPaymentVoucherSourceLockedEntry(entry)}
            value={entry.responsibilityCenter ?? ""}
            onOpen={onResponsibilityCenterLookupOpen}
            onChange={(value) =>
              updateExpenseEntryFields(entry.id, {
                responsibilityCenter: String(value ?? ""),
              })
            }
          />
        );
      },
    },
    refId: {
      ...accountingColumns.refId,
      header: expenseColumnLabels.refId,
      id: "refId",
      width: expenseColumnWidths.refId,
    },
  };
}
