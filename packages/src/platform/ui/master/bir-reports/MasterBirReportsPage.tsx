"use client";

import { useId, type ReactNode } from "react";
import {
	ArrowDownWideNarrow,
	ArrowUpWideNarrow,
	BadgeCheck,
	Building2,
	CalendarDays,
	ChartNoAxesCombined,
	Download,
	FileJson2,
	FileSpreadsheet,
	FileText,
	ListFilter,
	Search,
	ShieldCheck,
	TriangleAlert,
} from "lucide-react";
import {
	Area,
	AreaChart,
	CartesianGrid,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";
import { MasterBirReportPeriodLabels } from "@gr8books/frontend/platform/constants/master/bir-reports/MasterBirReportConstants";
import { useMasterBirReportsPage } from "@gr8books/frontend/platform/hooks/master/bir-reports/useMasterBirReportsPage";
import type { MasterBirReportPeriod, MasterBirReportSort, MasterBirReportView } from "@gr8books/frontend/platform/types/master/bir-reports/MasterBirReportTypes";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

const Money = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 });

export function MasterBirReportsPage() {
	const page = useMasterBirReportsPage();
	const gradientId = useId();
	const availablePeriods = page.selectedReport.periods;

	return (
		<section className="grid gap-5">
			<ModuleHeader variant="card" titleAs="h1" eyebrow="Platform Compliance" title="BIR Reports" description="Review tax report activity, preview filing schedules, and export structured report data across branches." />

			<div className="rounded-xl border border-darknavy/10 bg-white p-4 shadow-sm md:p-5">
				<div className="mb-4 flex items-start gap-3 border-b border-darknavy/10 pb-4">
					<div className="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><FileText size={21} /></div>
					<div className="min-w-0 flex-1">
						<div className="flex flex-wrap items-center gap-2">
							<h2 className="font-semibold text-darknavy">Report builder</h2>
							<span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">Mock data</span>
						</div>
						<p className="mt-1 text-sm text-slate-500">Choose a BIR schedule and filing period, then preview the included records before export.</p>
					</div>
				</div>

				<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
					<Field label="Report">
						<select value={page.filters.reportCode} onChange={(event) => page.update("reportCode", event.target.value)} className={selectClass}>
							{page.reportDefinitions.map((report) => <option key={report.code} value={report.code}>{report.code} · {report.name}</option>)}
						</select>
					</Field>
					<Field label="Branch">
						<select value={page.filters.branch} onChange={(event) => page.update("branch", event.target.value)} className={selectClass}>
							{page.branches.map((branch) => <option key={branch}>{branch}</option>)}
						</select>
					</Field>
					<Field label="Period type">
						<select value={page.filters.period} onChange={(event) => page.changePeriod(event.target.value as MasterBirReportPeriod)} className={selectClass}>
							{availablePeriods.map((period) => <option key={period} value={period}>{MasterBirReportPeriodLabels[period]}</option>)}
						</select>
					</Field>
					<Field label="Year">
						<select value={page.filters.year} onChange={(event) => page.update("year", Number(event.target.value))} className={selectClass}>
							{[2024, 2025, 2026].map((year) => <option key={year}>{year}</option>)}
						</select>
					</Field>
					<Field label="Date from">
						<input type="date" value={page.filters.dateFrom} onChange={(event) => page.update("dateFrom", event.target.value)} className={selectClass} />
					</Field>
					<Field label="Date to">
						<input type="date" value={page.filters.dateTo} onChange={(event) => page.update("dateTo", event.target.value)} className={selectClass} />
					</Field>
					<Field label="Report view">
						<select value={page.filters.view} onChange={(event) => page.update("view", event.target.value as MasterBirReportView)} className={selectClass}>
							<option value="summary">Summary</option><option value="detailed">Detailed</option>
						</select>
					</Field>
					<div className="flex items-end">
						<button type="button" onClick={page.preview} className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-darknavy px-4 text-sm font-semibold text-white transition hover:bg-darknavy/90"><ChartNoAxesCombined size={17} /> Preview report</button>
					</div>
				</div>
				<p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500"><CalendarDays size={14} />{page.selectedReport.description}</p>
			</div>

			<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
				<MetricCard icon={FileText} label="Transactions" value={page.totals.count.toLocaleString()} helper="In selected preview" tone="blue" />
				<MetricCard icon={Building2} label="Tax base" value={Money.format(page.totals.taxBase)} helper="Reportable amount" tone="slate" />
				<MetricCard icon={BadgeCheck} label="Tax amount" value={Money.format(page.totals.taxAmount)} helper="Calculated from mock records" tone="green" />
				<MetricCard icon={TriangleAlert} label="Needs review" value={page.totals.needsReview.toLocaleString()} helper="Records flagged for review" tone="amber" />
			</div>

			<div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
				<section className="rounded-xl border border-darknavy/10 bg-white p-4 shadow-sm md:p-5">
					<div className="mb-4 flex flex-wrap items-start justify-between gap-3">
						<div><h2 className="font-semibold text-darknavy">Filing period trend</h2><p className="mt-1 text-xs text-slate-500">Monthly tax base and tax amount · {page.filters.year}</p></div>
						<div className="flex items-center gap-4 text-xs text-slate-500"><span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-emerald-500" />Tax base</span><span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-sky-500" />Tax amount</span></div>
					</div>
					<div className="h-64 w-full">
						<ResponsiveContainer width="100%" height="100%">
							<AreaChart data={page.chartData} margin={{ top: 12, right: 8, left: 2, bottom: 0 }}>
								<defs><linearGradient id={`${gradientId}-base`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity={0.25} /><stop offset="100%" stopColor="#10b981" stopOpacity={0.02} /></linearGradient><linearGradient id={`${gradientId}-tax`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.18} /><stop offset="100%" stopColor="#0ea5e9" stopOpacity={0.01} /></linearGradient></defs>
								<CartesianGrid stroke="#e8edf2" strokeDasharray="3 4" vertical={false} />
								<XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#7b8492", fontSize: 11 }} dy={8} />
								<YAxis axisLine={false} tickLine={false} tick={{ fill: "#7b8492", fontSize: 10 }} tickFormatter={(value: number) => value >= 1000 ? `₱${Math.round(value / 1000)}k` : `₱${value}`} width={54} />
								<Tooltip formatter={(value) => Money.format(Number(value))} contentStyle={{ borderRadius: 10, borderColor: "#e2e8f0", fontSize: 12 }} />
								<Area type="monotone" dataKey="taxBase" name="Tax base" stroke="#10b981" strokeWidth={2.5} fill={`url(#${gradientId}-base)`} dot={{ r: 3, fill: "#10b981", stroke: "#fff", strokeWidth: 2 }} activeDot={{ r: 5 }} />
								<Area type="monotone" dataKey="taxAmount" name="Tax amount" stroke="#0ea5e9" strokeWidth={2} fill={`url(#${gradientId}-tax)`} dot={{ r: 2, fill: "#0ea5e9", stroke: "#fff", strokeWidth: 2 }} />
							</AreaChart>
						</ResponsiveContainer>
					</div>
					<div className="mt-3 flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800"><ShieldCheck size={15} />Preview data is illustrative; validate report totals against your accounting records before filing.</div>
				</section>

				<section className="rounded-xl border border-darknavy/10 bg-white p-4 shadow-sm md:p-5">
					<div className="mb-4 flex items-center gap-2"><div className="grid size-8 place-items-center rounded-lg bg-emerald-50 text-emerald-700"><Download size={16} /></div><div><h2 className="font-semibold text-darknavy">Export preview</h2><p className="text-xs text-slate-500">{page.records.length} records · {page.filters.dateFrom} — {page.filters.dateTo}</p></div></div>
					<p className="mb-4 text-sm leading-6 text-slate-600">Export the current report, branch, date range, and sort selection. Excel includes detail and summary worksheets.</p>
					<div className="grid gap-2">
						<button type="button" onClick={page.exportExcel} className="flex h-11 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white transition hover:bg-emerald-700"><FileSpreadsheet size={17} /> Export Excel</button>
						<button type="button" onClick={page.exportJson} className="flex h-11 items-center justify-center gap-2 rounded-lg border border-darknavy/15 bg-white px-4 text-sm font-semibold text-darknavy transition hover:bg-offwhite"><FileJson2 size={17} /> Export JSON</button>
					</div>
					{page.exportMessage ? <p role="status" className="mt-3 text-center text-xs font-medium text-emerald-700">{page.exportMessage}</p> : null}
					<div className="mt-5 border-t border-darknavy/10 pt-4"><p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Included in export</p><ul className="mt-2 grid gap-2 text-sm text-slate-600"><li>• Report code, filing period, and branch</li><li>• Reference, party, tax base, and tax amount</li><li>• Review status and sample-data indicator</li></ul></div>
				</section>
			</div>

			<section className="overflow-hidden rounded-xl border border-darknavy/10 bg-white shadow-sm">
				<div className="flex flex-wrap items-center justify-between gap-3 border-b border-darknavy/10 p-4 md:px-5">
					<div><h2 className="font-semibold text-darknavy">{page.selectedReport.name}</h2><p className="mt-1 text-xs text-slate-500">{page.totals.count} transactions · {Money.format(page.totals.taxAmount)} tax amount</p></div>
					<div className="flex flex-wrap items-center gap-2">
						<label className="relative"><span className="sr-only">Search records</span><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} /><input value={page.filters.search} onChange={(event) => page.update("search", event.target.value)} placeholder="Search records" className="h-9 w-44 rounded-lg border border-darknavy/15 bg-white pl-9 pr-3 text-sm outline-none focus:border-emerald-500" /></label>
						<label className="flex h-9 items-center gap-2 rounded-lg border border-darknavy/15 px-2.5 text-xs text-slate-500"><ListFilter size={14} /><span className="sr-only">Sort records</span><select aria-label="Sort records" value={page.sort} onChange={(event) => page.setSort(event.target.value as MasterBirReportSort)} className="bg-transparent text-sm text-darknavy outline-none"><option value="chronological">Chronological</option><option value="amount-desc">Amount: high to low</option><option value="amount-asc">Amount: low to high</option></select>{page.sort === "amount-asc" ? <ArrowUpWideNarrow size={14} /> : <ArrowDownWideNarrow size={14} />}</label>
					</div>
				</div>
				<div className="overflow-x-auto">
					<table className="w-full min-w-[850px] border-collapse text-left text-sm">
						<thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500"><tr>{["Date", "Branch", "Reference", "Payee / customer", "Type", "Tax base", "Tax amount", "Status"].map((head) => <th key={head} className="px-4 py-3 font-semibold">{head}</th>)}</tr></thead>
						<tbody className="divide-y divide-darknavy/5">
							{page.records.length ? page.records.map((record) => <tr key={`${record.reference}-${record.branch}-${record.party}`} className="hover:bg-slate-50/70"><td className="whitespace-nowrap px-4 py-3 text-slate-600">{new Date(`${record.date}T00:00:00`).toLocaleDateString("en-PH", { month: "short", day: "2-digit", year: "numeric" })}</td><td className="px-4 py-3 text-slate-600">{record.branch}</td><td className="px-4 py-3 font-medium text-darknavy">{record.reference}</td><td className="px-4 py-3 text-slate-600">{record.party}</td><td className="px-4 py-3 text-slate-600">{record.transactionType}</td><td className="whitespace-nowrap px-4 py-3 text-slate-600">{Money.format(record.taxBase)}</td><td className="whitespace-nowrap px-4 py-3 font-medium text-darknavy">{Money.format(record.taxAmount)}</td><td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${record.status === "Ready" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>{record.status}</span></td></tr>) : <tr><td colSpan={8} className="px-4 py-12 text-center text-sm text-slate-500">No records match these report filters. Adjust the dates or branch and preview again.</td></tr>}
						</tbody>
					</table>
				</div>
				<div className="flex flex-wrap items-center justify-between gap-2 border-t border-darknavy/10 px-4 py-3 text-xs text-slate-500 md:px-5"><span>Showing {page.records.length} of {page.records.length} records</span><span className="flex items-center gap-1.5"><FileJson2 size={14} />Exports use the filtered preview rows</span></div>
			</section>
		</section>
	);
}

const selectClass = "h-10 w-full rounded-lg border border-darknavy/15 bg-white px-3 text-sm text-darknavy outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10";

function Field({ children, label }: { children: ReactNode; label: string }) {
	return <label className="grid gap-1.5"><span className="text-xs font-medium text-slate-600">{label}</span>{children}</label>;
}

function MetricCard({ icon: Icon, label, value, helper, tone }: { icon: typeof FileText; label: string; value: string; helper: string; tone: "blue" | "slate" | "green" | "amber" }) {
	const tones = { blue: "bg-sky-50 text-sky-700", slate: "bg-slate-100 text-slate-600", green: "bg-emerald-50 text-emerald-700", amber: "bg-amber-50 text-amber-700" };
	return <article className="rounded-xl border border-darknavy/10 bg-white p-4 shadow-sm"><div className="flex items-center justify-between"><p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p><span className={`grid size-8 place-items-center rounded-lg ${tones[tone]}`}><Icon size={16} /></span></div><p className="mt-3 text-xl font-bold text-darknavy">{value}</p><p className="mt-1 text-xs text-slate-500">{helper}</p></article>;
}
