import type { Table } from "@tanstack/react-table";

export type PriceListStatus = "Active" | "Inactive";

export type PriceListRecord = {
	id: string;
	code: string;
	name: string;
	customerGroup: string;
	currencyCode: string;
	status: PriceListStatus;
	createdBy?: string;
	createdAt?: string;
	updatedBy?: string;
	updatedAt?: string;
};

export type PriceListFormValues = Omit<PriceListRecord, "id" | "createdBy" | "createdAt" | "updatedBy" | "updatedAt">;

export type PriceListDrawerMode = "add" | "edit" | "view";

export type PriceListDrawerState = {
	mode: PriceListDrawerMode;
	record?: PriceListRecord;
} | null;

export type PriceListsTableProps = {
	table: Table<PriceListRecord>;
	onEdit: (record: PriceListRecord) => void;
	onToggleStatus: (record: PriceListRecord) => void;
	onView: (record: PriceListRecord) => void;
};
