import { useState } from "react";
import { Plus } from "lucide-react";
import {
  Employee201HistoryOnlySections,
  Employee201VersionedSections,
} from "@gr8books/frontend/products/payroll/data/employee-management/employee-records/Employee201FileViewData";
import type {
  Employee201File,
  Employee201Section,
  Employee201SectionId,
} from "@gr8books/frontend/products/payroll/types/employee-management/employee-records/Employee201FileTypes";
import type { PayrollSetupValues } from "@gr8books/frontend/products/payroll/types/payroll-setup/PayrollSetupTypes";
import { PayrollCompactFormField, PayrollFieldClassName } from "@gr8books/frontend/products/payroll/ui/PayrollCompactFormField";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { TransactionDateInput } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { Employee201FileSection } from "./Employee201FileSection";
import { Employee201MaintenanceFields } from "./Employee201MaintenanceFields";

export function Employee201MaintenanceSection({
  file,
  section,
  setup,
  onAdd,
  onCorrect,
  sectionNumber,
}: {
  file: Employee201File;
  section: Employee201Section;
  setup: PayrollSetupValues;
  onAdd: (sectionId: Employee201SectionId, values: Record<string, string>, date: string) => string | null;
  onCorrect: (sectionId: Employee201SectionId, recordId: string, values: Record<string, string>) => string | null;
  sectionNumber?: number | string;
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
      : onAdd(section.id, values, section.id === "lifecycle" ? (values.date ?? "") : effectiveFrom);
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

  const hasRecords = file.records[section.id].length > 0;

  return (
    <TransactionSection
      number={sectionNumber}
      title={section.title}
      collapsible
      actions={
        !isAdding ? (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setValues({});
              setEffectiveFrom("");
              setError("");
              setIsAdding(true);
            }}
            className={moduleHeaderActionClassNames.secondary}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {isVersioned ? "Add version" : `Add record`}
          </button>
        ) : null
      }
    >
      <div className="grid gap-3">
        {hasRecords ? (
          <Employee201FileSection file={file} section={section} asOfDate={new Date().toISOString().slice(0, 10)} hideHeader />
        ) : !isAdding ? (
          <div className="py-2 text-sm text-darknavy/55">
            <p>{section.description}</p>
            <p className="mt-1 text-xs text-darknavy/40">No records in this mock file yet.</p>
          </div>
        ) : null}

        {canCorrect && hasRecords && !isAdding ? (
          <div className="flex flex-wrap items-center gap-2 border-t border-darknavy/10 pt-2 text-xs text-darknavy/60">
            <span>Correct an existing record:</span>
            {file.records[section.id].map((row, index) => (
              <button
                key={row.id}
                type="button"
                onClick={() => {
                  setEditingId(row.id);
                  setValues({ ...row.values });
                  setError("");
                  setIsAdding(true);
                }}
                className="rounded border border-darknavy/20 bg-white px-2 py-1 font-semibold text-darknavy hover:bg-offwhite focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
              >
                Record {index + 1}
              </button>
            ))}
          </div>
        ) : null}

        {isAdding ? (
          <form onSubmit={submit} className="grid gap-4 rounded border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-darknavy/10 pb-2">
              <div>
                <h4 className="text-sm font-bold text-darknavy">
                  {editingId
                    ? "Correct mock record"
                    : isVersioned
                      ? "New effective-dated version"
                      : `New ${section.title.toLowerCase()} record`}
                </h4>
                <p className="text-xs text-darknavy/55">
                  {editingId
                    ? "This replaces the selected mock value in this browser session."
                    : "Existing dated records remain visible in the 201 file history."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setEditingId(null);
                  setError("");
                }}
                className="text-xs font-semibold text-darknavy/60 hover:text-darknavy"
              >
                Cancel
              </button>
            </div>

            <div className="transaction-compact-fields transaction-square-compact-fields grid min-w-0 gap-2.5 sm:grid-cols-2">
              {isVersioned ? (
                <PayrollCompactFormField label="Effective From" htmlFor={`employee-201-effective-${section.id}`} required>
                  <TransactionDateInput
                    id={`employee-201-effective-${section.id}`}
                    label="Effective From"
                    value={effectiveFrom}
                    onChange={(val) => {
                      setEffectiveFrom(val);
                      setError("");
                    }}
                    className={PayrollFieldClassName}
                  />
                </PayrollCompactFormField>
              ) : null}
              <Employee201MaintenanceFields
                sectionId={section.id}
                fields={section.fields.filter(
                  (field) => !isVersioned || !["salaryEffectivityDate", "scheduleValidFrom"].includes(field.key),
                )}
                values={values}
                setup={setup}
                className="contents"
                onChange={(key, value) => {
                  setValues((current) => ({
                    ...current,
                    [key]: value,
                    ...(section.id === "lifecycle" && key === "event" && value === "Reactivation" ? { type: "" } : {}),
                    ...(section.id === "payments" && key === "paymentMode" && !["Bank Transfer", "ATM"].includes(value)
                      ? { bank: "", accountNumber: "", accountName: "" }
                      : {}),
                    ...(section.id === "contacts" && key === "kind" && value !== "Emergency"
                      ? { personToNotify: "", relationship: "" }
                      : {}),
                    ...(section.id === "ledgers" && key === "kind" && value !== current.kind ? { ledgerType: "" } : {}),
                  }));
                  setError("");
                }}
              />
            </div>

            {error ? (
              <p role="alert" className="text-xs font-semibold text-coralpink">
                {error}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-darknavy/10 pt-3">
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setEditingId(null);
                  setValues({});
                  setError("");
                }}
                className={moduleHeaderActionClassNames.secondary}
              >
                Cancel
              </button>
              <button type="submit" className={moduleHeaderActionClassNames.primary}>
                {editingId ? "Apply correction" : "Add to draft"}
              </button>
            </div>
          </form>
        ) : null}
      </div>
    </TransactionSection>
  );
}
