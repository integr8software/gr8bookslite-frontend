import assert from "node:assert/strict";
import test from "node:test";
import { buildWorkspaceBillingAddOnCancelDescription } from "./WorkspaceBillingAddOnCancellationData";

test("cancel confirm copy names the end date", () => {
	assert.equal(
		buildWorkspaceBillingAddOnCancelDescription("Ana Cruz", "Jan 05, 2027"),
		"Cancel Ana Cruz? It stays active until Jan 05, 2027 and won't be billed at renewal. No refund is issued — use Return & Refund for that.",
	);
});

test("cancel confirm copy falls back when the end date is unknown", () => {
	assert.equal(
		buildWorkspaceBillingAddOnCancelDescription("Payroll", null),
		"Cancel Payroll? It stays active until the end of this billing cycle and won't be billed at renewal. No refund is issued — use Return & Refund for that.",
	);
});
