import assert from "node:assert/strict";
import test from "node:test";
import {
  createDisbursementVoucherCheckStatusPayload,
  getDisbursementVoucherCheckActions,
} from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherCheckReleaseData";
import {
  validateDisbursementVoucherCheckRelease,
  type DisbursementVoucherCheckReleaseFormValues,
} from "@gr8books/frontend/products/books/validations/cash-disbursement/disbursement-voucher/DisbursementVoucherCheckReleaseValidation";

const form = (overrides: Partial<DisbursementVoucherCheckReleaseFormValues>): DisbursementVoucherCheckReleaseFormValues => ({
  checkNo: "000123",
  action: "release",
  releasedAt: "2026-11-22",
  releasedTo: "Ana",
  recordedReleasedAt: null,
  clearedAt: "2026-11-25",
  remarks: "",
  correctionReason: "",
  ...overrides,
});

test("check actions follow the statuses the backend allows next", () => {
  assert.deepEqual(getDisbursementVoucherCheckActions("UNRELEASED", ["RELEASED", "CANCELLED"]), ["release", "cancel"]);
  assert.deepEqual(getDisbursementVoucherCheckActions("RELEASED", ["CLEARED", "UNRELEASED", "CANCELLED"]), ["edit", "clear", "undo", "cancel"]);
  assert.deepEqual(getDisbursementVoucherCheckActions("CLEARED", []), []);
  assert.deepEqual(getDisbursementVoucherCheckActions("CANCELLED", []), []);
});

test("each action maps to its status request", () => {
  assert.deepEqual(createDisbursementVoucherCheckStatusPayload(form({ releasedTo: " Ana " })), {
    checkNo: "000123",
    status: "RELEASED",
    releasedAt: "2026-11-22",
    releasedTo: "Ana",
    remarks: undefined,
  });
  assert.equal(createDisbursementVoucherCheckStatusPayload(form({ action: "clear" })).status, "CLEARED");
  assert.equal(createDisbursementVoucherCheckStatusPayload(form({ action: "clear" })).clearedAt, "2026-11-25");
  assert.deepEqual(createDisbursementVoucherCheckStatusPayload(form({ action: "cancel", correctionReason: "Spoiled" })), {
    checkNo: "000123",
    status: "CANCELLED",
    remarks: undefined,
    correctionReason: "Spoiled",
  });
});

test("cancelling, undoing and correcting need a reason; clearing needs a date on or after the release", () => {
  assert.match(validateDisbursementVoucherCheckRelease(form({ action: "cancel" })) ?? "", /reason/);
  assert.match(validateDisbursementVoucherCheckRelease(form({ action: "undo" })) ?? "", /reason/);
  assert.equal(validateDisbursementVoucherCheckRelease(form({ action: "cancel", correctionReason: "Spoiled" })), null);
  assert.match(validateDisbursementVoucherCheckRelease(form({ action: "clear", clearedAt: "" })) ?? "", /date the check cleared/);
  assert.match(
    validateDisbursementVoucherCheckRelease(form({ action: "clear", recordedReleasedAt: "2026-11-26", clearedAt: "2026-11-25" })) ?? "",
    /before the release date/,
  );
  assert.equal(validateDisbursementVoucherCheckRelease(form({ action: "clear", recordedReleasedAt: "2026-11-22" })), null);
});
