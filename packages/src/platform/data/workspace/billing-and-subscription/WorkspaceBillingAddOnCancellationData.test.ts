import assert from "node:assert/strict";
import test from "node:test";
import { buildWorkspaceBillingAddOnCancelDescription } from "./WorkspaceBillingAddOnCancellationData";

test("cancel confirm copy names the next renewal due date", () => {
	assert.equal(
		buildWorkspaceBillingAddOnCancelDescription("Ana Cruz", "Jan 05, 2027"),
		"Cancel Ana Cruz? It stays active until your next renewal (due Jan 05, 2027) and won't be billed at renewal. No refund is issued — use Return & Refund for that.",
	);
});

test("cancel confirm copy falls back when the end date is unknown", () => {
	assert.equal(
		buildWorkspaceBillingAddOnCancelDescription("Payroll", null),
		"Cancel Payroll? It stays active until your next renewal and won't be billed at renewal. No refund is issued — use Return & Refund for that.",
	);
});
