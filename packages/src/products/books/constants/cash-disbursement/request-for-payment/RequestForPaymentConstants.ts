import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type {
  RequestForPaymentConfirmationAction,
  RequestForPaymentItemColumnId,
  RequestForPaymentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export const RequestForPaymentLink = getModuleRoute("RFP");
export const RequestForPaymentAddLink = `${RequestForPaymentLink}/add`;
export const getRequestForPaymentEditLink = (recordId: string) => `${RequestForPaymentLink}/edit/${recordId}`;
export const getRequestForPaymentViewLink = (recordId: string) => `${RequestForPaymentLink}/view/${recordId}`;
export const RequestForPaymentStorageKey = "cash-disbursement-request-for-payment-records";
export const RequestForPaymentPaginationStorageKey = "cash-disbursement-request-for-payment-table";
export const RequestForPaymentTransactionPrefix = "RFP";
export const RequestForPaymentBackendModuleKey = "cash-disbursement:request-for-payment";

export const RequestForPaymentCopyFromSources = [
  "Purchase Order",
  "Accounts Payable Voucher",
] as const;

export const RequestForPaymentColumnLabels = {
  transactionNo: "RFP No.",
  documentDate: "Document Date",
  dateNeeded: "Date Needed",
  partyName: "Payee Name",
  currency: "Currency",
  exchangeRate: "Exchange Rate",
  paymentTypeName: "Payment Method",
  responsibilityCenterName: "Responsibility Center",
  amount: "Total Amount",
  remarks: "Remarks",
  createdBy: "Created By",
  createdAt: "Date Created",
  updatedBy: "Updated By",
  updatedAt: "Date Modified",
  status: "Status",
  actions: "Actions",
} as const;

export const RequestForPaymentDefaultVisibleColumnIds = [
  "transactionNo",
  "documentDate",
  "dateNeeded",
  "partyName",
  "paymentTypeName",
  "amount",
  "status",
  "actions",
] as const;

export const RequestForPaymentDefaultColumnVisibility = Object.fromEntries(
  Object.keys(RequestForPaymentColumnLabels).map((columnId) => [
    columnId,
    RequestForPaymentDefaultVisibleColumnIds.includes(
      columnId as (typeof RequestForPaymentDefaultVisibleColumnIds)[number],
    ),
  ]),
);

export const RequestForPaymentStatuses = {
  cancelled: "Cancelled",
  closed: "Closed",
  disapproved: "Disapproved",
  draft: "Draft",
  forApproval: "For Approval",
  open: "Open",
  approved: "Approved",
} as const;

export const RequestForPaymentConfirmationDialogTitles: Record<RequestForPaymentConfirmationAction, string> = {
  save: "Save Request for Payment?",
  draft: "Save Request for Payment as Draft?",
  approve: "Approve Request for Payment?",
  disapprove: "Disapprove Request for Payment?",
  returnDraft: "Return Request for Payment to Draft?",
  undoApproval: "Undo Request for Payment Approval?",
  undoDisapproval: "Undo Request for Payment Disapproval?",
  cancel: "Cancel Request for Payment?",
};

export const RequestForPaymentConfirmationDialogConfirmLabels: Record<RequestForPaymentConfirmationAction, string> = {
  save: "Save and Submit",
  draft: "Save as Draft",
  approve: "Approve",
  disapprove: "Disapprove",
  returnDraft: "Return to Draft",
  undoApproval: "Undo Approval",
  undoDisapproval: "Undo Disapproval",
  cancel: "Cancel Transaction",
};

export const RequestForPaymentRecordStatuses = [
  "Approved",
  "For Approval",
  "Draft",
  "Disapproved",
  "Cancelled",
] as const satisfies readonly RequestForPaymentStatus[];

export const RequestForPaymentStatusOptions = ["All", ...RequestForPaymentRecordStatuses] as const;

export const RequestForPaymentDefaultItemColumnIds: RequestForPaymentItemColumnId[] = [
  "refType",
  "refNumber",
  "particulars",
  "responsibilityCenterName",
  "amount",
  "atcTreatment",
  "atcPercent",
  "atcAmount",
  "grossAmount",
  "totalAmount",
  "date",
];

export const RequestForPaymentDefaultVisibleItemColumnIds: RequestForPaymentItemColumnId[] = [
  ...RequestForPaymentDefaultItemColumnIds.filter(
    (columnId) => columnId !== "date" && columnId !== "responsibilityCenterCode" && columnId !== "responsibilityCenterName" && columnId !== "grossAmount",
  ),
];

export const RequestForPaymentItemColumnLabels: Record<RequestForPaymentItemColumnId, string> = {
  date: "Date",
  refType: "Ref Type",
  refNumber: "Ref Number",
  particulars: "Particulars",
  responsibilityCenterCode: "RC Code",
  responsibilityCenterName: "Responsibility Center",
  amount: "Gross Amount",
  atcTreatment: "ATC Treatment",
  atcPercent: "ATC %",
  atcAmount: "ATC Amount",
  grossAmount: "Calculated Gross Amount",
  totalAmount: "Total Amount",
};

export const RequestForPaymentItemColumnWidths: Record<RequestForPaymentItemColumnId, number> = {
  date: 140,
  refType: 140,
  refNumber: 170,
  particulars: 260,
  responsibilityCenterCode: 150,
  responsibilityCenterName: 200,
  amount: 180,
  atcTreatment: 145,
  atcPercent: 110,
  atcAmount: 140,
  grossAmount: 140,
  totalAmount: 150,
};

export const RequestForPaymentProtectedItemColumnIds = new Set<RequestForPaymentItemColumnId>(["particulars", "amount"]);

export const RequestForPaymentRefTypeOptions: AppAdvancedDropdownOption[] = [
  { label: "PO", name: "Purchase Order", value: "PO" },
  { label: "APV", name: "Accounts Payable Voucher", value: "APV" },
  { label: "Billing", name: "Billing Invoice", value: "Billing" },
  { label: "Expense", name: "Expense Claim", value: "Expense" },
  { label: "Contract", name: "Contract / Agreement", value: "Contract" },
  { label: "Manual", name: "Manual Request", value: "Manual" },
];

export const RequestForPaymentPartyOptions: AppAdvancedDropdownOption[] = [
  { label: "V100006", name: "All4U Restaurant", value: "V100006" },
  { label: "S000041", name: "Pacific Office Solutions, Inc.", value: "S000041" },
  { label: "S000058", name: "Metro Industrial Trading", value: "S000058" },
  { label: "S000073", name: "Northstar Equipment Supply", value: "S000073" },
  { label: "E000102", name: "Raymark B. Arsicolo", value: "E000102" },
  { label: "E000117", name: "Maria L. Dela Cruz", value: "E000117" },
  { label: "E000145", name: "Jose P. Santos", value: "E000145" },
];

export const RequestForPaymentResponsibilityCenterLookupOptions: AppAdvancedDropdownOption[] = [
  { label: "RC-ADM", name: "Administration", value: "RC-ADM" },
  { label: "RC-OPS", name: "Operations", value: "RC-OPS" },
  { label: "RC-SAL", name: "Sales", value: "RC-SAL" },
  { label: "RC-IT", name: "Information Technology", value: "RC-IT" },
];

export const RequestForPaymentProjectOptions: AppAdvancedDropdownOption[] = [
  { label: "PRJ-001", name: "Main Office Operations", value: "PRJ-001" },
  { label: "PRJ-002", name: "Branch Expansion", value: "PRJ-002" },
  { label: "PRJ-003", name: "IT Infrastructure Upgrade", value: "PRJ-003" },
];

export const RequestForPaymentBankOptions: AppAdvancedDropdownOption[] = [
  { label: "BDO-001", name: "BDO Unibank - 001150002717", value: "BDO-001" },
  { label: "BPI-002", name: "BPI Checking - 2390119283", value: "BPI-002" },
  { label: "MBTC-003", name: "Metrobank - 6520991823", value: "MBTC-003" },
];

export function canEditRequestForPayment(status: RequestForPaymentStatus) {
  return status === RequestForPaymentStatuses.draft;
}

export function canApproveRequestForPayment(status: RequestForPaymentStatus) {
  return status === RequestForPaymentStatuses.forApproval;
}

export function canDisapproveRequestForPayment(status: RequestForPaymentStatus) {
  return status === RequestForPaymentStatuses.forApproval;
}

export function canReturnToDraftRequestForPayment(status: RequestForPaymentStatus) {
  return (
    status === RequestForPaymentStatuses.forApproval ||
    status === RequestForPaymentStatuses.disapproved
  );
}

export function canUndoApprovalRequestForPayment(status: RequestForPaymentStatus) {
  return status === RequestForPaymentStatuses.approved;
}

export function canUndoDisapprovalRequestForPayment(status: RequestForPaymentStatus) {
  return status === RequestForPaymentStatuses.disapproved;
}

export function canCancelRequestForPayment(status: RequestForPaymentStatus) {
  return (
    status === RequestForPaymentStatuses.forApproval ||
    status === RequestForPaymentStatuses.approved ||
    status === RequestForPaymentStatuses.disapproved
  );
}

export function canDeleteDraftRequestForPayment(status: RequestForPaymentStatus) {
  return status === RequestForPaymentStatuses.draft;
}

export function getRequestForPaymentStatusDialogCopy(
  actionOrStatus:
    | RequestForPaymentStatus
    | "approve"
    | "disapprove"
    | "returnDraft"
    | "undoApproval"
    | "undoDisapproval"
    | "cancel"
    | "deleteDraft",
  recordLabel: string,
  currentStatus?: RequestForPaymentStatus,
) {
  if (actionOrStatus === "deleteDraft") {
    return {
      confirmLabel: "Delete Draft",
      cancelLabel: "Keep Draft",
      description: "This saved draft will be deleted and removed from the active draft list.",
      title: "Delete Request for Payment Draft?",
      tone: "danger" as const,
    };
  }

  if (
    actionOrStatus === "returnDraft" ||
    (actionOrStatus === RequestForPaymentStatuses.draft && currentStatus !== RequestForPaymentStatuses.draft)
  ) {
    const cancelLabel = currentStatus ? `Keep ${currentStatus}` : "Keep Current Status";
    return {
      confirmLabel: "Return to Draft",
      cancelLabel,
      description: "This transaction will be withdrawn from approval so you can edit and submit it again.",
      title: "Return Request for Payment to Draft?",
      tone: "question" as const,
    };
  }

  if (
    actionOrStatus === "undoApproval" ||
    (actionOrStatus === RequestForPaymentStatuses.forApproval && currentStatus === RequestForPaymentStatuses.approved)
  ) {
    return {
      confirmLabel: "Undo Approval",
      cancelLabel: "Cancel",
      description: `This will return ${recordLabel} to For Approval for another review.`,
      title: "Undo Request for Payment Approval?",
      tone: "question" as const,
    };
  }

  if (
    actionOrStatus === "undoDisapproval" ||
    (actionOrStatus === RequestForPaymentStatuses.forApproval && currentStatus === RequestForPaymentStatuses.disapproved)
  ) {
    return {
      confirmLabel: "Undo Disapproval",
      cancelLabel: "Cancel",
      description: `This will undo the disapproval of ${recordLabel} and return it to For Approval for another review.`,
      title: "Undo Request for Payment Disapproval?",
      tone: "question" as const,
    };
  }

  if (actionOrStatus === "approve" || actionOrStatus === RequestForPaymentStatuses.approved) {
    return {
      confirmLabel: "Approve",
      cancelLabel: "Cancel",
      description: `This will approve ${recordLabel}.`,
      title: "Approve Request for Payment?",
      tone: "success" as const,
    };
  }

  if (actionOrStatus === "disapprove" || actionOrStatus === RequestForPaymentStatuses.disapproved) {
    return {
      confirmLabel: "Disapprove",
      cancelLabel: "Cancel",
      description: `This will mark ${recordLabel} as Disapproved.`,
      title: "Disapprove Request for Payment?",
      tone: "danger" as const,
    };
  }

  return {
    confirmLabel: "Cancel Transaction",
    cancelLabel: "Keep Transaction",
    description: "This transaction will be marked Cancelled and removed from active processing.",
    title: "Cancel Request for Payment?",
    tone: "warning" as const,
  };
}
