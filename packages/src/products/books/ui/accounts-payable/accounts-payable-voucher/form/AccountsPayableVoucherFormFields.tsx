import type {
  AccountsPayableVoucherFieldShellProps,
  AccountsPayableVoucherTextFieldProps,
  AccountsPayableVoucherTextareaFieldProps,
} from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherFormPageTypes";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { ModuleFieldRequiredMark } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFieldRequiredMark";
import { useModuleFieldVisibility } from "@gr8books/frontend/shared/hooks/field-management/useCurrentModuleFieldManagement";

export const AccountsPayableVoucherFieldClassName =
  "app-data-entry-field h-11 min-w-0 w-full rounded-lg border border-darknavy/10 bg-white px-3 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/45 focus:bg-white focus:ring-4 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-white disabled:text-darknavy disabled:opacity-60";
export const AccountsPayableVoucherReadOnlyFieldClassName = `${AccountsPayableVoucherFieldClassName} !bg-darknavy/5 text-darknavy/60`;
export const AccountsPayableVoucherTextareaClassName =
  "app-data-entry-field min-h-24 min-w-0 w-full resize-y rounded-lg border border-darknavy/10 bg-white px-3 py-3 text-sm font-medium leading-6 text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/45 focus:bg-white focus:ring-4 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-white disabled:text-darknavy disabled:opacity-60";
const FieldErrorClassName = "mt-1.5 block text-xs font-semibold text-coralpink";

export function AccountsPayableVoucherTextField({
  disabled,
  error,
  label,
  name,
  onChange,
  value,
  type = "text",
  min,
  isRequired = false,
  readOnly = false,
  step,
}: AccountsPayableVoucherTextFieldProps) {
  const controlId = `accounts-payable-voucher-${name}`;

  return (
    <AccountsPayableVoucherFieldShell controlId={controlId} error={error} isRequired={isRequired} label={label}>
      <input
        id={controlId}
        className={readOnly ? AccountsPayableVoucherReadOnlyFieldClassName : AccountsPayableVoucherFieldClassName}
        disabled={disabled}
        min={min}
        name={name}
        onChange={onChange}
        readOnly={readOnly}
        step={step}
        type={type}
        value={value}
      />
    </AccountsPayableVoucherFieldShell>
  );
}

export function AccountsPayableVoucherTextareaField({
  disabled,
  error,
  label,
  maxLength,
  name,
  onChange,
  placeholder,
  value,
}: AccountsPayableVoucherTextareaFieldProps) {
  const controlId = `accounts-payable-voucher-${name}`;

  return (
    <AccountsPayableVoucherFieldShell controlId={controlId} error={error} label={label}>
      <AppLimitedTextarea
        id={controlId}
        className={AccountsPayableVoucherTextareaClassName}
        disabled={disabled}
        maxLength={maxLength}
        name={name}
        onChange={onChange}
        placeholder={placeholder}
        value={value}
      />
    </AccountsPayableVoucherFieldShell>
  );
}

export function AccountsPayableVoucherFieldShell({
  children,
  controlId,
  error,
  isRequired = false,
  label,
}: AccountsPayableVoucherFieldShellProps) {
  const isVisible = useModuleFieldVisibility([label]);
  const labelContent = (
    <>
      {label}
      <ModuleFieldRequiredMark fallbackRequired={isRequired} label={label} />
    </>
  );

  if (!isVisible) return null;

  return (
    <div className="grid min-w-0 gap-2 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-start">
      {controlId ? (
        <label htmlFor={controlId} className="pt-2 text-sm font-semibold text-darknavy">
          {labelContent}
        </label>
      ) : (
        <span className="pt-2 text-sm font-semibold text-darknavy">{labelContent}</span>
      )}
      <div className="min-w-0">
        {children}
        {error ? <span className={FieldErrorClassName}>{error}</span> : null}
      </div>
    </div>
  );
}
