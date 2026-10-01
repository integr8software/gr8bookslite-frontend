import { getModuleRoute } from "@/app/src/data/shared/modules/ModuleCatalogData";
import { TransactionOverviewColumnWidths } from "@/app/src/constants/shared/module/TransactionOverviewConstants";
import type { ColumnOrderState, VisibilityState } from "@tanstack/react-table";
import type {
  CashAdvanceActionMode,
  CashAdvanceDetailsTab,
  CashAdvanceSubmitConfirmationAction,
  CashAdvanceTab,
} from "@/app/src/types/modules/cash-disbursement/cash-advance/CashAdvanceTypes";
import type { CashAdvanceStatus } from "@/app/src/types/modules/cash-disbursement/cash-advance/CashAdvanceTypes";

export const CashAdvanceLink = getModuleRoute("CA");
export const CashAdvanceAddLink = `${CashAdvanceLink}/add`;
export const getCashAdvanceEditLink = (recordId: string) => `${CashAdvanceLink}/edit/${recordId}`;
export const getCashAdvanceViewLink = (recordId: string) => `${CashAdvanceLink}/view/${recordId}`;

export const CashAdvanceActionModes = {
  Add: "add",
  Edit: "edit",
  View: "view",
} as const satisfies Record<string, CashAdvanceActionMode>;

export const CashAdvanceTablePaginationStorageKey = "cash-disbursement-cash-advance";

export const CashAdvanceOverviewColumnWidths = {
  ...TransactionOverviewColumnWidths,
  partyName: 220,
  actions: TransactionOverviewColumnWidths.actions,
} as const;

export const CashAdvanceStatuses = {
  Cancelled: "Cancelled",
  Disapproved: "Disapproved",
  Draft: "Draft",
  ForApproval: "For Approval",
  Open: "Open",
  Saved: "Saved",
} as const satisfies Record<string, CashAdvanceStatus>;

export const EditableCashAdvanceStatuses: readonly CashAdvanceStatus[] = [
  CashAdvanceStatuses.Draft,
  CashAdvanceStatuses.Disapproved,
];

export function canEditCashAdvanceStatus(status: CashAdvanceStatus) {
  return EditableCashAdvanceStatuses.includes(status);
}

export function canApproveCashAdvanceStatus(status: CashAdvanceStatus) {
  return status === CashAdvanceStatuses.ForApproval;
}

export function canDisapproveCashAdvanceStatus(status: CashAdvanceStatus) {
  return status === CashAdvanceStatuses.ForApproval;
}

export function canCancelCashAdvanceStatus(status: CashAdvanceStatus) {
  return (
    status === CashAdvanceStatuses.Draft ||
    status === CashAdvanceStatuses.ForApproval
  );
}

export const CashAdvanceSubmitConfirmationDialogTitles: Record<CashAdvanceSubmitConfirmationAction, string> = {
  save: "Save Cash Advance?",
  draft: "Save Cash Advance as Draft?",
};

export const CashAdvanceSubmitConfirmationDialogConfirmLabels: Record<
  CashAdvanceSubmitConfirmationAction,
  string
> = {
  save: "Save and Submit",
  draft: "Save as Draft",
};

export function getCashAdvanceStatusDialogCopy(
  status: CashAdvanceStatus,
  recordLabel: string,
  currentStatus?: CashAdvanceStatus,
) {
  if (status === CashAdvanceStatuses.Draft && currentStatus === CashAdvanceStatuses.ForApproval) {
    return {
      confirmLabel: "Return to Draft",
      description: `This will return ${recordLabel} to Draft.`,
      iconTone: "undo" as const,
      pendingLabel: "Returning to Draft...",
      title: "Return Cash Advance to Draft?",
      tone: "question" as const,
    };
  }
  if (status === CashAdvanceStatuses.Saved) {
    return {
      confirmLabel: "Approve Entry",
      description: `This will approve ${recordLabel} and update its status to Saved.`,
      iconTone: "approve" as const,
      pendingLabel: "Approving...",
      title: "Approve Cash Advance?",
      tone: "success" as const,
    };
  }

  if (status === CashAdvanceStatuses.Disapproved) {
    return {
      confirmLabel: "Disapprove Entry",
      description: `This will mark ${recordLabel} as Disapproved.`,
      iconTone: "disapprove" as const,
      pendingLabel: "Disapproving...",
      title: "Disapprove Cash Advance?",
      tone: "danger" as const,
    };
  }

  return {
    confirmLabel: "Mark as Cancelled",
    description: `This will mark ${recordLabel} as Cancelled.`,
    iconTone: "cancel" as const,
    pendingLabel: "Cancelling...",
    title: "Make Cash Advance as Cancelled",
    tone: "warning" as const,
  };
}

export const CashAdvanceAllStatusFilter = "all";

export const CashAdvanceDefaultColumnVisibility: VisibilityState = {
  accountCode: false,
  createdAt: false,
  createdBy: false,
  currency: false,
  exchangeRate: false,
  partyCode: false,
  remarks: false,
  updatedAt: false,
  updatedBy: false,
};

export const CashAdvanceDefaultColumnOrder: ColumnOrderState = [
  "transNo",
  "documentDate",
  "partyCode",
  "partyName",
  "accountCode",
  "currency",
  "exchangeRate",
  "amount",
  "remarks",
  "createdBy",
  "createdAt",
  "updatedBy",
  "updatedAt",
  "status",
  "actions",
];

export const CashAdvanceStatusFilterOptions = [
  { label: "All statuses", value: CashAdvanceAllStatusFilter },
  { label: "Draft", value: CashAdvanceStatuses.Draft },
  {
    label: "For Approval",
    value: CashAdvanceStatuses.ForApproval,
  },
  {
    label: "Saved",
    value: CashAdvanceStatuses.Saved,
  },
  {
    label: "Disapproved",
    value: CashAdvanceStatuses.Disapproved,
  },
  {
    label: "Cancelled",
    value: CashAdvanceStatuses.Cancelled,
  },
] as const;

export const CashAdvanceRecordStatuses = [
  CashAdvanceStatuses.Draft,
  CashAdvanceStatuses.ForApproval,
  CashAdvanceStatuses.Saved,
  CashAdvanceStatuses.Disapproved,
  CashAdvanceStatuses.Cancelled,
] as const satisfies readonly CashAdvanceStatus[];

export const CashAdvanceStatusFilters = [
  CashAdvanceAllStatusFilter,
  ...CashAdvanceRecordStatuses,
] as const;

export const CashAdvanceDetailsTabs: {
  id: CashAdvanceDetailsTab;
  label: string;
}[] = [
  { id: "details", label: "Cash Advance Details" },
  { id: "attachment", label: "File Attachments" },
];

export const CashAdvanceEntryTabs: {
  id: CashAdvanceTab;
  label: string;
}[] = [
  { id: "items", label: "Item Details" },
  { id: "accounting", label: "Accounting Entries" },
];

export const CashAdvanceItemColumnOrder = [
  "partyCode",
  "partyName",
  "amount",
  "cashAdvanceLimit",
  "totalCashAdvanced",
  "cashAdvanceBalance",
  "responsibilityCenterCode",
  "responsibilityCenter",
  "particulars",
];

export const CashAdvanceItemColumnLabels: Record<string, string> = {
  partyCode: "Employee Code",
  partyName: "Employee Name",
  amount: "Cash Advance Amount",
  cashAdvanceLimit: "Cash Advance Limit",
  totalCashAdvanced: "Total Cash Advances",
  cashAdvanceBalance: "Available Cash Advance",
  responsibilityCenterCode: "Responsibility Center Code",
  responsibilityCenter: "Responsibility Center",
  particulars: "Particulars",
};

export const CashAdvanceItemColumnWidths: Record<string, number> = {
  partyCode: 125,
  partyName: 220,
  amount: 140,
  cashAdvanceLimit: 155,
  totalCashAdvanced: 165,
  cashAdvanceBalance: 155,
  responsibilityCenterCode: 155,
  responsibilityCenter: 165,
  particulars: 300,
};

export const CashAdvanceDetailTablePreferencesStorageKey = "gr8books:cash-advance:detail-table-preferences";

export const CashAdvanceDefaultItemColumnIds = CashAdvanceItemColumnOrder.filter(
  (columnId) => columnId !== "responsibilityCenterCode" && columnId !== "responsibilityCenter",
);

export const CashAdvanceProtectedItemColumnIds = new Set(["partyName", "amount"]);

export const CashAdvanceDefaultAccountingColumnIds = [
  "accountCode",
  "accountTitle",
  "credit",
  "debit",
  "partyCode",
  "partyName",
  "responsibilityCenterCode",
  "responsibilityCenter",
  "particulars",
].filter((columnId) => columnId !== "responsibilityCenterCode" && columnId !== "responsibilityCenter");
