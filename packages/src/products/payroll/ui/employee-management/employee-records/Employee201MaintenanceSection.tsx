import { useState } from "react";
import { Plus } from "lucide-react";
import { Employee201HistoryOnlySections, Employee201VersionedSections } from "@gr8books/frontend/products/payroll/data/employee-management/employee-records/Employee201FileViewData";
import type { Employee201File, Employee201Section, Employee201SectionId } from "@gr8books/frontend/products/payroll/types/employee-management/employee-records/Employee201FileTypes";
import type { PayrollSetupValues } from "@gr8books/frontend/products/payroll/types/payroll-setup/PayrollSetupTypes";
import { PayrollCompactFormField } from "@gr8books/frontend/products/payroll/ui/PayrollCompactFormField";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { Employee201FileSection } from "./Employee201FileSection";
import { Employee201MaintenanceFields } from "./Employee201MaintenanceFields";

export function Employee201MaintenanceSection({ file, section, setup, onAdd, onCorrect }: {
  file: Employee201File;
  section: Employee201Section;
  setup: PayrollSetupValues;
  onAdd: (sectionId: Employee201SectionId, values: Record<string, string>, date: string) => string | null;
  onCorrect: (sectionId: Employee201SectionId, recordId: string, values: Record<string, string>) => string | null;
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [effectiveFrom, setEffectiveFrom] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const isVersioned = Employee201VersionedSections.has(section.id);
  const canCorrect = !Employee201HistoryOnlySections.has(section.id);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextError = editingId
      ? onCorrect(section.id, editingId, values)
      : onAdd(section.id, values, section.id === "lifecycle" ? values.date ?? "" : effectiveFrom);
    if (nextError) {
      setError(nextError);
      return;
    }
    setValues({});
    setEffectiveFrom("");
    setError("");
    setEditingId(null);
    setIsAdding(false);
  }

  return (
    <div className="grid gap-3">
      {file.records[section.id].length ? (
        <Employee201FileSection file={file} section={section} asOfDate={new Date().toISOString().slice(0, 10)} />
      ) : (
        <div className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm sm:p-5">
          <h3 className="text-sm font-bold text-darknavy">{section.title}</h3>
          <p className="mt-1 text-sm text-darknavy/55">{section.description}</p>
          <p className="mt-3 text-sm text-darknavy/45">No records in this mock file yet.</p>
        </div>
      )}
      {canCorrect && file.records[section.id].length && !isAdding ? (
        <div className="flex flex-wrap items-center gap-2 text-xs text-darknavy/60">
          <span>Correct an existing mock record:</span>
          {file.records[section.id].map((row, index) => (
            <button key={row.id} type="button" onClick={() => {
              setEditingId(row.id);
              setValues({ ...row.values });
              setError("");
              setIsAdding(true);
            }} className="rounded-md border border-darknavy/10 bg-white px-2 py-1 font-semibold text-darknavy hover:bg-offwhite focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35">
              Record {index + 1}
            </button>
          ))}
        </div>
      ) : null}
      {!isAdding ? (
        <button type="button" onClick={() => { setEditingId(null); setValues({}); setEffectiveFrom(""); setIsAdding(true); }} className={`${moduleHeaderActionClassNames.secondary} justify-self-start`}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          {isVersioned ? "Add new version" : `Add ${section.title.toLowerCase()} record`}
        </button>
      ) : (
        <form onSubmit={submit} className="grid gap-5 rounded-lg border border-skyblue/25 bg-white p-4 shadow-sm sm:p-5">
          <div>
            <h4 className="text-sm font-bold text-darknavy">{editingId ? "Correct mock record" : isVersioned ? "New effective-dated version" : `New ${section.title.toLowerCase()} record`}</h4>
            <p className="mt-1 text-sm text-darknavy/55">{editingId ? "This replaces the selected mock value; a backend audit trail is not connected." : "Existing dated records remain visible in the 201 file history."}</p>
          </div>
          <Employee201MaintenanceFields sectionId={section.id}
            fields={section.fields.filter((field) => !isVersioned || !["salaryEffectivityDate", "scheduleValidFrom"].includes(field.key))}
            values={values}
            setup={setup}
            beforeFields={isVersioned ? (
              <PayrollCompactFormField label="Effective From" htmlFor={`employee-201-effective-${section.id}`} required>
                <input id={`employee-201-effective-${section.id}`} type="date" value={effectiveFrom}
                  onChange={(event) => { setEffectiveFrom(event.target.value); setError(""); }} />
              </PayrollCompactFormField>
            ) : undefined}
            onChange={(key, value) => {
              setValues((current) => ({
                ...current,
                [key]: value,
                ...(section.id === "lifecycle" && key === "event" && value === "Reactivation" ? { type: "" } : {}),
                ...(section.id === "payments" && key === "paymentMode" && !["Bank Transfer", "ATM"].includes(value)
                  ? { bank: "", accountNumber: "", accountName: "" } : {}),
                ...(section.id === "contacts" && key === "kind" && value !== "Emergency"
                  ? { personToNotify: "", relationship: "" } : {}),
                ...(section.id === "ledgers" && key === "kind" && value !== current.kind
                  ? { ledgerType: "" } : {}),
              }));
              setError("");
            }} />
          {error ? <p role="alert" className="text-sm font-medium text-coralpink">{error}</p> : null}
          <div className="flex flex-wrap gap-2">
            <button type="submit" className={moduleHeaderActionClassNames.primary}>{editingId ? "Apply correction" : "Add to draft"}</button>
            <button type="button" onClick={() => { setIsAdding(false); setEditingId(null); setValues({}); setError(""); }} className={moduleHeaderActionClassNames.secondary}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}
