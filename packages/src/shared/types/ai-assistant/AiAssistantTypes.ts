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
  accountCode: string;
  accountName: string;
  particulars: string;
  amount: number;
};

/** Editable row in the chat's DV lines form; the amount stays as typed until validated. */
export type AiAssistantDvLineDraft = {
  key: string;
  disbursementType: string;
  accountCode: string;
  accountName: string;
  particulars: string;
  amount: string;
};

export type AiAssistantSalesItemPrefill = {
  itemId?: string;
  itemCode?: string;
  barcode?: string;
  itemCategory?: string;
  description?: string;
  quantity?: number;
  uom?: string;
  itemPrice?: number;
};

export type AiAssistantSuggestedChoice = {
  label: string;
  value: string;
  document?:
    | "choose_purchase_document"
    | "choose_sales_document"
    | "choose_sales_or_document"
    | "choose_sales_ar_document"
    | "choose_sales_pr_document"
    | "purchase_request"
    | "purchase_order"
    | "accounts_payable_voucher"
    | "disbursement_voucher"
    | "sales_quotation"
    | "sales_order"
    | "sales_invoice"
    | "delivery_receipt"
    | "collection_receipt"
    | "official_receipt"
    | "acknowledgement_receipt"
    | "provisional_receipt";
  item?: AiAssistantPurchaseRequestItemPrefill;
  salesItem?: AiAssistantSalesItemPrefill;
  party?: {
    id: string;
    code: string;
    name: string;
    address?: string;
    contactPerson?: string;
    contactNo?: string;
    defaultPaymentTypeId?: string;
    defaultPaymentTypeName?: string;
  };
  project?: {
    id: string;
    code: string;
    name: string;
  };
  category?: {
    id: string;
    name: string;
  };
  uomOption?: {
    id: string;
    name: string;
    symbol: string;
  };
  record?: {
    id: string;
    transactionNo: string;
    kind:
      | "purchase_request"
      | "purchase_order"
      | "accounts_payable_voucher"
      | "sales_quotation"
      | "sales_order"
      | "sales_invoice"
      | "delivery_receipt";
  };
};

export type AiAssistantSalesQuotationPrefill = {
  partyId?: string;
  partyCode?: string;
  partyName?: string;
  partyAddress?: string;
  contactPerson?: string;
  contactNo?: string;
  department?: string;
  remarks?: string;
  items?: AiAssistantSalesItemPrefill[];
};

export type AiAssistantSalesOrderPrefill = AiAssistantSalesQuotationPrefill & {
  sourceReferenceNo?: string;
};

export type AiAssistantSalesInvoicePrefill = AiAssistantSalesQuotationPrefill & {
  sourceReferenceNo?: string;
  soNo?: string;
  drNo?: string;
};

export type AiAssistantDeliveryReceiptPrefill = AiAssistantSalesQuotationPrefill & {
  sourceReferenceNo?: string;
  soNo?: string;
  warehouse?: string;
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
  partyCode?: string;
  partyName?: string;
  paymentMethod?: string;
  paymentId?: string;
  purpose?: string;
  amount?: number;
  sourceModuleCode?: string;
  sourceReferenceNo?: string;
  expenseLines?: AiAssistantApvLine[];
  /** APV header choices from the chat; applied through the APV's own party and project selection. */
  projectCode?: string;
  projectName?: string;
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
