"use client";

import {
  PartyClassificationOptions,
  PartyImportBillingAddressRole,
  PartyImportColumnHeaders,
  PartyImportDefaultAddressRole,
  PartyImportDeliveryAddressRole,
  PartyImportHomeAddressRole,
  PartyStatusImportOptions,
} from "@gr8books/frontend/products/books/constants/parties/PartiesConstants";
import { ModuleImportFixedColumnsWidth } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { partyImportRowHasErrors } from "@gr8books/frontend/products/books/data/parties/PartiesData";
import type {
  PartyImportColumnId,
  PartyImportPreviewRow,
} from "@gr8books/frontend/products/books/types/parties/PartiesTypes";
import {
  ModuleImportEditableCell,
  ModuleImportEditableSelect,
  ModuleImportRowNumberCell,
} from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { AlertCircle } from "lucide-react";

export function PartiesImportPreviewTableRow({
  row,
  fields,
  partyCodeWidth,
  isSelected,
  onUpdateCell,
  onPasteCell,
  onMoveRow,
  onToggleSelected,
}: {
  fields: PartyImportColumnId[];
  partyCodeWidth: number;
  row: PartyImportPreviewRow;
  isSelected: boolean;
  onUpdateCell: (rowId: string, field: PartyImportColumnId, value: string) => void;
  onPasteCell: (rowId: string, field: PartyImportColumnId, text: string) => void;
  onToggleSelected: (rowId: string, isSelected: boolean) => void;
  onMoveRow: (sourceRowId: string, targetRowId: string, position: "before" | "after") => void;
}) {
  const stickyCellBackground = isSelected ? "bg-skyblue/10" : partyImportRowHasErrors(row) ? "bg-coralpink/[0.025]" : "bg-white";
  const issueMessages = [
    ...row.rowErrors,
    ...Object.entries(row.cellErrors).flatMap(([field, messages]) => {
      const label = PartyImportColumnHeaders.find((column) => column.id === field)?.label ?? field;
      return (messages ?? []).map((message) => `${label}: ${message}`);
    }),
  ];

  return (
    <>
      <tr data-selected={isSelected || undefined} data-invalid={partyImportRowHasErrors(row) || undefined} data-has-issues={issueMessages.length > 0 || undefined} className={isSelected ? "bg-skyblue/10" : partyImportRowHasErrors(row) ? "bg-coralpink/[0.025]" : undefined}>
        <td className={joinClasses("module-import-selection-column sticky left-0 z-20 text-center", stickyCellBackground)}>
          <div className="flex items-center justify-center">
            <input
              type="checkbox"
              checked={isSelected}
              onClick={(event) => event.stopPropagation()}
              onChange={(event) => onToggleSelected(row.id, event.target.checked)}
              aria-label={`Select row ${row.rowNumber}`}
              className="h-4 w-4 rounded border-darknavy/20 text-skyblue focus:ring-skyblue/20"
            />
          </div>
        </td>
        <ModuleImportRowNumberCell rowId={row.id} rowNumber={row.rowNumber} onMoveRow={onMoveRow} />
        {fields.map((field) => (
          <td
            key={field}
            className={joinClasses(
              "px-3 py-2 align-middle",
              (field === "partyCodeNo" || field === "partyName") && "module-import-frozen-data-column sticky z-10",
              (field === "partyCodeNo" || field === "partyName") && stickyCellBackground,
            )}
            style={field === "partyCodeNo" ? { left: ModuleImportFixedColumnsWidth } : field === "partyName" ? { left: ModuleImportFixedColumnsWidth + partyCodeWidth } : undefined}
          >
            {field === "classification" ? (
              <ModuleImportEditableSelect
                value={row.party.classification}
                errors={row.cellErrors.classification}
                warnings={row.cellWarnings.classification}
                options={PartyClassificationOptions}
                onChange={(value) => onUpdateCell(row.id, "classification", value)}
                onPaste={(text) => onPasteCell(row.id, "classification", text)}
              />
            ) : field === "status" ? (
              <ModuleImportEditableSelect
                value={row.party.status}
                errors={row.cellErrors.status}
                warnings={row.cellWarnings.status}
                options={PartyStatusImportOptions}
                onChange={(value) => onUpdateCell(row.id, "status", value)}
                onPaste={(text) => onPasteCell(row.id, "status", text)}
              />
            ) : (
              <ImportCell row={row} field={field} onUpdateCell={onUpdateCell} onPasteCell={onPasteCell} />
            )}
          </td>
        ))}
      </tr>
      {issueMessages.length > 0 ? (
        <tr data-selected={isSelected || undefined} className="module-import-issue-row">
          <td colSpan={fields.length + 2} className="module-import-issue-cell">
            <div className="sticky left-3 flex w-fit max-w-[min(950px,80vw)] items-start gap-1.5 whitespace-normal">
              <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{issueMessages.join(" · ")}</span>
            </div>
          </td>
        </tr>
      ) : null}
    </>
  );
}

function ImportCell({
  row,
  field,
  onUpdateCell,
  onPasteCell,
}: {
  row: PartyImportPreviewRow;
  field: PartyImportColumnId;
  onUpdateCell: (rowId: string, field: PartyImportColumnId, value: string) => void;
  onPasteCell: (rowId: string, field: PartyImportColumnId, text: string) => void;
}) {
  return (
    <ModuleImportEditableCell
      commitOnBlur={field === "tin" || field === "atcCode"}
      value={getPartyImportCellValue(row, field)}
      errors={row.cellErrors[field]}
      warnings={row.cellWarnings[field]}
      onChange={(value) => onUpdateCell(row.id, field, value)}
      onPaste={(text) => onPasteCell(row.id, field, text)}
    />
  );
}

function getPartyImportCellValue(row: PartyImportPreviewRow, field: PartyImportColumnId) {
  if (field === "partyTypes") {
    return row.party.partyTypes.join(", ");
  }

  if (isPartyImportAddressColumn(field)) {
    return getPartyImportAddressValue(row, field);
  }

  return String(row.party[field] ?? "");
}

function getPartyImportAddressValue(row: PartyImportPreviewRow, field: PartyImportAddressColumnId) {
  const { property, role } = PartyImportAddressColumnMap[field];
  const address =
    role === PartyImportDefaultAddressRole
      ? row.party.address
      : row.party.addresses.find((candidate) => partyImportAddressHasRole(candidate, role));

  return String(address?.[property] ?? "");
}

function partyImportAddressHasRole(address: PartyImportPreviewRow["party"]["address"], role: PartyImportAddressRole) {
  if (role === PartyImportBillingAddressRole) return address.isBilling;
  if (role === PartyImportDeliveryAddressRole) return address.isDelivery;
  if (role === PartyImportHomeAddressRole) return address.isHome;

  return address.isDefault;
}

function isPartyImportAddressColumn(field: PartyImportColumnId): field is PartyImportAddressColumnId {
  return field in PartyImportAddressColumnMap;
}

const PartyImportAddressColumnMap = {
  addressLine1: {
    property: "addressLine1",
    role: PartyImportDefaultAddressRole,
  },
  addressLine2: {
    property: "addressLine2",
    role: PartyImportDefaultAddressRole,
  },
  barangay: { property: "barangay", role: PartyImportDefaultAddressRole },
  cityMunicipality: {
    property: "cityMunicipality",
    role: PartyImportDefaultAddressRole,
  },
  province: { property: "province", role: PartyImportDefaultAddressRole },
  homeAddressLine1: {
    property: "addressLine1",
    role: PartyImportHomeAddressRole,
  },
  homeAddressLine2: {
    property: "addressLine2",
    role: PartyImportHomeAddressRole,
  },
  homeBarangay: { property: "barangay", role: PartyImportHomeAddressRole },
  homeCityMunicipality: {
    property: "cityMunicipality",
    role: PartyImportHomeAddressRole,
  },
  homeProvince: { property: "province", role: PartyImportHomeAddressRole },
  billingAddressLine1: {
    property: "addressLine1",
    role: PartyImportBillingAddressRole,
  },
  billingAddressLine2: {
    property: "addressLine2",
    role: PartyImportBillingAddressRole,
  },
  billingBarangay: {
    property: "barangay",
    role: PartyImportBillingAddressRole,
  },
  billingCityMunicipality: {
    property: "cityMunicipality",
    role: PartyImportBillingAddressRole,
  },
  billingProvince: {
    property: "province",
    role: PartyImportBillingAddressRole,
  },
  deliveryAddressLine1: {
    property: "addressLine1",
    role: PartyImportDeliveryAddressRole,
  },
  deliveryAddressLine2: {
    property: "addressLine2",
    role: PartyImportDeliveryAddressRole,
  },
  deliveryBarangay: {
    property: "barangay",
    role: PartyImportDeliveryAddressRole,
  },
  deliveryCityMunicipality: {
    property: "cityMunicipality",
    role: PartyImportDeliveryAddressRole,
  },
  deliveryProvince: {
    property: "province",
    role: PartyImportDeliveryAddressRole,
  },
} as const;

type PartyImportAddressColumnId = keyof typeof PartyImportAddressColumnMap;
type PartyImportAddressRole = (typeof PartyImportAddressColumnMap)[PartyImportAddressColumnId]["role"];
