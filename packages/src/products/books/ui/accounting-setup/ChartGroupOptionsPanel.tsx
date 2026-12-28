import { useState } from "react";
import { FolderPlus } from "lucide-react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import type { ChartGroupOptions } from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";

/**
 * Our chart needs a Sub Account 1 between a Major and its posting accounts. When the file posts straight under a Major,
 * the preview adds one group there; this panel sets how those groups are titled and coded.
 */
export function ChartGroupOptionsPanel({ wizard }: { wizard: AccountingSetupWizard }) {
  const [draft, setDraft] = useState<ChartGroupOptions>(wizard.groupOptions);
  const count = wizard.addedRowNumbers.length;
  if (count === 0) return null;

  const changed = JSON.stringify(draft) !== JSON.stringify(wizard.groupOptions);
  const update = (change: Partial<ChartGroupOptions>) => setDraft((current) => ({ ...current, ...change }));

  return (
    <div data-spotlight-id="accounting-setup-added-groups" className="mt-4 rounded-lg border border-violet-200 bg-violet-50/60 p-3 sm:p-4">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <FolderPlus aria-hidden className="size-4" />
        {count} Sub Account 1 group(s) added
      </p>
      <p className="mt-1 text-xs text-darknavy/70">
        Posting accounts cannot sit directly under a Major account, so a group is added under each Major that has them. Rows marked Added are not in your
        file. You can also change any added code or title in the table.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-[2fr_1.5fr_1fr_auto] sm:items-end">
        <label className="grid gap-1 text-xs">
          <span className="font-semibold">Group title</span>
          <input
            className="rounded-md border border-darknavy/20 px-2 py-1.5 text-sm"
            value={draft.titleTemplate}
            maxLength={100}
            onChange={(event) => update({ titleTemplate: event.target.value })}
          />
          <span className="text-darknavy/60">{"{title}"} is the Major account&apos;s title.</span>
        </label>
        <label className="grid gap-1 text-xs">
          <span className="font-semibold">Group code</span>
          <select
            className="rounded-md border border-darknavy/20 px-2 py-1.5 text-sm"
            value={draft.codeMode}
            onChange={(event) => update({ codeMode: event.target.value as ChartGroupOptions["codeMode"] })}
          >
            <option value="NEXT_FREE">Next free code (5000000 becomes 5900000)</option>
            <option value="SUFFIX">Major code plus a suffix (5000000-G)</option>
          </select>
          <span className="text-darknavy/60">A number is added when a code is taken.</span>
        </label>
        <label className="grid gap-1 text-xs">
          <span className="font-semibold">Suffix</span>
          <input
            className="rounded-md border border-darknavy/20 px-2 py-1.5 font-mono text-sm disabled:opacity-50"
            value={draft.codeSuffix}
            maxLength={10}
            disabled={draft.codeMode !== "SUFFIX"}
            onChange={(event) => update({ codeSuffix: event.target.value })}
          />
          <span className="text-darknavy/60">Also used when no free code is left.</span>
        </label>
        <button
          type="button"
          className={moduleHeaderActionClassNames.secondary}
          disabled={!changed || !draft.titleTemplate.trim() || Boolean(wizard.busy)}
          onClick={() => void wizard.applyGroupOptions(draft)}
        >
          {wizard.busy === "preview" ? "Applying..." : "Apply"}
        </button>
      </div>
      {changed && wizard.editedRows.size > 0 && <p className="mt-2 text-xs text-red-700">Apply rebuilds the preview from your file; your {wizard.editedRows.size} table edit(s) will be replaced.</p>}
    </div>
  );
}
