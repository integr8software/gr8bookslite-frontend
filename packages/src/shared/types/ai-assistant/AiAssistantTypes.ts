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
  items?: AiAssistantPurchaseRequestItemPrefill[];
};

export type AiAssistantDisbursementVoucherPrefill = {
  partyCode?: string;
  partyName?: string;
  paymentMethod?: string;
  purpose?: string;
};

export type AiAssistantSuggestedChoice = {
  label: string;
  value: string;
  document?:
    | "choose_purchase_document"
    | "purchase_request"
    | "purchase_order"
    | "accounts_payable_voucher"
    | "disbursement_voucher";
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
    kind: "purchase_request" | "purchase_order" | "accounts_payable_voucher";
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

export type AiAssistantTransactionPrefill = {
  partyName?: string;
  purpose?: string;
  amount?: number;
  sourceModuleCode?: string;
  sourceReferenceNo?: string;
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
