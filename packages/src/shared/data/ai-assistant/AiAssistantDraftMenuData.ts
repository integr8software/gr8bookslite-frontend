import type { AiAssistantDraftGroup, AiAssistantSuggestedChoice } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";

export const AiAssistantDraftGroupQuestion = "What kind of document should I prepare?";

// One count sheet covers both fund types, so it is listed under Petty Cash and under Revolving Fund.
const CountSheetChoice: AiAssistantSuggestedChoice = {
  label: "Count Sheet",
  description: "Count, approve, settle",
  value: "prepare_pcf_rf_count_sheet",
  document: "pcf_rf_count_sheet",
};

/** The documents Neo AI can prepare, by category. A new guided document must be added to one of these groups. */
export const AiAssistantDraftGroups: AiAssistantDraftGroup[] = [
  {
    id: "purchasing",
    label: "Purchasing",
    choices: [
      { label: "Purchase Request", value: "prepare_purchase_request", document: "purchase_request" },
      { label: "Purchase Order", value: "prepare_purchase_order", document: "purchase_order" },
      { label: "Purchase Journal", value: "prepare_purchase_journal", document: "purchase_journal" },
    ],
  },
  {
    id: "payments",
    label: "Payables & Payments",
    choices: [
      { label: "Accounts Payable Voucher", value: "prepare_accounts_payable_voucher", document: "accounts_payable_voucher" },
      { label: "Request for Payment", description: "From an approved APV or PO", value: "prepare_request_for_payment", document: "request_for_payment" },
      { label: "Disbursement Voucher", value: "prepare_disbursement_voucher", document: "disbursement_voucher" },
      { label: "Cash Voucher", value: "prepare_cash_voucher", document: "cash_voucher" },
    ],
  },
  {
    id: "cash_advance",
    label: "Cash Advance",
    choices: [
      { label: "Cash Advance", value: "prepare_cash_advance", document: "cash_advance" },
      {
        label: "Cash Advance Settlement",
        description: "Exact, return fund, reimbursement",
        value: "prepare_cash_advance_settlement",
        document: "cash_advance_settlement",
      },
    ],
  },
  {
    id: "petty_cash",
    label: "Petty Cash",
    choices: [
      { label: "Petty Cash Voucher", value: "prepare_petty_cash_voucher", document: "petty_cash_voucher" },
      { label: "Petty Cash Replenishment", value: "prepare_petty_cash_replenishment", document: "petty_cash_replenishment" },
      {
        label: "Petty Cash Process",
        description: "Fund, spend, replenish, pay, count, close",
        value: "check_petty_cash_fund",
        document: "petty_cash_fund_status",
      },
      CountSheetChoice,
    ],
  },
  {
    id: "revolving_fund",
    label: "Revolving Fund",
    choices: [
      { label: "Revolving Fund", value: "prepare_revolving_fund", document: "revolving_fund" },
      { label: "Revolving Fund Replenishment", value: "prepare_revolving_fund_replenishment", document: "revolving_fund_replenishment" },
      {
        label: "Revolving Fund Process",
        description: "Fund, spend, replenish, pay, count, close",
        value: "check_revolving_fund",
        document: "revolving_fund_process",
      },
      CountSheetChoice,
    ],
  },
  {
    id: "receipts_journal",
    label: "Receipts & Journal",
    choices: [
      { label: "Cash Receipt", description: "AR, CR or OR", value: "prepare_cash_receipt", document: "cash_receipt" },
      { label: "Journal Voucher", value: "prepare_journal_voucher", document: "journal_voucher" },
    ],
  },
];

export const AiAssistantQuickStartChoices: AiAssistantSuggestedChoice[] = [
  { label: "Prepare a document", value: "prepare_documents", document: "choose_draft_group" },
  { label: "Open Purchase Request", value: "Open Purchase Request" },
  { label: "Open Disbursement Voucher", value: "Open Disbursement Voucher" },
];

export const AiAssistantDraftGroupChoices: AiAssistantSuggestedChoice[] = AiAssistantDraftGroups.map((group) => ({
  label: group.label,
  value: group.id,
  draftGroupId: group.id,
}));

/** The chat question and replies for one category, or for the category list when no category is given. */
export function getAssistantDraftGroupQuestion(groupId: string | undefined): { message: string; choices: AiAssistantSuggestedChoice[] } {
  const group = AiAssistantDraftGroups.find((item) => item.id === groupId);
  if (!group) return { message: AiAssistantDraftGroupQuestion, choices: AiAssistantDraftGroupChoices };

  return {
    message: `${group.label}: which document should I prepare?`,
    choices: group.choices,
  };
}

/**
 * Where "Go back" leads from the replies on screen: a category's documents return to the category list,
 * and the category list returns to the starting actions. Null when the chat is not in the draft menu.
 */
export function getAssistantDraftMenuPreviousQuestion(choices: AiAssistantSuggestedChoice[]) {
  if (choices === AiAssistantDraftGroupChoices) {
    return { message: "What would you like to do?", choices: AiAssistantQuickStartChoices };
  }

  return AiAssistantDraftGroups.some((group) => group.choices === choices) ? getAssistantDraftGroupQuestion(undefined) : null;
}

/** The category a document is listed under, so "Go back" returns to its neighbours and not to every document. */
export function findAssistantDraftGroupId(document: AiAssistantSuggestedChoice["document"]) {
  return AiAssistantDraftGroups.find((group) => group.choices.some((choice) => choice.document === document))?.id;
}
