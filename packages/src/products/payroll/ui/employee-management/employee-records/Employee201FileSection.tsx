import type {
  Employee201Field,
  Employee201File,
  Employee201Record,
  Employee201Section,
} from "@gr8books/frontend/products/payroll/types/employee-management/employee-records/Employee201FileTypes";
import { useState } from "react";
import {
  Employee201VersionedSections,
  getEmployee201RecordPeriod,
  isEmployee201RecordEffective,
} from "@gr8books/frontend/products/payroll/data/employee-management/employee-records/Employee201FileViewData";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

function displayValue(value: string | undefined, sensitive?: boolean) {
  if (!value) return "Not provided";
  if (!sensitive) return value;
  if (value.startsWith("••••")) return value;
  return value.length <= 4 ? "••••" : `•••• ${value.slice(-4)}`;
}

function FileField({ field, record }: { field: Employee201Field; record: Employee201Record }) {
  const value = record.values[field.key];
  return (
    <div className="min-w-0 border-b border-darknavy/10 pb-2.5">
      <dt className="mb-0.5 text-xs font-semibold text-darknavy/60">{field.label}</dt>
      <dd className="break-words text-sm font-medium text-darknavy">
        <span className={value ? "" : "text-darknavy/40"}>{displayValue(value, field.sensitive)}</span>
      </dd>
    </div>
  );
}

export function Employee201FileRecordCard({
  record,
  fields,
  showPeriod = true,
  period,
}: {
  record: Employee201Record;
  fields: Employee201Field[];
  showPeriod?: boolean;
  period?: "current" | "prior" | "future";
}) {
  const applicableFields = fields.filter((field) => {
    if (record.values.event === "Reactivation" && field.key === "type") return false;
    if (
      record.effectiveFrom &&
      ["salaryEffectivityDate", "scheduleValidFrom", "date"].includes(field.key) &&
      record.values[field.key] === record.effectiveFrom
    )
      return false;
    return true;
  });
  const populatedFields = applicableFields.filter((field) => {
    const value = record.values[field.key]?.trim();
    if (!value) return false;
    if (["picture", "signature"].includes(field.key) && value === "Not uploaded (mock)") return false;
    return true;
  });
  const unrecordedFields = applicableFields.filter((field) => !populatedFields.includes(field));

  return (
    <article className="rounded border border-slate-200/90 bg-slate-50/40 p-4">
      {showPeriod ? (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-darknavy/10 pb-2">
          <p className="text-xs font-semibold text-darknavy/70">
            {record.effectiveFrom ? `Effective ${record.effectiveFrom}` : "Record"}
            {record.effectiveTo ? ` – ${record.effectiveTo}` : ""}
          </p>
          {period ? (
            <span
              className={`rounded px-2 py-0.5 text-xs font-semibold ${
                period === "current" ? "bg-skyblue/15 text-darknavy" : "bg-darknavy/5 text-darknavy/60"
              }`}
            >
              {period === "current" ? "Effective" : period === "future" ? "Upcoming" : "Prior version"}
            </span>
          ) : null}
        </div>
      ) : null}
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
        {populatedFields.map((field) => (
          <FileField key={field.key} field={field} record={record} />
        ))}
      </dl>
      {unrecordedFields.length ? (
        <details className="mt-3 rounded border border-darknavy/10 bg-white">
          <summary className="cursor-pointer px-3 py-1.5 text-xs font-semibold text-darknavy/60 hover:bg-offwhite focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35">
            {unrecordedFields.length} unrecorded {unrecordedFields.length === 1 ? "field" : "fields"}
          </summary>
          <dl className="grid gap-x-6 gap-y-3 border-t border-darknavy/10 p-3 sm:grid-cols-2 xl:grid-cols-3">
            {unrecordedFields.map((field) => (
              <FileField key={field.key} field={field} record={record} />
            ))}
          </dl>
        </details>
      ) : null}
    </article>
  );
}

function Employee201RecordCollection({
  records,
  fields,
  asOfDate,
  versioned,
}: {
  records: Employee201Record[];
  fields: Employee201Field[];
  asOfDate: string;
  versioned: boolean;
}) {
  const [selectedRowId, setSelectedRowId] = useState(records[0]?.id ?? "");

  if (records.length === 1) {
    const record = records[0];
    return (
      <Employee201FileRecordCard
        record={record}
        fields={fields}
        period={versioned ? getEmployee201RecordPeriod(record, asOfDate) : undefined}
      />
    );
  }

  const selected = records.find((record) => record.id === selectedRowId) ?? records[0];
  const previewFields = fields.filter((field) => !field.sensitive).slice(0, 2);

  return (
    <div className="grid gap-3">
      <div className="overflow-x-auto rounded border border-darknavy/10">
        <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
          <thead className="module-table-header bg-slate-50 text-xs font-bold text-darknavy/80">
            <tr className="border-b border-darknavy/10">
              {previewFields.map((field) => (
                <th key={field.key} scope="col" className="px-4 py-2.5 font-bold first:pl-5">
                  {field.label}
                </th>
              ))}
              <th scope="col" className="px-4 py-2.5 font-bold">
                Effective period
              </th>
              <th scope="col" className="px-4 py-2.5 text-right font-bold last:pr-5">
                Details
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-darknavy/10 bg-white">
            {records.map((record) => (
              <tr key={record.id} className={selected.id === record.id ? "bg-skyblue/10" : "hover:bg-slate-50/70"}>
                {previewFields.map((field) => (
                  <td
                    key={field.key}
                    className="max-w-48 truncate px-4 py-2 text-sm text-darknavy first:pl-5"
                    title={record.values[field.key] || undefined}
                  >
                    {record.values[field.key] || "Not provided"}
                  </td>
                ))}
                <td className="px-4 py-2 text-sm text-darknavy/70">
                  {record.effectiveFrom
                    ? `${record.effectiveFrom}${record.effectiveTo ? ` – ${record.effectiveTo}` : " onward"}`
                    : "Not dated"}
                </td>
                <td className="px-4 py-2 text-right last:pr-5">
                  <button
                    type="button"
                    onClick={() => setSelectedRowId(record.id)}
                    aria-current={selected.id === record.id ? "true" : undefined}
                    className="rounded border border-darknavy/15 px-2.5 py-1 text-xs font-semibold text-darknavy hover:bg-skyblue/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
                  >
                    {selected.id === record.id ? "Selected" : "View"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Employee201FileRecordCard
        record={selected}
        fields={fields}
        period={versioned ? getEmployee201RecordPeriod(selected, asOfDate) : undefined}
      />
    </div>
  );
}

export function Employee201FileSection({
  file,
  section,
  asOfDate,
  hideHeader = false,
  number,
}: {
  file: Employee201File;
  section: Employee201Section;
  asOfDate: string;
  hideHeader?: boolean;
  number?: number | string;
}) {
  const rows = file.records[section.id];
  const notApplicable = file.notApplicable.includes(section.id);
  const isVersioned = Employee201VersionedSections.has(section.id);
  const currentRows = isVersioned ? rows.filter((row) => isEmployee201RecordEffective(row, asOfDate)) : rows;
  const historyRows = isVersioned ? rows.filter((row) => !isEmployee201RecordEffective(row, asOfDate)) : [];

  const content = (
    <div className="grid gap-3">
      {currentRows.length ? (
        <Employee201RecordCollection records={currentRows} fields={section.fields} asOfDate={asOfDate} versioned={isVersioned} />
      ) : (
        <p className="rounded border border-dashed border-darknavy/20 bg-slate-50/50 px-4 py-5 text-center text-sm text-darknavy/55">
          {notApplicable
            ? "Marked not applicable in this file."
            : isVersioned && historyRows.length
              ? `No effective record on ${asOfDate}. Review the history below.`
              : "No record in this file."}
        </p>
      )}
      {historyRows.length ? (
        <details className="rounded border border-darknavy/10 bg-white">
          <summary className="cursor-pointer px-4 py-2.5 text-xs font-bold text-darknavy hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35">
            Prior & upcoming versions ({historyRows.length})
          </summary>
          <div className="grid gap-3 border-t border-darknavy/10 p-3">
            <Employee201RecordCollection records={historyRows} fields={section.fields} asOfDate={asOfDate} versioned={isVersioned} />
          </div>
        </details>
      ) : null}
    </div>
  );

  if (hideHeader) {
    return content;
  }

  return (
    <TransactionSection
      number={number}
      title={section.title}
      collapsible
      actions={
        <span className="rounded bg-darknavy/5 px-2 py-0.5 text-xs font-semibold text-darknavy/65">
          {notApplicable ? "Not applicable" : `${rows.length} ${rows.length === 1 ? "record" : "records"}`}
        </span>
      }
    >
      <div className="mb-3 text-xs text-darknavy/55">{section.description}</div>
      {content}
    </TransactionSection>
  );
}
