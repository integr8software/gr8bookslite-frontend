import assert from "node:assert/strict";
import test from "node:test";
import {
  applyPcfRfFund,
  createDefaultPcfRfCountSheetValues,
  createPcfRfCountSheetPayload,
  formatPcfRfCountTime,
  isPcfRfCountSheetEditable,
  toPcfRfCountSheetStatus,
  toTimeInputValue,
} from "@gr8books/frontend/products/books/data/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetData";
import type { PcfRfFund } from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";

const fund: PcfRfFund = {
  id: "4",
  fundType: "PETTY_CASH",
  fundCode: "PCF-001",
  fundName: "Petty Cash Fund - Head Office",
  custodianPartyId: "12",
  custodianName: "Ana Custodian",
  authorizedAmount: 5000,
  location: "Head Office",
  branchUnitId: null,
  isActive: true,
  remarks: "",
  createdAt: "2026-11-23T00:00:00.000Z",
  updatedAt: null,
};

test("a new count sheet has no typed fund defaults or 5,000 authorized amount", () => {
  const values = createDefaultPcfRfCountSheetValues("PETTY_CASH");
  assert.equal(values.fundId, "");
  assert.equal(values.fundCode, "");
  assert.equal(values.authorizedFundAmount, 0);
  assert.equal(values.status, "DRAFT");
  assert.match(values.countTime, /^\d{2}:\d{2}$/);
});

test("selecting a fund copies its code, name, amount, location and custodian", () => {
  const values = applyPcfRfFund({ ...createDefaultPcfRfCountSheetValues("PETTY_CASH"), custodianPartyId: "99", custodianName: "Someone" }, fund);
  assert.equal(values.fundId, "4");
  assert.equal(values.fundCode, "PCF-001");
  assert.equal(values.pettyCashFundName, "Petty Cash Fund - Head Office");
  assert.equal(values.authorizedFundAmount, 5000);
  assert.equal(values.location, "Head Office");
  assert.equal(values.custodianPartyId, "12");
});

test("a fund without a custodian keeps the custodian already chosen", () => {
  const values = applyPcfRfFund(
    { ...createDefaultPcfRfCountSheetValues("PETTY_CASH"), custodianPartyId: "99", custodianName: "Someone" },
    { ...fund, custodianPartyId: null, custodianName: "" },
  );
  assert.equal(values.custodianPartyId, "99");
});

test("the payload sends the fund id and save status, not fund snapshots or signatories", () => {
  const payload = createPcfRfCountSheetPayload(applyPcfRfFund(createDefaultPcfRfCountSheetValues("PETTY_CASH"), fund), "FOR_APPROVAL");
  assert.equal(payload.fundId, "4");
  assert.equal(payload.status, "FOR_APPROVAL");
  for (const removed of ["fundCode", "pettyCashFundName", "authorizedFundAmount", "preparedByName", "witnessedByName", "approvedByName"]) {
    assert.equal(removed in payload, false, `${removed} should not be sent`);
  }
});

test("count times convert between the time picker and display text", () => {
  assert.equal(toTimeInputValue("2:00 PM"), "14:00");
  assert.equal(toTimeInputValue("12:30 am"), "00:30");
  assert.equal(toTimeInputValue("9:05"), "09:05");
  assert.equal(toTimeInputValue("after lunch"), "");
  assert.equal(formatPcfRfCountTime("14:05"), "2:05 PM");
  assert.equal(formatPcfRfCountTime("00:15"), "12:15 AM");
  assert.equal(formatPcfRfCountTime("after lunch"), "after lunch");
});

test("only Draft and Disapproved sheets are editable; unknown statuses read as Draft", () => {
  assert.equal(isPcfRfCountSheetEditable("DRAFT"), true);
  assert.equal(isPcfRfCountSheetEditable("DISAPPROVED"), true);
  assert.equal(isPcfRfCountSheetEditable("FOR_APPROVAL"), false);
  assert.equal(isPcfRfCountSheetEditable("SAVED"), false);
  assert.equal(isPcfRfCountSheetEditable("CANCELLED"), false);
  assert.equal(toPcfRfCountSheetStatus("Submitted"), "DRAFT");
  assert.equal(toPcfRfCountSheetStatus("FOR_APPROVAL"), "FOR_APPROVAL");
});
