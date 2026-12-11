import assert from "node:assert/strict";
import test from "node:test";
import type { MasterRefundRequestRecord } from "@gr8books/frontend/platform/types/master/refund-requests/MasterRefundRequestTypes";
import { isMasterRefundRetryable, toMasterRefundListParams } from "./MasterRefundRequestData";

const record = (status: MasterRefundRequestRecord["status"], refundStatus: MasterRefundRequestRecord["refundStatus"]) =>
  ({ status, refundStatus }) as MasterRefundRequestRecord;

test("only an approved request whose refund failed can be retried", () => {
  assert.equal(isMasterRefundRetryable(record("APPROVED", "FAILED")), true);
  assert.equal(isMasterRefundRetryable(record("APPROVED", "PENDING")), false);
  assert.equal(isMasterRefundRetryable(record("APPROVED", "SUCCEEDED")), false);
  assert.equal(isMasterRefundRetryable(record("PENDING_REVIEW", "FAILED")), false);
});

test("the selected status is sent to the API; ALL sends no filter", () => {
  assert.deepEqual(toMasterRefundListParams("PENDING_REVIEW"), { status: "PENDING_REVIEW" });
  assert.deepEqual(toMasterRefundListParams("APPROVED"), { status: "APPROVED" });
  assert.equal(toMasterRefundListParams("ALL"), undefined);
});
