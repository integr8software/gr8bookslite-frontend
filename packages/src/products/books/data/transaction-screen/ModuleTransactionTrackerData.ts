import type { ModuleTransactionTrackerStep } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

const isRecordLink = (href?: string) => Boolean(href?.includes("/view/"));

/** A step is linked when it points to a real document. Links to list or add pages and "Choose" placeholders do not count. */
function isLinkedTrackerStep(step: ModuleTransactionTrackerStep) {
  if (isRecordLink(step.href) || step.transactions?.length) return true;
  if (step.references?.some((reference) => isRecordLink(reference.href))) return true;
  if (step.dropdownItems?.some((item) => item.type === "link" && isRecordLink(item.href))) return true;
  return Boolean(step.documentNo && !step.choices?.length && !step.dropdownItems?.length);
}

/**
 * Steps worth showing: linked sources before the current step, the current step, then every step up to the last
 * linked document plus the next one. A document opened on its own shows only itself and its next step.
 */
export function getVisibleTrackerSteps(steps: ModuleTransactionTrackerStep[], currentStep: string): ModuleTransactionTrackerStep[] {
  const currentIndex = steps.findIndex((step) => step.code === currentStep);
  if (currentIndex < 0) return steps;
  let lastIndex = steps.length - 1;
  while (lastIndex > currentIndex && !isLinkedTrackerStep(steps[lastIndex])) lastIndex -= 1;
  lastIndex += 1;
  // "DV or CV" alternatives are one step.
  while (steps[lastIndex + 1]?.alternativeToPrevious) lastIndex += 1;
  return steps.filter((step, index) => index === currentIndex || (index < currentIndex ? isLinkedTrackerStep(step) : index <= lastIndex));
}
