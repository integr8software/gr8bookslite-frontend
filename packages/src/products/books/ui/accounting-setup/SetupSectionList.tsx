import { ChevronRight, CircleAlert } from "lucide-react";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";
import { moduleAccentClassNames } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

type SetupSectionListProps<Id extends string> = {
  label: string;
  items: ReadonlyArray<{ id: Id; label: string; attention?: boolean }>;
  currentId: Id;
  onSelect: (id: Id) => void;
};

export function SetupSectionList<Id extends string>({ label, items, currentId, onSelect }: SetupSectionListProps<Id>) {
  return (
    <nav aria-label={label} className="flex min-w-0 overflow-x-auto border border-black/10 bg-white p-1 lg:grid">
      {items.map((item) => {
        const current = item.id === currentId;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={current ? "true" : undefined}
            className={joinClasses(
              "flex shrink-0 items-center gap-2 px-3 py-2.5 text-left text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-500",
              current ? joinClasses(moduleAccentClassNames.solidBackground, moduleAccentClassNames.solidContrastText) : joinClasses("text-black", moduleAccentClassNames.hoverSoftBackground),
            )}
            onClick={() => onSelect(item.id)}
          >
            {item.label}
            {item.attention && <CircleAlert aria-label="Needs attention" className={joinClasses("size-4 shrink-0", current ? "text-current" : "text-amber-600")} />}
            <ChevronRight aria-hidden className="ml-auto hidden size-4 shrink-0 lg:block" />
          </button>
        );
      })}
    </nav>
  );
}
