import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import { moduleAccentClassNames } from "@/app/src/ui/shared/module/module-table/utils";

const panelBorder = "border border-[#c7ccd4]";

export function ModuleUi2Card({
  children,
  className = "",
  titleClassName = "text-[#152b49]",
  number,
  title,
  ...props
}: HTMLAttributes<HTMLElement> & { number?: number; title: ReactNode; titleClassName?: string }) {
  return (
    <section className={`overflow-hidden bg-white ${panelBorder} ${className}`} {...props}>
      <header
        className={`flex min-h-10 items-center gap-2.5 border-b border-[#c7ccd4] px-3 py-1.5 ${moduleAccentClassNames.navigationActiveBackground}`}
      >
        {number !== undefined ? (
          <span
            className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${moduleAccentClassNames.solidBackground} ${moduleAccentClassNames.solidContrastText}`}
          >
            {number}
          </span>
        ) : null}
        <h2 className={`min-w-0 flex-1 text-base font-bold ${titleClassName}`}>{title}</h2>
        <ChevronDown className="h-4 w-4 rotate-180 text-[#152b49]" aria-hidden="true" />
      </header>
      <div className="min-w-0 p-3">{children}</div>
    </section>
  );
}

export function ModuleUi2Field({
  children,
  label,
  required = false,
  className = "",
  error,
}: {
  children: ReactNode;
  label: ReactNode;
  required?: boolean;
  className?: string;
  error?: string;
}) {
  return (
    <div
      role="group"
      aria-label={typeof label === "string" ? label : undefined}
      className={`grid min-w-0 grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-2 ${className}`}
    >
      <span className="text-[13px] font-medium text-black">
        {label} {required ? <span className="font-bold text-[#bb293b]">*</span> : null}
      </span>
      {children}
      {error ? <span className="col-start-2 -mt-1 text-xs text-[#bb293b]">{error}</span> : null}
    </div>
  );
}

export const moduleUi2ControlClassName =
  "h-8 min-w-0 w-full rounded-sm border border-[#aeb5bf] bg-white px-2 text-[13px] text-[#17212f] outline-none transition focus:border-[#2865a8] focus:ring-2 focus:ring-[#2865a8]/15 read-only:!bg-white disabled:!bg-white";

export function ModuleUi2Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${moduleUi2ControlClassName} ${props.className ?? ""}`} />;
}

export function ModuleUi2Select({
  options,
  placeholder,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { options: AppAdvancedDropdownOption[]; placeholder: string }) {
  return (
    <select {...props} className={`${moduleUi2ControlClassName} ${props.className ?? ""}`}>
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value} disabled={option.disabled}>
          {option.name}
          {option.label ? ` - ${option.label}` : ""}
        </option>
      ))}
    </select>
  );
}

export function ModuleUi2Button({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`inline-flex h-8 items-center justify-center gap-2 border border-[#173e75] bg-white px-3 text-[13px] font-semibold text-[#173e75] transition hover:bg-[#edf3fb] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    />
  );
}
