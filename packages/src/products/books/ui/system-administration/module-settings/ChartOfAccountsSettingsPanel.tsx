"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import {
  ModuleSettingsChoiceInputClassName,
  ModuleSettingsChoiceLabelClassName,
} from "@gr8books/frontend/products/books/constants/system-administration/module-settings/ModuleSettingsConstants";
import {
  AccountLevelLabels,
  AccountLevels,
  AccountTypeLabels,
  AccountTypes,
} from "@gr8books/frontend/products/books/constants/financial-setup/chart-of-accounts/ChartOfAccountsConstants";
import { ModuleSettingsQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsQueryKeys";
import {
  fetchModuleSettings,
  saveChartOfAccountsSettings,
} from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";
import {
  getCodeLength,
  getSampleAccountCode,
  SegmentDigitLimits,
} from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsCodeFormat";
import { getChartOfAccountsSettingsError } from "@gr8books/frontend/products/books/validations/financial-setup/chart-of-accounts/ChartOfAccountsValidation";
import type {
  ChartAccountCodeSeparator,
  ChartOfAccountsSettings,
} from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsCodeSettingsTypes";
import type { AccountLevel, AccountType } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";

const card = "min-w-0 rounded-lg border border-darknavy/15 bg-white p-3 sm:p-5";
const input = "w-full rounded-md border border-darknavy/25 px-3 py-2 text-sm";

const CodeModeOptions: Array<{ value: ChartOfAccountsSettings["codeMode"]; label: string; hint: string }> = [
  {
    value: "STRUCTURED",
    label: "Codes follow the format below",
    hint: "Books suggests each new code from its parent and checks every code against the format. Children are renumbered when an account moves.",
  },
  {
    value: "CUSTOM",
    label: "Codes typed by users",
    hint: "Users type each account code (up to 20 characters). Codes stay the same when an account moves. Use this for an uploaded chart.",
  },
];

const SeparatorOptions: Array<{ value: ChartAccountCodeSeparator; label: string }> = [
  { value: "", label: "None (1010100001)" },
  { value: "-", label: "Dash (1-01-01-00-001)" },
  { value: ".", label: "Dot (1.01.01.00.001)" },
];

const StepOptions = [1, 5, 10];

export function ChartOfAccountsSettingsPanel() {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ModuleSettingsQueryKeys.settings(companyId, null), queryFn: () => fetchModuleSettings(null) });
  const [draft, setDraft] = useState<ChartOfAccountsSettings | null>(null);
  const [prefixText, setPrefixText] = useState<Partial<Record<AccountType, string>>>({});
  const [patternText, setPatternText] = useState<Partial<Record<AccountLevel, string>>>({});
  const [saving, setSaving] = useState(false);

  if (query.isPending) return <div className="p-6">Loading Chart of Accounts settings...</div>;
  if (query.error) return <div className="p-6">{getApiErrorMessage(query.error, "Could not load Chart of Accounts settings.")}</div>;

  const saved = query.data.chartOfAccounts;
  const value = draft ?? saved;
  const isStructured = value.codeMode === "STRUCTURED";
  const error = getChartOfAccountsSettingsError(value);
  const isChanged = JSON.stringify(value) !== JSON.stringify(saved);

  function update(patch: Partial<ChartOfAccountsSettings>) {
    setDraft({ ...value, ...patch });
  }

  function updateSubGroup(index: number, patch: Partial<ChartOfAccountsSettings["subGroups"][number]>) {
    update({ subGroups: value.subGroups.map((group, position) => (position === index ? { ...group, ...patch } : group)) });
  }

  async function save() {
    setSaving(true);
    try {
      await saveChartOfAccountsSettings(value);
      await queryClient.invalidateQueries({ queryKey: ModuleSettingsQueryKeys.all });
      setDraft(null);
      setPrefixText({});
      setPatternText({});
      toast.success("Chart of Accounts settings saved.");
    } catch (cause) {
      toast.error(getApiErrorMessage(cause, "Could not save settings."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="min-w-0">
        <h2 className="text-xl font-semibold">Chart of Accounts Settings</h2>
        <p className="text-sm text-darknavy/60">Choose the account code format for this company.</p>
      </div>

      <div className={card}>
        <fieldset className="grid gap-2">
          <legend className="font-semibold">Account codes</legend>
          {CodeModeOptions.map((option) => (
            <label key={option.value} className={ModuleSettingsChoiceLabelClassName}>
              <input
                type="radio"
                name="chart-of-accounts-code-mode"
                className={ModuleSettingsChoiceInputClassName}
                checked={value.codeMode === option.value}
                onChange={() => update({ codeMode: option.value })}
              />
              <span className="min-w-0">
                {option.label}
                <span className="block text-xs text-darknavy/60">{option.hint}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <p className="mt-2 text-xs text-darknavy/60">The format can be saved only when every existing account code fits it.</p>
      </div>

      {isStructured ? (
        <>
          <div className={card}>
            <h3 className="font-semibold">Digits per level</h3>
            <p className="mb-3 text-xs text-darknavy/60">Set Sub Account 2 or 3 to 0 to skip that level.</p>
            <div className="grid gap-3 sm:grid-cols-5">
              {AccountLevels.map((level) => (
                <label key={level} className="grid gap-1 text-sm">
                  <span>{AccountLevelLabels[level]} *</span>
                  <input
                    type="number"
                    className={input}
                    min={SegmentDigitLimits[level].min}
                    max={SegmentDigitLimits[level].max}
                    value={value.segmentDigits[level]}
                    onChange={(event) => update({ segmentDigits: { ...value.segmentDigits, [level]: Number(event.target.value) } })}
                  />
                </label>
              ))}
            </div>
            <p className="mt-3 text-sm">
              Example: <span className="font-mono">{getSampleAccountCode(value)}</span> ({getCodeLength(value)} digits)
            </p>
          </div>

          <div className={card}>
            <h3 className="font-semibold">Major Account numbers by type</h3>
            <p className="mb-3 text-xs text-darknavy/60">
              A Major Account code starts with its type&apos;s number. Separate several numbers with commas, for example 5, 6.
            </p>
            <div className="grid gap-3 sm:grid-cols-5">
              {AccountTypes.map((type) => (
                <label key={type} className="grid gap-1 text-sm">
                  <span>{AccountTypeLabels[type]} *</span>
                  <input
                    className={input}
                    value={prefixText[type] ?? value.typePrefixes[type].join(", ")}
                    onChange={(event) => {
                      const text = event.target.value;
                      setPrefixText({ ...prefixText, [type]: text });
                      const numbers = text
                        .split(",")
                        .map((part) => part.trim())
                        .filter(Boolean)
                        .map(Number);
                      update({ typePrefixes: { ...value.typePrefixes, [type]: numbers } });
                    }}
                  />
                </label>
              ))}
            </div>
          </div>

          <div className={card}>
            <h3 className="font-semibold">Sub-groups</h3>
            <p className="mb-3 text-xs text-darknavy/60">
              Optional named ranges for Sub Account 1 numbers, for example Assets: Current Assets 1-9, Non-current Assets 10-19.
            </p>
            {value.subGroups.length > 0 ? (
              <div className="grid gap-2">
                {value.subGroups.map((group, index) => (
                  <div key={index} className="grid items-end gap-2 sm:grid-cols-[1fr_2fr_6rem_6rem_auto]">
                    <label className="grid gap-1 text-sm">
                      <span>Type *</span>
                      <select className={input} value={group.accountType} onChange={(event) => updateSubGroup(index, { accountType: event.target.value as AccountType })}>
                        {AccountTypes.map((type) => (
                          <option key={type} value={type}>
                            {AccountTypeLabels[type]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="grid gap-1 text-sm">
                      <span>Name *</span>
                      <input className={input} maxLength={100} value={group.name} onChange={(event) => updateSubGroup(index, { name: event.target.value })} />
                    </label>
                    <label className="grid gap-1 text-sm">
                      <span>From *</span>
                      <input type="number" min={1} className={input} value={group.from} onChange={(event) => updateSubGroup(index, { from: Number(event.target.value) })} />
                    </label>
                    <label className="grid gap-1 text-sm">
                      <span>To *</span>
                      <input type="number" min={1} className={input} value={group.to} onChange={(event) => updateSubGroup(index, { to: Number(event.target.value) })} />
                    </label>
                    <button
                      type="button"
                      className={moduleHeaderActionClassNames.secondary}
                      onClick={() => update({ subGroups: value.subGroups.filter((_, position) => position !== index) })}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
            <button
              type="button"
              className={`${moduleHeaderActionClassNames.secondary} mt-3`}
              onClick={() => update({ subGroups: [...value.subGroups, { accountType: "ASSET", name: "", from: 1, to: 1 }] })}
            >
              Add sub-group
            </button>
          </div>

          <div className={card}>
            <h3 className="mb-3 font-semibold">Numbering and display</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm">
                <span>Separator (display only)</span>
                <select className={input} value={value.separator} onChange={(event) => update({ separator: event.target.value as ChartAccountCodeSeparator })}>
                  {SeparatorOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-sm">
                <span>Numbering step</span>
                <select className={input} value={value.numberingStep} onChange={(event) => update({ numberingStep: Number(event.target.value) })}>
                  {StepOptions.map((step) => (
                    <option key={step} value={step}>
                      {step === 1 ? "1 (1, 2, 3...)" : `${step} (${step}, ${step * 2}, ${step * 3}...)`}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="mt-3 grid gap-2">
              <label className={ModuleSettingsChoiceLabelClassName}>
                <input
                  type="checkbox"
                  className={ModuleSettingsChoiceInputClassName}
                  checked={value.reuseGaps}
                  onChange={(event) => update({ reuseGaps: event.target.checked })}
                />
                <span>Reuse free numbers between existing codes (otherwise number after the highest code)</span>
              </label>
              <label className={ModuleSettingsChoiceLabelClassName}>
                <input
                  type="checkbox"
                  className={ModuleSettingsChoiceInputClassName}
                  checked={value.allowCodeOverride}
                  onChange={(event) => update({ allowCodeOverride: event.target.checked })}
                />
                <span>Allow users to edit the suggested code (the code is still checked against the format)</span>
              </label>
            </div>
          </div>
        </>
      ) : (
        <div className={card}>
          <h3 className="font-semibold">Code patterns</h3>
          <p className="mb-3 text-xs text-darknavy/60">
            Optional. 9 is a digit, A is a letter, other characters are typed as shown, for example 9999-999. Separate several patterns with commas.
            A new code must fit one pattern of its level, and the next code is suggested from it. Leave a level empty to accept any code.
          </p>
          <div className="grid gap-3 sm:grid-cols-5">
            {AccountLevels.map((level) => (
              <label key={level} className="grid gap-1 text-sm">
                <span>{AccountLevelLabels[level]}</span>
                <input
                  className={input}
                  value={patternText[level] ?? (value.codePatterns[level] ?? []).join(", ")}
                  onChange={(event) => {
                    const text = event.target.value;
                    setPatternText({ ...patternText, [level]: text });
                    const masks = text
                      .split(",")
                      .map((part) => part.trim())
                      .filter(Boolean);
                    update({ codePatterns: { ...value.codePatterns, [level]: masks } });
                  }}
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {error ? <p className="text-sm text-coralpink">{error}</p> : null}
      <div className="flex justify-end">
        <button
          type="button"
          className={moduleHeaderActionClassNames.primary}
          disabled={saving || !isChanged || Boolean(error)}
          onClick={save}
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </>
  );
}
