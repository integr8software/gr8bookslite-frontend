import type {
  AiAssistantGuidedProgress,
  AiAssistantGuidedProgressFlow,
  AiAssistantGuidedStage,
} from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";

type StageDefinition = {
  key: string;
  label: string;
  hint: string;
  /** Guided step values (from useAiAssistantChat GuidedSteps) that belong to this stage. */
  steps: readonly string[];
  /** Answer shown once the stage is done. Empty means the optional stage was skipped. */
  getValue?: (flow: AiAssistantGuidedProgressFlow) => string;
};

const ItemSteps = ["item_description", "item_description_custom", "quantity", "uom", "cost", "item_review"] as const;

const getItemsValue = (flow: AiAssistantGuidedProgressFlow) => {
  const count = flow.items?.length ?? 0;
  return count ? `${count} ${count === 1 ? "item" : "items"}` : "";
};
const getSupplierValue = (flow: AiAssistantGuidedProgressFlow) => flow.supplierName ?? "";
const getProjectValue = (flow: AiAssistantGuidedProgressFlow) => flow.projectName ?? "";
const getResponsibilityCenterValue = (flow: AiAssistantGuidedProgressFlow) => flow.responsibilityCenterName ?? "";

const TypeStage: StageDefinition = {
  key: "type",
  label: "Type",
  hint: "Choose the purchase type.",
  steps: ["purchase_type"],
  getValue: (flow) => flow.purchaseType ?? "",
};
const ItemsStage: StageDefinition = {
  key: "items",
  label: "Items",
  hint: "Add items, quantities and prices.",
  steps: ItemSteps,
  getValue: getItemsValue,
};
const ProjectStage: StageDefinition = {
  key: "project",
  label: "Project",
  hint: "Choose a project, or skip.",
  steps: ["project", "project_custom"],
  getValue: getProjectValue,
};
const ResponsibilityCenterStage: StageDefinition = {
  key: "responsibility_center",
  label: "Responsibility Center",
  hint: "Choose a Responsibility Center, or skip.",
  steps: ["responsibility_center"],
  getValue: getResponsibilityCenterValue,
};

const StagesByDocument: Record<string, { title: string; stages: readonly StageDefinition[] }> = {
  purchase_request: {
    title: "Purchase Request (PR)",
    stages: [
      TypeStage,
      ItemsStage,
      {
        key: "vendor",
        label: "Vendor",
        hint: "Choose a Vendor, or skip.",
        steps: ["supplier", "supplier_custom"],
        getValue: getSupplierValue,
      },
      ProjectStage,
      ResponsibilityCenterStage,
      { key: "review", label: "Review", hint: "Check the details and open the PR form.", steps: ["purchase_request_confirm"] },
    ],
  },
  purchase_order: {
    title: "Purchase Order (PO)",
    stages: [
      {
        key: "source",
        label: "Source",
        hint: "Copy a Purchase Request or start blank.",
        steps: ["po_source_choice", "select_purchase_request"],
        getValue: () => "Blank PO",
      },
      TypeStage,
      ItemsStage,
      {
        key: "vendor",
        label: "Vendor",
        hint: "Choose the Vendor.",
        steps: ["po_supplier", "purchase_order_supplier_custom"],
        getValue: getSupplierValue,
      },
      ProjectStage,
      ResponsibilityCenterStage,
      { key: "review", label: "Review", hint: "Check the details and open the PO form.", steps: ["purchase_order_confirm"] },
    ],
  },
  accounts_payable_voucher: {
    title: "Accounts Payable Voucher (APV)",
    stages: [
      {
        key: "source",
        label: "Source",
        hint: "Copy a Purchase Order or start blank.",
        steps: ["apv_source_choice", "select_purchase_order"],
        getValue: () => "Blank APV",
      },
      {
        key: "vendor",
        label: "Vendor",
        hint: "Choose the Vendor.",
        steps: ["po_supplier", "purchase_order_supplier_custom"],
        getValue: getSupplierValue,
      },
      ProjectStage,
      { key: "lines", label: "Expense lines", hint: "Enter accounts, particulars and amounts.", steps: ["apv_lines"] },
    ],
  },
  disbursement_voucher: {
    title: "Disbursement Voucher (DV)",
    stages: [
      {
        key: "source",
        label: "Source",
        hint: "Copy an APV or start blank.",
        steps: ["dv_source_choice", "select_apv"],
        getValue: () => "Blank DV",
      },
      {
        key: "payee",
        label: "Payee",
        hint: "Choose the Party to pay.",
        steps: ["dv_payee"],
        getValue: (flow) => flow.partyName ?? "",
      },
      {
        key: "payment_method",
        label: "Payment Method",
        hint: "Choose how to pay, or decide in the form.",
        steps: ["dv_payment_method"],
        getValue: (flow) => flow.paymentMethod ?? "",
      },
      ProjectStage,
      ResponsibilityCenterStage,
      {
        key: "lines",
        label: "Detail lines",
        hint: "Enter disbursement types, particulars and amounts.",
        steps: ["disbursement_voucher_confirm", "dv_lines"],
      },
    ],
  },
  purchase_journal: {
    title: "Purchase Journal (PJ)",
    stages: [
      {
        key: "vendor",
        label: "Vendor",
        hint: "Choose the Vendor.",
        steps: ["po_supplier", "purchase_order_supplier_custom"],
        getValue: getSupplierValue,
      },
      {
        key: "invoice",
        label: "Invoice",
        hint: "Enter the supplier's invoice number, or skip.",
        steps: ["pj_invoice"],
        getValue: (flow) => (flow.invoiceNo ? `Invoice ${flow.invoiceNo}` : ""),
      },
      ResponsibilityCenterStage,
      { key: "lines", label: "Entries", hint: "Enter debit lines and the payable account.", steps: ["pj_lines"] },
    ],
  },
  cash_voucher: {
    title: "Cash Voucher (CV)",
    stages: [
      {
        key: "payee",
        label: "Payee",
        hint: "Choose the Party to pay.",
        steps: ["dv_payee"],
        getValue: (flow) => flow.partyName ?? "",
      },
      ProjectStage,
      ResponsibilityCenterStage,
      {
        key: "lines",
        label: "Detail lines",
        hint: "Enter disbursement types, particulars and amounts.",
        steps: ["dv_lines"],
      },
    ],
  },
};

/** Skipped label for a finished optional stage that has no answer. */
export const AiAssistantGuidedSkippedValue = "Skipped";

/**
 * Builds the step tracker shown at the top of the chat for a guided PR, PO, APV or DV flow.
 * Stages before the current one are done, the stage holding the current step is current,
 * and the rest are still to do. Returns null for a flow the tracker doesn't cover.
 */
export function getAssistantGuidedProgress(flow: AiAssistantGuidedProgressFlow): AiAssistantGuidedProgress | null {
  const definition = StagesByDocument[flow.document];
  if (!definition) return null;

  const currentIndex = definition.stages.findIndex((stage) => stage.steps.includes(flow.step));
  if (currentIndex < 0) return null;

  const stages: AiAssistantGuidedStage[] = definition.stages.map((stage, index) => {
    if (index < currentIndex) {
      const value = stage.getValue?.(flow).trim() ?? "";
      return { key: stage.key, label: stage.label, hint: stage.hint, status: "done", value: value || AiAssistantGuidedSkippedValue };
    }
    return { key: stage.key, label: stage.label, hint: stage.hint, status: index === currentIndex ? "current" : "todo" };
  });

  return { title: definition.title, currentIndex, stages };
}

/** Marker the chat bubble renders as a green check icon. */
export const AiAssistantCheckLinePrefix = "✓ ";

type GuidedSummaryItem = { description?: string | null; quantity?: number | null; uom?: string | null; cost?: number | null };

type GuidedSummaryInput = {
  heading: string;
  items?: readonly GuidedSummaryItem[];
  /** Label/value rows; rows with a blank value are left out. */
  details?: ReadonlyArray<readonly [string, string | undefined]>;
  question: string;
};

/**
 * Formats a review message: a heading, one check line per item, the chosen details,
 * the estimated total when prices were entered, and the closing question.
 */
export function formatAssistantGuidedSummary({ heading, items = [], details = [], question }: GuidedSummaryInput) {
  const itemLines = items.map((item) => {
    const quantity = item.quantity ?? 1;
    const name = item.description?.trim() || "Item";
    const unit = item.uom?.trim() ? ` ${item.uom.trim()}` : "";
    const price = item.cost ? ` – ${formatCurrency(item.cost)} each` : "";
    return `${AiAssistantCheckLinePrefix}${name} – Qty ${quantity}${unit}${price}`;
  });
  const detailLines = details.filter(([, value]) => value?.trim()).map(([label, value]) => `${label}: ${value?.trim()}`);
  const pricedItems = items.filter((item) => item.cost);
  const total = pricedItems.reduce((sum, item) => sum + (item.quantity ?? 1) * (item.cost ?? 0), 0);
  const totalLine = pricedItems.length
    ? [`Estimated total: ${formatCurrency(total)}${pricedItems.length < items.length ? " (items with a price only)" : ""}`]
    : [];

  return [heading, ...itemLines, ...(detailLines.length ? ["", ...detailLines] : []), ...totalLine, "", question].join("\n");
}
