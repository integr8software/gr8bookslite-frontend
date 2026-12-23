import { LoaderCircle, TriangleAlert } from "lucide-react";

type AiSuggestionStatusProps = {
  loading: boolean;
  loadingText: string;
  /** Shown once AI did not answer after the server's own tries; null when it did. */
  failedText: string | null;
  /** Left out when asking again could not change what is shown. */
  onRetry?: () => void;
};

/** One notice for every AI suggestion in Accounting Setup: still running, or failed with a way to ask again. */
export function AiSuggestionStatus({ loading, loadingText, failedText, onRetry }: AiSuggestionStatusProps) {
  if (loading) {
    return (
      <div role="status" className="flex items-center gap-2 border border-violet-200 bg-violet-50 px-3 py-2 text-sm text-violet-900">
        <LoaderCircle aria-hidden className="size-4 shrink-0 animate-spin" />
        <span>{loadingText} This can take a minute; a failed try is repeated automatically.</span>
      </div>
    );
  }
  if (!failedText) return null;
  return (
    <div role="alert" data-spotlight-id="accounting-setup-step-problem" className="flex flex-wrap items-center gap-2 border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
      <TriangleAlert aria-hidden className="size-4 shrink-0" />
      <span>{failedText}</span>
      {onRetry && (
        <button type="button" className="font-semibold underline" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
