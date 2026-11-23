"use client";

import { useState } from "react";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import type { AiAssistantGuidedProgress as AiAssistantGuidedProgressValue } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";

type AiAssistantGuidedProgressProps = {
  progress: AiAssistantGuidedProgressValue;
};

/** Step tracker shown between the chat header and the messages while a guided PR, PO, APV or DV is in progress. */
export function AiAssistantGuidedProgress({ progress }: AiAssistantGuidedProgressProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const currentStage = progress.stages[progress.currentIndex];
  const listId = "ai-assistant-guided-progress";

  return (
    <nav
      aria-label={`${progress.title} steps`}
      className="max-h-[40%] shrink-0 overflow-y-auto border-b border-[color-mix(in_srgb,var(--skyblue)_20%,transparent)] bg-[color-mix(in_srgb,var(--skyblue)_4%,var(--background))] px-5 py-3"
    >
      <button
        type="button"
        onClick={() => setIsExpanded((expanded) => !expanded)}
        aria-expanded={isExpanded}
        aria-controls={listId}
        className="flex w-full items-center justify-between gap-2 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
      >
        <span className="min-w-0">
          <span className="block truncate text-xs font-semibold text-[var(--foreground)]">{progress.title}</span>
          <span className="block truncate text-[11px] text-[color-mix(in_srgb,var(--foreground)_60%,transparent)]">
            Step {progress.currentIndex + 1} of {progress.stages.length} · {currentStage?.label}
          </span>
        </span>
        {isExpanded ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-[color-mix(in_srgb,var(--foreground)_58%,transparent)]" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-[color-mix(in_srgb,var(--foreground)_58%,transparent)]" aria-hidden="true" />
        )}
        <span className="sr-only">{isExpanded ? "Hide steps" : "Show steps"}</span>
      </button>
      {isExpanded ? (
        <ol id={listId} className="mt-2 space-y-0">
          {progress.stages.map((stage, index) => {
            const isLast = index === progress.stages.length - 1;
            return (
              <li key={stage.key} className="relative flex gap-2.5 pb-2 last:pb-0" aria-current={stage.status === "current" ? "step" : undefined}>
                {!isLast ? (
                  <span
                    aria-hidden="true"
                    className={`absolute left-[9px] top-5 h-[calc(100%-1rem)] w-px ${
                      stage.status === "done" ? "bg-emerald-500/60" : "bg-[color-mix(in_srgb,var(--foreground)_16%,transparent)]"
                    }`}
                  />
                ) : null}
                <StageMarker status={stage.status} />
                <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span
                    className={`text-xs ${
                      stage.status === "todo"
                        ? "text-[color-mix(in_srgb,var(--foreground)_55%,transparent)]"
                        : "font-semibold text-[var(--foreground)]"
                    }`}
                  >
                    {index + 1}. {stage.label}
                  </span>
                  {stage.status === "done" && stage.value ? (
                    <span className="inline-flex max-w-full items-center gap-1 truncate rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-[var(--foreground)]">
                      <Check className="h-3 w-3 shrink-0 text-emerald-600" aria-hidden="true" />
                      <span className="truncate">{stage.value}</span>
                    </span>
                  ) : (
                    <span className="text-[11px] text-[color-mix(in_srgb,var(--foreground)_55%,transparent)]">{stage.hint}</span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      ) : null}
    </nav>
  );
}

function StageMarker({ status }: { status: AiAssistantGuidedProgressValue["stages"][number]["status"] }) {
  if (status === "done") {
    return (
      <span className="relative z-[1] inline-flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
        <Check className="h-3 w-3" aria-hidden="true" />
        <span className="sr-only">Done:</span>
      </span>
    );
  }
  if (status === "current") {
    return (
      <span className="relative z-[1] inline-flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border-2 border-skyblue bg-[var(--background)]">
        <span className="h-2 w-2 rounded-full bg-skyblue" aria-hidden="true" />
        <span className="sr-only">Current:</span>
      </span>
    );
  }
  return (
    <span className="relative z-[1] inline-flex h-[19px] w-[19px] shrink-0 rounded-full border-2 border-[color-mix(in_srgb,var(--foreground)_22%,transparent)] bg-[var(--background)]">
      <span className="sr-only">To do:</span>
    </span>
  );
}
