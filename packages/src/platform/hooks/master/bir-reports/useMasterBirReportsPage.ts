"use client";

import { useMemo, useState } from "react";
import ExcelJS from "exceljs";
import {
	MasterBirReportBranches,
	MasterBirReportDefinitions,
} from "@gr8books/frontend/platform/constants/master/bir-reports/MasterBirReportConstants";
import { getMasterBirPeriodDates, MasterBirReportRows } from "@gr8books/frontend/platform/data/master/bir-reports/MasterBirReportData";
import type {
	MasterBirReportFilters,
	MasterBirReportPeriod,
	MasterBirReportSort,
	MasterBirReportView,
} from "@gr8books/frontend/platform/types/master/bir-reports/MasterBirReportTypes";

const InitialFilters: MasterBirReportFilters = {
	branch: "All branches",
	dateFrom: "2026-09-01",
	dateTo: "2026-09-30",
	period: "monthly",
	reportCode: "SLS",
	search: "",
	view: "summary",
	year: 2026,
};

export function useMasterBirReportsPage() {
	const [filters, setFilters] = useState(InitialFilters);
	const [sort, setSort] = useState<MasterBirReportSort>("chronological");
	const [exportMessage, setExportMessage] = useState("");
	const selectedReport = MasterBirReportDefinitions.find((item) => item.code === filters.reportCode) ?? MasterBirReportDefinitions[0];

	const records = useMemo(() => {
		const kind = selectedReport.code === "SLS" ? "Sales" : selectedReport.code === "SLP" ? "Purchase" : "Withholding";
		const filtered = MasterBirReportRows.filter((row) => {
			const search = filters.search.trim().toLocaleLowerCase();
			return row.transactionType === kind && row.date >= filters.dateFrom && row.date <= filters.dateTo &&
				(filters.branch === "All branches" || row.branch === filters.branch) &&
				(!search || [row.reference, row.party, row.branch].some((value) => value.toLocaleLowerCase().includes(search)));
		});
		const sorted = filtered.sort((a, b) => {
			if (sort === "amount-desc") return b.taxBase - a.taxBase;
			if (sort === "amount-asc") return a.taxBase - b.taxBase;
			return a.date.localeCompare(b.date);
		});
		if (filters.view === "detailed") return sorted;
		const summaries = new Map<string, (typeof sorted)[number]>();
		for (const record of sorted) {
			const key = `${record.branch}:${record.party}`;
			const existing = summaries.get(key);
			if (existing) {
				existing.taxBase += record.taxBase;
				existing.taxAmount += record.taxAmount;
				if (record.status === "For review") existing.status = "For review";
			} else {
				summaries.set(key, { ...record, reference: "SUMMARY", status: record.status });
			}
		}
		return [...summaries.values()];
	}, [filters, selectedReport.code, sort]);

	const chartData = useMemo(() => {
		const months = Array.from({ length: 12 }, (_, index) => ({
			month: new Date(filters.year, index, 1).toLocaleDateString("en", { month: "short" }),
			period: `${filters.year}-${String(index + 1).padStart(2, "0")}`,
			taxBase: 0,
			taxAmount: 0,
			count: 0,
		}));
		const kind = selectedReport.code === "SLS" ? "Sales" : selectedReport.code === "SLP" ? "Purchase" : "Withholding";
		MasterBirReportRows.filter((row) => row.transactionType === kind && row.date.startsWith(String(filters.year)) &&
			(filters.branch === "All branches" || row.branch === filters.branch)).forEach((row) => {
			const item = months[Number(row.date.slice(5, 7)) - 1];
			if (item) { item.taxBase += row.taxBase; item.taxAmount += row.taxAmount; item.count += 1; }
		});
		return months;
	}, [filters.branch, filters.year, selectedReport.code]);

	const totals = useMemo(() => ({
		count: records.length,
		taxBase: records.reduce((total, record) => total + record.taxBase, 0),
		taxAmount: records.reduce((total, record) => total + record.taxAmount, 0),
		needsReview: records.filter((record) => record.status === "For review").length,
	}), [records]);

	function update<K extends keyof MasterBirReportFilters>(key: K, value: MasterBirReportFilters[K]) {
		if (key === "reportCode") {
			const report = MasterBirReportDefinitions.find((item) => item.code === value);
			const period = report?.periods.includes(filters.period) ? filters.period : report?.periods[0] ?? filters.period;
			setFilters((current) => ({
				...current,
				reportCode: value as string,
				period,
				...(period === current.period ? {} : getMasterBirPeriodDates(current.year, period, 9, 3)),
			}));
			setExportMessage("");
			return;
		}
		setFilters((current) => key === "year" ? {
			...current,
			year: value as number,
			dateFrom: `${value}-${current.dateFrom.slice(5)}`,
			dateTo: `${value}-${current.dateTo.slice(5)}`,
		} : ({ ...current, [key]: value }));
		setExportMessage("");
	}

	function changePeriod(period: MasterBirReportPeriod) {
		const startMonth = period === "annual" ? 0 : period === "quarterly" ? 6 : 8;
		const endMonth = period === "annual" ? 11 : period === "quarterly" ? startMonth + 2 : startMonth;
		setFilters((current) => ({
			...current,
			period,
			dateFrom: `${current.year}-${String(startMonth + 1).padStart(2, "0")}-01`,
			dateTo: `${current.year}-${String(endMonth + 1).padStart(2, "0")}-${new Date(current.year, endMonth + 1, 0).getDate()}`,
		}));
		setExportMessage("");
	}

	function preview() {
		setExportMessage("Preview updated with the selected filters");
	}

	function download(content: BlobPart, mime: string, filename: string) {
		const url = URL.createObjectURL(new Blob([content], { type: mime }));
		const anchor = document.createElement("a");
		anchor.href = url;
		anchor.download = filename;
		anchor.click();
		URL.revokeObjectURL(url);
	}

	function exportJson() {
		const payload = {
			metadata: {
				company: "Gr8Books Demo Inc.", branch: filters.branch, dateFrom: filters.dateFrom,
				dateTo: filters.dateTo, generatedAt: new Date().toISOString(), period: filters.period,
				reportCode: selectedReport.code, reportName: selectedReport.name, sampleData: true,
			},
			totals,
			records,
		};
		download(JSON.stringify(payload, null, 2), "application/json;charset=utf-8", `${selectedReport.code}_${filters.year}_${filters.period}.json`);
		setExportMessage("JSON file downloaded");
	}

	async function exportExcel() {
		const workbook = new ExcelJS.Workbook();
		workbook.creator = "Gr8Books Neo";
		workbook.subject = `${selectedReport.name} · sample report`;
		const sheet = workbook.addWorksheet(selectedReport.code);
		sheet.columns = [
			{ header: "Date", key: "date", width: 14 }, { header: "Branch", key: "branch", width: 16 },
			{ header: "Reference", key: "reference", width: 20 }, { header: "Payee / Customer", key: "party", width: 30 },
			{ header: "Type", key: "transactionType", width: 16 }, { header: "Tax Base (PHP)", key: "taxBase", width: 18 },
			{ header: "Tax Amount (PHP)", key: "taxAmount", width: 18 }, { header: "Status", key: "status", width: 16 },
		];
		sheet.addRows(records);
		sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
		sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF147D64" } };
		for (const row of sheet.getRows(2, records.length) ?? []) {
			row.getCell(6).numFmt = '₱#,##0.00';
			row.getCell(7).numFmt = '₱#,##0.00';
		}
		const summary = workbook.addWorksheet("Summary");
		summary.addRows([
			["BIR REPORT", selectedReport.name], ["Report code", selectedReport.code],
			["Period", `${filters.dateFrom} to ${filters.dateTo}`], ["Branch", filters.branch],
			["Sample data", "Yes — synthetic prototype records"], [],
			["Transactions", totals.count], ["Tax base (PHP)", totals.taxBase], ["Tax amount (PHP)", totals.taxAmount],
		]);
		summary.getColumn(1).width = 24;
		summary.getColumn(2).width = 48;
		summary.getCell("A1").font = { bold: true, color: { argb: "FF147D64" } };
		const buffer = await workbook.xlsx.writeBuffer();
		download(buffer, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", `${selectedReport.code}_${filters.year}_${filters.period}.xlsx`);
		setExportMessage("Excel workbook downloaded");
	}

	return {
		branches: MasterBirReportBranches,
		chartData,
		changePeriod,
		exportExcel,
		exportJson,
		exportMessage,
		filters,
		preview,
		records,
		reportDefinitions: MasterBirReportDefinitions,
		selectedReport,
		setSort,
		sort,
		totals,
		update,
	};
}
