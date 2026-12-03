import { Trash2, X, XCircle } from "lucide-react";
import toast from "react-hot-toast";

type LinkedPurchaseOrderToastOptions = {
  message: string;
  orderNos: string[];
  onDiscard: () => Promise<void> | void;
};

/** Error toast for a PR save blocked by draft Purchase Orders, with an action to discard those drafts. */
export function showLinkedPurchaseOrderToast({ message, orderNos, onDiscard }: LinkedPurchaseOrderToastOptions) {
  const label = orderNos.length === 1 ? `Discard draft ${orderNos[0]}` : `Discard ${orderNos.length} draft Purchase Orders`;

  toast.custom(
    (currentToast) => (
      <div className="relative flex max-w-md flex-col gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 pr-10 shadow-lg">
        <button
          type="button"
          aria-label="Close notice"
          className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-md text-darknavy/55 transition hover:bg-darknavy/5 hover:text-darknavy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/45"
          onClick={() => toast.dismiss(currentToast.id)}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
        <div className="flex items-start gap-2">
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" aria-hidden="true" />
          <p className="text-sm text-darknavy">{message}</p>
        </div>
        <button
          type="button"
          className="ml-7 inline-flex w-fit items-center gap-2 rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
          onClick={() => {
            toast.dismiss(currentToast.id);
            void onDiscard();
          }}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          {label}
        </button>
      </div>
    ),
    { duration: 10000 },
  );
}
