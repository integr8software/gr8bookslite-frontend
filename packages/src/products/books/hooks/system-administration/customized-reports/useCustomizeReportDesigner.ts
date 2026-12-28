import {
  type ChangeEvent as ReactChangeEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import toast from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import { createPettyCashReplenishmentFormValues } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentData";
import { createSalesQuotationReportData } from "@gr8books/frontend/products/books/data/system-administration/customized-reports/SalesQuotationReportData";
import { SalesQuotationStandardDocumentPreset } from "@gr8books/frontend/products/books/data/system-administration/customized-reports/SalesQuotationStandardDocumentPreset";
import { createPettyCashReplenishmentReportData } from "@gr8books/frontend/products/books/data/system-administration/customized-reports/PettyCashReplenishmentStandardDocumentPreset";
import { PettyCashReplenishmentStandardDocumentPreset } from "@gr8books/frontend/products/books/data/system-administration/customized-reports/PettyCashReplenishmentStandardDocumentPreset";
import { fetchSalesQuotations } from "@gr8books/frontend/products/books/services/sales/sales-quotation/SalesQuotationApi";
import { SalesQuotationQueryKeys } from "@gr8books/frontend/products/books/services/sales/sales-quotation/SalesQuotationQueryKeys";
import { fetchPettyCashReplenishmentById, fetchPettyCashReplenishmentList } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentApi";
import { PettyCashReplenishmentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentQueryKeys";
import { fetchPettyCashVoucherById, fetchPettyCashVoucherList } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-voucher/PettyCashVoucherApi";
import { PettyCashVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-voucher/PettyCashVoucherQueryKeys";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useWorkspaceCompanyRecord } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyRecord";
import { usePartyLookup } from "@gr8books/frontend/products/books/hooks/parties/usePartyLookup";
import { FormatTinNumber } from "@gr8books/frontend/shared/data/tax/TaxData";
import { createDisbursementVoucherFormValues } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherData";
import { fetchDisbursementVoucherById, fetchDisbursementVoucherList } from "@gr8books/frontend/products/books/services/cash-disbursements/disbursement-voucher/DisbursementVoucherApi";
import { CustomizeReportQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportQueryKeys";
import { createDisbursementVoucherCustomizeReportData } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/reports/DisbursementVoucherCustomizedReport";
import {
  AccountsPayableVoucherStandardDocumentPreset,
  getAccountsPayableVoucherPostTableTemplate,
  getAccountsPayableVoucherTableSetup,
  isLegacyAccountsPayableVoucherLayout,
} from "@gr8books/frontend/products/books/data/system-administration/customized-reports/AccountsPayableVoucherStandardDocumentPreset";
import {
  createPcfRfCountSheetAfterItemsHtml,
  createPcfRfCountSheetSampleReportData,
  getPcfRfCountSheetReportFundType,
} from "@gr8books/frontend/products/books/data/system-administration/customized-reports/PcfRfCountSheetStandardDocumentPreset";
import { PcfRfCountSheetReports } from "@gr8books/frontend/products/books/constants/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import { DisbursementVoucherStandardDocumentPreset, getDisbursementVoucherTableSetup } from "@gr8books/frontend/products/books/data/system-administration/customized-reports/DisbursementVoucherStandardDocumentPreset";
import {
  DefaultCustomizeReportModuleId,
  DefaultGridSize,
  DefaultMarginSetup,
  DefaultTableSetup,
  MaxLayoutHistoryLength,
  MaxZoom,
  MinFieldHeight,
  MinFieldWidth,
  MinZoom,
  ZoomStep,
} from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/constants/CustomizeReportDesignerConstants";
import {
  CustomizeReportDefaultPageSetup,
  CustomizeReportFields,
  CustomizeReportLines,
  CustomizeReportModuleOptions,
  CustomizeReportSampleData,
  CustomizeReportStorageKey,
  PurchaseRequestDefaultGroupId,
  getDefaultCustomizeReportLayout,
  getCustomizeReportPresetTemplates,
  migratePurchaseOrderCustomizeReportFields,
  migratePurchaseOrderCustomizeReportLines,
  getPurchaseRequestCustomizeReportTableSetup,
  migratePurchaseRequestCustomizeReportFields,
  isPcfRfCountSheetReportId,
  ReceiptCustomizeReportModuleIds,
} from "@gr8books/frontend/products/books/data/system-administration/customized-reports/CustomizeReportData";
import { normalizeCashAdvanceLayout } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceStandardDocumentPreset";
import { normalizePettyCashVoucherLayout } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherStandardDocumentPreset";
import { normalizePettyCashReplenishmentLayout } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentStandardDocumentPreset";
import { useCustomizeReportPdfPreview } from "@gr8books/frontend/products/books/hooks/system-administration/customized-reports/useCustomizeReportPdfPreview";
import { createCustomizeReportCodeDataUrl } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportCodeUtils";
import type {
  AlignmentGuide,
  AlignDistributionAction,
  CanvasSelectionRect,
  CanvasSelectionState,
  CustomizeReportPendingConfirmAction,
  DragState,
  LayoutHistory,
  SelectedElementKey,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportDesignerTypes";
import type {
  CustomizeReportField,
  CustomizeReportLayout,
  CustomizeReportLine,
  CustomizeReportMarginSetup,
  CustomizeReportPageSetup,
  CustomizeReportTableColumn,
  CustomizeReportTableColumnKey,
  CustomizeReportTableSetup,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import {
  buildReportTemplate,
  clamp,
  cloneLayout,
  getFieldBounds,
  getLineBounds,
  getMarginSetupWithDefaults,
  getPageSetupWithDefaults,
  getPurchaseOrderCustomizeReportTableSetup,
  getReportData,
  getReportEndSectionPreviewOffset,
  getReportStorageKey,
  getSelectedElementKey,
  getSnappedPosition,
  getTableBounds,
  getTableSetupWithDefaults,
  getVisibleElementBounds,
  isEditableElement,
  isSavedLayout,
  parseSelectedElementKey,
} from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";
import { validateCustomizeReportLayout } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/validation/CustomizeReportValidation";
import {
  GetCustomizedReportLayout,
  SaveCustomizedReportLayout,
} from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportApi";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { createServiceInvoiceSampleReportData } from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceCustomizedReportData";
import { ServiceInvoiceDetailsColumnKey } from "@gr8books/frontend/products/books/data/sales/shared/InvoiceStandardDocumentPreset";
import { InventoryStandardDocumentPresets } from "@gr8books/frontend/products/books/data/inventory/shared/InventoryStandardDocumentPresets";

const CustomizeReportElementTypes = {
  Field: "field",
  Line: "line",
  Table: "table",
} as const;

const CustomizeReportTableElementId = "items-table";
const PurchaseRequestReportId = "purchasing-purchase-request";
const PurchaseOrderReportId = "purchasing-purchase-order";
const AccountsPayableVoucherReportId = "accounts-payable-accounts-payable-voucher";
const PettyCashVoucherReportId = "cash-disbursements-petty-cash-voucher";
const PettyCashReplenishmentReportId = "cash-disbursements-petty-cash-replenishment";
const DisbursementVoucherReportId = "cash-disbursements-disbursement-voucher";
const SalesQuotationReportId = "sales-sales-quotation";
const BackendReportModuleCodes: Partial<Record<string, string>> = {
  [SalesQuotationReportId]: "SQ",
  [DisbursementVoucherReportId]: "DV",
  "accounts-payable-accounts-payable-voucher": "APV",
  "cash-disbursements-cash-voucher": "CV",
  "cash-disbursements-cash-advance": "CA",
  "cash-disbursements-petty-cash-voucher": "PCV",
  "cash-disbursements-petty-cash-replenishment": "PCR",
  ...Object.fromEntries(Object.values(PcfRfCountSheetReports).map((report) => [report.reportId, report.layoutCode])),
  "cash-disbursements-revolving-fund": "RF",
  "cash-disbursements-revolving-fund-replenishment": "RFR",
  "cash-disbursements-request-for-payment": "RFP",
  "cash-disbursements-advances-to-suppliers": "ATS",
  "purchasing-purchase-request": "PR",
  "purchasing-purchase-order": "PO",
};

const CustomizeReportLineOrientations = {
  Horizontal: "horizontal",
} as const;

type CustomizeReportElementType = (typeof CustomizeReportElementTypes)[keyof typeof CustomizeReportElementTypes];
type ClipboardElement =
  | {
      type: "field";
      value: CustomizeReportField;
    }
  | {
      type: "line";
      value: CustomizeReportLine;
    }
  | {
      type: "table";
      value: CustomizeReportTableSetup;
    };

export function useCustomizeReportDesigner() {
  const accessToken = useAppStore((state) => state.accessToken);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeBranchName = useAppStore((state) => state.activeBranchName);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const activeCompany = authProfileQuery.data?.companies?.find(
    (company) => company.companyId === (activeCompanyId ?? authProfileQuery.data?.activeCompanyId),
  );
  const workspaceCompanyQuery = useWorkspaceCompanyRecord(activeCompanyId ? String(activeCompanyId) : undefined);
  const workspaceCompany = workspaceCompanyQuery.data;
  const companyLogoUrl = workspaceCompany?.logoUrl || activeCompany?.logoPublicUrl || "";
  const [fields, setFields] = useState<CustomizeReportField[]>(CustomizeReportFields);
  const [lines, setLines] = useState<CustomizeReportLine[]>(CustomizeReportLines);
  const [pageSetup, setPageSetup] = useState<CustomizeReportPageSetup>(CustomizeReportDefaultPageSetup);
  const [tableSetup, setTableSetup] = useState<CustomizeReportTableSetup>(DefaultTableSetup);
  const [marginSetup, setMarginSetup] = useState<CustomizeReportMarginSetup>(DefaultMarginSetup);
  const [selectedFieldId, setSelectedFieldId] = useState(CustomizeReportFields[0].id);
  const [selectedReportId, setSelectedReportId] = useState(DefaultCustomizeReportModuleId);
  const salesQuotationListQuery = useQuery({
    queryKey: SalesQuotationQueryKeys.requests(activeCompanyId),
    queryFn: fetchSalesQuotations,
    enabled: selectedReportId === SalesQuotationReportId && activeCompanyId !== null,
  });
  const replenishmentListQuery = useQuery({
    queryKey: PettyCashReplenishmentQueryKeys.list({ branchUnitId: activeBranchId, limit: 1 }),
    queryFn: () => fetchPettyCashReplenishmentList({ branchUnitId: activeBranchId ?? undefined, limit: 1 }),
    enabled: selectedReportId === PettyCashReplenishmentReportId && Boolean(activeBranchId),
  });
  const replenishmentId = replenishmentListQuery.data?.data[0]?.id;
  const replenishmentQuery = useQuery({
    queryKey: PettyCashReplenishmentQueryKeys.record(replenishmentId),
    queryFn: () => fetchPettyCashReplenishmentById(replenishmentId!),
    enabled: selectedReportId === PettyCashReplenishmentReportId && Boolean(replenishmentId),
  });
  const pettyCashVoucherListQuery = useQuery({
    queryKey: PettyCashVoucherQueryKeys.list({ branchUnitId: activeBranchId, limit: 1 }),
    queryFn: () => fetchPettyCashVoucherList({ branchUnitId: activeBranchId ?? undefined, limit: 1 }),
    enabled: selectedReportId === PettyCashVoucherReportId && Boolean(activeBranchId),
  });
  const pettyCashVoucherId = pettyCashVoucherListQuery.data?.data[0]?.id;
  const pettyCashVoucherQuery = useQuery({
    queryKey: PettyCashVoucherQueryKeys.record(pettyCashVoucherId),
    queryFn: () => fetchPettyCashVoucherById(pettyCashVoucherId!),
    enabled: selectedReportId === PettyCashVoucherReportId && Boolean(pettyCashVoucherId),
  });
  const [selectedLineId, setSelectedLineId] = useState<string | null>(null);
  const [selectedElementType, setSelectedElementType] = useState<CustomizeReportElementType>(CustomizeReportElementTypes.Field);
  const [selectedElementKeys, setSelectedElementKeys] = useState<SelectedElementKey[]>([
    getSelectedElementKey(CustomizeReportElementTypes.Field, CustomizeReportFields[0].id),
  ]);
  const dvPreviewListQuery = useQuery({
    queryKey: CustomizeReportQueryKeys.disbursementVouchers(activeCompanyId, activeBranchId),
    queryFn: () => fetchDisbursementVoucherList({ branchUnitId: activeBranchId ?? undefined, limit: 500 }),
    enabled: selectedReportId === DisbursementVoucherReportId && activeCompanyId !== null && activeBranchId !== null,
  });
  const dvPreviewRecords = dvPreviewListQuery.data?.data ?? [];
  const activeDvPreviewId = dvPreviewRecords[0]?.id ?? "";
  const dvPreviewRecordQuery = useQuery({
    queryKey: CustomizeReportQueryKeys.disbursementVoucher(activeDvPreviewId, activeCompanyId, activeBranchId),
    queryFn: () => fetchDisbursementVoucherById(activeDvPreviewId),
    enabled: selectedReportId === DisbursementVoucherReportId && activeCompanyId !== null && activeBranchId !== null && Boolean(activeDvPreviewId),
  });
  const dvPreviewPartyCode = dvPreviewRecordQuery.data?.partyCode ?? "";
  const dvPreviewPartyQuery = usePartyLookup(
    { detail: "complete", search: dvPreviewPartyCode },
    { enabled: selectedReportId === DisbursementVoucherReportId && Boolean(dvPreviewPartyCode), staleTime: 0 },
  );
  const dvPreviewPartyName = dvPreviewPartyQuery.data?.find((party) => party.partyCode === dvPreviewPartyCode)?.partyName;
  const [selectedPresetTemplateId, setSelectedPresetTemplateId] = useState(
    getCustomizeReportPresetTemplates(DefaultCustomizeReportModuleId)[0]?.id ?? "",
  );
  const [alignmentGuides, setAlignmentGuides] = useState<AlignmentGuide[]>([]);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [gridSize, setGridSize] = useState(DefaultGridSize);
  const [zoom, setZoom] = useState(100);
  const [isElementsPanelOpen, setIsElementsPanelOpen] = useState(true);
  const [isToolsDialogOpen, setIsToolsDialogOpen] = useState(false);
  const [isPageSetupDialogOpen, setIsPageSetupDialogOpen] = useState(false);
  const [deleteTargetType, setDeleteTargetType] = useState<CustomizeReportElementType | null>(null);
  const [pendingConfirmAction, setPendingConfirmAction] = useState<CustomizeReportPendingConfirmAction | null>(null);
  const [savedLayoutSignature, setSavedLayoutSignature] = useState<string | null>(null);
  const [clipboardElement, setClipboardElement] = useState<ClipboardElement | null>(null);
  const [layoutHistory, setLayoutHistory] = useState<LayoutHistory>({
    past: [],
    future: [],
  });
  const dragStateRef = useRef<DragState | null>(null);
  const canvasSelectionStateRef = useRef<CanvasSelectionState | null>(null);
  const canvasScrollRef = useRef<HTMLDivElement | null>(null);
  const [canvasSelectionRect, setCanvasSelectionRect] = useState<CanvasSelectionRect | null>(null);

  const canUndo = layoutHistory.past.length > 0;
  const canRedo = layoutHistory.future.length > 0;
  const hasUnsavedChanges = useMemo(
    () =>
      savedLayoutSignature !== null &&
      getLayoutSignature({ fields, lines, pageSetup, tableSetup, marginSetup }) !== savedLayoutSignature,
    [fields, lines, marginSetup, pageSetup, savedLayoutSignature, tableSetup],
  );

  useEffect(() => {
    if (!hasUnsavedChanges) {
      return;
    }

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  function getPreviewOffset(atEndOfReport?: boolean) {
    return atEndOfReport ? getReportEndSectionPreviewOffset(fields, lines, tableSetup) : 0;
  }

  function getPreviewBounds(excludedElementId?: string) {
    return getVisibleElementBounds(fields, lines, tableSetup, excludedElementId, selectedReportId === PurchaseRequestReportId).map(
      (bounds) => {
        const field = fields.find((item) => item.id === bounds.id);
        const line = lines.find((item) => item.id === bounds.id);
        return { ...bounds, y: bounds.y + getPreviewOffset(field?.atEndOfReport || line?.atEndOfReport) };
      },
    );
  }

  useEffect(() => {
    const availablePresets = getCustomizeReportPresetTemplates(selectedReportId);

    if (!availablePresets.some((template) => template.id === selectedPresetTemplateId)) {
      setSelectedPresetTemplateId(availablePresets[0]?.id ?? "");
    }
  }, [selectedPresetTemplateId, selectedReportId]);

  function getSelectedReportTableSetup(tableSetup?: CustomizeReportTableSetup) {
    if (selectedReportId === SalesQuotationReportId) {
      const selectedTable = tableSetup ?? SalesQuotationStandardDocumentPreset.tableSetup!;
      return getTableSetupWithDefaults(selectedTable, selectedTable.columns);
    }
    if (selectedReportId === DisbursementVoucherReportId) {
      return getDisbursementVoucherTableSetup(tableSetup);
    }
    if (selectedReportId === AccountsPayableVoucherReportId) {
      return getAccountsPayableVoucherTableSetup(tableSetup);
    }

    if (selectedReportId === PurchaseRequestReportId) {
      return getPurchaseRequestCustomizeReportTableSetup(tableSetup);
    }

    if (selectedReportId === PurchaseOrderReportId) {
      return getPurchaseOrderCustomizeReportTableSetup(tableSetup);
    }

    if (selectedReportId === PettyCashReplenishmentReportId) {
      return getTableSetupWithDefaults(tableSetup ?? PettyCashReplenishmentStandardDocumentPreset.tableSetup, PettyCashReplenishmentStandardDocumentPreset.tableSetup!.columns);
    }

    return getTableSetupWithDefaults(tableSetup);
  }

  function getCurrentLayout(): CustomizeReportLayout {
    return cloneLayout({ fields, lines, pageSetup, tableSetup, marginSetup });
  }

  function normalizeLayoutForSelectedReport(layout: CustomizeReportLayout): CustomizeReportLayout {
    if (selectedReportId === "cash-disbursements-cash-advance") {
      return normalizeCashAdvanceLayout(layout);
    }
    if (selectedReportId === "cash-disbursements-petty-cash-replenishment") {
      return normalizePettyCashReplenishmentLayout(layout);
    }
    if (selectedReportId === "cash-disbursements-revolving-fund") {
      return normalizePettyCashVoucherLayout(layout, false);
    }
    if (selectedReportId === "cash-disbursements-revolving-fund-replenishment") {
      return normalizePettyCashReplenishmentLayout(layout);
    }
    if (selectedReportId === PurchaseRequestReportId) {
      const defaultBorderLines = getDefaultCustomizeReportLayout(selectedReportId).lines.filter(
        (line) => line.id.startsWith("pr-page-border-") || line.id === "pr-signature-outer-left" || line.id === "pr-signature-outer-right",
      );
      const savedLineIds = new Set(layout.lines.map((line) => line.id));

      return {
        ...layout,
        fields: migratePurchaseRequestCustomizeReportFields(
          layout.fields.filter((field) => !["pr-nothing-follows", "pr-total-label", "totalAmount"].includes(field.id)),
        ),
        lines: [...layout.lines, ...defaultBorderLines.filter((line) => !savedLineIds.has(line.id))],
        tableSetup: getPurchaseRequestCustomizeReportTableSetup(layout.tableSetup),
      };
    }

    if (selectedReportId === PurchaseOrderReportId) {
      return {
        ...layout,
        fields: migratePurchaseOrderCustomizeReportFields(layout.fields),
        lines: migratePurchaseOrderCustomizeReportLines(layout.lines),
        tableSetup: getPurchaseOrderCustomizeReportTableSetup(layout.tableSetup),
      };
    }

    if (selectedReportId !== "cash-disbursements-petty-cash-voucher" || !layout.tableSetup) {
      return layout;
    }

    const preferredColumnKeys = [
      "lineNo",
      "date",
      "supplierName",
      "account",
      "particulars",
      "grossAmount",
      "vatType",
      "vatRate",
      "vatAmount",
      "ewtCode",
      "ewtRate",
      "ewtAmount",
      "netAmount",
      "costCenter",
    ];
    const defaultColumns = getDefaultCustomizeReportLayout(selectedReportId).tableSetup?.columns || [];
    const configuredColumns = layout.tableSetup.columns;
    const orderedColumns = preferredColumnKeys.flatMap((key) => {
      const defaultColumn = defaultColumns.find((column) => column.key === key);
      const configuredColumn = configuredColumns.find((column) => column.key === key);
      const column = configuredColumn || defaultColumn;
      if (!column) return [];
      return [
        {
          ...defaultColumn,
          ...column,
          ...(key === "particulars" ? { visible: true } : {}),
          ...(["account", "costCenter"].includes(key) ? { visible: false } : {}),
        },
      ];
    });
    const preferredColumnKeySet = new Set(preferredColumnKeys);
    const fieldPositions: Record<string, { x: number; y: number; width?: number; height?: number }> = {
      "pcv-no-label": { x: 548, y: 123, width: 42, height: 16 },
      documentNo: { x: 594, y: 123, width: 188, height: 16 },
      "pcv-date-label": { x: 548, y: 141, width: 42, height: 16 },
      documentDate: { x: 594, y: 141, width: 188, height: 16 },
      "status-label": { x: 548, y: 159, width: 42, height: 16 },
      status: { x: 594, y: 159, width: 188, height: 16 },
    };
    const linePositions: Record<string, { x: number; y: number; length: number }> = {
      "voucher-info-bottom": { x: 540, y: 176, length: 248 },
      "voucher-info-left": { x: 540, y: 119, length: 58 },
      "voucher-info-right": { x: 788, y: 119, length: 58 },
      "signature-line-1": { x: 45, y: 634, length: 223 },
      "signature-line-2": { x: 298, y: 634, length: 223 },
      "signature-line-3": { x: 551, y: 634, length: 223 },
      "signature-bottom": { x: 30, y: 672, length: 759 },
      "signature-divider-left": { x: 30, y: 576, length: 96 },
      "signature-divider-1": { x: 283, y: 576, length: 96 },
      "signature-divider-2": { x: 536, y: 576, length: 96 },
      "signature-divider-right": { x: 787, y: 576, length: 96 },
    };
    const signatureDividerIds = ["signature-divider-left", "signature-divider-1", "signature-divider-2", "signature-divider-right"];
    const normalizedLayout = normalizePettyCashVoucherLayout(layout);
    const lines = normalizedLayout.lines.map((line) => {
      const position = linePositions[line.id];
      const label =
        line.label === line.id
          ? line.id
              .split("-")
              .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
              .join(" ")
          : line.label;
      const isHeaderFill = line.id === "claimant-card-header-fill" || line.id === "fund-card-header-fill";
      const isHeaderBorder = /^(claimant|fund)-card-header-(top|bottom|left|right)$/.test(line.id);
      return {
        ...line,
        label,
        ...(position || {}),
        ...(isHeaderFill ? { zIndex: 0 } : {}),
        ...(isHeaderBorder ? { zIndex: 2 } : {}),
      };
    });
    for (const id of signatureDividerIds) {
      if (!lines.some((line) => line.id === id)) {
        const position = linePositions[id];
        lines.push({
          id,
          label: id
            .split("-")
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
            .join(" "),
          ...position,
          orientation: "vertical",
          color: "#b8e8f7",
          thickness: 1,
          visible: true,
        });
      }
    }

    return {
      ...normalizedLayout,
      fields: normalizedLayout.fields.map((field) => {
        const position = fieldPositions[field.id] || fieldPositions[field.binding];
        if (!position && field.binding !== "documentNo") return field;
        return {
          ...field,
          ...(position || {}),
          ...(field.binding === "documentNo" ? { bold: true } : {}),
        };
      }),
      lines,
      tableSetup: {
        ...layout.tableSetup,
        footerRow: layout.tableSetup.footerRow
          ? { ...layout.tableSetup.footerRow, labelColSpan: 4, labelAlign: "right" }
          : layout.tableSetup.footerRow,
        columns: [
          ...orderedColumns,
          ...configuredColumns.filter(
            (column) => !preferredColumnKeySet.has(column.key) && !["payee", "debit", "credit"].includes(column.key),
          ),
        ],
        preserveColumnOrder: true,
        excludedDefaultColumnKeys: [...new Set([...(layout.tableSetup.excludedDefaultColumnKeys || []), "payee", "debit", "credit"])],
      },
    };
  }

  const getElementGroupId = useCallback(
    (type: CustomizeReportElementType, id: string) => {
      if (type === CustomizeReportElementTypes.Field) {
        const groupId = fields.find((field) => field.id === id)?.groupId || null;
        return groupId === PurchaseRequestDefaultGroupId ? null : groupId;
      }

      if (type === CustomizeReportElementTypes.Line) {
        const groupId = lines.find((line) => line.id === id)?.groupId || null;
        return groupId === PurchaseRequestDefaultGroupId ? null : groupId;
      }

      return null;
    },
    [fields, lines],
  );

  function snapValue(value: number) {
    if (!snapToGrid) {
      return Math.round(value);
    }

    return Math.round(value / gridSize) * gridSize;
  }

  function pushUndoSnapshot() {
    const currentLayout = getCurrentLayout();

    setLayoutHistory((currentHistory) => ({
      past: [...currentHistory.past, currentLayout].slice(-MaxLayoutHistoryLength),
      future: [],
    }));
  }

  function restoreLayoutSnapshot(layout: CustomizeReportLayout): CustomizeReportLayout {
    const sourceLayout =
      selectedReportId === AccountsPayableVoucherReportId && isLegacyAccountsPayableVoucherLayout(layout)
        ? AccountsPayableVoucherStandardDocumentPreset
        : layout;
    const nextLayout = cloneLayout(normalizeLayoutForSelectedReport(sourceLayout));
    const appliedPageSetup = getPageSetupWithDefaults(nextLayout.pageSetup);
    const appliedTableSetup = getSelectedReportTableSetup(nextLayout.tableSetup);
    const appliedMarginSetup = getMarginSetupWithDefaults(nextLayout.marginSetup);
    const appliedLayout: CustomizeReportLayout = {
      fields: nextLayout.fields,
      lines: nextLayout.lines,
      pageSetup: appliedPageSetup,
      tableSetup: appliedTableSetup,
      marginSetup: appliedMarginSetup,
    };

    setFields(nextLayout.fields);
    setLines(nextLayout.lines);
    setPageSetup(appliedPageSetup);
    setTableSetup(appliedTableSetup);
    setMarginSetup(appliedMarginSetup);
    setAlignmentGuides([]);

    if (selectedElementType === CustomizeReportElementTypes.Line && selectedLineId) {
      const restoredLine = nextLayout.lines.find((line) => line.id === selectedLineId);

      if (restoredLine) {
        setSelectedLineId(restoredLine.id);
        setSelectedElementType(CustomizeReportElementTypes.Line);
        setSelectedElementKeys([getSelectedElementKey(CustomizeReportElementTypes.Line, restoredLine.id)]);
        return appliedLayout;
      }
    }

    const restoredField = nextLayout.fields.find((field) => field.id === selectedFieldId) || nextLayout.fields[0];

    setSelectedFieldId(restoredField?.id || CustomizeReportFields[0].id);
    setSelectedLineId(null);
    setSelectedElementType(CustomizeReportElementTypes.Field);
    setSelectedElementKeys(restoredField ? [getSelectedElementKey(CustomizeReportElementTypes.Field, restoredField.id)] : []);
    return appliedLayout;
  }

  function handleUndoLayout() {
    if (!canUndo) {
      return;
    }

    const previousLayout = layoutHistory.past[layoutHistory.past.length - 1];

    setLayoutHistory((currentHistory) => ({
      past: currentHistory.past.slice(0, -1),
      future: [getCurrentLayout(), ...currentHistory.future].slice(0, MaxLayoutHistoryLength),
    }));
    restoreLayoutSnapshot(previousLayout);
  }

  function handleRedoLayout() {
    if (!canRedo) {
      return;
    }

    const nextLayout = layoutHistory.future[0];

    setLayoutHistory((currentHistory) => ({
      past: [...currentHistory.past, getCurrentLayout()].slice(-MaxLayoutHistoryLength),
      future: currentHistory.future.slice(1),
    }));
    restoreLayoutSnapshot(nextLayout);
  }

  useEffect(() => {
    let isCancelled = false;
    const reportStorageKey = getReportStorageKey(selectedReportId, selectedReportId === PettyCashReplenishmentReportId || selectedReportId === SalesQuotationReportId ? activeBranchId : undefined);
    const legacyStoredLayout =
      selectedReportId === DefaultCustomizeReportModuleId ? window.localStorage.getItem(CustomizeReportStorageKey) : null;
    const storedLayout = window.localStorage.getItem(reportStorageKey)
      || (selectedReportId === SalesQuotationReportId ? window.localStorage.getItem(getReportStorageKey(selectedReportId)) : null)
      || legacyStoredLayout;

    async function restoreLayout() {
      const backendModuleCode = BackendReportModuleCodes[selectedReportId];

      if (backendModuleCode && activeBranchId) {
        try {
          const savedReport = await GetCustomizedReportLayout(backendModuleCode, activeBranchId);

          if (!isCancelled && savedReport && isSavedLayout(savedReport.layout)) {
            restoreLayoutState(savedReport.layout);
            return;
          }
        } catch {
          // A missing backend layout falls back to the local/default layout.
        }
      }

      if (!storedLayout) {
        restoreLayoutState(getDefaultCustomizeReportLayout(selectedReportId));
        return;
      }

      try {
        const parsedLayout = JSON.parse(storedLayout) as CustomizeReportField[] | CustomizeReportLayout;
        const nextFields = isSavedLayout(parsedLayout) ? parsedLayout.fields : parsedLayout;
        const nextLines = isSavedLayout(parsedLayout) ? parsedLayout.lines : CustomizeReportLines;
        const nextPageSetup = isSavedLayout(parsedLayout)
          ? getPageSetupWithDefaults(parsedLayout.pageSetup)
          : getPageSetupWithDefaults(CustomizeReportDefaultPageSetup);
        const nextTableSetup = getSelectedReportTableSetup(isSavedLayout(parsedLayout) ? parsedLayout.tableSetup : undefined);
        const nextMarginSetup = isSavedLayout(parsedLayout) ? getMarginSetupWithDefaults(parsedLayout.marginSetup) : DefaultMarginSetup;

        restoreLayoutState({
          fields: nextFields,
          lines: nextLines,
          pageSetup: nextPageSetup,
          tableSetup: nextTableSetup,
          marginSetup: nextMarginSetup,
        });
      } catch {
        window.localStorage.removeItem(reportStorageKey);
        restoreLayoutState(getDefaultCustomizeReportLayout(selectedReportId));
      }
    }

    function restoreLayoutState(defaultLayout: CustomizeReportLayout) {
      if (isCancelled) {
        return;
      }

      const sourceLayout =
        selectedReportId === AccountsPayableVoucherReportId && isLegacyAccountsPayableVoucherLayout(defaultLayout)
          ? AccountsPayableVoucherStandardDocumentPreset
          : defaultLayout;
      const nextLayout = normalizeLayoutForSelectedReport(sourceLayout);
      const loadedPageSetup = getPageSetupWithDefaults(nextLayout.pageSetup);
      const loadedTableSetup = getSelectedReportTableSetup(nextLayout.tableSetup);
      const loadedMarginSetup = getMarginSetupWithDefaults(nextLayout.marginSetup);

      setFields(nextLayout.fields);
      setLines(nextLayout.lines);
      setPageSetup(loadedPageSetup);
      setTableSetup(loadedTableSetup);
      setMarginSetup(loadedMarginSetup);
      setSavedLayoutSignature(
        getLayoutSignature({
          fields: nextLayout.fields,
          lines: nextLayout.lines,
          pageSetup: loadedPageSetup,
          tableSetup: loadedTableSetup,
          marginSetup: loadedMarginSetup,
        }),
      );
      setSelectedFieldId(nextLayout.fields[0]?.id || CustomizeReportFields[0].id);
      setSelectedLineId(null);
      setSelectedElementType(CustomizeReportElementTypes.Field);
      setSelectedElementKeys(
        nextLayout.fields[0] ? [getSelectedElementKey(CustomizeReportElementTypes.Field, nextLayout.fields[0].id)] : [],
      );
      setLayoutHistory({ past: [], future: [] });
    }

    void restoreLayout();

    return () => {
      isCancelled = true;
    };
  }, [activeBranchId, selectedReportId]);

  const selectedField = useMemo(() => fields.find((field) => field.id === selectedFieldId) || fields[0], [fields, selectedFieldId]);

  const selectedLine = useMemo(() => lines.find((line) => line.id === selectedLineId) || null, [lines, selectedLineId]);

  const selectedReport = useMemo(
    () => CustomizeReportModuleOptions.find((report) => report.id === selectedReportId) || null,
    [selectedReportId],
  );

  const selectedElementSet = useMemo(() => new Set<SelectedElementKey>(selectedElementKeys), [selectedElementKeys]);

  const selectedElements = useMemo(
    () =>
      selectedElementKeys
        .map((key) => {
          const { type, id } = parseSelectedElementKey(key);

          if (type === CustomizeReportElementTypes.Field) {
            const field = fields.find((currentField) => currentField.id === id);
            return field ? { key, type, id, bounds: getFieldBounds(field) } : null;
          }

          if (type === CustomizeReportElementTypes.Table) {
            return { key, type, id, bounds: getTableBounds(tableSetup, selectedReportId === PurchaseRequestReportId) };
          }

          const line = lines.find((currentLine) => currentLine.id === id);

          return line ? { key, type, id, bounds: getLineBounds(line) } : null;
        })
        .filter((element): element is NonNullable<typeof element> => Boolean(element)),
    [fields, lines, selectedElementKeys, tableSetup],
  );

  const hasMultiSelection = selectedElements.length > 1;
  const selectedGroupIds = useMemo(() => {
    const groupIds = selectedElements
      .map((element) => getElementGroupId(element.type, element.id))
      .filter((groupId): groupId is string => Boolean(groupId));

    return [...new Set(groupIds)];
  }, [getElementGroupId, selectedElements]);
  const canGroupSelection = selectedElements.filter((element) => element.type !== CustomizeReportElementTypes.Table).length > 1;
  const canUngroupSelection = selectedGroupIds.length > 0;

  const reportData = useMemo(() => {
    if (selectedReportId === SalesQuotationReportId) {
      const record = salesQuotationListQuery.data?.[0] ?? null;
      const quotationData = createSalesQuotationReportData(record, {
        name: workspaceCompany?.name ?? activeCompany?.companyName ?? "",
        address: workspaceCompany?.address,
        tin: workspaceCompany?.tin,
        contactNumber: workspaceCompany?.contactNumber,
        website: workspaceCompany?.website,
        logoUrl: workspaceCompany?.logoUrl || companyLogoUrl,
      });
      const codeField = fields.find((field) => field.binding === "referenceCodeImage");
      return {
        ...quotationData,
        referenceCodeImage: codeField?.visible
          ? createCustomizeReportCodeDataUrl(codeField.codeFormat || "qrcode", quotationData.documentNo)
          : "",
      };
    }
    if (selectedReportId === PettyCashReplenishmentReportId) {
      const values = createPettyCashReplenishmentFormValues(replenishmentQuery.data);
      if (!replenishmentQuery.data) {
        Object.assign(values, { transactionNo: "", documentDate: "", partyName: "", accountTitle: "", remarks: "", entries: [] });
      }
      return createPettyCashReplenishmentReportData(values, workspaceCompany);
    }
    const data = selectedReport ? getReportData(CustomizeReportSampleData, selectedReport) : CustomizeReportSampleData;

    if (selectedReport?.id === DisbursementVoucherReportId) {
      if (dvPreviewRecordQuery.data && !dvPreviewPartyQuery.isFetching) {
        const voucherValues = createDisbursementVoucherFormValues(undefined, dvPreviewRecordQuery.data);
        const currentVoucherValues = dvPreviewPartyName
          ? {
              ...voucherValues,
              partyName: dvPreviewPartyName,
              lineEntries: voucherValues.lineEntries.map((entry) => entry.partyCode === voucherValues.partyCode
                ? { ...entry, partyName: dvPreviewPartyName }
                : entry),
            }
          : voucherValues;
        return createDisbursementVoucherCustomizeReportData(
          currentVoucherValues,
          { fields, lines, pageSetup, tableSetup, marginSetup },
          {
            companyName: workspaceCompany?.name ?? activeCompany?.companyName ?? "",
            companyAddress: workspaceCompany?.address ?? "",
            companyTin: workspaceCompany?.tin ? FormatTinNumber(workspaceCompany.tin) : "",
            companyContactNumber: workspaceCompany?.contactNumber ?? "",
            companyWebsite: workspaceCompany?.website ?? "",
            companyLogoUrl: workspaceCompany?.logoUrl || companyLogoUrl,
          },
        );
      }
      return {
        companyName: workspaceCompany?.name ?? activeCompany?.companyName ?? "",
        companyAddress: workspaceCompany?.address ?? "",
        companyTin: workspaceCompany?.tin ? FormatTinNumber(workspaceCompany.tin) : "",
        companyTinLine: workspaceCompany?.tin ? `TIN: ${FormatTinNumber(workspaceCompany.tin)}` : "",
        companyContactNumber: workspaceCompany?.contactNumber ?? "",
        companyWebsite: workspaceCompany?.website ?? "",
        companyContactLine: [workspaceCompany?.contactNumber, workspaceCompany?.website].filter(Boolean).join("  |  "),
        companyTagline: "",
        logoImageUrl: workspaceCompany?.logoUrl || companyLogoUrl,
        reportTitle: "DISBURSEMENT VOUCHER",
        documentSubtitle: "Payment details and accounting entries for this voucher.",
        documentNo: "",
        documentDate: "",
        checkDmNo: "",
        checkDmDate: "",
        checkDmDetails: "",
        status: "",
        partyName: "",
        referenceModule: "",
        refNo: "",
        purchaseRequestReferenceNo: "PRTMP-000001",
        invoiceReferenceNo: "",
        paymentType: "",
        paymentFrom: "",
        currencyDetails: "",
        projectAndCostCenter: "",
        projectAndCostCenterLine: "",
        totalDebit: "",
        totalCredit: "",
        tableTotalLabel: "TOTAL",
        balanceStatus: "",
        variance: "",
        amountInWords: "",
        preparedBy: "",
        verifiedBy: "",
        approvedBy: "",
        remarks: "",
        generatedAt: "",
        referenceCodeImage: "",
        items: Array.from({ length: tableSetup.previewRows }, () => ({})),
      };
    }

    if (selectedReport?.id === PurchaseOrderReportId) {
      return {
        ...data,
        branchName: activeBranchName ?? "",
        companyName: workspaceCompany?.name ?? activeCompany?.companyName ?? "",
        companyAddress: workspaceCompany?.address ?? "",
        companyWebsite: workspaceCompany?.website ?? "",
        telephoneNo: workspaceCompany?.contactNumber ?? "",
        companyTinLine: workspaceCompany?.tin ? `TIN: ${FormatTinNumber(workspaceCompany.tin)}` : "",
        companyContactLine: [workspaceCompany?.contactNumber, workspaceCompany?.website].filter(Boolean).join("  |  "),
        logoImageUrl: workspaceCompany?.logoUrl || companyLogoUrl,
        companyTin: workspaceCompany?.tin ? FormatTinNumber(workspaceCompany.tin) : "",
        tableTotalAmount: "₱0.00",
        tableTotalLabel: "TOTAL",
        items: Array.from({ length: tableSetup.previewRows }, () => ({})),
      };
    }

    if (selectedReport?.id === PurchaseRequestReportId) {
      return {
        ...data,
        companyName: workspaceCompany?.name ?? activeCompany?.companyName ?? "",
        vatRegTin: workspaceCompany?.tin ? FormatTinNumber(workspaceCompany.tin) : "",
        companyTinLine: workspaceCompany?.tin ? `TIN: ${FormatTinNumber(workspaceCompany.tin)}` : "",
        companyAddress: workspaceCompany?.address ?? "",
        companyWebsite: workspaceCompany?.website ?? "",
        telephoneNo: workspaceCompany?.contactNumber ?? "",
        companyContactLine: [workspaceCompany?.contactNumber, workspaceCompany?.website].filter(Boolean).join("  |  "),
        logoImageUrl: workspaceCompany?.logoUrl ?? companyLogoUrl,
        referenceCodeImage: createCustomizeReportCodeDataUrl(
          fields.find((field) => field.id === "pr-barcode")?.codeFormat || "barcode",
          String(data.documentNo ?? ""),
        ),
      };
    }

    if (selectedReport?.id === "cash-disbursements-petty-cash-replenishment") {
      return {
        ...data,
        companyLogo: companyLogoUrl || "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=",
        companyName: workspaceCompany?.name ?? activeCompany?.companyName ?? "",
        companyAddress: workspaceCompany?.address ?? "",
        vatRegTin: workspaceCompany?.tin ? `VAT REG TIN: ${FormatTinNumber(workspaceCompany.tin)}` : "",
        telephoneNo: workspaceCompany?.contactNumber ? `Telephone No.: ${workspaceCompany.contactNumber}` : "",
        companyEmail: workspaceCompany?.email ? `Email: ${workspaceCompany.email}` : "",
      };
    }
    if (isPcfRfCountSheetReportId(selectedReport?.id)) {
      return {
        ...data,
        companyName: workspaceCompany?.name ?? activeCompany?.companyName ?? "",
        companyAddress: workspaceCompany?.address ?? "",
        companyTinLine: workspaceCompany?.tin ? `VAT REG TIN: ${FormatTinNumber(workspaceCompany.tin)}` : "",
        companyContactLine: [workspaceCompany?.contactNumber, workspaceCompany?.website].filter(Boolean).join("  |  "),
        logoImageUrl: workspaceCompany?.logoUrl || companyLogoUrl,
      };
    }
    if (selectedReport?.id === AccountsPayableVoucherReportId) {
      const referenceNo = "referenceNo" in data && typeof data.referenceNo === "string" ? data.referenceNo : data.documentNo;
      const currency = "currency" in data && typeof data.currency === "string" ? data.currency : "PHP";
      const exchangeRate = "exchangeRate" in data && typeof data.exchangeRate === "string" ? data.exchangeRate : "1";
      return {
        ...data,
        companyName: workspaceCompany?.name ?? activeCompany?.companyName ?? "",
        companyAddress: workspaceCompany?.address ?? "",
        companyTin: workspaceCompany?.tin ? FormatTinNumber(workspaceCompany.tin) : "",
        companyTinLine: workspaceCompany?.tin ? `TIN: ${FormatTinNumber(workspaceCompany.tin)}` : "",
        telephoneNo: workspaceCompany?.contactNumber ?? "",
        companyWebsite: workspaceCompany?.website ?? "",
        companyContactLine: [workspaceCompany?.contactNumber, workspaceCompany?.website].filter(Boolean).join("  |  "),
        logoImageUrl: workspaceCompany?.logoUrl || companyLogoUrl,
        referenceNo: referenceNo || "PRTMP-000001",
        currencyDetails: `${currency || "PHP"}  |  RATE: ${Number(exchangeRate || 1).toFixed(4)}`,
        referenceCodeImage: createCustomizeReportCodeDataUrl(
          fields.find((field) => field.binding === "referenceCodeImage")?.codeFormat || "qrcode",
          referenceNo || "",
        ),
      };
    }
    if (selectedReport?.id === "sales-service-invoice" && tableSetup.columns.some((column) => column.key === ServiceInvoiceDetailsColumnKey)) {
      return { ...data, ...createServiceInvoiceSampleReportData(workspaceCompany), logoImageUrl: workspaceCompany?.logoUrl || companyLogoUrl };
    }
    if (
      selectedReport?.id === "cash-disbursements-advances-to-suppliers" ||
      selectedReport?.id === "sales-sales-invoice" ||
      selectedReport?.id === "sales-billing-invoice" ||
      selectedReport?.id === "sales-service-invoice" ||
      selectedReport?.id === "purchasing-canvass-form" ||
      Boolean(selectedReport?.id && InventoryStandardDocumentPresets[selectedReport.id]) ||
      ReceiptCustomizeReportModuleIds.includes(selectedReport?.id as (typeof ReceiptCustomizeReportModuleIds)[number])
    ) {
      return { ...data, logoImageUrl: workspaceCompany?.logoUrl || companyLogoUrl };
    }
    if (selectedReport?.id === "cash-disbursements-cash-voucher" && (workspaceCompany?.logoUrl || companyLogoUrl)) {
      return { ...data, companyLogo: workspaceCompany?.logoUrl || companyLogoUrl };
    }

    return data;
  }, [activeBranchName, activeCompany?.companyName, companyLogoUrl, fields, replenishmentQuery.data, salesQuotationListQuery.data, selectedReport, selectedReportId, tableSetup.columns, tableSetup.previewRows, workspaceCompany]);
  const templatePreview = useMemo(
    () =>
      buildReportTemplate(
        fields,
        lines,
        pageSetup,
        tableSetup,
        selectedReportId === AccountsPayableVoucherReportId && fields.some((field) => field.id.startsWith("apv-standard-"))
          ? getAccountsPayableVoucherPostTableTemplate(tableSetup)
          : isPcfRfCountSheetReportId(selectedReportId)
            ? createPcfRfCountSheetAfterItemsHtml(createPcfRfCountSheetSampleReportData(getPcfRfCountSheetReportFundType(selectedReportId)))
            : "",
      ),
    [fields, lines, pageSetup, selectedReportId, tableSetup],
  );
  const { handlePreviewPdf, isRendering } = useCustomizeReportPdfPreview({
    pageSetup,
    reportData,
    selectedReport,
    templatePreview,
  });

  function handleSelectAllElements() {
    const visibleFieldKeys = fields
      .filter((field) => field.visible)
      .map((field) => getSelectedElementKey(CustomizeReportElementTypes.Field, field.id));
    const visibleLineKeys = lines
      .filter((line) => line.visible)
      .map((line) => getSelectedElementKey(CustomizeReportElementTypes.Line, line.id));
    const tableKey = getSelectedElementKey(CustomizeReportElementTypes.Table, CustomizeReportTableElementId);
    const nextSelectedElementKeys = [...visibleFieldKeys, ...visibleLineKeys, tableKey];
    const firstVisibleField = fields.find((field) => field.visible);
    const firstVisibleLine = lines.find((line) => line.visible);

    if (nextSelectedElementKeys.length === 0) {
      return;
    }

    if (firstVisibleField) {
      setSelectedFieldId(firstVisibleField.id);
      setSelectedLineId(null);
      setSelectedElementType(CustomizeReportElementTypes.Field);
    } else if (firstVisibleLine) {
      setSelectedLineId(firstVisibleLine.id);
      setSelectedElementType(CustomizeReportElementTypes.Line);
    } else {
      setSelectedLineId(null);
      setSelectedElementType(CustomizeReportElementTypes.Table);
    }

    setSelectedElementKeys(nextSelectedElementKeys);
  }

  function nudgeSelectedElements(deltaX: number, deltaY: number) {
    const movableElements = selectedElements.filter((element) => {
      if (element.type === CustomizeReportElementTypes.Field) {
        return !fields.find((field) => field.id === element.id)?.locked;
      }

      if (element.type === CustomizeReportElementTypes.Line) {
        return !lines.find((line) => line.id === element.id)?.locked;
      }

      return true;
    });

    if (movableElements.length === 0) {
      return;
    }

    const minX = Math.min(...movableElements.map((element) => element.bounds.x));
    const minY = Math.min(...movableElements.map((element) => element.bounds.y));
    const maxX = Math.max(...movableElements.map((element) => element.bounds.x + element.bounds.width));
    const maxY = Math.max(...movableElements.map((element) => element.bounds.y + element.bounds.height));
    const nextDeltaX = clamp(deltaX, -minX, pageSetup.width - maxX);
    const nextDeltaY = clamp(deltaY, -minY, pageSetup.height - maxY);
    const nextPositions = new Map<string, { x: number; y: number }>();

    for (const element of movableElements) {
      nextPositions.set(element.key, {
        x: element.bounds.x + nextDeltaX,
        y: element.bounds.y + nextDeltaY,
      });
    }

    pushUndoSnapshot();
    setFields((currentFields) =>
      currentFields.map((field) => {
        const position = nextPositions.get(getSelectedElementKey(CustomizeReportElementTypes.Field, field.id));

        return position ? { ...field, x: position.x, y: position.y } : field;
      }),
    );
    setLines((currentLines) => {
      const nextLines = currentLines.map((line) => {
        const position = nextPositions.get(getSelectedElementKey(CustomizeReportElementTypes.Line, line.id));

        return position ? { ...line, x: position.x, y: position.y } : line;
      });

      return nextLines;
    });

    const tablePosition = nextPositions.get(getSelectedElementKey(CustomizeReportElementTypes.Table, CustomizeReportTableElementId));

    if (tablePosition) {
      setTableSetup((currentSetup) => ({ ...currentSetup, x: tablePosition.x, y: tablePosition.y }));
    }
  }

  function copySelectedElement() {
    if (selectedElementType === CustomizeReportElementTypes.Line && selectedLine) {
      setClipboardElement({ type: "line", value: { ...selectedLine } });
      return;
    }

    if (selectedElementType === CustomizeReportElementTypes.Table) {
      setClipboardElement({
        type: "table",
        value: {
          ...tableSetup,
          borderSetup: { ...tableSetup.borderSetup },
          columns: tableSetup.columns.map((column) => ({ ...column })),
        },
      });
      return;
    }

    if (selectedField) {
      setClipboardElement({ type: "field", value: { ...selectedField } });
    }
  }

  function pasteClipboardElement() {
    if (!clipboardElement) {
      toast.error("Copy an element first.");
      return;
    }

    pushUndoSnapshot();

    if (clipboardElement.type === "line") {
      const sourceLine = clipboardElement.value;
      const width = sourceLine.orientation === CustomizeReportLineOrientations.Horizontal ? sourceLine.length : sourceLine.thickness;
      const height = sourceLine.orientation === CustomizeReportLineOrientations.Horizontal ? sourceLine.thickness : sourceLine.length;
      const nextLine: CustomizeReportLine = {
        ...sourceLine,
        id: `line-${Date.now()}`,
        label: `${sourceLine.label} Copy`,
        x: clamp(sourceLine.x + 16, 0, pageSetup.width - width),
        y: clamp(sourceLine.y + 16, 0, pageSetup.height - height),
        locked: false,
      };

      setLines((currentLines) => [...currentLines, nextLine]);
      selectElement(CustomizeReportElementTypes.Line, nextLine.id);
      return;
    }

    if (clipboardElement.type === "table") {
      setTableSetup(
        getSelectedReportTableSetup({
          ...clipboardElement.value,
          x: clamp(clipboardElement.value.x + 16, 0, pageSetup.width - clipboardElement.value.width),
          y: clamp(clipboardElement.value.y + 16, 0, pageSetup.height - getTableBounds(clipboardElement.value).height),
          columns: clipboardElement.value.columns.map((column) => ({ ...column })),
          borderSetup: { ...clipboardElement.value.borderSetup },
        }),
      );
      selectElement(CustomizeReportElementTypes.Table, CustomizeReportTableElementId);
      return;
    }

    const sourceField = clipboardElement.value;
    const nextField: CustomizeReportField = {
      ...sourceField,
      id: `${sourceField.id}-copy-${Date.now()}`,
      label: `${sourceField.label} Copy`,
      x: clamp(sourceField.x + 16, 0, pageSetup.width - sourceField.width),
      y: clamp(sourceField.y + 16, 0, pageSetup.height - sourceField.height),
      locked: false,
    };

    setFields((currentFields) => [...currentFields, nextField]);
    selectElement(CustomizeReportElementTypes.Field, nextField.id);
  }

  function deleteSelectedElement() {
    if (selectedElementType === CustomizeReportElementTypes.Line) {
      handleDeleteSelectedLine();
      return;
    }

    if (selectedElementType === CustomizeReportElementTypes.Table) {
      toast.error("The items table cannot be deleted.");
      return;
    }

    handleDeleteSelectedField();
  }

  function updateSelectedTextField(updater: (field: CustomizeReportField) => CustomizeReportField) {
    if (!selectedField || selectedElementType !== CustomizeReportElementTypes.Field || selectedField.type === "image") {
      return;
    }

    updateSelectedField(updater);
  }

  useEffect(() => {
    function handleUndoRedoShortcut(event: KeyboardEvent) {
      const key = event.key.toLowerCase();
      const isModifierPressed = event.ctrlKey || event.metaKey;
      const isAltPressed = event.altKey;

      if (isEditableElement(event.target)) {
        return;
      }

      if (key === "escape") {
        event.preventDefault();
        const fallbackField = fields.find((field) => field.visible) || fields[0];
        if (fallbackField) {
          selectElement(CustomizeReportElementTypes.Field, fallbackField.id);
        }
        return;
      }

      if (key === "delete" || key === "backspace") {
        event.preventDefault();
        deleteSelectedElement();
        return;
      }

      if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        event.preventDefault();
        const nudgeAmount = isModifierPressed ? 50 : event.shiftKey ? 10 : 1;
        const deltaX = key === "arrowleft" ? -nudgeAmount : key === "arrowright" ? nudgeAmount : 0;
        const deltaY = key === "arrowup" ? -nudgeAmount : key === "arrowdown" ? nudgeAmount : 0;

        nudgeSelectedElements(deltaX, deltaY);
        return;
      }

      if (isModifierPressed && key === "0") {
        event.preventDefault();
        setZoom(100);
        return;
      }

      if (isModifierPressed && (key === "=" || key === "+")) {
        event.preventDefault();
        setZoom((currentZoom) => clamp(currentZoom + ZoomStep, MinZoom, MaxZoom));
        return;
      }

      if (isModifierPressed && key === "-") {
        event.preventDefault();
        setZoom((currentZoom) => clamp(currentZoom - ZoomStep, MinZoom, MaxZoom));
        return;
      }

      if (isAltPressed && key === "arrowleft") {
        event.preventDefault();
        handleLayerSelectedElement("backward");
        return;
      }

      if (isAltPressed && key === "arrowright") {
        event.preventDefault();
        handleLayerSelectedElement("forward");
        return;
      }

      if (!isModifierPressed) {
        return;
      }

      if (key === "a") {
        event.preventDefault();
        handleSelectAllElements();
        return;
      }

      if (key === "s") {
        event.preventDefault();
        handleSaveLayout();
        return;
      }

      if (key === "p") {
        event.preventDefault();
        handlePreviewPdf();
        return;
      }

      if (key === "c") {
        event.preventDefault();
        copySelectedElement();
        return;
      }

      if (event.shiftKey && (key === "[" || key === "{")) {
        event.preventDefault();
        handleLayerSelectedElement("back");
        return;
      }

      if (event.shiftKey && (key === "]" || key === "}")) {
        event.preventDefault();
        handleLayerSelectedElement("front");
        return;
      }

      if (event.shiftKey && key === "l") {
        event.preventDefault();
        updateSelectedTextField((field) => ({ ...field, align: "left" }));
        return;
      }

      if (event.shiftKey && key === "e") {
        event.preventDefault();
        updateSelectedTextField((field) => ({ ...field, align: "center" }));
        return;
      }

      if (event.shiftKey && key === "r") {
        event.preventDefault();
        updateSelectedTextField((field) => ({ ...field, align: "right" }));
        return;
      }

      if (event.shiftKey && key === "h") {
        event.preventDefault();
        handleAlignDistributeSelected("distribute-horizontal");
        return;
      }

      if (event.shiftKey && key === "v") {
        event.preventDefault();
        handleAlignDistributeSelected("distribute-vertical");
        return;
      }

      if (key === "v") {
        event.preventDefault();
        pasteClipboardElement();
        return;
      }

      if (key === "d") {
        event.preventDefault();
        handleDuplicateSelectedElement();
        return;
      }

      if (event.shiftKey && key === "g") {
        event.preventDefault();
        handleUngroupSelectedElements();
        return;
      }

      if (key === "g") {
        event.preventDefault();
        handleGroupSelectedElements();
        return;
      }

      if (key === "l") {
        event.preventDefault();
        handleToggleSelectedLock();
        return;
      }

      if (key === "b") {
        event.preventDefault();
        updateSelectedTextField((field) => ({ ...field, bold: !field.bold }));
        return;
      }

      if (key === "i") {
        event.preventDefault();
        updateSelectedTextField((field) => ({ ...field, italic: !field.italic }));
        return;
      }

      if (key === "u") {
        event.preventDefault();
        updateSelectedTextField((field) => ({ ...field, underline: !field.underline }));
        return;
      }

      if (key === "[") {
        event.preventDefault();
        updateSelectedTextField((field) => ({ ...field, fontSize: clamp(field.fontSize - 1, 6, 96) }));
        return;
      }

      if (key === "]") {
        event.preventDefault();
        updateSelectedTextField((field) => ({ ...field, fontSize: clamp(field.fontSize + 1, 6, 96) }));
        return;
      }

      if (key === "z" && event.shiftKey) {
        event.preventDefault();
        handleRedoLayout();
        return;
      }

      if (key === "z") {
        event.preventDefault();
        handleUndoLayout();
        return;
      }

      if (key === "y") {
        event.preventDefault();
        handleRedoLayout();
      }
    }

    window.addEventListener("keydown", handleUndoRedoShortcut);

    return () => {
      window.removeEventListener("keydown", handleUndoRedoShortcut);
    };
  });

  function updateSelectedField(updater: (field: CustomizeReportField) => CustomizeReportField) {
    if (selectedField?.locked) {
      toast.error("Unlock this element before editing.");
      return;
    }

    pushUndoSnapshot();
    setFields((currentFields) => currentFields.map((field) => (field.id === selectedField.id ? updater(field) : field)));
  }

  function handleFieldInlineEditStart(field: CustomizeReportField) {
    if (field.type === "image") {
      return;
    }

    if (field.locked) {
      toast.error("Unlock this element before editing.");
      selectElement(CustomizeReportElementTypes.Field, field.id);
      return;
    }

    selectElement(CustomizeReportElementTypes.Field, field.id);
    pushUndoSnapshot();
  }

  function updateFieldInlineText(fieldId: string, value: string) {
    setFields((currentFields) =>
      currentFields.map((field) =>
        field.id === fieldId
          ? {
              ...field,
              value,
            }
          : field,
      ),
    );
  }

  function updateSelectedLine(updater: (line: CustomizeReportLine) => CustomizeReportLine) {
    if (!selectedLine) {
      return;
    }

    if (selectedLine.locked) {
      toast.error("Unlock this line before editing.");
      return;
    }

    pushUndoSnapshot();
    setLines((currentLines) => currentLines.map((line) => (line.id === selectedLine.id ? updater(line) : line)));
  }

  function selectElement(type: CustomizeReportElementType, id: string, additive = false) {
    const key = getSelectedElementKey(type, id);
    const allowAdditiveSelection = additive && type !== CustomizeReportElementTypes.Table;
    const groupKeys = getElementGroupSelectionKeys(type, id);
    const nextElementKeys = groupKeys.length > 0 ? groupKeys : [key];

    setSelectedElementType(type);
    if (type === CustomizeReportElementTypes.Field) {
      setSelectedFieldId(id);
      setSelectedLineId(null);
    } else if (type === CustomizeReportElementTypes.Line) {
      setSelectedLineId(id);
    } else {
      setSelectedLineId(null);
    }

    setSelectedElementKeys((currentKeys) => {
      if (!allowAdditiveSelection) {
        return nextElementKeys;
      }

      if (nextElementKeys.every((nextKey) => currentKeys.includes(nextKey))) {
        const nextKeys = currentKeys.filter((currentKey) => !nextElementKeys.includes(currentKey));
        return nextKeys.length > 0 ? nextKeys : [key];
      }

      return [...new Set([...currentKeys, ...nextElementKeys])];
    });
  }

  function getElementGroupSelectionKeys(type: CustomizeReportElementType, id: string) {
    const groupId = getElementGroupId(type, id);

    if (!groupId) {
      return [];
    }

    return [
      ...fields
        .filter((field) => field.groupId === groupId)
        .map((field) => getSelectedElementKey(CustomizeReportElementTypes.Field, field.id)),
      ...lines.filter((line) => line.groupId === groupId).map((line) => getSelectedElementKey(CustomizeReportElementTypes.Line, line.id)),
    ];
  }

  function clearSelectedElements() {
    setSelectedLineId(null);
    setSelectedElementKeys([]);
  }

  function handleElementSelect(event: ReactMouseEvent<HTMLElement>, type: CustomizeReportElementType, id: string) {
    selectElement(type, id, event.shiftKey);
  }

  function scrollCanvasToElement(type: CustomizeReportElementType, id: string) {
    const scrollContainer = canvasScrollRef.current;

    if (!scrollContainer) {
      return;
    }

    const field = type === CustomizeReportElementTypes.Field ? fields.find((item) => item.id === id) : undefined;
    const line = type === CustomizeReportElementTypes.Line ? lines.find((item) => item.id === id) : undefined;
    const target = field ?? line ?? (type === CustomizeReportElementTypes.Table ? tableSetup : undefined);

    if (!target) {
      return;
    }

    const scale = zoom / 100;
    const canvasPadding = 16;
    const previewOffset = getPreviewOffset(field?.atEndOfReport || line?.atEndOfReport);
    const targetTop = (target.y + previewOffset) * scale + canvasPadding;
    const targetLeft = target.x * scale + canvasPadding;

    scrollContainer.scrollTo({
      behavior: "smooth",
      left: Math.max(0, targetLeft - scrollContainer.clientWidth / 3),
      top: Math.max(0, targetTop - scrollContainer.clientHeight / 3),
    });
  }

  function handleListElementSelect(event: ReactMouseEvent<HTMLElement>, type: CustomizeReportElementType, id: string) {
    selectElement(type, id, event.shiftKey);
    scrollCanvasToElement(type, id);
  }

  function handleSelectTable() {
    selectElement(CustomizeReportElementTypes.Table, CustomizeReportTableElementId);
    scrollCanvasToElement(CustomizeReportElementTypes.Table, CustomizeReportTableElementId);
  }

  function handleFitZoom() {
    const scrollContainer = canvasScrollRef.current;

    if (!scrollContainer || pageSetup.width <= 0) {
      return;
    }

    const canvasPadding = 32;
    const availableWidth = scrollContainer.clientWidth - canvasPadding;
    const fittedZoom = Math.floor(((availableWidth / pageSetup.width) * 100) / ZoomStep) * ZoomStep;

    setZoom(clamp(fittedZoom, MinZoom, MaxZoom));
  }

  function handleToggleSelectedVisibility() {
    if (selectedElementType === CustomizeReportElementTypes.Line && selectedLine) {
      handleToggleLineVisibility(selectedLine.id);
      return;
    }

    if (selectedElementType === CustomizeReportElementTypes.Field && selectedField) {
      handleToggleFieldVisibility(selectedField.id);
    }
  }

  function getSelectedGroupOrigins(activeKey: SelectedElementKey) {
    const { type, id } = parseSelectedElementKey(activeKey);
    const groupedKeys = getElementGroupSelectionKeys(type, id);
    const keys =
      selectedElementKeys.includes(activeKey) || groupedKeys.length === 0
        ? selectedElementKeys.includes(activeKey)
          ? selectedElementKeys
          : [activeKey]
        : groupedKeys;

    return keys
      .map((key) => {
        const { type, id } = parseSelectedElementKey(key);

        if (type === CustomizeReportElementTypes.Field) {
          const field = fields.find((currentField) => currentField.id === id);

          if (!field || field.locked) {
            return null;
          }

          const bounds = getFieldBounds(field);

          return {
            key,
            x: bounds.x,
            y: bounds.y,
            width: bounds.width,
            height: bounds.height,
          };
        }

        if (type === CustomizeReportElementTypes.Table) {
          const bounds = getTableBounds(tableSetup, selectedReportId === PurchaseRequestReportId);

          return {
            key,
            x: bounds.x,
            y: bounds.y,
            width: bounds.width,
            height: bounds.height,
          };
        }

        const line = lines.find((currentLine) => currentLine.id === id);

        if (!line || line.locked) {
          return null;
        }

        const bounds = getLineBounds(line);

        return {
          key,
          x: bounds.x,
          y: bounds.y,
          width: bounds.width,
          height: bounds.height,
        };
      })
      .filter((origin): origin is NonNullable<typeof origin> => Boolean(origin));
  }

  function handleTablePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    pushUndoSnapshot();
    selectElement(CustomizeReportElementTypes.Table, CustomizeReportTableElementId, event.shiftKey);
    dragStateRef.current = {
      elementId: CustomizeReportTableElementId,
      elementType: CustomizeReportElementTypes.Table,
      action: "move",
      startX: event.clientX,
      startY: event.clientY,
      originX: tableSetup.x,
      originY: tableSetup.y,
      groupOrigins: getSelectedGroupOrigins(getSelectedElementKey(CustomizeReportElementTypes.Table, CustomizeReportTableElementId)),
    };
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLButtonElement | HTMLDivElement>, field: CustomizeReportField) {
    if (field.locked) {
      selectElement(CustomizeReportElementTypes.Field, field.id, event.shiftKey);
      return;
    }

    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    pushUndoSnapshot();
    selectElement(CustomizeReportElementTypes.Field, field.id, event.shiftKey);
    const activeKey = getSelectedElementKey(CustomizeReportElementTypes.Field, field.id);
    dragStateRef.current = {
      elementId: field.id,
      elementType: CustomizeReportElementTypes.Field,
      action: "move",
      startX: event.clientX,
      startY: event.clientY,
      originX: field.x,
      originY: field.y,
      groupOrigins: getSelectedGroupOrigins(activeKey),
    };
  }

  function handleLinePointerDown(event: ReactPointerEvent<HTMLButtonElement>, line: CustomizeReportLine) {
    if (line.locked) {
      selectElement(CustomizeReportElementTypes.Line, line.id, event.shiftKey);
      return;
    }

    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    pushUndoSnapshot();
    selectElement(CustomizeReportElementTypes.Line, line.id, event.shiftKey);
    const activeKey = getSelectedElementKey(CustomizeReportElementTypes.Line, line.id);
    dragStateRef.current = {
      elementId: line.id,
      elementType: CustomizeReportElementTypes.Line,
      action: "move",
      startX: event.clientX,
      startY: event.clientY,
      originX: line.x,
      originY: line.y,
      groupOrigins: getSelectedGroupOrigins(activeKey),
    };
  }

  function handleResizePointerDown(
    event: ReactPointerEvent<HTMLDivElement>,
    field: CustomizeReportField,
    resizeHandle: DragState["resizeHandle"],
  ) {
    if (field.locked) {
      return;
    }

    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    pushUndoSnapshot();
    selectElement(CustomizeReportElementTypes.Field, field.id, false);
    dragStateRef.current = {
      elementId: field.id,
      elementType: CustomizeReportElementTypes.Field,
      action: "resize",
      resizeHandle,
      startX: event.clientX,
      startY: event.clientY,
      originX: field.x,
      originY: field.y,
      originWidth: field.width,
      originHeight: field.height,
    };
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLButtonElement | HTMLDivElement>) {
    const dragState = dragStateRef.current;

    if (!dragState) {
      return;
    }

    const zoomScale = zoom / 100;
    const deltaX = (event.clientX - dragState.startX) / zoomScale;
    const deltaY = (event.clientY - dragState.startY) / zoomScale;

    if (dragState.action === "move" && dragState.groupOrigins && dragState.groupOrigins.length > 1) {
      const pageMinX = Math.min(...dragState.groupOrigins.map((origin) => origin.x));
      const pageMaxX = Math.max(...dragState.groupOrigins.map((origin) => origin.x + origin.width));
      const groupDisplayBounds = dragState.groupOrigins.map((origin) => {
        const { type, id } = parseSelectedElementKey(origin.key);
        const element =
          type === CustomizeReportElementTypes.Field
            ? fields.find((field) => field.id === id)
            : type === CustomizeReportElementTypes.Line
              ? lines.find((line) => line.id === id)
              : null;
        return { ...origin, displayY: origin.y + getPreviewOffset(element?.atEndOfReport) };
      });
      const pageMinY = Math.min(...groupDisplayBounds.map((origin) => origin.displayY));
      const pageMaxY = Math.max(...groupDisplayBounds.map((origin) => origin.displayY + origin.height));
      const groupDeltaX = clamp(snapValue(deltaX), -pageMinX, pageSetup.width - pageMaxX);
      const groupDeltaY = clamp(snapValue(deltaY), -pageMinY, pageSetup.height - pageMaxY);
      const nextPositions = new Map(
        dragState.groupOrigins.map((origin) => [
          origin.key,
          {
            x: origin.x + groupDeltaX,
            y: origin.y + groupDeltaY,
          },
        ]),
      );

      setFields((currentFields) =>
        currentFields.map((field) => {
          const position = nextPositions.get(getSelectedElementKey(CustomizeReportElementTypes.Field, field.id));

          return position
            ? {
                ...field,
                x: position.x,
                y: position.y,
              }
            : field;
        }),
      );
      setLines((currentLines) =>
        currentLines.map((line) => {
          const position = nextPositions.get(getSelectedElementKey(CustomizeReportElementTypes.Line, line.id));

          return position
            ? {
                ...line,
                x: position.x,
                y: position.y,
              }
            : line;
        }),
      );
      const tablePosition = nextPositions.get(getSelectedElementKey(CustomizeReportElementTypes.Table, CustomizeReportTableElementId));

      if (tablePosition) {
        setTableSetup((currentSetup) => ({
          ...currentSetup,
          x: tablePosition.x,
          y: tablePosition.y,
        }));
      }
      return;
    }

    if (dragState.action === "resize") {
      const field = fields.find((currentField) => currentField.id === dragState.elementId);

      if (!field || !dragState.resizeHandle) {
        return;
      }

      const originWidth = dragState.originWidth ?? field.width;
      const originHeight = dragState.originHeight ?? field.height;
      let nextX = dragState.originX;
      let nextY = dragState.originY;
      let nextWidth = originWidth;
      let nextHeight = originHeight;

      if (dragState.resizeHandle.includes("e")) {
        nextWidth = snapValue(originWidth + deltaX);
      }

      if (dragState.resizeHandle.includes("s")) {
        nextHeight = snapValue(originHeight + deltaY);
      }

      if (dragState.resizeHandle.includes("w")) {
        const nextLeft = snapValue(dragState.originX + deltaX);
        nextX = clamp(nextLeft, 0, dragState.originX + originWidth - MinFieldWidth);
        nextWidth = originWidth + dragState.originX - nextX;
      }

      if (dragState.resizeHandle.includes("n")) {
        const nextTop = snapValue(dragState.originY + deltaY);
        nextY = clamp(nextTop, 0, dragState.originY + originHeight - MinFieldHeight);
        nextHeight = originHeight + dragState.originY - nextY;
      }

      nextWidth = clamp(nextWidth, MinFieldWidth, pageSetup.width - nextX);
      nextHeight = clamp(nextHeight, MinFieldHeight, pageSetup.height - getPreviewOffset(field.atEndOfReport) - nextY);

      setFields((currentFields) =>
        currentFields.map((currentField) =>
          currentField.id === dragState.elementId
            ? {
                ...currentField,
                x: nextX,
                y: nextY,
                width: nextWidth,
                height: nextHeight,
              }
            : currentField,
        ),
      );
      return;
    }

    if (dragState.elementType === CustomizeReportElementTypes.Line) {
      const line = lines.find((currentLine) => currentLine.id === dragState.elementId);

      if (!line) {
        return;
      }

      const width = line.orientation === CustomizeReportLineOrientations.Horizontal ? line.length : line.thickness;
      const height = line.orientation === CustomizeReportLineOrientations.Horizontal ? line.thickness : line.length;
      const rawX = clamp(snapValue(dragState.originX + deltaX), 0, pageSetup.width - width);
      const previewOffset = getPreviewOffset(line.atEndOfReport);
      const rawY = clamp(snapValue(dragState.originY + deltaY + previewOffset), previewOffset, pageSetup.height - height);
      const snappedPosition = getSnappedPosition(
        {
          id: line.id,
          label: line.label,
          type: CustomizeReportElementTypes.Line,
          x: rawX,
          y: rawY,
          width,
          height,
        },
        getPreviewBounds(line.id),
        pageSetup,
      );

      setAlignmentGuides(snappedPosition.guides);
      setLines((currentLines) =>
        currentLines.map((currentLine) =>
          currentLine.id === dragState.elementId
            ? {
                ...currentLine,
                x: snappedPosition.x,
                y: snappedPosition.y - previewOffset,
              }
            : currentLine,
        ),
      );
      return;
    }

    if (dragState.elementType === CustomizeReportElementTypes.Table) {
      const tableBounds = getTableBounds(tableSetup, selectedReportId === PurchaseRequestReportId);
      const rawX = clamp(snapValue(dragState.originX + deltaX), 0, pageSetup.width - tableSetup.width);
      const rawY = clamp(snapValue(dragState.originY + deltaY), 0, pageSetup.height - tableBounds.height);
      const snappedPosition = getSnappedPosition(
        {
          ...tableBounds,
          x: rawX,
          y: rawY,
        },
        getPreviewBounds(CustomizeReportTableElementId),
        pageSetup,
      );

      setAlignmentGuides(snappedPosition.guides);
      setTableSetup((currentSetup) => ({
        ...currentSetup,
        x: snappedPosition.x,
        y: snappedPosition.y,
      }));
      return;
    }

    const field = fields.find((currentField) => currentField.id === dragState.elementId);

    if (!field) {
      return;
    }

    const rawX = clamp(snapValue(dragState.originX + deltaX), 0, pageSetup.width - field.width);
    const previewOffset = getPreviewOffset(field.atEndOfReport);
    const rawY = clamp(snapValue(dragState.originY + deltaY + previewOffset), previewOffset, pageSetup.height - field.height);
    const snappedPosition = getSnappedPosition(
      {
        ...getFieldBounds(field),
        x: rawX,
        y: rawY,
      },
      getPreviewBounds(field.id),
      pageSetup,
    );

    setAlignmentGuides(snappedPosition.guides);
    setFields((currentFields) =>
      currentFields.map((currentField) =>
        currentField.id === dragState.elementId
          ? {
              ...currentField,
              x: snappedPosition.x,
              y: snappedPosition.y - previewOffset,
            }
          : currentField,
      ),
    );
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLButtonElement | HTMLDivElement>) {
    event.currentTarget.releasePointerCapture(event.pointerId);
    dragStateRef.current = null;
    setAlignmentGuides([]);
  }

  function getCanvasPoint(event: ReactPointerEvent<HTMLDivElement>) {
    const canvasScrollElement = canvasScrollRef.current;
    const pageElement = canvasScrollElement?.querySelector("[data-customize-report-page='true']");

    if (!(pageElement instanceof HTMLElement)) {
      return null;
    }

    const pageRect = pageElement.getBoundingClientRect();
    const zoomScale = zoom / 100;

    return {
      x: clamp((event.clientX - pageRect.left) / zoomScale, 0, pageSetup.width),
      y: clamp((event.clientY - pageRect.top) / zoomScale, 0, pageSetup.height),
    };
  }

  function getSelectionRectFromState(selectionState: CanvasSelectionState): CanvasSelectionRect {
    const x = Math.min(selectionState.startX, selectionState.currentX);
    const y = Math.min(selectionState.startY, selectionState.currentY);

    return {
      x,
      y,
      width: Math.abs(selectionState.currentX - selectionState.startX),
      height: Math.abs(selectionState.currentY - selectionState.startY),
    };
  }

  function boundsIntersectSelection(bounds: { x: number; y: number; width: number; height: number }, selectionRect: CanvasSelectionRect) {
    return (
      bounds.x < selectionRect.x + selectionRect.width &&
      bounds.x + bounds.width > selectionRect.x &&
      bounds.y < selectionRect.y + selectionRect.height &&
      bounds.y + bounds.height > selectionRect.y
    );
  }

  function updateSelectionFromRect(selectionRect: CanvasSelectionRect, additive: boolean) {
    const minSelectionSize = 3;

    if (selectionRect.width < minSelectionSize && selectionRect.height < minSelectionSize) {
      return;
    }

    const fieldKeys = fields
      .filter(
        (field) =>
          field.visible &&
          boundsIntersectSelection({ ...getFieldBounds(field), y: field.y + getPreviewOffset(field.atEndOfReport) }, selectionRect),
      )
      .map((field) => getSelectedElementKey(CustomizeReportElementTypes.Field, field.id));
    const lineKeys = lines
      .filter(
        (line) =>
          line.visible &&
          boundsIntersectSelection({ ...getLineBounds(line), y: line.y + getPreviewOffset(line.atEndOfReport) }, selectionRect),
      )
      .map((line) => getSelectedElementKey(CustomizeReportElementTypes.Line, line.id));
    const tableKey = getSelectedElementKey(CustomizeReportElementTypes.Table, CustomizeReportTableElementId);
    const tableKeys = boundsIntersectSelection(getTableBounds(tableSetup, selectedReportId === PurchaseRequestReportId), selectionRect)
      ? [tableKey]
      : [];
    const nextKeys = [...fieldKeys, ...lineKeys, ...tableKeys];

    setSelectedElementKeys((currentKeys) => {
      const combinedKeys = additive ? [...currentKeys, ...nextKeys] : nextKeys;
      return [...new Set(combinedKeys)];
    });

    const firstKey = nextKeys[0] || (additive ? selectedElementKeys[0] : null);

    if (!firstKey) {
      return;
    }

    const { type, id } = parseSelectedElementKey(firstKey);
    setSelectedElementType(type);

    if (type === CustomizeReportElementTypes.Field) {
      setSelectedFieldId(id);
      setSelectedLineId(null);
    } else if (type === CustomizeReportElementTypes.Line) {
      setSelectedLineId(id);
    } else {
      setSelectedLineId(null);
    }
  }

  function handleCanvasPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || isEditableElement(event.target)) {
      return;
    }

    const target = event.target instanceof HTMLElement ? event.target : null;

    if (target?.closest("[data-report-element='true'], button, input, textarea, select")) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    const point = getCanvasPoint(event);

    if (!point) {
      return;
    }

    canvasSelectionStateRef.current = {
      additive: event.shiftKey,
      startX: point.x,
      startY: point.y,
      currentX: point.x,
      currentY: point.y,
    };
    setCanvasSelectionRect({ x: point.x, y: point.y, width: 0, height: 0 });
    event.preventDefault();
  }

  function handleCanvasPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const selectionState = canvasSelectionStateRef.current;

    if (selectionState) {
      const point = getCanvasPoint(event);

      if (!point) {
        return;
      }

      selectionState.currentX = point.x;
      selectionState.currentY = point.y;
      const nextSelectionRect = getSelectionRectFromState(selectionState);
      setCanvasSelectionRect(nextSelectionRect);
      updateSelectionFromRect(nextSelectionRect, selectionState.additive);
      return;
    }
  }

  function handleCanvasPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const selectionState = canvasSelectionStateRef.current;

    if (selectionState) {
      const selectionRect = getSelectionRectFromState(selectionState);
      const minSelectionSize = 3;

      event.currentTarget.releasePointerCapture(event.pointerId);
      canvasSelectionStateRef.current = null;
      setCanvasSelectionRect(null);

      if (!selectionState.additive && selectionRect.width < minSelectionSize && selectionRect.height < minSelectionSize) {
        clearSelectedElements();
      }

      return;
    }
  }

  async function handleSaveLayout() {
    if (!selectedReport) {
      toast.error("Select a report module before saving.");
      return;
    }

    const validationMessage = validateCustomizeReportLayout({ fields, lines, pageSetup });

    if (validationMessage) {
      toast.error(validationMessage);
      return;
    }

    const layout = {
      fields,
      lines,
      pageSetup,
      tableSetup,
      marginSetup,
    } satisfies CustomizeReportLayout;

    const backendModuleCode = BackendReportModuleCodes[selectedReport.id];

    if (backendModuleCode && !activeBranchId) {
      toast.error(`Select an active branch before saving the ${selectedReport.label} layout.`);
      return;
    }

    if (backendModuleCode && activeBranchId) {
      try {
        await SaveCustomizedReportLayout(backendModuleCode, activeBranchId, layout);
        window.localStorage.setItem(getReportStorageKey(selectedReport.id, selectedReport.id === PettyCashReplenishmentReportId || selectedReport.id === SalesQuotationReportId ? activeBranchId : undefined), JSON.stringify(layout));
        setSavedLayoutSignature(getLayoutSignature(layout));
        toast.success(`${selectedReport.label} layout saved to the database.`);
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Unable to save the report layout."));
      }
      return;
    }

    window.localStorage.setItem(getReportStorageKey(selectedReport.id), JSON.stringify(layout));
    setSavedLayoutSignature(getLayoutSignature(layout));
    toast.success(`${selectedReport.label} layout saved.`);
  }

  async function handleResetLayout() {
    if (!selectedReport) {
      toast.error("Select a report module before resetting.");
      return;
    }

    const defaultLayout = getDefaultCustomizeReportLayout(selectedReport.id);
    const backendModuleCode = BackendReportModuleCodes[selectedReport.id];

    if (backendModuleCode && !activeBranchId) {
      toast.error(`Select an active branch before resetting the ${selectedReport.label} layout.`);
      return;
    }

    if (backendModuleCode && activeBranchId) {
      try {
        await SaveCustomizedReportLayout(backendModuleCode, activeBranchId, defaultLayout);
      } catch (error) {
        toast.error(getApiErrorMessage(error, `Unable to reset the ${selectedReport.label} layout.`));
        return;
      }
    }

    pushUndoSnapshot();
    const storageKey = getReportStorageKey(selectedReport.id, selectedReport.id === PettyCashReplenishmentReportId || selectedReport.id === SalesQuotationReportId ? activeBranchId : undefined);
    window.localStorage.removeItem(storageKey);
    window.localStorage.setItem(storageKey, JSON.stringify(defaultLayout));
    setSavedLayoutSignature(getLayoutSignature(restoreLayoutSnapshot(defaultLayout)));
    toast.success(`${selectedReport.label} layout reset.`);
  }

  function requestResetLayout() {
    setPendingConfirmAction({ kind: "reset" });
  }

  function requestApplyPresetTemplate() {
    setPendingConfirmAction({ kind: "template" });
  }

  function requestSelectedReportChange(reportId: string) {
    if (reportId === selectedReportId) {
      return;
    }

    if (hasUnsavedChanges) {
      setPendingConfirmAction({ kind: "switchReport", reportId });
      return;
    }

    setSelectedReportId(reportId);
  }

  function cancelPendingConfirmAction() {
    setPendingConfirmAction(null);
  }

  async function confirmPendingConfirmAction() {
    const action = pendingConfirmAction;
    setPendingConfirmAction(null);

    if (!action) {
      return;
    }

    if (action.kind === "reset") {
      await handleResetLayout();
      return;
    }

    if (action.kind === "template") {
      handleApplyPresetTemplate();
      return;
    }

    setSelectedReportId(action.reportId);
  }

  function handleApplyPresetTemplate() {
    const selectedTemplate = getCustomizeReportPresetTemplates(selectedReportId).find(
      (template) => template.id === selectedPresetTemplateId,
    );

    if (!selectedTemplate) {
      toast.error("Select a preset template before applying.");
      return;
    }

    pushUndoSnapshot();
    restoreLayoutSnapshot(selectedTemplate.layout);
    toast.success(`${selectedTemplate.name} template applied.`);
  }

  function handleAddLine() {
    pushUndoSnapshot();
    const nextLine: CustomizeReportLine = {
      id: `line-${Date.now()}`,
      label: `Line ${lines.length + 1}`,
      x: 42,
      y: 190 + lines.length * 14,
      length: 240,
      thickness: 1,
      orientation: CustomizeReportLineOrientations.Horizontal,
      color: "#334155",
      visible: true,
    };

    setLines((currentLines) => [...currentLines, nextLine]);
    selectElement(CustomizeReportElementTypes.Line, nextLine.id);
    toast.success("Line added.");
  }

  function handleAddStaticText() {
    pushUndoSnapshot();

    const nextField: CustomizeReportField = {
      id: `static-text-${Date.now()}`,
      label: `Text ${fields.filter((field) => field.value).length + 1}`,
      binding: "",
      value: "Custom Text",
      type: "text",
      x: 42,
      y: 120,
      width: 180,
      height: 24,
      fontSize: 12,
      align: "left",
      bold: false,
      visible: true,
    };

    setFields((currentFields) => [...currentFields, nextField]);
    selectElement(CustomizeReportElementTypes.Field, nextField.id);
    toast.success("Text added.");
  }

  function handleLogoFile(file?: File, targetFieldId?: string) {
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const imageSource = typeof reader.result === "string" ? reader.result : "";

      if (!imageSource) {
        toast.error("Unable to read logo image.");
        return;
      }

      pushUndoSnapshot();

      const logoField = fields.find((field) => field.id === (targetFieldId || "pr-logo"));
      const nextField: CustomizeReportField = {
        id: logoField?.id ?? `logo-${Date.now()}`,
        label: "Logo",
        binding: logoField?.binding ?? "",
        src: imageSource,
        type: "image",
        x: logoField?.x ?? 42,
        y: logoField?.y ?? 24,
        width: logoField?.width ?? 120,
        height: logoField?.height ?? 60,
        fontSize: 12,
        align: "left",
        bold: false,
        visible: true,
      };

      setFields((currentFields) =>
        currentFields.some((field) => field.id === nextField.id)
          ? currentFields.map((field) => (field.id === nextField.id ? nextField : field))
          : [...currentFields, nextField],
      );
      selectElement(CustomizeReportElementTypes.Field, nextField.id);
      toast.success("Logo uploaded.");
    };

    reader.onerror = () => {
      toast.error("Unable to read logo image.");
    };

    reader.readAsDataURL(file);
  }

  function handleLogoUpload(event: ReactChangeEvent<HTMLInputElement>) {
    handleLogoFile(event.target.files?.[0]);
    event.target.value = "";
  }

  function handleLogoFileDrop(file: File, fieldId: string) {
    handleLogoFile(file, fieldId);
  }

  function handleDeleteSelectedLine() {
    if (!selectedLine) {
      return;
    }

    if (selectedLine.locked) {
      toast.error("Unlock this line before deleting.");
      return;
    }

    pushUndoSnapshot();
    setLines((currentLines) => currentLines.filter((line) => line.id !== selectedLine.id));
    selectElement(CustomizeReportElementTypes.Field, fields[0]?.id || CustomizeReportFields[0].id);
    toast.success("Line removed.");
  }

  function handleDeleteSelectedField() {
    if (!selectedField) {
      return;
    }

    if (selectedField.locked) {
      toast.error("Unlock this element before deleting.");
      return;
    }

    if (fields.length <= 1) {
      toast.error("Keep at least one field in the report.");
      return;
    }

    pushUndoSnapshot();
    const remainingFields = fields.filter((field) => field.id !== selectedField.id);

    setFields(remainingFields);
    selectElement(CustomizeReportElementTypes.Field, remainingFields[0]?.id || CustomizeReportFields[0].id);
    toast.success("Element removed.");
  }

  function handleDuplicateSelectedElement() {
    if (selectedElements.length > 1) {
      const selectedFieldElements = selectedElements.filter((element) => element.type === CustomizeReportElementTypes.Field);
      const selectedLineElements = selectedElements.filter((element) => element.type === CustomizeReportElementTypes.Line);
      const selectedFields = selectedFieldElements
        .map((element) => fields.find((field) => field.id === element.id))
        .filter((field): field is CustomizeReportField => Boolean(field));
      const selectedLines = selectedLineElements
        .map((element) => lines.find((line) => line.id === element.id))
        .filter((line): line is CustomizeReportLine => Boolean(line));

      if (selectedFields.length + selectedLines.length === 0) {
        toast.error("The items table cannot be duplicated.");
        return;
      }

      pushUndoSnapshot();

      const duplicatedGroupMap = new Map<string, string>();
      const getDuplicatedGroupId = (groupId?: string) => {
        if (!groupId) {
          return undefined;
        }

        const existingGroupId = duplicatedGroupMap.get(groupId);

        if (existingGroupId) {
          return existingGroupId;
        }

        const nextGroupId = `group-${Date.now()}-${duplicatedGroupMap.size}`;
        duplicatedGroupMap.set(groupId, nextGroupId);
        return nextGroupId;
      };
      const fieldZIndexBase = Math.max(1, ...fields.map((field) => field.zIndex ?? 1));
      const lineZIndexBase = Math.max(1, ...lines.map((line) => line.zIndex ?? 1));
      const nextFields = selectedFields.map((field, index) => ({
        ...field,
        id: `${field.id}-copy-${Date.now()}-${index}`,
        label: `${field.label} Copy`,
        x: clamp(field.x + 16, 0, pageSetup.width - field.width),
        y: clamp(field.y + 16, 0, pageSetup.height - field.height),
        groupId: getDuplicatedGroupId(field.groupId),
        locked: false,
        zIndex: fieldZIndexBase + index + 1,
      }));
      const nextLines = selectedLines.map((line, index) => {
        const bounds = getLineBounds(line);

        return {
          ...line,
          id: `line-${Date.now()}-${index}`,
          label: `${line.label} Copy`,
          x: clamp(line.x + 16, 0, pageSetup.width - bounds.width),
          y: clamp(line.y + 16, 0, pageSetup.height - bounds.height),
          groupId: getDuplicatedGroupId(line.groupId),
          locked: false,
          zIndex: lineZIndexBase + index + 1,
        };
      });
      const nextSelectedKeys = [
        ...nextFields.map((field) => getSelectedElementKey(CustomizeReportElementTypes.Field, field.id)),
        ...nextLines.map((line) => getSelectedElementKey(CustomizeReportElementTypes.Line, line.id)),
      ];

      setFields((currentFields) => [...currentFields, ...nextFields]);
      setLines((currentLines) => [...currentLines, ...nextLines]);
      setSelectedElementKeys(nextSelectedKeys);

      if (nextFields[0]) {
        setSelectedFieldId(nextFields[0].id);
        setSelectedLineId(null);
        setSelectedElementType(CustomizeReportElementTypes.Field);
      } else if (nextLines[0]) {
        setSelectedLineId(nextLines[0].id);
        setSelectedElementType(CustomizeReportElementTypes.Line);
      }

      toast.success("Selection duplicated.");
      return;
    }

    pushUndoSnapshot();

    if (selectedElementType === CustomizeReportElementTypes.Line && selectedLine) {
      const lineWidth =
        selectedLine.orientation === CustomizeReportLineOrientations.Horizontal ? selectedLine.length : selectedLine.thickness;
      const lineHeight =
        selectedLine.orientation === CustomizeReportLineOrientations.Horizontal ? selectedLine.thickness : selectedLine.length;
      const nextLine: CustomizeReportLine = {
        ...selectedLine,
        id: `line-${Date.now()}`,
        label: `${selectedLine.label} Copy`,
        x: clamp(selectedLine.x + 16, 0, pageSetup.width - lineWidth),
        y: clamp(selectedLine.y + 16, 0, pageSetup.height - lineHeight),
        groupId: undefined,
        locked: false,
        zIndex: Math.max(1, ...lines.map((line) => line.zIndex ?? 1)) + 1,
      };

      setLines((currentLines) => [...currentLines, nextLine]);
      selectElement(CustomizeReportElementTypes.Line, nextLine.id);
      toast.success("Line duplicated.");
      return;
    }

    if (selectedElementType === CustomizeReportElementTypes.Table) {
      toast.error("The items table cannot be duplicated.");
      return;
    }

    if (!selectedField) {
      return;
    }

    const nextField: CustomizeReportField = {
      ...selectedField,
      id: `${selectedField.id}-copy-${Date.now()}`,
      label: `${selectedField.label} Copy`,
      x: clamp(selectedField.x + 16, 0, pageSetup.width - selectedField.width),
      y: clamp(selectedField.y + 16, 0, pageSetup.height - selectedField.height),
      groupId: undefined,
      locked: false,
      zIndex: Math.max(1, ...fields.map((field) => field.zIndex ?? 1)) + 1,
    };

    setFields((currentFields) => [...currentFields, nextField]);
    selectElement(CustomizeReportElementTypes.Field, nextField.id);
    toast.success("Element duplicated.");
  }

  function handleGroupSelectedElements() {
    const groupableElements = selectedElements.filter((element) => element.type !== CustomizeReportElementTypes.Table);

    if (groupableElements.length < 2) {
      toast.error("Select at least two labels or lines to group.");
      return;
    }

    const groupId = `group-${Date.now()}`;
    const selectedFieldIds = new Set(
      groupableElements.filter((element) => element.type === CustomizeReportElementTypes.Field).map((element) => element.id),
    );
    const selectedLineIds = new Set(
      groupableElements.filter((element) => element.type === CustomizeReportElementTypes.Line).map((element) => element.id),
    );

    pushUndoSnapshot();
    setFields((currentFields) => currentFields.map((field) => (selectedFieldIds.has(field.id) ? { ...field, groupId } : field)));
    setLines((currentLines) => currentLines.map((line) => (selectedLineIds.has(line.id) ? { ...line, groupId } : line)));
    setSelectedElementKeys(groupableElements.map((element) => element.key));
    toast.success("Elements grouped.");
  }

  function handleUngroupSelectedElements() {
    if (selectedGroupIds.length === 0) {
      toast.error("Select a grouped element first.");
      return;
    }

    const groupIdSet = new Set(selectedGroupIds);

    pushUndoSnapshot();
    setFields((currentFields) =>
      currentFields.map((field) => (field.groupId && groupIdSet.has(field.groupId) ? { ...field, groupId: undefined } : field)),
    );
    setLines((currentLines) =>
      currentLines.map((line) => (line.groupId && groupIdSet.has(line.groupId) ? { ...line, groupId: undefined } : line)),
    );
    toast.success("Elements ungrouped.");
  }

  function handleToggleSelectedLock() {
    pushUndoSnapshot();

    if (selectedElements.length > 1) {
      const selectedFieldIds = new Set(
        selectedElements.filter((element) => element.type === CustomizeReportElementTypes.Field).map((element) => element.id),
      );
      const selectedLineIds = new Set(
        selectedElements.filter((element) => element.type === CustomizeReportElementTypes.Line).map((element) => element.id),
      );
      const selectedFieldLockStates = fields.filter((field) => selectedFieldIds.has(field.id)).map((field) => Boolean(field.locked));
      const selectedLineLockStates = lines.filter((line) => selectedLineIds.has(line.id)).map((line) => Boolean(line.locked));
      const shouldLock = [...selectedFieldLockStates, ...selectedLineLockStates].some((isLocked) => !isLocked);

      setFields((currentFields) =>
        currentFields.map((field) => (selectedFieldIds.has(field.id) ? { ...field, locked: shouldLock } : field)),
      );
      setLines((currentLines) => currentLines.map((line) => (selectedLineIds.has(line.id) ? { ...line, locked: shouldLock } : line)));
      return;
    }

    if (selectedElementType === CustomizeReportElementTypes.Line && selectedLine) {
      setLines((currentLines) =>
        currentLines.map((line) =>
          line.id === selectedLine.id
            ? {
                ...line,
                locked: !line.locked,
              }
            : line,
        ),
      );
      return;
    }

    if (selectedField) {
      setFields((currentFields) =>
        currentFields.map((field) =>
          field.id === selectedField.id
            ? {
                ...field,
                locked: !field.locked,
              }
            : field,
        ),
      );
    }
  }

  function handleLayerSelectedElement(action: "backward" | "forward" | "back" | "front") {
    const allZIndexes = [...fields.map((field) => field.zIndex ?? 1), ...lines.map((line) => line.zIndex ?? 1)];
    const minZIndex = Math.min(1, ...allZIndexes);
    const maxZIndex = Math.max(1, ...allZIndexes);
    const getNextZIndex = (currentZIndex: number) => {
      if (action === "back") {
        return minZIndex - 1;
      }

      if (action === "front") {
        return maxZIndex + 1;
      }

      return action === "forward" ? currentZIndex + 1 : currentZIndex - 1;
    };

    pushUndoSnapshot();

    if (selectedElementType === CustomizeReportElementTypes.Line && selectedLine) {
      setLines((currentLines) =>
        currentLines.map((line) =>
          line.id === selectedLine.id
            ? {
                ...line,
                zIndex: getNextZIndex(line.zIndex ?? 1),
              }
            : line,
        ),
      );
      return;
    }

    if (selectedField) {
      setFields((currentFields) =>
        currentFields.map((field) =>
          field.id === selectedField.id
            ? {
                ...field,
                zIndex: getNextZIndex(field.zIndex ?? 1),
              }
            : field,
        ),
      );
    }
  }

  function handleAlignDistributeSelected(action: AlignDistributionAction) {
    if (selectedElements.length < 2) {
      toast.error("Select at least two elements.");
      return;
    }

    const unlockedElements = selectedElements.filter((element) => {
      if (element.type === CustomizeReportElementTypes.Field) {
        return !fields.find((field) => field.id === element.id)?.locked;
      }

      return !lines.find((line) => line.id === element.id)?.locked;
    });

    if (unlockedElements.length < 2) {
      toast.error("Unlock at least two selected elements first.");
      return;
    }

    const minLeft = Math.min(...unlockedElements.map((element) => element.bounds.x));
    const maxRight = Math.max(...unlockedElements.map((element) => element.bounds.x + element.bounds.width));
    const minTop = Math.min(...unlockedElements.map((element) => element.bounds.y));
    const maxBottom = Math.max(...unlockedElements.map((element) => element.bounds.y + element.bounds.height));
    const centerX = minLeft + (maxRight - minLeft) / 2;
    const centerY = minTop + (maxBottom - minTop) / 2;
    const horizontalOrder = [...unlockedElements].sort((a, b) => a.bounds.x - b.bounds.x);
    const verticalOrder = [...unlockedElements].sort((a, b) => a.bounds.y - b.bounds.y);
    const horizontalGap =
      horizontalOrder.length > 2
        ? (maxRight - minLeft - horizontalOrder.reduce((sum, item) => sum + item.bounds.width, 0)) / (horizontalOrder.length - 1)
        : 0;
    const verticalGap =
      verticalOrder.length > 2
        ? (maxBottom - minTop - verticalOrder.reduce((sum, item) => sum + item.bounds.height, 0)) / (verticalOrder.length - 1)
        : 0;
    const nextPositions = new Map<string, { x: number; y: number }>();

    for (const element of unlockedElements) {
      let nextX = element.bounds.x;
      let nextY = element.bounds.y;

      if (action === "left") nextX = minLeft;
      if (action === "center") nextX = centerX - element.bounds.width / 2;
      if (action === "right") nextX = maxRight - element.bounds.width;
      if (action === "top") nextY = minTop;
      if (action === "middle") nextY = centerY - element.bounds.height / 2;
      if (action === "bottom") nextY = maxBottom - element.bounds.height;

      nextPositions.set(element.key, { x: Math.round(nextX), y: Math.round(nextY) });
    }

    if (action === "distribute-horizontal" && horizontalOrder.length > 2) {
      let cursorX = minLeft;

      for (const element of horizontalOrder) {
        nextPositions.set(element.key, { x: Math.round(cursorX), y: element.bounds.y });
        cursorX += element.bounds.width + horizontalGap;
      }
    }

    if (action === "distribute-vertical" && verticalOrder.length > 2) {
      let cursorY = minTop;

      for (const element of verticalOrder) {
        nextPositions.set(element.key, { x: element.bounds.x, y: Math.round(cursorY) });
        cursorY += element.bounds.height + verticalGap;
      }
    }

    pushUndoSnapshot();
    setFields((currentFields) =>
      currentFields.map((field) => {
        const position = nextPositions.get(getSelectedElementKey(CustomizeReportElementTypes.Field, field.id));

        return position
          ? {
              ...field,
              x: clamp(position.x, 0, pageSetup.width - field.width),
              y: clamp(position.y, 0, pageSetup.height - field.height),
            }
          : field;
      }),
    );
    setLines((currentLines) =>
      currentLines.map((line) => {
        const position = nextPositions.get(getSelectedElementKey(CustomizeReportElementTypes.Line, line.id));
        const bounds = getLineBounds(line);

        return position
          ? {
              ...line,
              x: clamp(position.x, 0, pageSetup.width - bounds.width),
              y: clamp(position.y, 0, pageSetup.height - bounds.height),
            }
          : line;
      }),
    );
  }

  function handleToggleFieldVisibility(fieldId: string) {
    pushUndoSnapshot();
    setFields((currentFields) =>
      currentFields.map((field) =>
        field.id === fieldId
          ? {
              ...field,
              visible: !field.visible,
            }
          : field,
      ),
    );
    selectElement(CustomizeReportElementTypes.Field, fieldId);
  }

  function handleToggleLineVisibility(lineId: string) {
    pushUndoSnapshot();
    setLines((currentLines) =>
      currentLines.map((line) =>
        line.id === lineId
          ? {
              ...line,
              visible: !line.visible,
            }
          : line,
      ),
    );
    selectElement(CustomizeReportElementTypes.Line, lineId);
  }

  function updatePageSetup(updater: (setup: CustomizeReportPageSetup) => CustomizeReportPageSetup) {
    pushUndoSnapshot();
    setPageSetup((currentSetup) => getPageSetupWithDefaults(updater(currentSetup)));
  }

  function updateTableSetup(updater: (setup: CustomizeReportTableSetup) => CustomizeReportTableSetup) {
    pushUndoSnapshot();
    setTableSetup((currentSetup) => getSelectedReportTableSetup(updater(currentSetup)));
  }

  function handleAccentColorChange(color: string) {
    pushUndoSnapshot();
    setFields((currentFields) =>
      currentFields.map((field) => {
        if (field.id === "reportTitle") return { ...field, color };
        // Keep the PR status badge on its own soft-blue treatment. Using the
        // report accent here can turn it into a high-contrast black block.
        if (field.id === "status" || field.id === "pr-status") {
          return { ...field, color: "#1786d1", backgroundColor: "#d8ecff" };
        }
        return field;
      }),
    );
    setLines((currentLines) =>
      currentLines.map((line) => (/title underline|title separator|header separator/i.test(line.label) ? { ...line, color } : line)),
    );
    setTableSetup((currentSetup) => ({
      ...currentSetup,
      headerBackgroundColor: color,
      headerColor: getAccentTextColor(color),
    }));
  }

  function getAccentTextColor(color: string) {
    const hex = color.replace("#", "");
    const normalized =
      hex.length === 3
        ? hex
            .split("")
            .map((value) => value + value)
            .join("")
        : hex;
    const red = Number.parseInt(normalized.slice(0, 2), 16);
    const green = Number.parseInt(normalized.slice(2, 4), 16);
    const blue = Number.parseInt(normalized.slice(4, 6), 16);
    const brightness = (red * 299 + green * 587 + blue * 114) / 1000;

    return brightness > 155 ? "#0f172a" : "#ffffff";
  }

  function updateTableColumn(
    columnKey: CustomizeReportTableColumnKey,
    updater: (column: CustomizeReportTableColumn) => CustomizeReportTableColumn,
  ) {
    updateTableSetup((currentSetup) => ({
      ...currentSetup,
      columns: currentSetup.columns.map((column) => (column.key === columnKey ? updater(column) : column)),
    }));
  }

  function handleAddTableColumn() {
    updateTableSetup((currentSetup) => {
      const nextColumnNumber = currentSetup.columns.length + 1;

      return {
        ...currentSetup,
        columns: [
          ...currentSetup.columns,
          {
            key: `customColumn${Date.now()}`,
            label: `Column ${nextColumnNumber}`,
            width: 96,
            visible: true,
            align: "left",
          },
        ],
      };
    });
    toast.success("Column added.");
  }

  function handleRemoveTableColumn(columnKey: CustomizeReportTableColumnKey) {
    if (tableSetup.columns.length <= 1) {
      toast.error("Keep at least one table column.");
      return;
    }

    updateTableSetup((currentSetup) => ({
      ...currentSetup,
      columns: currentSetup.columns.filter((column) => column.key !== columnKey),
    }));
    toast.success("Column removed.");
  }

  function updateMarginSetup(updater: (setup: CustomizeReportMarginSetup) => CustomizeReportMarginSetup) {
    pushUndoSnapshot();
    setMarginSetup((currentSetup) => updater(currentSetup));
  }

  function handleConfirmDeleteSelectedElement() {
    if (deleteTargetType === CustomizeReportElementTypes.Line) {
      handleDeleteSelectedLine();
    } else {
      handleDeleteSelectedField();
    }

    setDeleteTargetType(null);
  }

  return {
    alignmentGuides,
    canvasScrollRef,
    canRedo,
    canGroupSelection,
    canUndo,
    canUngroupSelection,
    canvasSelectionRect,
    cancelPendingConfirmAction,
    confirmPendingConfirmAction,
    deleteTargetType,
    fields,
    gridSize,
    handleAddLine,
    handleAccentColorChange,
    handleAddStaticText,
    handleAddTableColumn,
    handleApplyPresetTemplate,
    handleAlignDistributeSelected,
    handleCanvasPointerDown,
    handleCanvasPointerMove,
    handleCanvasPointerUp,
    handleConfirmDeleteSelectedElement,
    handleDuplicateSelectedElement,
    handleElementSelect,
    handleFieldInlineEditStart,
    handleFitZoom,
    handleListElementSelect,
    handleSelectTable,
    handleToggleSelectedVisibility,
    handleGroupSelectedElements,
    handleLayerSelectedElement,
    handleLinePointerDown,
    handleLogoUpload,
    handleLogoFileDrop,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePreviewPdf,
    handleRedoLayout,
    handleResetLayout,
    handleResizePointerDown,
    handleRemoveTableColumn,
    handleSaveLayout,
    handleTablePointerDown,
    handleToggleFieldVisibility,
    handleToggleLineVisibility,
    handleToggleSelectedLock,
    handleUngroupSelectedElements,
    handleUndoLayout,
    hasMultiSelection,
    hasUnsavedChanges,
    isElementsPanelOpen,
    isPageSetupDialogOpen,
    isRendering,
    isToolsDialogOpen,
    lines,
    marginSetup,
    pageSetup,
    pendingConfirmAction,
    reportData,
    requestApplyPresetTemplate,
    requestResetLayout,
    requestSelectedReportChange,
    selectedElementKeys,
    selectedElementSet,
    selectedElementType,
    selectedElements,
    selectedField,
    selectedFieldId,
    selectedLine,
    selectedPresetTemplateId,
    selectedReport,
    selectedReportId,
    setDeleteTargetType,
    setGridSize,
    setIsElementsPanelOpen,
    setIsPageSetupDialogOpen,
    setIsToolsDialogOpen,
    setSelectedPresetTemplateId,
    setSelectedReportId,
    setSnapToGrid,
    setZoom,
    snapToGrid,
    tableSetup,
    templatePreview,
    updateMarginSetup,
    updateFieldInlineText,
    updatePageSetup,
    updateSelectedField,
    updateSelectedLine,
    updateTableColumn,
    updateTableSetup,
    zoom,
  };
}

function getLayoutSignature(layout: CustomizeReportLayout) {
  return JSON.stringify({
    fields: layout.fields,
    lines: layout.lines,
    pageSetup: layout.pageSetup,
    tableSetup: layout.tableSetup,
    marginSetup: layout.marginSetup,
  });
}
