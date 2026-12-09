import type {
  AiAssistantChatMessageDto,
  AiAssistantChatResponseDto,
  AiAssistantPurchaseRequestPrefillDto,
  AiAssistantTermsMaintenanceActionDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export type AiAssistantChatMessage = AiAssistantChatMessageDto;

export type AiAssistantPurchaseRequestItemPrefill = NonNullable<AiAssistantPurchaseRequestPrefillDto["items"]>[number] & {
  itemId?: string;
  itemCode?: string;
  barcode?: string;
};

export type AiAssistantPurchaseRequestPrefill = Omit<AiAssistantPurchaseRequestPrefillDto, "items"> & {
  supplierId?: string;
  supplierCode?: string;
  projectId?: string;
  projectCode?: string;
  projectName?: string;
  responsibilityCenterId?: string;
  responsibilityCenterName?: string;
  items?: AiAssistantPurchaseRequestItemPrefill[];
};

export type AiAssistantPurchaseOrderPrefill = {
  purchaseType?: string;
  remarks?: string;
  partyId?: string;
  partyCode?: string;
  partyName?: string;
  projectId?: string;
  projectCode?: string;
  projectName?: string;
  responsibilityCenterId?: string;
  responsibilityCenterName?: string;
  items?: AiAssistantPurchaseRequestItemPrefill[];
};

export type AiAssistantDisbursementVoucherPrefill = {
  partyCode?: string;
  partyName?: string;
  paymentMethod?: string;
  purpose?: string;
  projectCode?: string;
  projectName?: string;
  responsibilityCenterId?: string;
  responsibilityCenterName?: string;
  /** Detail lines from the chat's DV lines form. */
  expenseLines?: AiAssistantDvLine[];
};

/** A DV detail line captured in the chat: Disbursement Type, Particulars and Gross Amount. */
export type AiAssistantDvLine = {
  disbursementType: string;
  /** Id of the chosen Disbursement Type option (the RFP form saves it; DV and CV use the name). */
  disbursementTypeId?: string;
  accountCode: string;
  accountName: string;
  particulars: string;
  amount: number;
};

/** Editable row in the chat's DV lines form; the amount stays as typed until validated. */
export type AiAssistantDvLineDraft = {
  key: string;
  disbursementType: string;
  disbursementTypeId?: string;
  accountCode: string;
  accountName: string;
  particulars: string;
  amount: string;
};

export type AiAssistantSuggestedChoice = {
  label: string;
  value: string;
  /** Page the choice opens directly, for replies that are not a guided flow. */
  href?: string;
  document?:
    | "choose_purchase_document"
    | "purchase_request"
    | "purchase_order"
    | "accounts_payable_voucher"
    | "disbursement_voucher"
    | "purchase_journal"
    | "cash_voucher"
    | "cash_advance"
    | "cash_advance_settlement"
    | "cash_advance_process"
    | "request_for_payment"
    | "journal_voucher"
    | "acknowledgement_receipt"
    | "collection_receipt"
    | "official_receipt"
    | "provisional_receipt"
    | "petty_cash_voucher"
    | "petty_cash_replenishment"
    | "petty_cash_fund_status"
    | "revolving_fund"
    | "revolving_fund_replenishment"
    | "revolving_fund_process";
  item?: AiAssistantPurchaseRequestItemPrefill;
  party?: {
    id: string;
    code: string;
    name: string;
    defaultPaymentTypeId?: string;
    defaultPaymentTypeName?: string;
  };
  project?: {
    id: string;
    code: string;
    name: string;
  };
  record?: {
    id: string;
    transactionNo: string;
    kind:
      | "purchase_request"
      | "purchase_order"
      | "accounts_payable_voucher"
      | "cash_advance"
      | "request_for_payment"
      | "cash_voucher"
      | "disbursement_voucher"
      | "journal_voucher"
      | "provisional_receipt"
      | "petty_cash_voucher"
      | "revolving_fund"
      | "fund";
  };
};

export type AiAssistantSalesQuotationPrefill = {
  partyName?: string;
  department?: string;
  remarks?: string;
  items?: Array<{
    description?: string;
    quantity?: number;
    uom?: string;
    itemPrice?: number;
  }>;
};

export type AiAssistantTermsMaintenanceAction = AiAssistantTermsMaintenanceActionDto;

/** One APV expense line collected in the chat: Account / Allocation, Particulars and Gross Amount. */
export type AiAssistantApvLine = {
  accountId?: string;
  accountCode: string;
  accountName: string;
  particulars: string;
  amount: number;
};

/** Editable row in the chat's APV lines form; `amount` holds the typed text until validation. */
export type AiAssistantApvLineDraft = {
  key: string;
  accountId: string;
  accountCode: string;
  accountName: string;
  particulars: string;
  amount: string;
};

export type AiAssistantTransactionPrefill = {
  partyName?: string;
  purpose?: string;
  amount?: number;
  sourceModuleCode?: string;
  sourceReferenceNo?: string;
  expenseLines?: AiAssistantApvLine[];
  /** APV header choices from the chat; applied through the APV's own party and project selection. */
  partyCode?: string;
  projectCode?: string;
  projectName?: string;
  /** PCV/RF fund chosen in the chat; the voucher takes custodian, Responsibility Center and Project from it like the Fund Name dropdown. */
  fund?: AiAssistantPettyCashFundPrefill;
  /** Set when the chat prefills changes into an existing record's edit page (a Draft Provisional Receipt). */
  recordId?: string;
};

export type AiAssistantPettyCashFundPrefill = {
  id: string;
  code: string;
  name: string;
  custodianName: string;
  responsibilityCenterCode: string;
  responsibilityCenterName: string;
  project?: { id: string; code: string; name: string } | null;
};

export type AiAssistantTransactionAction = {
  type: "open_form";
  target: "transaction";
  moduleCode: string;
  route: string;
  label?: string;
  prefill?: AiAssistantTransactionPrefill;
};

export type AiAssistantAction = NonNullable<AiAssistantChatResponseDto["action"]> | AiAssistantTransactionAction;

export type AiAssistantLauncherCorner = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export type AiAssistantSpeechInputProvider = "native" | "recording";

export type AiAssistantVoiceInputMode = "manual" | "auto";

export type AiAssistantSpeechControls = {
  isAutomaticModeEnabled: boolean;
  isListening: boolean;
  isNativeSpeechRecognitionSupported: boolean;
  isSpeechRecognitionSupported: boolean;
  isSpeechSynthesisSupported: boolean;
  isTranscribing: boolean;
  isVoiceReplyEnabled: boolean;
  speechError: string | null;
  speechInputProvider: AiAssistantSpeechInputProvider | null;
  toggleAutomaticMode: () => void;
  toggleListening: () => void;
  toggleVoiceReply: () => void;
};

/** Guided flow fields the chat's step tracker reads. `document` and `step` hold the hook's GuidedDocuments/GuidedSteps values. */
export type AiAssistantGuidedProgressFlow = {
  document: string;
  step: string;
  purchaseType?: string;
  items?: readonly unknown[];
  supplierName?: string;
  projectName?: string;
  responsibilityCenterName?: string;
  partyName?: string;
  paymentMethod?: string;
  invoiceNo?: string;
  cashAdvanceTypeName?: string;
  amount?: number;
  purpose?: string;
  fundName?: string;
  /** Draft receipt the chat is updating. */
  receiptRecordNo?: string;
};

export type AiAssistantGuidedStageStatus = "done" | "current" | "todo";

export type AiAssistantGuidedStage = {
  key: string;
  label: string;
  hint: string;
  status: AiAssistantGuidedStageStatus;
  /** Answer for a done stage, or "Skipped". */
  value?: string;
};

export type AiAssistantGuidedProgress = {
  title: string;
  currentIndex: number;
  stages: AiAssistantGuidedStage[];
};

/** Cash Voucher prefill from the chat: same header choices and detail lines as the DV, minus the Payment Method (a CV is always Cash). */
export type AiAssistantCashVoucherPrefill = Omit<AiAssistantDisbursementVoucherPrefill, "paymentMethod">;

/** Account chosen in the chat's PJ form as the balancing credit (payable) line. */
export type AiAssistantPurchaseJournalPayableAccount = {
  accountId?: string;
  accountCode: string;
  accountName: string;
};

/** Purchase Journal prefill from the chat: Vendor, invoice, Responsibility Center, debit lines and the payable account. */
export type AiAssistantPurchaseJournalPrefill = {
  vendorCode?: string;
  vendorName?: string;
  invoiceNo?: string;
  invoiceDate?: string;
  responsibilityCenterId?: string;
  responsibilityCenterName?: string;
  lines: AiAssistantApvLine[];
  payableAccount: AiAssistantPurchaseJournalPayableAccount;
};

/** Cash Advance prefill from the chat: Advance Recipient, type, amount, purpose, Project and Responsibility Center. */
export type AiAssistantCashAdvancePrefill = {
  partyCode: string;
  partyName: string;
  cashAdvanceTypeId?: string;
  /** The type's default Payment Method, applied the same way as choosing the type in the form. */
  paymentMethod?: string;
  amount?: number;
  purpose?: string;
  projectCode?: string;
  projectName?: string;
  responsibilityCenterName?: string;
};

/** Request for Payment prefill from the chat: Requestor, optional Payment Method, Project, Responsibility Center and lines. */
export type AiAssistantRequestForPaymentPrefill = {
  partyCode: string;
  partyName: string;
  paymentMethod?: string;
  projectCode?: string;
  projectName?: string;
  responsibilityCenterId?: string;
  responsibilityCenterCode?: string;
  responsibilityCenterName?: string;
  /** Detail lines from the chat's DV lines form. */
  expenseLines?: AiAssistantDvLine[];
};
