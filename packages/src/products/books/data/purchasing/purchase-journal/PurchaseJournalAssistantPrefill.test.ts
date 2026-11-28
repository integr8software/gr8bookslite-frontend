import assert from "node:assert/strict";
import test from "node:test";
import { createPurchaseJournalAssistantEntries } from "@gr8books/frontend/products/books/data/purchasing/purchase-journal/PurchaseJournalAssistantPrefillData";
import { createAssistantApvLineDraft } from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantApvLineData";
import { validateAssistantPjForm } from "@gr8books/frontend/shared/validations/ai-assistant/AiAssistantApvValidation";

const payable = { accountId: "ap-1", accountCode: "2100", accountName: "Accounts Payable - Trade" };

test("PJ entries: one debit per line and one balancing credit on the payable account for the Vendor", () => {
  const entries = createPurchaseJournalAssistantEntries({
    vendorCode: "V-001",
    vendorName: "Acme",
    invoiceNo: "INV-9",
    responsibilityCenterName: "Admin",
    lines: [
      { accountCode: "6100", accountName: "Office Supplies", particulars: "Bond paper", amount: 1000 },
      { accountCode: "6200", accountName: "Fuel", particulars: "Gas", amount: 250.5 },
      { accountCode: "6300", accountName: "Bad", particulars: "Zero", amount: 0 },
    ],
    payableAccount: payable,
  });

  assert.equal(entries.length, 3);
  assert.deepEqual(
    entries.map((entry) => [entry.accountCode, entry.debit, entry.credit]),
    [
      ["6100", 1000, 0],
      ["6200", 250.5, 0],
      ["2100", 0, 1250.5],
    ],
  );
  for (const entry of entries) {
    assert.equal(entry.partyCode, "V-001");
    assert.equal(entry.partyName, "Acme");
    assert.equal(entry.responsibilityCenter, "Admin");
    assert.equal(entry.refNo, "INV-9");
  }
  assert.equal(entries[2].accountId, "ap-1");
  assert.equal(entries[2].particulars, "Payable to Acme · Invoice INV-9");
});

test("PJ entries are empty when no line has an amount", () => {
  assert.deepEqual(createPurchaseJournalAssistantEntries({ lines: [], payableAccount: payable }), []);
});

test("PJ chat form needs the Vendor and a payable account that isn't a debit line's account", () => {
  const draft = { ...createAssistantApvLineDraft(), accountCode: "6100", accountName: "Office Supplies", particulars: "Paper", amount: "500" };

  assert.equal(validateAssistantPjForm({ vendorCode: "", payableAccount: payable, drafts: [draft] }).error, "Choose the Vendor.");
  assert.equal(validateAssistantPjForm({ vendorCode: "V-1", payableAccount: null, drafts: [draft] }).error, "Choose the payable account (credit).");
  assert.match(
    validateAssistantPjForm({ vendorCode: "V-1", payableAccount: { accountCode: "6100", accountName: "x" }, drafts: [draft] }).error,
    /^Line 1 uses the payable account/,
  );
  const ok = validateAssistantPjForm({ vendorCode: "V-1", payableAccount: payable, drafts: [draft] });
  assert.equal(ok.error, "");
  assert.equal(ok.lines[0].amount, 500);
});
