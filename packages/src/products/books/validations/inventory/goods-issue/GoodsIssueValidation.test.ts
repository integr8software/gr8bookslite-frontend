import assert from "node:assert/strict";
import test from "node:test";
import {
	createBlankGoodsIssueLineEntry,
	createGoodsIssueFormValues,
} from "@gr8books/frontend/products/books/data/inventory/goods-issue/GoodsIssueData";
import { validateGoodsIssueForm } from "@gr8books/frontend/products/books/validations/inventory/goods-issue/GoodsIssueValidation";

const salesDocumentNumbers = ["DR-0001", "SO-0007"];

test("blocks a Delivery Receipt number used as the Goods Issue reference", () => {
	const values = { ...createGoodsIssueFormValues(), mrNo: " dr-0001 " };
	const result = validateGoodsIssueForm(values, salesDocumentNumbers);
	assert.equal(result.isValid, false);
	assert.match(result.message ?? "", /^dr-0001 is a Sales Order\/Delivery Receipt\./);
});

test("blocks a Sales Order number on a Goods Issue line", () => {
	const values = {
		...createGoodsIssueFormValues(),
		lineEntries: [{ ...createBlankGoodsIssueLineEntry(), referenceNo: "SO-0007" }],
	};
	assert.equal(validateGoodsIssueForm(values, salesDocumentNumbers).isValid, false);
});

test("does not block unrelated material request references", () => {
	const values = { ...createGoodsIssueFormValues(), mrNo: "MR-2026-0031" };
	const result = validateGoodsIssueForm(values, salesDocumentNumbers);
	assert.doesNotMatch(result.message ?? "", /Sales Order\/Delivery Receipt/);
});
