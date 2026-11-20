import assert from "node:assert/strict";
import test from "node:test";
import { validateDeliveryReceiptReversalReason, validateDeliveryReceiptSalesOrderBalance } from "@gr8books/frontend/products/books/validations/inventory/delivery-receipt/DeliveryReceiptValidation";

const SalesOrderLineId = "so-line-1";

const row = (quantity: string, sourceSalesOrderEntryId = SalesOrderLineId) => ({
	itemCode: "ITEM-A",
	name: "Item A",
	quantity,
	sourceSalesOrderEntryId,
});

test("allows a partial delivery within the remaining SO qty", () => {
	assert.deepEqual(validateDeliveryReceiptSalesOrderBalance([row("2")], { [SalesOrderLineId]: 4 }, { [SalesOrderLineId]: 2 }), { isValid: true });
});

test("blocks SO 4, DR 2, next DR 3", () => {
	const result = validateDeliveryReceiptSalesOrderBalance([row("3")], { [SalesOrderLineId]: 4 }, { [SalesOrderLineId]: 2 });
	assert.equal(result.isValid, false);
	assert.equal(result.message, "DR qty for ITEM-A (3) exceeds the remaining Sales Order qty (2).");
});

test("adds up several rows on the same SO line", () => {
	const result = validateDeliveryReceiptSalesOrderBalance([row("3"), row("2")], { [SalesOrderLineId]: 4 }, {});
	assert.equal(result.isValid, false);
});

test("ignores rows not linked to an SO line", () => {
	assert.deepEqual(validateDeliveryReceiptSalesOrderBalance([row("99", "")], { [SalesOrderLineId]: 4 }, {}), { isValid: true });
});

test("requires a reversal reason", () => {
	assert.equal(validateDeliveryReceiptReversalReason("   "), "Enter the reason for reversing this Delivery Receipt.");
	assert.equal(validateDeliveryReceiptReversalReason("x".repeat(501)), "Reason must be 500 characters or fewer.");
	assert.equal(validateDeliveryReceiptReversalReason(" Customer returned the goods. "), null);
});
