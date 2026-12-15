import { Lightbulb, X } from "lucide-react";

const CustomizeReportTipSteps = [
  "Click an item on the page to edit it",
  "Drag it to move, or drag a corner to resize",
  "Click Save Layout",
  "Click Preview PDF to check",
];

export function CustomizeReportTipBar({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div className="mb-2 flex items-start gap-2 rounded-md border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-900">
      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
      <ol className="flex flex-1 flex-wrap gap-x-4 gap-y-1">
        {CustomizeReportTipSteps.map((step, index) => (
          <li key={step}>
            <span className="mr-1 font-bold">{index + 1}.</span>
            {step}
          </li>
        ))}
      </ol>
      <button
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-sky-600 hover:bg-sky-100"
        onClick={onDismiss}
        title="Got it, hide this tip"
        type="button"
      >
        <X className="h-3.5 w-3.5" />
        <span className="sr-only">Hide tip</span>
      </button>
    </div>
  );
}
