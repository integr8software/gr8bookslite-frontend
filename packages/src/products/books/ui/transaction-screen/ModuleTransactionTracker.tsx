"use client";

import { useState } from "react";
import Link from "next/link";
import { Banknote, BookOpen, ClipboardList, ListChecks, FileText, ReceiptText, ShoppingCart, Wallet, WalletCards, ChevronDown, ChevronRight, PackageCheck, FileCheck2, type LucideIcon } from "lucide-react";
import { getVisibleTrackerSteps } from "@gr8books/frontend/products/books/data/transaction-screen/ModuleTransactionTrackerData";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import {
  ModuleTransactionTrackerTransactionsButton,
  type ModuleTransactionTrackerTransaction,
} from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTrackerTransactionsDialog";

export type ModuleTransactionTrackerStep = {
  code: string;
  label: string;
  documentNo?: string | null;
  href?: string;
  alternativeToPrevious?: boolean;
  references?: Array<{ label: string; href?: string }>;
  referenceMenuLabel?: string;
  dropdownItems?: ModuleActionMenuItem[];
  /** When set, the step is a choice point: a menu lets the user pick one of these steps. */
  choices?: ModuleTransactionTrackerStep[];
  /** Every document of this step (for example several DRs on one SI or CR). Two or more show a count button and a popup list. */
  transactions?: ModuleTransactionTrackerTransaction[];
  /** Clicking the choice step itself opens its menu, not only the chevron. */
  openChoicesOnStepClick?: boolean;
};

type ModuleTransactionTrackerProps = {
  steps: ModuleTransactionTrackerStep[];
  currentStep: string;
  label?: string;
  variant?: "default" | "fund";
  /** Keeps blank steps that are normally hidden, for trackers that filter their own stages or always show the full flow. */
  showAllSteps?: boolean;
  onStepClick?: (step: ModuleTransactionTrackerStep) => void;
};

const stepIcons: Record<string, LucideIcon> = {
  B: FileText,
  CA: FileText,
  RELEASE: WalletCards,
  LIQUIDATION: ClipboardList,
  SETTLEMENT: ReceiptText,
  CR: ReceiptText,
  AR: ReceiptText,
  OR: ReceiptText,
  PR: ClipboardList,
  PVR: ReceiptText,
  PO: ShoppingCart,
  APV: FileText,
  PJ: BookOpen,
  NEXT: ListChecks,
  RFP: FileText,
  PAY: Wallet,
  DV: WalletCards,
  CV: WalletCards,
  PCV: ReceiptText,
  PCR: ClipboardList,
  RF: ReceiptText,
  RFR: ClipboardList,
  "DV/CV": WalletCards,
  SQ: FileText,
  SQS: FileText,
  SO: ShoppingCart,
  DR: PackageCheck,
  SI: FileCheck2,
  SVI: FileCheck2,
  BI: FileCheck2,
};

export function ModuleTransactionTracker({
  steps,
  currentStep,
  label = "Transaction workflow",
  variant = "default",
  showAllSteps = false,
  onStepClick,
}: ModuleTransactionTrackerProps) {
  const isFund = variant === "fund";
  const [openChoiceStepCode, setOpenChoiceStepCode] = useState<string | null>(null);
  const viewOnlySteps = (showAllSteps ? steps : getVisibleTrackerSteps(steps, currentStep)).map((step) => ({
    ...step,
    href: getViewOnlyHref(step.href ?? (step.references?.length === 1 ? step.references[0].href : undefined)),
  }));

  if (viewOnlySteps.length <= 1) return null;

  return (
    <nav
      aria-label={label}
      className={`overflow-x-auto rounded-lg border border-slate-200/90 bg-white shadow-[0_2px_8px_rgba(33,39,56,0.04)] ${isFund ? "p-3" : "p-2"}`}
    >
      <ol className={`flex items-center gap-1 ${isFund ? "min-w-[60rem]" : viewOnlySteps.length >= 5 ? "min-w-[72rem]" : "min-w-[44rem]"}`}>
        {viewOnlySteps.map((step, index) => {
          const isCurrent = step.code === currentStep;
          const Icon = isFund && step.code === "DV" ? Wallet : isFund && step.code === "CV" ? Banknote : stepIcons[step.code] ?? FileText;
          const iconColors = isCurrent ? "bg-skyblue text-white" : "border border-slate-200 bg-white text-darknavy/70";
          const content = isFund && step.code === "DV/CV" ? (
            <>
              <FundPaymentOption code="DV" />
              <span className="relative z-10 shrink-0 border-x border-slate-200 px-3 text-xs text-darknavy/55">or</span>
              <FundPaymentOption code="CV" />
            </>
          ) : (
            <>
              <span
                className={`relative z-10 grid shrink-0 place-items-center ${isFund ? "h-11 w-11 rounded-full" : "h-9 w-9 rounded-md"} ${iconColors}`}
              >
                <Icon className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
              </span>
              <span className={`relative z-10 flex min-w-0 flex-col ${isFund ? "gap-1" : ""}`}>
                <span className="truncate text-sm font-bold leading-tight text-darknavy">{step.documentNo || step.code}</span>
                <span className="truncate text-xs leading-tight text-darknavy/65">{step.label}</span>
              </span>
            </>
          );
          const activeShape = isCurrent
            ? index === 0
              ? "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%)"
              : "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%, 12px 50%)"
            : undefined;
          const stepClasses = `relative flex min-w-0 flex-1 items-center gap-3 px-5 ${isFund ? "min-h-16 py-2.5" : "py-2"} ${
            isCurrent ? "bg-skyblue/12" : isFund ? "rounded-lg border border-slate-200 bg-white" : "rounded-md"
          } ${step.href || onStepClick ? "cursor-pointer transition hover:bg-skyblue/8" : ""}`;
          const referenceItems: ModuleActionMenuItem[] = (step.references ?? []).map((reference) => reference.href
            ? { type: "link", icon: WalletCards, label: reference.label, href: getViewOnlyHref(reference.href)! }
            : { type: "button", icon: WalletCards, label: reference.label, disabled: true, onSelect: () => undefined });
          const choiceItems: ModuleActionMenuItem[] = (step.choices ?? []).map((choice) => {
            const ChoiceIcon = stepIcons[choice.code] ?? FileText;
            if (onStepClick) return { type: "button", icon: ChoiceIcon, label: choice.label, onSelect: () => onStepClick(choice) };
            const choiceHref = getViewOnlyHref(choice.href);
            return choiceHref
              ? { type: "link", icon: ChoiceIcon, label: choice.label, href: choiceHref }
              : { type: "button", icon: ChoiceIcon, label: choice.label, disabled: true, onSelect: () => undefined };
          });

          return (
            <li key={step.code} className={`flex min-w-0 items-center gap-1 ${isFund && step.code === "DV/CV" ? "flex-[1.4]" : "flex-1"}`}>
              {choiceItems.length > 0 && step.openChoicesOnStepClick ? (
                <button
                  type="button"
                  aria-current={isCurrent ? "step" : undefined}
                  aria-haspopup="menu"
                  aria-expanded={openChoiceStepCode === step.code}
                  className={`${stepClasses} cursor-pointer text-left transition hover:bg-skyblue/8`}
                  style={activeShape ? { clipPath: activeShape } : undefined}
                  onClick={() => setOpenChoiceStepCode(step.code)}
                >
                  {content}
                </button>
              ) : choiceItems.length > 0 ? (
                <div
                  aria-current={isCurrent ? "step" : undefined}
                  className={stepClasses}
                  style={activeShape ? { clipPath: activeShape } : undefined}
                >
                  {content}
                </div>
              ) : onStepClick ? (
                <button
                  type="button"
                  aria-current={isCurrent ? "step" : undefined}
                  className={`${stepClasses} text-left`}
                  style={activeShape ? { clipPath: activeShape } : undefined}
                  onClick={() => onStepClick(step)}
                >
                  {content}
                </button>
              ) : step.href ? (
                <Link
                  href={step.href}
                  aria-current={isCurrent ? "step" : undefined}
                  className={stepClasses}
                  style={activeShape ? { clipPath: activeShape } : undefined}
                >
                  {content}
                </Link>
              ) : (
                <div
                  aria-current={isCurrent ? "step" : undefined}
                  className={stepClasses}
                  style={activeShape ? { clipPath: activeShape } : undefined}
                >
                  {content}
                </div>
              )}
              {step.dropdownItems?.length ? (
                <ModuleActionMenu
                  className="shrink-0"
                  icon={ChevronDown}
                  items={step.dropdownItems}
                  label={`Choose ${step.label}`}
                />
              ) : choiceItems.length > 0 ? (
                <ModuleActionMenu
                  className="shrink-0"
                  icon={ChevronDown}
                  items={choiceItems}
                  label={`Choose ${step.label}`}
                  {...(step.openChoicesOnStepClick
                    ? {
                        isOpen: openChoiceStepCode === step.code,
                        onOpenChange: (isOpen: boolean) => setOpenChoiceStepCode(isOpen ? step.code : null),
                      }
                    : {})}
                />
              ) : null}
              {(step.transactions?.length ?? 0) > 1 ? (
                <ModuleTransactionTrackerTransactionsButton
                  label={step.label}
                  transactions={step.transactions!.map((transaction) => ({ ...transaction, href: getViewOnlyHref(transaction.href) }))}
                />
              ) : null}
              {/* A single reference is already the step link, so the menu needs two or more. */}
              {!step.dropdownItems?.length && referenceItems.length > 1 ? (
                <ModuleActionMenu
                  className="shrink-0"
                  icon={ChevronDown}
                  items={referenceItems}
                  label={step.referenceMenuLabel ?? `View ${step.label} references`}
                />
              ) : null}
              {index < viewOnlySteps.length - 1 ? (
                <TransactionTrackerSeparator
                  currentStep={currentStep}
                  nextStep={viewOnlySteps[index + 1]!}
                  onStepClick={onStepClick}
                  previousStep={step}
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function FundPaymentOption({ code }: { code: "DV" | "CV" }) {
  const Icon = code === "DV" ? Wallet : Banknote;
  return (
    <span className="relative z-10 flex min-w-0 flex-1 items-center gap-3">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-darknavy/70">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="text-sm font-bold leading-tight text-darknavy">{code}</span>
        <span className="truncate text-xs leading-tight text-darknavy/65">{code === "DV" ? "Disbursement Voucher" : "Cash Voucher"}</span>
      </span>
    </span>
  );
}

function getViewOnlyHref(href?: string) {
  return href?.replace(/\/edit(?=\/|[?#]|$)/, "/view");
}

function TransactionTrackerSeparator({
  currentStep,
  nextStep,
  onStepClick,
  previousStep,
}: {
  currentStep: string;
  nextStep: ModuleTransactionTrackerStep;
  onStepClick?: (step: ModuleTransactionTrackerStep) => void;
  previousStep?: ModuleTransactionTrackerStep;
}) {
  const targetStep = currentStep === nextStep.code ? previousStep : nextStep;
  const icon = <ChevronRight className="h-5 w-5 shrink-0 text-darknavy/55" aria-hidden="true" />;

  if (!targetStep || targetStep.choices?.length) return icon;

  if (nextStep.alternativeToPrevious) {
    return <span className="shrink-0 px-2 text-xs text-darknavy/55">or</span>;
  }

  if (onStepClick) {
    return (
      <button
        type="button"
        aria-label={`${currentStep === nextStep.code ? "Back to" : "Continue to"} ${targetStep.label}`}
        className="grid shrink-0 place-items-center rounded p-1 hover:bg-skyblue/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/40"
        onClick={() => onStepClick(targetStep)}
      >
        {icon}
      </button>
    );
  }

  if (targetStep.href) {
    return (
      <Link
        href={targetStep.href}
        aria-label={`${currentStep === nextStep.code ? "Back to" : "Continue to"} ${targetStep.label}`}
        className="grid shrink-0 place-items-center rounded p-1 hover:bg-skyblue/8"
      >
        {icon}
      </Link>
    );
  }

  return icon;
}
