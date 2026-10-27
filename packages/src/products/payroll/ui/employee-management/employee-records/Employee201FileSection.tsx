import type {
  Employee201Field,
  Employee201File,
  Employee201Record,
  Employee201Section,
} from "@gr8books/frontend/products/payroll/types/employee-management/employee-records/Employee201FileTypes";
import { ReadonlyField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

function displayValue(value: string | undefined, sensitive?: boolean) {
  if (!value) return "Not provided";
  if (!sensitive) return value;
  if (value.startsWith("••••")) return value;
  return `•••• ${value.slice(-4)}`;
}

function FileField({ field, record }: { field: Employee201Field; record: Employee201Record }) {
  const value = record.values[field.key];
  return (
    <ReadonlyField className="min-w-0" label={field.label}>
      <span className={`break-words ${value ? "" : "text-darknavy/40"}`}>{displayValue(value, field.sensitive)}</span>
    </ReadonlyField>
  );
}

export function Employee201FileRecordCard({
  record,
  fields,
  showPeriod = true,
}: {
  record: Employee201Record;
  fields: Employee201Field[];
  showPeriod?: boolean;
}) {
  const isCurrent = !record.effectiveTo;
  return (
    <article className="rounded-lg border border-darknavy/10 bg-offwhite/35 p-4">
      {showPeriod ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-darknavy/10 pb-3">
          <p className="text-xs font-medium text-darknavy/60">
            {record.effectiveFrom ? `Effective ${record.effectiveFrom}` : "Record"}
            {record.effectiveTo ? ` – ${record.effectiveTo}` : ""}
          </p>
          {record.effectiveFrom ? (
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${isCurrent ? "bg-skyblue/15 text-darknavy" : "bg-darknavy/8 text-darknavy/60"}`}
            >
              {isCurrent ? "Current" : "Prior version"}
            </span>
          ) : null}
        </div>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {fields.map((field) => (
          <FileField key={field.key} field={field} record={record} />
        ))}
      </div>
    </article>
  );
}

export function Employee201FileSection({ file, section }: { file: Employee201File; section: Employee201Section }) {
  const rows = file.records[section.id];
  const notApplicable = file.notApplicable.includes(section.id);
  return (
    <section className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm sm:p-5" aria-labelledby={`employee-201-${section.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id={`employee-201-${section.id}`} className="text-sm font-bold text-darknavy">
            {section.title}
          </h3>
          <p className="mt-1 text-sm text-darknavy/55">{section.description}</p>
        </div>
        <span className="rounded bg-darknavy/5 px-2 py-1 text-xs font-semibold text-darknavy/55">
          {notApplicable ? "Not applicable" : `${rows.length} ${rows.length === 1 ? "record" : "records"}`}
        </span>
      </div>
      <div className="mt-5 grid gap-3">
        {rows.length ? (
          rows.map((row) => <Employee201FileRecordCard key={row.id} record={row} fields={section.fields} />)
        ) : (
          <p className="rounded-md border border-dashed border-darknavy/15 bg-offwhite/35 px-4 py-5 text-sm text-darknavy/55">
            {notApplicable ? "Marked not applicable in this fictitious file." : "No record in this fictitious file."}
          </p>
        )}
      </div>
    </section>
  );
}
