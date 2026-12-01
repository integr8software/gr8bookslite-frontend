import assert from "node:assert/strict";
import test from "node:test";
import { formatAssistantGuidedSummary, getAssistantGuidedProgress } from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantGuidedProgressData";

test("PR tracker marks earlier stages done with their answers and skipped optional stages", () => {
  const progress = getAssistantGuidedProgress({
    document: "purchase_request",
    step: "responsibility_center",
    purchaseType: "Goods",
    items: [{}, {}],
    projectName: "Warehouse Build",
  });

  assert.ok(progress);
  assert.equal(progress.title, "Purchase Request (PR)");
  assert.deepEqual(
    progress.stages.map((stage) => [stage.label, stage.status, stage.value]),
    [
      ["Type", "done", "Goods"],
      ["Items", "done", "2 items"],
      ["Vendor", "done", "Skipped"],
      ["Project", "done", "Warehouse Build"],
      ["Responsibility Center", "current", undefined],
      ["Review", "todo", undefined],
    ],
  );
});

test("every item sub-step stays on the Items stage", () => {
  for (const step of ["item_description", "item_description_custom", "quantity", "uom", "cost", "item_review"]) {
    const progress = getAssistantGuidedProgress({ document: "purchase_order", step, purchaseType: "Goods" });
    assert.equal(progress?.stages[progress.currentIndex].key, "items", step);
    assert.equal(progress?.stages[0].value, "Blank PO");
  }
});

test("each document has exactly one current stage at every step it covers", () => {
  const cases: Array<[string, string, string]> = [
    ["purchase_order", "select_purchase_request", "source"],
    ["purchase_order", "purchase_order_confirm", "review"],
    ["accounts_payable_voucher", "po_supplier", "vendor"],
    ["accounts_payable_voucher", "apv_lines", "lines"],
    ["disbursement_voucher", "dv_payment_method", "payment_method"],
    ["disbursement_voucher", "dv_lines", "lines"],
  ];

  for (const [document, step, key] of cases) {
    const progress = getAssistantGuidedProgress({ document, step, partyName: "Acme" });
    assert.ok(progress, `${document}/${step}`);
    assert.equal(progress.stages.filter((stage) => stage.status === "current").length, 1);
    assert.equal(progress.stages[progress.currentIndex].key, key);
  }
});

test("unknown documents or steps have no tracker", () => {
  assert.equal(getAssistantGuidedProgress({ document: "sales_quotation", step: "customer" }), null);
  assert.equal(getAssistantGuidedProgress({ document: "purchase_request", step: "dv_lines" }), null);
});

test("review summary lists each item with a check line, the details and the estimated total", () => {
  const text = formatAssistantGuidedSummary({
    heading: "Here’s your Purchase Order:",
    items: [
      { description: "USB Keyboard", quantity: 10, uom: "PC", cost: 850 },
      { description: "24in Monitor", quantity: 5, uom: "PC", cost: 6500 },
    ],
    details: [
      ["Vendor", "Gutierrez Trading"],
      ["Project", undefined],
    ],
    question: "Should I prepare the draft?",
  });

  assert.match(text, /^Here’s your Purchase Order:\n✓ USB Keyboard – Qty 10 PC – ₱850\.00 each\n✓ 24in Monitor – Qty 5 PC – ₱6,500\.00 each/);
  assert.match(text, /Vendor: Gutierrez Trading/);
  assert.doesNotMatch(text, /Project:/);
  assert.match(text, /Estimated total: ₱41,000\.00\n\nShould I prepare the draft\?$/);
});

test("summary total notes when some items have no price, and is left out when none do", () => {
  const partial = formatAssistantGuidedSummary({
    heading: "H",
    items: [{ description: "A", quantity: 2, cost: 10 }, { description: "B" }],
    question: "Q",
  });
  assert.match(partial, /Estimated total: ₱20\.00 \(items with a price only\)/);
  assert.match(partial, /✓ B – Qty 1\n/);

  assert.doesNotMatch(formatAssistantGuidedSummary({ heading: "H", items: [{ description: "A" }], question: "Q" }), /total/);
});

test("PJ and CV trackers follow their own steps", () => {
  const pj = getAssistantGuidedProgress({ document: "purchase_journal", step: "pj_lines", supplierName: "Acme", invoiceNo: "INV-9" });
  assert.deepEqual(
    pj?.stages.map((stage) => [stage.key, stage.status, stage.value]),
    [
      ["vendor", "done", "Acme"],
      ["invoice", "done", "Invoice INV-9"],
      ["responsibility_center", "done", "Skipped"],
      ["lines", "current", undefined],
    ],
  );

  const cv = getAssistantGuidedProgress({ document: "cash_voucher", step: "project", partyName: "Juan" });
  assert.equal(cv?.title, "Cash Voucher (CV)");
  assert.deepEqual(cv?.stages.map((stage) => stage.status), ["done", "current", "todo", "todo"]);
  assert.equal(getAssistantGuidedProgress({ document: "cash_voucher", step: "dv_payment_method" }), null);
});
