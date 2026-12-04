import assert from "node:assert/strict";
import test from "node:test";
import {
	validateDeliveryReceiptNewestSalesOrderPartial,
	validateDeliveryReceiptReversalReason,
	validateDeliveryReceiptSalesOrderBalance,
} from "@gr8books/frontend/products/books/validations/inventory/delivery-receipt/DeliveryReceiptValidation";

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

// Multi-SO DR: only the newest Sales Order on the DR may stay partial.
const olderOrder = { transNo: "SO-0001", items: [{ id: "so1-line", itemCode: "ITEM-A", quantity: 4 }] };
const newerOrder = { transNo: "SO-0002", items: [{ id: "so2-line", itemCode: "ITEM-A", quantity: 5 }] };

test("allows the newest SO on a multi-SO DR to be partial", () => {
	const result = validateDeliveryReceiptNewestSalesOrderPartial(
		[{ quantity: "4", sourceSalesOrderEntryId: "so1-line" }, { quantity: "2", sourceSalesOrderEntryId: "so2-line" }],
		[olderOrder, newerOrder],
		{},
	);
	assert.deepEqual(result, { isValid: true });
});

test("blocks a partial older SO on a multi-SO DR", () => {
	const result = validateDeliveryReceiptNewestSalesOrderPartial(
		[{ quantity: "3", sourceSalesOrderEntryId: "so1-line" }, { quantity: "5", sourceSalesOrderEntryId: "so2-line" }],
		[olderOrder, newerOrder],
		{},
	);
	assert.equal(result.isValid, false);
	assert.match(result.message ?? "", /older Sales Order SO-0001.*\(SO-0002\) can be partial/);
});

test("counts earlier DRs toward completing the older SO", () => {
	const result = validateDeliveryReceiptNewestSalesOrderPartial(
		[{ quantity: "3", sourceSalesOrderEntryId: "so1-line" }, { quantity: "1", sourceSalesOrderEntryId: "so2-line" }],
		[olderOrder, newerOrder],
		{ "so1-line": 1 },
	);
	assert.deepEqual(result, { isValid: true });
});
