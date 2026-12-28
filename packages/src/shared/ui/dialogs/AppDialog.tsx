"use client";

import { useCallback, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Ban, FilePenLine, LoaderCircle, Power, PowerOff, RotateCcw, Save, ThumbsDown, ThumbsUp, X } from "lucide-react";
import type { AppDialogIconTone, AppDialogProps, AppDialogTone } from "@gr8books/frontend/shared/types/app/AppDialogTypes";

const AppDialogActivateTone = "activate";
const AppDialogApproveTone = "approve";
const AppDialogCancelTone = "cancel";
const AppDialogDangerTone = "danger";
const AppDialogDefaultTone = "default";
const AppDialogDeactivateTone = "deactivate";
const AppDialogDisapproveTone = "disapprove";
const AppDialogErrorTone = "error";
const AppDialogInfoTone = "info";
const AppDialogNeutralTone = "neutral";
const AppDialogQuestionTone = "question";
const AppDialogSaveTone = "save";
const AppDialogSuccessTone = "success";
const AppDialogUndoTone = "undo";
const AppDialogUpdateTone = "update";
const AppDialogWarningTone = "warning";
const AppDialogTabStopSelector = "a[href], area[href], button, input, select, textarea, summary, [contenteditable], [tabindex]";

function getDialogTabStops(dialog: HTMLElement) {
  return Array.from(dialog.querySelectorAll<HTMLElement>(AppDialogTabStopSelector))
    .filter((element) => element.tabIndex >= 0 && !element.matches(":disabled") && !element.closest("[inert]") &&
      element.getClientRects().length > 0 && getComputedStyle(element).visibility === "visible")
    .sort((a, b) => (a.tabIndex || Number.MAX_SAFE_INTEGER) - (b.tabIndex || Number.MAX_SAFE_INTEGER));
}

function focusDialogStart(dialog: HTMLElement, confirmButton: HTMLButtonElement | null) {
  const tabStops = getDialogTabStops(dialog);
  const input = tabStops.find((element) => element.matches(
    'input:not([type="button"], [type="checkbox"], [type="radio"], [type="reset"], [type="submit"]), select, textarea, [contenteditable="true"]',
  ));
  const confirm = confirmButton && tabStops.includes(confirmButton) ? confirmButton : null;
  (input ?? confirm ?? tabStops[0] ?? dialog).focus({ preventScroll: true });
}

export function AppDialog({
  actionButtonClassName = "",
  actionsLayout = "inline",
  animateIcon = true,
  cancelLabel = "Cancel",
  closeOnBackdrop = true,
  closeOnEscape = true,
  confirmIcon,
  confirmLabel = "Confirm",
  confirmationLabel = "Confirmation",
  confirmationPhrase,
  content,
  contentPosition = "afterConfirmation",
  maxWidthClassName = "max-w-md",
  description,
  iconTone,
  isConfirmDisabled = false,
  isOpen,
  isPending = false,
  pendingLabel,
  secondaryAction,
  showCancel = true,
  showCloseButton = false,
  statusIcon,
  title,
  tone = AppDialogDefaultTone,
  onCancel,
  onConfirm,
}: AppDialogProps) {
  const id = useId();
  const dialogRef = useRef<HTMLElement>(null);
  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  const confirmationInputRef = useRef<HTMLInputElement>(null);
  const confirmingRef = useRef(false);
  const [confirmationValue, setConfirmationValue] = useState("");
  const [isConfirming, setIsConfirming] = useState(false);
  const isConfirmPending = isPending || isConfirming;
  const resolvedPendingLabel = pendingLabel ?? getDefaultPendingLabel(tone);
  const canConfirm = !isConfirmDisabled && (!confirmationPhrase || confirmationValue.trim().toLowerCase() === confirmationPhrase.toLowerCase());
  const resolvedIconTone = iconTone === false ? null : (iconTone ?? getDefaultIconTone(tone));
  const isStacked = actionsLayout === "stacked";

  const handleCancel = useCallback(() => {
    if (isConfirmPending || confirmingRef.current) {
      return;
    }

    setConfirmationValue("");
    onCancel();
  }, [isConfirmPending, onCancel]);

  const handleConfirm = useCallback(async () => {
    if (isConfirmPending || confirmingRef.current || !canConfirm) {
      return;
    }

    confirmingRef.current = true;
    setConfirmationValue("");
    setIsConfirming(true);

    try {
      await onConfirm();
    } finally {
      confirmingRef.current = false;
      setIsConfirming(false);
    }
  }, [canConfirm, isConfirmPending, onConfirm]);

  const handleSecondary = useCallback(async () => {
    if (!secondaryAction || isConfirmPending || confirmingRef.current) return;
    confirmingRef.current = true;
    setConfirmationValue("");
    setIsConfirming(true);
    try {
      await secondaryAction.onClick();
    } finally {
      confirmingRef.current = false;
      setIsConfirming(false);
    }
  }, [isConfirmPending, secondaryAction]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;

    const opener = document.activeElement;
    focusDialogStart(dialog, confirmButtonRef.current);

    const keepFocusInDialog = (event: FocusEvent) => {
      const activeDialog = Array.from(document.querySelectorAll("[data-app-dialog]")).at(-1);
      if (activeDialog === dialog && event.target instanceof Node && !dialog.contains(event.target)) {
        focusDialogStart(dialog, confirmButtonRef.current);
      }
    };

    document.addEventListener("focusin", keepFocusInDialog);

    return () => {
      document.removeEventListener("focusin", keepFocusInDialog);
      if (opener instanceof HTMLElement && opener.isConnected &&
        (dialog.contains(document.activeElement) || document.activeElement === document.body)) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const focused = document.activeElement;
    if (!isOpen || !dialog || (focused !== document.body && !dialog.contains(focused))) return;

    if (focused === document.body || focused === dialog || focused?.matches(":disabled")) {
      focusDialogStart(dialog, confirmButtonRef.current);
    }
  }, [canConfirm, isConfirmPending, isOpen]);

  function handleDialogKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;

    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      if (closeOnEscape && !event.repeat) handleCancel();
    } else if (event.key === "Enter") {
      event.stopPropagation();
      if (event.target === confirmationInputRef.current) {
        event.preventDefault();
        if (!event.repeat) void handleConfirm();
      } else if (event.repeat && event.target === confirmButtonRef.current) {
        event.preventDefault();
      }
    } else if (event.key === "Tab") {
      const dialog = event.currentTarget;
      const tabStops = getDialogTabStops(dialog);
      const first = tabStops[0];
      const last = tabStops.at(-1);
      const focused = document.activeElement;
      const boundary = event.shiftKey ? first : last;
      if (!(focused instanceof HTMLElement) || !tabStops.includes(focused) || focused === boundary) {
        event.preventDefault();
        (event.shiftKey ? last ?? dialog : first ?? dialog).focus();
      }
      event.stopPropagation();
    }
  }

  if (!isOpen) {
    return null;
  }

  const dialog = (
    <div
      role="presentation"
      className="app-dialog-backdrop fixed inset-0 z-140 flex items-center justify-center bg-slate-950/20 px-4 py-6 backdrop-blur-[1px]"
      onMouseDown={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        if (closeOnBackdrop) handleCancel();
      }}
    >
      <section
        ref={dialogRef}
        data-app-dialog=""
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
        tabIndex={-1}
        onKeyDown={handleDialogKeyDown}
        className={`app-dialog-panel relative w-full ${maxWidthClassName} rounded-lg border border-darknavy/10 bg-white p-5 shadow-[0_28px_90px_rgba(33,39,56,0.24)]`}
      >
        {showCloseButton ? (
          <button
            type="button"
            aria-label="Close"
            onClick={handleCancel}
            disabled={isConfirmPending}
            className="absolute right-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-md text-darknavy/60 transition hover:bg-darknavy/5 hover:text-darknavy disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
        {resolvedIconTone ? <AppDialogStatusIcon animate={animateIcon} icon={statusIcon} tone={resolvedIconTone} /> : null}
        <h2 id={`${id}-title`} className="text-center text-base font-semibold text-darknavy">
          {title}
        </h2>
        <p id={`${id}-description`} className="mt-2 text-center text-sm leading-6 text-darknavy/62">
          {description}
        </p>
        {content && contentPosition === "beforeConfirmation" ? <div className="mt-5">{content}</div> : null}
        {confirmationPhrase ? (
          <label className="mt-5 block">
            <span className="text-sm font-semibold text-darknavy">{confirmationLabel}</span>
            <input
              ref={confirmationInputRef}
              value={confirmationValue}
              onChange={(event) => setConfirmationValue(event.target.value)}
              disabled={isConfirmPending}
              placeholder={confirmationPhrase}
              className="mt-2 h-11 w-full rounded-md border border-darknavy/10 bg-white px-3 text-sm font-medium text-darknavy shadow-sm outline-none transition placeholder:text-darknavy/28 focus:border-skyblue focus:ring-4 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-darknavy/5"
            />
          </label>
        ) : null}
        {content && contentPosition === "afterConfirmation" ? <div className="mt-5">{content}</div> : null}
        <div className={isStacked ? "mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2" : "mt-5 flex flex-wrap justify-center gap-2"}>
          <button
            ref={confirmButtonRef}
            type="button"
            onClick={() => void handleConfirm()}
            disabled={isConfirmPending || !canConfirm}
            aria-busy={isConfirmPending}
            className={`${getConfirmButtonClassName({
              isDisabled: !canConfirm,
              isPending: isConfirmPending,
              tone,
            })} ${isStacked ? "w-full" : ""} ${actionButtonClassName}`}
          >
            {isConfirmPending ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                <AnimatedPendingLabel label={resolvedPendingLabel} />
              </>
            ) : (
              <>
                {confirmIcon ? (
                  <span className="h-4 w-4 shrink-0 [&>svg]:h-4 [&>svg]:w-4" aria-hidden="true">
                    {confirmIcon}
                  </span>
                ) : null}
                {confirmLabel}
              </>
            )}
          </button>
          {secondaryAction ? (
            <button
              type="button"
              onClick={() => void handleSecondary()}
              disabled={isConfirmPending}
              className={`${getConfirmButtonClassName({ isDisabled: false, isPending: isConfirmPending, tone })} ${isStacked ? "w-full" : ""} ${actionButtonClassName}`}
            >
              {secondaryAction.label}
            </button>
          ) : null}
          {showCancel ? (
            <button
              type="button"
              onClick={handleCancel}
              disabled={isConfirmPending}
              className={isStacked
                ? "app-dialog-cancel-button inline-flex h-10 w-full items-center sm:col-span-2 justify-center rounded-md px-4 text-sm font-semibold text-darknavy/70 transition hover:text-darknavy disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
                : "app-dialog-cancel-button inline-flex h-10 min-w-32 items-center justify-center rounded-md border border-darknavy/10 bg-white px-4 text-sm font-semibold text-darknavy transition hover:bg-darknavy/5 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"}
            >
              {cancelLabel}
            </button>
          ) : null}
        </div>
      </section>
    </div>
  );

  return typeof document === "undefined" ? dialog : createPortal(dialog, document.body);
}

export function AnimatedPendingLabel({ label }: { label: string }) {
  const baseLabel = label.trim().replace(/\.+$/, "");
  const accessibleLabel = `${baseLabel}...`;

  return (
    <span className="inline-flex items-baseline" aria-label={accessibleLabel}>
      <span aria-hidden="true">{baseLabel}</span>
      <span className="inline-flex w-[1.15em] justify-start" aria-hidden="true">
        <span className="animate-pulse">.</span>
        <span className="animate-pulse [animation-delay:160ms]">.</span>
        <span className="animate-pulse [animation-delay:320ms]">.</span>
      </span>
    </span>
  );
}

function AppDialogStatusIcon({ animate, icon, tone }: { animate: boolean; icon?: ReactNode; tone: AppDialogIconTone }) {
  const isDoubleMark = tone === AppDialogErrorTone;
  const StatusIcon =
    tone === AppDialogActivateTone
      ? Power
      : tone === AppDialogApproveTone
        ? ThumbsUp
        : tone === AppDialogCancelTone
          ? Ban
          : tone === AppDialogUndoTone
            ? RotateCcw
            : tone === AppDialogSaveTone
              ? Save
              : tone === AppDialogUpdateTone
                ? FilePenLine
                : tone === AppDialogDeactivateTone
                  ? PowerOff
                  : tone === AppDialogDisapproveTone
                    ? ThumbsDown
                    : null;

  return (
    <span
      className={`app-dialog-status-icon app-dialog-status-icon--${tone}`}
      data-animated={animate ? "true" : "false"}
      aria-hidden="true"
    >
      {icon ? (
        <span className="app-dialog-status-icon-symbol flex items-center justify-center [&>svg]:h-full [&>svg]:w-full">{icon}</span>
      ) : StatusIcon ? (
        <StatusIcon className="app-dialog-status-icon-symbol" strokeWidth={2.2} />
      ) : (
        <>
          <span className="app-dialog-status-icon-mark" />
          {isDoubleMark ? <span className="app-dialog-status-icon-mark" /> : null}
        </>
      )}
    </span>
  );
}

function getDefaultIconTone(tone: AppDialogTone): AppDialogIconTone | null {
  if (tone === AppDialogActivateTone) {
    return AppDialogActivateTone;
  }

  if (tone === AppDialogDeactivateTone) {
    return AppDialogDeactivateTone;
  }

  if (tone === AppDialogDangerTone) {
    return AppDialogErrorTone;
  }

  if (tone === AppDialogSuccessTone) {
    return AppDialogSuccessTone;
  }

  if (tone === AppDialogWarningTone) {
    return AppDialogWarningTone;
  }

  if (tone === AppDialogInfoTone) {
    return AppDialogInfoTone;
  }

  if (tone === AppDialogNeutralTone) {
    return AppDialogNeutralTone;
  }

  if (tone === AppDialogQuestionTone) {
    return AppDialogQuestionTone;
  }

  return null;
}

function getDefaultPendingLabel(tone: AppDialogTone) {
  if (tone === AppDialogActivateTone) {
    return "Activating...";
  }

  if (tone === AppDialogDeactivateTone) {
    return "Inactivating...";
  }

  return "Please wait...";
}

function getConfirmButtonClassName({ isDisabled, isPending, tone }: { isDisabled: boolean; isPending: boolean; tone: AppDialogTone }) {
  const baseClassName =
    "inline-flex h-10 min-w-32 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2";
  const disabledClassName = isDisabled && !isPending ? "cursor-not-allowed opacity-55" : "";
  const pendingClassName = isPending ? "cursor-wait opacity-100" : "";

  if (tone === AppDialogDangerTone) {
    return `${baseClassName} ${disabledClassName} ${pendingClassName} bg-coralpink text-white hover:bg-coralpink/90 focus-visible:ring-coralpink/35`;
  }

  if (tone === AppDialogNeutralTone) {
    return `${baseClassName} ${disabledClassName} ${pendingClassName} bg-slate-500 text-white hover:bg-slate-600 focus-visible:ring-slate-400/35`;
  }

  if (tone === AppDialogActivateTone) {
    return `${baseClassName} ${disabledClassName} ${pendingClassName} bg-emerald-500 text-white hover:bg-emerald-500/90 focus-visible:ring-emerald-500/35`;
  }

  if (tone === AppDialogSuccessTone) {
    return `${baseClassName} ${disabledClassName} ${pendingClassName} app-dialog-primary-button`;
  }

  if (tone === AppDialogDeactivateTone) {
    return `${baseClassName} ${disabledClassName} ${pendingClassName} bg-coralpink text-white hover:bg-coralpink/90 focus-visible:ring-coralpink/35`;
  }

  if (tone === AppDialogWarningTone) {
    return `${baseClassName} ${disabledClassName} ${pendingClassName} bg-amber-500 text-white hover:bg-amber-500/90 focus-visible:ring-amber-500/35`;
  }

  return `${baseClassName} ${disabledClassName} ${pendingClassName} app-dialog-primary-button`;
}
