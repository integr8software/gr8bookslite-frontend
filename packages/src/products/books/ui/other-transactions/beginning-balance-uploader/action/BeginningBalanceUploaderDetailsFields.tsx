import { BeginningBalanceUploaderCurrencyOptions } from "@gr8books/frontend/products/books/constants/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderConstants";
import type {
  BeginningBalanceUploaderFormErrors,
  BeginningBalanceUploaderFormValues,
} from "@gr8books/frontend/products/books/types/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { TransactionField, TransactionFieldClassName } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { formatExchangeRateInput } from "@gr8books/frontend/shared/utils/number.util";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

export function BeginningBalanceUploaderDetailsFields({
  errors,
  isReadonly,
  onUpdateField,
  values,
}: {
  errors: BeginningBalanceUploaderFormErrors;
  isReadonly: boolean;
  onUpdateField: <Key extends keyof BeginningBalanceUploaderFormValues>(field: Key, value: BeginningBalanceUploaderFormValues[Key]) => void;
  values: BeginningBalanceUploaderFormValues;
}) {
  return (
    <div className="grid min-w-0 gap-3 lg:grid-cols-2">
      <TransactionSection number={1} title="General Information" collapsible className="min-w-0">
        <div className="grid gap-4">
          <TransactionField controlId="beginning-balance-remarks" label="Remarks" error={errors.remarks}>
            <AppLimitedTextarea
              id="beginning-balance-remarks"
              maxLength={500}
              rows={5}
              readOnly={isReadonly}
              value={values.remarks}
              onChange={(e) => onUpdateField("remarks", e.target.value)}
              placeholder="Enter remarks (optional)..."
              className="resize"
            />
          </TransactionField>
          <div className="grid gap-4 sm:grid-cols-2">
            <TransactionField controlId="beginning-balance-currency" label="Currency" isRequired error={errors.currencyType}>
              <AppAdvancedDropdown
                id="beginning-balance-currency"
                value={values.currencyType}
                readOnly={isReadonly}
                isClearable={false}
                menuMinWidth={320}
                options={[...BeginningBalanceUploaderCurrencyOptions]}
                placeholder="Select Currency"
                searchPlaceholder="Search Currency"
                onChange={(val) => onUpdateField("currencyType", String(val))}
              />
            </TransactionField>

            <TransactionField controlId="beginning-balance-exchange-rate" label="Exchange Rate" isRequired error={errors.currencyRate}>
              <input
                id="beginning-balance-exchange-rate"
                type="text"
                inputMode="decimal"
                value={values.currencyRate}
                readOnly={isReadonly}
                disabled={isReadonly}
                onChange={(event) => onUpdateField("currencyRate", formatExchangeRateInput(event.target.value))}
                className={`${TransactionFieldClassName} text-right tabular-nums${isReadonly ? " bg-offwhite text-darknavy/60" : ""}`}
                placeholder="1.00"
              />
            </TransactionField>
          </div>
        </div>
      </TransactionSection>

      <TransactionSection number={2} title="Beginning Balance Information" collapsible className="min-w-0">
        <div className="grid gap-4 sm:grid-cols-2">
          <TransactionField controlId="beginning-balance-trans-no" label="BB No.">
            <input
              id="beginning-balance-trans-no"
              type="text"
              readOnly
              value={values.transactionNumber}
              className={`${TransactionFieldClassName} bg-offwhite text-darknavy/60`}
              placeholder="Auto Generated BB Transaction Number"
            />
          </TransactionField>

          <TransactionField controlId="beginning-balance-doc-date" label="BB Date" isRequired error={errors.documentDate}>
            <input
              id="beginning-balance-doc-date"
              type="date"
              readOnly={isReadonly}
              value={values.documentDate}
              onChange={(event) => onUpdateField("documentDate", event.target.value)}
              className={`${TransactionFieldClassName}${isReadonly ? " bg-offwhite text-darknavy/60" : ""}`}
            />
          </TransactionField>

          <TransactionField controlId="beginning-balance-status" label="Status">
            <input
              id="beginning-balance-status"
              type="text"
              readOnly
              value={values.status}
              className={`${TransactionFieldClassName} bg-offwhite font-semibold text-darknavy/70`}
            />
          </TransactionField>
        </div>
      </TransactionSection>
    </div>
  );
}
