import type { AlphanumericTaxCode } from "@/app/src/types/shared/tax/AlphanumericTaxCodeTypes";
import type { useJournalVoucherFormPage } from "@/app/src/hooks/modules/general-journal/journal-voucher/useJournalVoucherFormPage";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";

const fieldClassName = "app-data-entry-field h-11 min-w-0 w-full rounded-lg border border-darknavy/10 bg-white px-3 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/45 focus:bg-white focus:ring-4 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-white disabled:text-darknavy disabled:opacity-60";

type JournalVoucherJournalDetailsTableProps = {
  page: ReturnType<typeof useJournalVoucherFormPage>;
  vatTypeOptions: AlphanumericTaxCode[];
  atcOptions: AlphanumericTaxCode[];
};

export function JournalVoucherJournalDetailsTable({ page, vatTypeOptions, atcOptions }: JournalVoucherJournalDetailsTableProps) {
  return (
    <ModuleSection number={3} title="Journal Details" flush collapsible>
          <div className="transaction-compact-fields min-w-0 overflow-x-auto p-4 sm:p-5">
            {page.values.sourceDetails.length === 0 ? (
              <p className="py-5 text-sm text-darknavy/60">Use Copy From to add Cash Voucher or Disbursement Voucher details.</p>
            ) : (
              <table className="w-full min-w-[2200px] text-left text-sm">
                <thead className="border-b border-darknavy/10 text-darknavy/60">
                  <tr>
                    <th className="w-56 p-2">Default Account Type</th>
                    <th className="p-2">Particulars</th>
                    <th className="w-36 p-2">Gross Amount</th>
                    <th className="w-56 p-2">Party Name</th>
                    <th className="w-48 p-2">VAT Type</th>
                    <th className="w-28 p-2">VAT %</th>
                    <th className="w-36 p-2">Net of VAT</th>
                    <th className="w-36 p-2">VAT Amount</th>
                    <th className="w-48 p-2">ATC</th>
                    <th className="w-28 p-2">ATC %</th>
                    <th className="w-36 p-2">ATC Amount</th>
                    <th className="w-40 p-2">Net Payable Amount</th>
                    <th className="w-56 p-2">Responsibility Center</th>
                    <th className="w-40 p-2">Reference No.</th>
                  </tr>
                </thead>
                <tbody>
                  {page.values.sourceDetails.map((detail, index) => (
                    <tr key={`${detail.source}-${detail.voucherNo}-${index}`} className="border-b border-darknavy/5">
                      <td className="p-2">
                        <select
                          aria-label={`Default account type for ${detail.voucherNo} line ${index + 1}`}
                          className={fieldClassName}
                          disabled
                          value={detail.maintenanceTypeId ? `${detail.maintenanceTypeSource}:${detail.maintenanceTypeId}` : ""}
                        >
                          <option value="">{detail.maintenanceTypeName || "Select account type"}</option>
                          {page.maintenanceTypes.map((option) => (
                            <option key={`${option.source}:${option.id}`} value={`${option.source}:${option.id}`}>
                              {option.source} · {option.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2"><input aria-label={`Particulars for line ${index + 1}`} className={fieldClassName} disabled={page.isReadonly} value={detail.particulars} onChange={(event) => page.updateSourceDetail(index, "particulars", event.target.value)} /></td>
                      <td className="p-2"><input aria-label={`Gross amount for line ${index + 1}`} className={fieldClassName} readOnly value={formatDetailAmount(detail.grossAmount)} /></td>
                      <td className="p-2"><input aria-label={`Party name for line ${index + 1}`} className={fieldClassName} disabled={page.isReadonly} value={detail.partyName ?? ""} onChange={(event) => page.updateSourceDetail(index, "partyName", event.target.value)} /></td>
                      <td className="p-2">
                        <select aria-label={`VAT type for line ${index + 1}`} className={fieldClassName} disabled={page.isReadonly} value={detail.vatType ?? ""} onChange={(event) => {
                          const tax = vatTypeOptions.find((option) => (option.sourceKey || option.id) === event.target.value);
                          page.updateSourceDetail(index, "vatType", event.target.value);
                          page.updateSourceDetail(index, "vatPercent", Number(tax?.taxRate ?? 0));
                        }}>
                          <option value="">Select VAT Type</option>
                          {detail.vatType && !vatTypeOptions.some((option) => (option.sourceKey || option.id) === detail.vatType) ? <option value={detail.vatType}>{detail.vatType}</option> : null}
                          {vatTypeOptions.map((option) => <option key={option.id} value={option.sourceKey || option.id}>{option.taxAlias || option.taxCode}</option>)}
                        </select>
                      </td>
                      <td className="p-2"><input aria-label={`VAT percent for line ${index + 1}`} className={fieldClassName} disabled={page.isReadonly} type="number" value={detail.vatPercent ?? 0} onChange={(event) => page.updateSourceDetail(index, "vatPercent", Number(event.target.value || 0))} /></td>
                      <td className="p-2"><input aria-label={`Net of VAT for line ${index + 1}`} className={fieldClassName} disabled={page.isReadonly} type="number" value={detail.netOfVat ?? 0} onChange={(event) => page.updateSourceDetail(index, "netOfVat", Number(event.target.value || 0))} /></td>
                      <td className="p-2"><input aria-label={`VAT amount for line ${index + 1}`} className={fieldClassName} disabled={page.isReadonly} type="number" value={detail.vatAmount ?? 0} onChange={(event) => page.updateSourceDetail(index, "vatAmount", Number(event.target.value || 0))} /></td>
                      <td className="p-2">
                        <select aria-label={`ATC for line ${index + 1}`} className={fieldClassName} disabled={page.isReadonly} value={detail.atc ?? ""} onChange={(event) => {
                          const tax = atcOptions.find((option) => (option.sourceKey || option.id) === event.target.value);
                          page.updateSourceDetail(index, "atc", event.target.value);
                          page.updateSourceDetail(index, "atcPercent", Number(tax?.taxRate ?? 0));
                        }}>
                          <option value="">Select ATC</option>
                          {detail.atc && !atcOptions.some((option) => (option.sourceKey || option.id) === detail.atc) ? <option value={detail.atc}>{detail.atc}</option> : null}
                          {atcOptions.map((option) => <option key={option.id} value={option.sourceKey || option.id}>{option.officialAtcCode || option.taxCode}</option>)}
                        </select>
                      </td>
                      <td className="p-2"><input aria-label={`ATC percent for line ${index + 1}`} className={fieldClassName} disabled={page.isReadonly} type="number" value={detail.atcPercent ?? 0} onChange={(event) => page.updateSourceDetail(index, "atcPercent", Number(event.target.value || 0))} /></td>
                      <td className="p-2"><input aria-label={`ATC amount for line ${index + 1}`} className={fieldClassName} disabled={page.isReadonly} type="number" value={detail.atcAmount ?? 0} onChange={(event) => page.updateSourceDetail(index, "atcAmount", Number(event.target.value || 0))} /></td>
                      <td className="p-2"><input aria-label={`Net payable amount for line ${index + 1}`} className={fieldClassName} disabled={page.isReadonly} type="number" value={detail.netPayableAmount ?? 0} onChange={(event) => page.updateSourceDetail(index, "netPayableAmount", Number(event.target.value || 0))} /></td>
                      <td className="p-2"><input aria-label={`Responsibility center for line ${index + 1}`} className={fieldClassName} disabled={page.isReadonly} value={detail.responsibilityCenter ?? ""} onChange={(event) => page.updateSourceDetail(index, "responsibilityCenter", event.target.value)} /></td>
                      <td className="p-2"><input aria-label={`Reference number for line ${index + 1}`} className={fieldClassName} disabled={page.isReadonly} value={detail.referenceNo ?? ""} onChange={(event) => page.updateSourceDetail(index, "referenceNo", event.target.value)} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </ModuleSection>
  );
}

function formatDetailAmount(value?: number) {
  return new Intl.NumberFormat("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value ?? 0));
}