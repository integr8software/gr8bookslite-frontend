import { Check, X } from "lucide-react";
import {
  DoPasswordsMatch,
  GetPasswordRequirementChecks,
} from "@gr8books/frontend/platform/validations/auth/AuthValidation";

type AuthPasswordRequirementsProps = {
  password: string;
};

function RequirementItem({
  met,
  label,
}: {
  met: boolean;
  label: string;
}) {
  return (
    <li
      className={`flex items-center gap-2 text-xs transition-colors ${
        met ? "font-medium text-emerald-700" : "text-slate-500"
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
          met
            ? "border-emerald-500 bg-emerald-500 text-white"
            : "border-slate-300 bg-white text-transparent"
        }`}
      >
        <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
      </span>
      <span>{label}</span>
      <span className="sr-only">{met ? "(met)" : "(not met)"}</span>
    </li>
  );
}

export function AuthPasswordRequirements({
  password,
}: AuthPasswordRequirementsProps) {
  const checks = GetPasswordRequirementChecks(password);
  const metCount = checks.filter((check) => check.met).length;
  const allMet = metCount === checks.length;

  return (
    <div className="mt-3" aria-live="polite">
      <div className="flex items-center gap-1" aria-hidden="true">
        {checks.map((check, index) => (
          <span
            key={check.key}
            className={`h-1 flex-1 rounded-full transition-colors ${
              index < metCount
                ? allMet
                  ? "bg-emerald-500"
                  : "bg-emerald-400"
                : "bg-slate-200"
            }`}
          />
        ))}
      </div>
      <ul className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
        {checks.map((check) => (
          <RequirementItem key={check.key} met={check.met} label={check.label} />
        ))}
      </ul>
    </div>
  );
}

/** Shown under Confirm Password once something is typed there. */
export function AuthPasswordMatchHint({
  confirmPassword,
  password,
}: {
  confirmPassword: string;
  password: string;
}) {
  if (!confirmPassword) {
    return null;
  }

  const matches = DoPasswordsMatch(password, confirmPassword);
  const Icon = matches ? Check : X;

  return (
    <p
      aria-live="polite"
      className={`mt-2 flex items-center gap-2 text-xs font-medium ${
        matches ? "text-emerald-700" : "text-coralpink"
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-white ${
          matches ? "bg-emerald-500" : "bg-coralpink"
        }`}
      >
        <Icon className="h-2.5 w-2.5" strokeWidth={3.5} />
      </span>
      {matches ? "Passwords match" : "Passwords do not match"}
    </p>
  );
}
