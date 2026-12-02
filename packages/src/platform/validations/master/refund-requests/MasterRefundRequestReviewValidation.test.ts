import assert from "node:assert/strict";
import test from "node:test";
import { MasterRefundRequestReviewSchema } from "./MasterRefundRequestReviewValidation";

const approve = (amount: number | undefined, notes?: string) => ({ decision: "approve" as const, amount, notes });
const fieldOf = (result: ReturnType<ReturnType<typeof MasterRefundRequestReviewSchema>["safeParse"]>) =>
  result.success ? [] : result.error.issues.map((issue) => issue.path[0]);

test("an amount above the maximum is an amount error", () => {
  assert.deepEqual(fieldOf(MasterRefundRequestReviewSchema(500).safeParse(approve(500.01))), ["amount"]);
});

test("an amount equal to the maximum is accepted", () => {
  assert.equal(MasterRefundRequestReviewSchema(500).safeParse(approve(500)).success, true);
});

test("without a maximum the backend decides the upper bound", () => {
  assert.equal(MasterRefundRequestReviewSchema().safeParse(approve(1_000_000)).success, true);
});

test("a zero amount is rejected", () => {
  assert.deepEqual(fieldOf(MasterRefundRequestReviewSchema(500).safeParse(approve(0))), ["amount"]);
});

test("an amount with 3 decimals is rejected", () => {
  assert.deepEqual(fieldOf(MasterRefundRequestReviewSchema(500).safeParse(approve(10.005))), ["amount"]);
});

test("an amount with 2 decimals such as 1.15 is accepted", () => {
  assert.equal(MasterRefundRequestReviewSchema(500).safeParse(approve(1.15)).success, true);
});

test("a missing amount is rejected", () => {
  assert.deepEqual(fieldOf(MasterRefundRequestReviewSchema(500).safeParse(approve(undefined))), ["amount"]);
});

test("approve notes are optional but capped at 255 characters", () => {
  assert.equal(MasterRefundRequestReviewSchema(500).safeParse(approve(10)).success, true);
  assert.deepEqual(fieldOf(MasterRefundRequestReviewSchema(500).safeParse(approve(10, "x".repeat(256)))), ["notes"]);
});

test("reject without notes is rejected", () => {
  const schema = MasterRefundRequestReviewSchema(500);

  assert.deepEqual(fieldOf(schema.safeParse({ decision: "reject", notes: "" })), ["notes"]);
  assert.deepEqual(fieldOf(schema.safeParse({ decision: "reject", notes: "   " })), ["notes"]);
});

test("reject with notes succeeds and ignores the amount", () => {
  assert.equal(MasterRefundRequestReviewSchema(500).safeParse({ decision: "reject", notes: "Outside policy" }).success, true);
});
