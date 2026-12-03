import assert from "node:assert/strict";
import test from "node:test";
import { WorkspaceReturnRequestSchema } from "./WorkspaceReturnRequestValidation";

const base = { paymentAttemptId: 12, reason: "REQUESTED_BY_CUSTOMER" as const };

test("a missing target is an error on targetId when targets exist", () => {
  const result = WorkspaceReturnRequestSchema(2).safeParse(base);

  assert.equal(result.success, false);
  assert.ok(!result.success && result.error.issues.some((issue) => issue.path[0] === "targetId"));
});

test("a target is not required when the item has no targets", () => {
  assert.equal(WorkspaceReturnRequestSchema(0).safeParse(base).success, true);
});

test("notes of 256 characters are rejected", () => {
  const result = WorkspaceReturnRequestSchema(0).safeParse({ ...base, notes: "x".repeat(256) });

  assert.equal(result.success, false);
  assert.ok(!result.success && result.error.issues.some((issue) => issue.path[0] === "notes"));
});

test("a valid USER request succeeds", () => {
  const result = WorkspaceReturnRequestSchema(3).safeParse({ ...base, targetId: 7, notes: "x".repeat(255) });

  assert.equal(result.success, true);
});

test("payment and reason are required", () => {
  const result = WorkspaceReturnRequestSchema(0).safeParse({ reason: "NOPE" });

  assert.equal(result.success, false);
  assert.ok(!result.success && ["paymentAttemptId", "reason"].every((key) => result.error.issues.some((issue) => issue.path[0] === key)));
});
