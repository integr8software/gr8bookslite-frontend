import { SalesQuotationCurrencyOptions } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { SalesQuotationServicesFormValues } from "@gr8books/frontend/products/books/types/sales/sales-quotation-services/SalesQuotationServicesTypes";
import { SalesQuotationDateField, SalesQuotationFieldClassName, SalesQuotationFieldShell, SalesQuotationTextField } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/action/SalesQuotationFieldControls";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

type Props = {
	isReadonly: boolean;
	isTransactionNumberReadonly?: boolean;
	partyOptions: AppAdvancedDropdownOption[];
	values: SalesQuotationServicesFormValues;
	onAddParty?: () => void;
	onSelectParty: (partyCode: string, partyName: string) => void;
	onUpdateField: <Key extends keyof SalesQuotationServicesFormValues>(key: Key, value: SalesQuotationServicesFormValues[Key]) => void;
};

const PairedFieldClassName = "grid min-w-0 grid-cols-1 items-start gap-1.5 sm:grid-cols-[7rem_minmax(0,1fr)_max-content_7rem] sm:items-center sm:gap-2";

export function SalesQuotationServicesDetailsForm({ isReadonly, isTransactionNumberReadonly = false, onAddParty, onSelectParty, onUpdateField, partyOptions, values }: Props) {
	return <div className="grid min-w-0 gap-4 xl:grid-cols-2">
		<TransactionSection number={1} title="Customer Information" collapsible>
			<div className="transaction-compact-fields transaction-square-compact-fields grid min-w-0 content-start gap-y-1.5 gap-x-2.5">
				<SalesQuotationFieldShell controlId="service-quotation-party-name" label="Party Name" isRequired>
					<AppLookupDropdown id="service-quotation-party-name" value={values.partyCode} readOnly={isReadonly} options={partyOptions} placeholder="Select Party Name" searchPlaceholder="Search Party Name" showSelectedDetails addAction={onAddParty ? { label: "Add Party Name", onClick: onAddParty } : undefined} onChange={onSelectParty} />
				</SalesQuotationFieldShell>
				<SalesQuotationTextField id="service-quotation-party-address" label="Party Address" readOnly={isReadonly} value={values.partyAddress} onChange={(value) => onUpdateField("partyAddress", value)} />
				<div className={PairedFieldClassName}>
					<label htmlFor="service-quotation-currency" className="!self-center !pt-0 text-sm font-semibold leading-none text-darknavy">Currency</label>
					<select id="service-quotation-currency" disabled={isReadonly} value={values.currency} onChange={(event) => onUpdateField("currency", event.target.value)} className={`${SalesQuotationFieldClassName} w-full`}>
						{SalesQuotationCurrencyOptions.map((option) => <option key={option} value={option}>{option}</option>)}
					</select>
					<label htmlFor="service-quotation-exchange-rate" className="!self-center !pt-0 whitespace-nowrap text-sm font-semibold leading-none text-darknavy">Exchange Rate</label>
					<input id="service-quotation-exchange-rate" type="number" min="0" step="any" readOnly={isReadonly} value={values.exchangeRate} onChange={(event) => onUpdateField("exchangeRate", Number(event.target.value))} className={`${SalesQuotationFieldClassName} w-full text-right`} />
				</div>
			<div className="grid min-w-0 gap-2 sm:grid-cols-2">
				<SalesQuotationTextField id="service-quotation-contact-person" label="Contact Person" readOnly={isReadonly} value={values.contactPerson} onChange={(value) => onUpdateField("contactPerson", value)} />
				<SalesQuotationTextField id="service-quotation-contact-no" label="Contact No." readOnly={isReadonly} value={values.contactNo} onChange={(value) => onUpdateField("contactNo", value)} />
			</div>
			<SalesQuotationFieldShell controlId="service-quotation-remarks" label="Remarks">
				<AppLimitedTextarea placeholder="Enter remarks (optional)..." id="service-quotation-remarks" readOnly={isReadonly} value={values.remarks} onChange={(event) => onUpdateField("remarks", event.target.value)} className={`${SalesQuotationFieldClassName} min-h-20 py-3`} counterMode="remaining" maxLength={250} />
			</SalesQuotationFieldShell>
			</div>
		</TransactionSection>
		<TransactionSection number={2} title="Quotation Information" collapsible>
			<div className="transaction-compact-fields transaction-square-compact-fields grid min-w-0 content-start gap-y-1.5 gap-x-2.5 xl:grid-cols-2">
				<SalesQuotationTextField id="service-quotation-trans-no" label="Service Quotation No." isRequired readOnly={isReadonly || isTransactionNumberReadonly} value={values.transNo} onChange={(value) => onUpdateField("transNo", value)} />
				<SalesQuotationDateField id="service-quotation-document-date" label="Service Quotation Date" readOnly={isReadonly} value={values.prDate} onChange={(value) => onUpdateField("prDate", value)} />
				<SalesQuotationTextField id="service-quotation-status" label="Status" readOnly value={values.status} onChange={() => undefined} />
				<SalesQuotationTextField id="service-quotation-reference-no" label="Reference No." readOnly={isReadonly} value={values.referenceNo} onChange={(value) => onUpdateField("referenceNo", value)} />
				<SalesQuotationTextField id="service-quotation-project-code" label="Project Code" readOnly={isReadonly} value={values.projectCode} onChange={(value) => onUpdateField("projectCode", value)} />
				<SalesQuotationTextField id="service-quotation-project-name" label="Project Name" readOnly={isReadonly} value={values.projectName} onChange={(value) => onUpdateField("projectName", value)} />
			</div>
		</TransactionSection>
	</div>;
}
