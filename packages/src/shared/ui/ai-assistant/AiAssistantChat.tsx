"use client";

import { useState, type CSSProperties } from "react";
import { DndContext, PointerSensor, useDraggable, useSensor, useSensors } from "@dnd-kit/core";
import Image from "next/image";
import { ArrowLeft, Check, ChevronRight, CircleCheck, Loader2, Menu, RotateCcw, SendHorizontal, SquarePen, Volume2, VolumeX, X } from "lucide-react";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ChartAccountDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/ChartAccountDropdown";
import { DisbursementTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/disbursement-types/DisbursementTypeDrawer";
import { CashAdvanceTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/cash-advance-types/CashAdvanceTypeDrawer";
import {
  AiAssistantInputPlaceholder,
  AiAssistantLauncherDragClickThresholdPx,
  AiAssistantLauncherDragId,
  AiAssistantLauncherCorner,
  AiAssistantLauncherMarginPx,
  AiAssistantLogoSrc,
  AiAssistantName,
  AiAssistantReviewChoiceValues,
  AiAssistantSubtitle,
  AiAssistantVoiceRepliesEnabled,
} from "@gr8books/frontend/shared/constants/ai-assistant/AiAssistantConstants";
import { useAiAssistantChat } from "@gr8books/frontend/shared/hooks/ai-assistant/useAiAssistantChat";
import { useAiAssistantLauncher } from "@gr8books/frontend/shared/hooks/ai-assistant/useAiAssistantLauncher";
import { useAiAssistantSpeech } from "@gr8books/frontend/shared/hooks/ai-assistant/useAiAssistantSpeech";
import type { AiAssistantLauncherCorner as AiAssistantLauncherCornerType } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";
import { AiAssistantVoiceControl } from "@gr8books/frontend/shared/ui/ai-assistant/AiAssistantVoiceControl";
import { AiAssistantGuidedProgress } from "@gr8books/frontend/shared/ui/ai-assistant/AiAssistantGuidedProgress";
import { AiAssistantCheckLinePrefix } from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantGuidedProgressData";
import { PartyClassificationOptions } from "@gr8books/frontend/products/books/constants/parties/PartiesConstants";

export function AiAssistantChat() {
  const {
    canGoBack,
    guidedProgress,
    closeChat,
    startNewChat,
    draftMenuGroups,
    goBack,
    isGuidedLookupActive,
    guidedLookupChoices,
    guidedLookupSearchText,
    guidedLookupSearchPlaceholder,
    guidedLookupLoading,
    guidedLookupError,
    guidedLookupNoMatches,
    guidedLookupCompanyUnavailable,
    guidedLookupKind,
    setGuidedLookupSearchText,
    input,
    inputPlaceholder,
    inputRef,
    isItemPickerActive,
    isOpen,
    isSending,
    itemPickerChoices,
    itemSearchError,
    itemSearchCompanyUnavailable,
    itemSearchLoading,
    itemSearchMatchCount,
    itemSearchText,
    isMissingItemFormActive,
    missingItemName,
    setMissingItemName,
    missingItemCode,
    setMissingItemCode,
    missingItemType,
    setMissingItemType,
    missingItemCategoryId,
    setMissingItemCategoryId,
    itemCategoryOptions,
    itemTypeOptions,
    missingItemUomId,
    setMissingItemUomId,
    missingItemCost,
    setMissingItemCost,
    missingItemWholesalePrice,
    setMissingItemWholesalePrice,
    itemUomOptions,
    itemRegistrationMissingCategory,
    itemRegistrationMissingUom,
    itemRegistrationRefreshing,
    itemManagementHref,
    itemCategoryManagementHref,
    unitOfMeasureManagementHref,
    isMissingUomFormActive,
    missingUomValues,
    missingUomQuantityModeOptions,
    missingUomBusy,
    missingUomError,
    openMissingUomForm,
    closeMissingUomForm,
    updateMissingUomValue,
    saveMissingUom,
    itemRegistrationLoading,
    itemRegistrationCompanyUnavailable,
    itemRegistrationReferenceError,
    retryItemRegistrationReferences,
    itemRegistrationBusy,
    itemRegistrationError,
    itemRegistrationCodeRequired,
    itemRegistrationCodePreview,
    saveMissingItem,
    setIsMissingItemFormActive,
    isMissingPartyFormActive,
    missingPartyName,
    setMissingPartyName,
    missingPartyCode,
    setMissingPartyCode,
    missingPartyClassification,
    setMissingPartyClassification,
    missingPartyType,
    missingPartyEmployeePayableAccount,
    setMissingPartyEmployeePayableAccount,
    partyEmployeePayableAccountOptions,
    partyEmployeePayableAccountsLoading,
    setMissingPartyType,
    missingPartyFirstName,
    setMissingPartyFirstName,
    missingPartyLastName,
    setMissingPartyLastName,
    missingPartyEntityType,
    setMissingPartyEntityType,
    partyEntityTypeOptions,
    partyRegistrationCanCreate,
    partyRegistrationBusy,
    partyRegistrationError,
    partyRegistrationCodeRequired,
    partyRegistrationCodePreview,
    partyCreateOptionVisible,
    cashAdvanceTypeCreateOptionVisible,
    isCashAdvanceTypeDrawerOpen,
    openCashAdvanceTypeDrawer,
    closeCashAdvanceTypeDrawer,
    handleCashAdvanceTypeSaved,
    projectCreateOptionVisible,
    accountCreateOptionVisible,
    chartOfAccountsHref,
    isApvLinesFormActive,
    apvLinesDocumentLabel,
    isPjLinesFormActive,
    pjPayableAccount,
    pjPayableAccountOptions,
    pjPayableAccountsLoading,
    setPjPayableAccount,
    apvLineDrafts,
    apvAccountOptions,
    apvAccountsLoading,
    apvAccountsError,
    apvLinesError,
    apvSupplierName,
    apvProjectName,
    updateApvLineDraft,
    setApvLineAccount,
    addApvLineDraft,
    removeApvLineDraft,
    openApvWithLines,
    isDvLinesFormActive,
    dvLinesDocumentLabel,
    dvLineDrafts,
    dvDisbursementTypeOptions,
    dvDisbursementTypesLoading,
    dvDisbursementTypesError,
    dvLinesError,
    dvSummary,
    updateDvLineDraft,
    setDvLineDisbursementType,
    addDvLineDraft,
    removeDvLineDraft,
    openDvWithLines,
    canCreateDisbursementType,
    disbursementTypePermissions,
    isDisbursementTypeDrawerOpen,
    openDisbursementTypeDrawer,
    closeDisbursementTypeDrawer,
    handleDisbursementTypeSaved,
    isMissingProjectFormActive,
    missingProjectValues,
    updateMissingProjectValue,
    missingProjectBusy,
    missingProjectError,
    saveMissingProject,
    closeMissingProjectForm,
    responsibilityCenterCreateOptionVisible,
    isMissingResponsibilityCenterFormActive,
    missingResponsibilityCenterValues,
    responsibilityCenterClassificationOptions,
    responsibilityCenterTypeOptions,
    responsibilityCenterFormOptionsLoading,
    updateMissingResponsibilityCenterValue,
    missingResponsibilityCenterBusy,
    missingResponsibilityCenterError,
    saveMissingResponsibilityCenter,
    closeMissingResponsibilityCenterForm,
    isDvPartyPickerActive,
    saveMissingParty,
    setIsMissingPartyFormActive,
    isSourcePickerActive,
    sourcePickerChoices,
    sourcePickerCompanyUnavailable,
    sourcePickerError,
    sourcePickerLoading,
    sourcePickerNoMatches,
    sourcePickerSearchPlaceholder,
    sourcePickerSearchText,
    setSourcePickerSearchText,
    messages,
    messagesContainerRef,
    openChat,
    saveMessagesScroll,
    selectSuggestedChoice,
    setItemSearchText,
    setInput,
    submitMessage,
    submitMessageText,
    suggestedChoices,
  } = useAiAssistantChat();
  const [isDraftMenuOpen, setIsDraftMenuOpen] = useState(false);
  const [draftMenuGroupId, setDraftMenuGroupId] = useState<string | null>(null);
  const draftMenuGroup = draftMenuGroups.find((group) => group.id === draftMenuGroupId);
  const speech = useAiAssistantSpeech({
    isSending,
    messages,
    setInput,
    submitCommand: submitMessageText,
  });
  const launcher = useAiAssistantLauncher(isOpen ? closeChat : openChat);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: AiAssistantLauncherDragClickThresholdPx,
      },
    }),
  );
  const guidedLookupLabels = {
    party: { singular: "Party", plural: "Parties", group: "Party choices", search: "name or code" },
    employee: { singular: "Employee", plural: "employees", group: "Employee choices", search: "name or code" },
    cash_advance_type: { singular: "Cash Advance Type", plural: "Cash Advance Types", group: "Cash Advance Type choices", search: "type name" },
    vendor: { singular: "Vendor", plural: "Vendors", group: "Vendor choices", search: "name or code" },
    project: { singular: "Project", plural: "Projects", group: "Project choices", search: "name or code" },
    responsibility_center: {
      singular: "Responsibility Center",
      plural: "Responsibility Centers",
      group: "Responsibility Center choices",
      search: "name or code",
    },
    payment_method: { singular: "Payment Method", plural: "Payment Methods", group: "Payment Method choices", search: "method name" },
  }[guidedLookupKind] ?? {
    singular: "Project",
    plural: "Projects",
    group: "Project choices",
    search: "name or code",
  };

  if (!isOpen) {
    return (
      <DndContext
        sensors={sensors}
        onDragStart={launcher.handleDragStart}
        onDragEnd={launcher.handleDragEnd}
        onDragCancel={launcher.handleDragCancel}
      >
        <AiAssistantLauncherButton launcher={launcher} />
      </DndContext>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={launcher.handleDragStart}
      onDragEnd={launcher.handleDragEnd}
      onDragCancel={launcher.handleDragCancel}
    >
      {/* Mounted only with the DV lines form, so its lookups don't load on every page. */}
      {isDvLinesFormActive ? (
        <DisbursementTypeDrawer
          isOpen={isDisbursementTypeDrawerOpen}
          kind="disbursement"
          mode="add"
          permissions={disbursementTypePermissions}
          onClose={closeDisbursementTypeDrawer}
          onSaved={(savedRecord) => void handleDisbursementTypeSaved(savedRecord)}
        />
      ) : null}
      {/* Same drawer as the CA form's "Add Cash Advance Type"; mounted only while open. */}
      {isCashAdvanceTypeDrawerOpen ? (
        <CashAdvanceTypeDrawer mode="add" onClose={closeCashAdvanceTypeDrawer} onSaved={handleCashAdvanceTypeSaved} />
      ) : null}
      <section aria-label="AI assistant" className={GetAiAssistantPanelClassName(launcher.launcherCorner)}>
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg">
          <header className="flex min-h-14 items-center justify-between border-b border-[color-mix(in_srgb,var(--skyblue)_24%,transparent)] px-5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[color-mix(in_srgb,var(--skyblue)_38%,transparent)] bg-[color-mix(in_srgb,var(--skyblue)_12%,var(--background))]">
                <Image src={AiAssistantLogoSrc} alt="" width={30} height={30} aria-hidden="true" className="h-7.5 w-7.5 object-contain" />
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold text-[var(--foreground)]">{AiAssistantName}</h2>
                <p className="truncate text-xs text-[color-mix(in_srgb,var(--foreground)_58%,transparent)]">{AiAssistantSubtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {AiAssistantVoiceRepliesEnabled ? (
                <button
                  type="button"
                  onClick={speech.toggleVoiceReply}
                  disabled={!speech.isSpeechSynthesisSupported}
                  aria-label={speech.isVoiceReplyEnabled ? "Turn off voice replies" : "Turn on voice replies"}
                  title={speech.isSpeechSynthesisSupported ? "Voice replies" : "Voice replies are not supported in this browser"}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[color-mix(in_srgb,var(--foreground)_58%,transparent)] transition hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,transparent)] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {speech.isVoiceReplyEnabled ? (
                    <Volume2 className="h-4.5 w-4.5 text-skyblue" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-4.5 w-4.5" aria-hidden="true" />
                  )}
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setIsDraftMenuOpen(false);
                  startNewChat();
                }}
                aria-label="New chat"
                title="New chat"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[color-mix(in_srgb,var(--foreground)_58%,transparent)] transition hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,transparent)] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
              >
                <SquarePen className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={closeChat}
                aria-label={`Close ${AiAssistantName}`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[color-mix(in_srgb,var(--foreground)_58%,transparent)] transition hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,transparent)] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
              >
                <X className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </div>
          </header>

          {guidedProgress ? <AiAssistantGuidedProgress progress={guidedProgress} /> : null}

          <div
            ref={messagesContainerRef}
            onScroll={(event) => saveMessagesScroll(event.currentTarget)}
            className="flex-1 space-y-3 overflow-y-auto px-5 py-4"
          >
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={message.role === "user" ? "flex justify-end" : "flex justify-start"}>
                {message.role === "assistant" && message.content.includes(`\n${AiAssistantCheckLinePrefix}`) ? (
                  <div className="max-w-[90%] rounded-lg border border-[color-mix(in_srgb,var(--skyblue)_24%,transparent)] bg-[color-mix(in_srgb,var(--skyblue)_10%,var(--background))] px-3 py-2 text-sm leading-5 text-[var(--foreground)]">
                    {message.content.split("\n").map((line, lineIndex) =>
                      line.startsWith(AiAssistantCheckLinePrefix) ? (
                        <p key={lineIndex} className="flex items-start gap-1.5">
                          <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                          <span className="min-w-0">{line.slice(AiAssistantCheckLinePrefix.length)}</span>
                        </p>
                      ) : line ? (
                        <p key={lineIndex} className={lineIndex === 0 ? "font-medium" : undefined}>
                          {line}
                        </p>
                      ) : (
                        <div key={lineIndex} className="h-2" aria-hidden="true" />
                      ),
                    )}
                  </div>
                ) : (
                  <p
                    className={
                      message.role === "user"
                        ? "theme-accent-contrast-text max-w-[85%] whitespace-pre-wrap rounded-lg bg-skyblue px-3 py-2 text-sm leading-5"
                        : "max-w-[85%] whitespace-pre-wrap rounded-lg border border-[color-mix(in_srgb,var(--skyblue)_24%,transparent)] bg-[color-mix(in_srgb,var(--skyblue)_10%,var(--background))] px-3 py-2 text-sm leading-5 text-[var(--foreground)]"
                    }
                  >
                    {message.content}
                  </p>
                )}
              </div>
            ))}
            {isSourcePickerActive ? (
              <div className="space-y-2 px-1">
                <input
                  type="search"
                  value={sourcePickerSearchText}
                  onChange={(event) => setSourcePickerSearchText(event.target.value)}
                  placeholder={sourcePickerSearchPlaceholder}
                  aria-label="Search source vouchers"
                  className="app-theme-field min-h-9 w-full rounded-md border px-3 text-xs outline-none transition focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
                />
                <p className="text-[11px] text-[color-mix(in_srgb,var(--foreground)_58%,transparent)]" aria-live="polite">
                  {sourcePickerLoading
                    ? "Loading source documents…"
                    : sourcePickerCompanyUnavailable
                      ? "Select a company to browse source documents."
                      : sourcePickerError
                        ? "Could not load source documents. You can start a blank voucher instead."
                        : sourcePickerNoMatches
                          ? "No matching source documents. Search by number or supplier, or start a blank voucher."
                          : "Showing up to 3 matching source documents. Search to narrow the list."}
                </p>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Source document choices">
                  {[...sourcePickerChoices, ...suggestedChoices].slice(0, 4).map((choice) => (
                    <button
                      key={`${choice.value}-${choice.label}`}
                      type="button"
                      onClick={() => selectSuggestedChoice(choice)}
                      disabled={isSending}
                      className="max-w-full rounded-full border border-[color-mix(in_srgb,var(--skyblue)_40%,transparent)] bg-[var(--background)] px-3 py-1.5 text-left text-xs font-medium text-[var(--foreground)] transition hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,var(--background))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {choice.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : isGuidedLookupActive ? (
              <div className="space-y-2 px-1">
                <input
                  type="search"
                  value={guidedLookupSearchText}
                  onChange={(event) => setGuidedLookupSearchText(event.target.value)}
                  placeholder={guidedLookupSearchPlaceholder}
                  aria-label={`Search ${guidedLookupLabels.plural}`}
                  className="app-theme-field min-h-9 w-full rounded-md border px-3 text-xs outline-none transition focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
                />
                <p className="text-[11px] text-[color-mix(in_srgb,var(--foreground)_58%,transparent)]" aria-live="polite">
                  {guidedLookupLoading
                    ? `Loading active ${guidedLookupLabels.plural}…`
                    : guidedLookupCompanyUnavailable
                      ? "Select a company to browse choices."
                      : guidedLookupError
                        ? `Could not load ${guidedLookupLabels.plural}. You can still use the available chat choices.`
                        : guidedLookupNoMatches
                          ? `No matching active ${guidedLookupLabels.plural}. Search by ${guidedLookupLabels.search} to narrow the list.`
                          : `Showing matching active ${guidedLookupLabels.plural}. Search by ${guidedLookupLabels.search} to narrow the list.`}
                </p>
                <div className="flex flex-wrap gap-2" role="group" aria-label={guidedLookupLabels.group}>
                  {[...guidedLookupChoices, ...suggestedChoices].slice(0, 5).map((choice) => (
                    <button
                      key={`${choice.value}-${choice.label}`}
                      type="button"
                      onClick={() => selectSuggestedChoice(choice)}
                      disabled={isSending}
                      className="max-w-full rounded-full border border-[color-mix(in_srgb,var(--skyblue)_40%,transparent)] bg-[var(--background)] px-3 py-1.5 text-left text-xs font-medium text-[var(--foreground)] transition hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,var(--background))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {choice.label}
                    </button>
                  ))}
                </div>
                {cashAdvanceTypeCreateOptionVisible ? (
                  <button
                    type="button"
                    onClick={openCashAdvanceTypeDrawer}
                    disabled={isSending}
                    className="rounded-full border border-[color-mix(in_srgb,var(--skyblue)_40%,transparent)] bg-[var(--background)] px-3 py-1.5 text-left text-xs font-medium text-[var(--foreground)] transition hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,var(--background))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Add Cash Advance Type
                  </button>
                ) : null}
                {partyCreateOptionVisible && !isMissingPartyFormActive ? (
                  <button
                    type="button"
                    onClick={() => selectSuggestedChoice({ label: `Add ${guidedLookupSearchText.trim()}`, value: "__create_party__" })}
                    disabled={isSending}
                    className="rounded-full border border-[color-mix(in_srgb,var(--skyblue)_40%,transparent)] bg-[var(--background)] px-3 py-1.5 text-left text-xs font-medium text-[var(--foreground)] transition hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,var(--background))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Add “{guidedLookupSearchText.trim()}” to Parties
                  </button>
                ) : null}
                {projectCreateOptionVisible && !isMissingProjectFormActive ? (
                  <button
                    type="button"
                    onClick={() => selectSuggestedChoice({ label: `Add ${guidedLookupSearchText.trim()}`, value: "__create_project__" })}
                    disabled={isSending}
                    className="rounded-full border border-[color-mix(in_srgb,var(--skyblue)_40%,transparent)] bg-[var(--background)] px-3 py-1.5 text-left text-xs font-medium text-[var(--foreground)] transition hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,var(--background))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Add “{guidedLookupSearchText.trim()}” to Project Maintenance
                  </button>
                ) : null}
                {responsibilityCenterCreateOptionVisible ? (
                  <button
                    type="button"
                    onClick={() =>
                      selectSuggestedChoice({ label: `Add ${guidedLookupSearchText.trim()}`, value: "__create_responsibility_center__" })
                    }
                    disabled={isSending}
                    className="rounded-full border border-[color-mix(in_srgb,var(--skyblue)_40%,transparent)] bg-[var(--background)] px-3 py-1.5 text-left text-xs font-medium text-[var(--foreground)] transition hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,var(--background))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Add “{guidedLookupSearchText.trim()}” as a Responsibility Center
                  </button>
                ) : null}
              </div>
            ) : isItemPickerActive ? (
              <div className="space-y-2 px-1">
                <input
                  type="search"
                  value={itemSearchText}
                  onChange={(event) => setItemSearchText(event.target.value)}
                  placeholder="Search items by name, code, or barcode"
                  aria-label="Search purchasable items"
                  className="app-theme-field min-h-9 w-full rounded-md border px-3 text-xs outline-none transition focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
                />
                <p className="text-[11px] text-[color-mix(in_srgb,var(--foreground)_58%,transparent)]" aria-live="polite">
                  {itemSearchLoading
                    ? "Loading your purchasable items…"
                    : itemSearchCompanyUnavailable
                      ? "Select a company to browse items, or type your own item."
                      : itemSearchError
                        ? "Could not load the item catalog. You can still type your own item."
                        : itemSearchMatchCount > 0
                          ? `Showing matching purchasable items. Add an unlisted item to Item Management if needed.`
                          : "No matching catalog items. You can type it for this draft or add it to Item Management."}
                </p>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Purchase item choices">
                  {itemPickerChoices.slice(0, 4).map((choice) => (
                    <button
                      key={`${choice.value}-${choice.label}`}
                      type="button"
                      onClick={() => selectSuggestedChoice(choice)}
                      disabled={isSending}
                      className="max-w-full rounded-full border border-[color-mix(in_srgb,var(--skyblue)_40%,transparent)] bg-[var(--background)] px-3 py-1.5 text-left text-xs font-medium text-[var(--foreground)] transition hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,var(--background))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {choice.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : suggestedChoices.some((choice) => choice.value === AiAssistantReviewChoiceValues.Prepare) ? (
              <div className="space-y-2 pl-1" role="group" aria-label="Review actions">
                <p className="text-xs font-medium text-[color-mix(in_srgb,var(--foreground)_70%,transparent)]">Would you like to:</p>
                {suggestedChoices.map((choice) => {
                  const isPrimary = choice.value === AiAssistantReviewChoiceValues.Prepare;
                  const Icon = isPrimary ? Check : choice.value === AiAssistantReviewChoiceValues.Restart ? RotateCcw : X;
                  return (
                    <button
                      key={`${choice.value}-${choice.label}`}
                      type="button"
                      onClick={() => selectSuggestedChoice(choice)}
                      disabled={isSending}
                      className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 disabled:cursor-not-allowed disabled:opacity-50 ${
                        isPrimary
                          ? "theme-accent-contrast-text bg-skyblue hover:bg-skyblue/85"
                          : "border border-[color-mix(in_srgb,var(--skyblue)_40%,transparent)] bg-[var(--background)] text-[var(--foreground)] hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,var(--background))]"
                      }`}
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${isPrimary ? "" : "text-skyblue"}`} aria-hidden="true" />
                      {choice.label}
                    </button>
                  );
                })}
              </div>
            ) : suggestedChoices.length > 0 ? (
              <div className="flex flex-wrap gap-2 pl-1" role="group" aria-label="Suggested replies">
                {suggestedChoices.map((choice) => (
                  <button
                    key={`${choice.value}-${choice.label}`}
                    type="button"
                    onClick={() => selectSuggestedChoice(choice)}
                    disabled={isSending}
                    className="max-w-full rounded-full border border-[color-mix(in_srgb,var(--skyblue)_40%,transparent)] bg-[var(--background)] px-3 py-1.5 text-left text-xs font-medium text-[var(--foreground)] transition hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,var(--background))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {choice.label}
                  </button>
                ))}
              </div>
            ) : null}
            {isApvLinesFormActive ? (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  openApvWithLines();
                }}
                className="space-y-2 rounded-lg border border-[color-mix(in_srgb,var(--skyblue)_28%,transparent)] bg-[color-mix(in_srgb,var(--skyblue)_7%,var(--background))] p-3"
                aria-label={`${apvLinesDocumentLabel} expense lines`}
              >
                <div>
                  <h3 className="text-xs font-semibold">{isPjLinesFormActive ? "PJ debit lines" : "APV expense lines"}</h3>
                  <p className="mt-1 text-[11px] text-[color-mix(in_srgb,var(--foreground)_62%,transparent)]" aria-live="polite">
                    {apvAccountsLoading
                      ? "Loading accounts…"
                      : apvAccountsError
                        ? "Could not load accounts. Close and reopen the chat to try again."
                        : "Fill in each line. Blank lines are skipped."}
                  </p>
                </div>
                {apvSupplierName ? (
                  <p className="text-[11px] text-[color-mix(in_srgb,var(--foreground)_70%,transparent)]">
                    {isPjLinesFormActive ? "Vendor" : "Party Name"}: <span className="font-semibold">{apvSupplierName}</span>
                    {apvProjectName ? (
                      <>
                        {" · "}Project: <span className="font-semibold">{apvProjectName}</span>
                      </>
                    ) : null}
                  </p>
                ) : null}
                {apvLineDrafts.map((draft, index) => (
                  <fieldset
                    key={draft.key}
                    className="space-y-2 rounded-md border border-[color-mix(in_srgb,var(--skyblue)_22%,transparent)] bg-[var(--background)] p-2"
                  >
                    <div className="flex items-center justify-between">
                      <legend className="text-[11px] font-semibold">Line {index + 1}</legend>
                      <button
                        type="button"
                        onClick={() => removeApvLineDraft(draft.key)}
                        aria-label={`Remove line ${index + 1}`}
                        title="Remove line"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[color-mix(in_srgb,var(--foreground)_58%,transparent)] hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,transparent)] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="space-y-1 text-xs font-medium">
                      <span id={`${draft.key}-account`}>Account / Allocation *</span>
                      <ChartAccountDropdown
                        accounts={apvAccountOptions}
                        ariaLabelledBy={`${draft.key}-account`}
                        emptyMessage={apvAccountsLoading ? "Loading accounts..." : "No account allocations found."}
                        value={draft.accountId || draft.accountName}
                        valueField={draft.accountId ? "id" : "accountName"}
                        isClearable
                        placeholder="Select account / allocation"
                        searchPlaceholder="Search account code or allocation"
                        onChange={() => undefined}
                        onSelectAccount={(account) => setApvLineAccount(draft.key, account)}
                      />
                    </div>
                    <label className="block space-y-1 text-xs font-medium">
                      <span>Particulars *</span>
                      <input
                        value={draft.particulars}
                        onChange={(event) => updateApvLineDraft(draft.key, "particulars", event.target.value)}
                        maxLength={500}
                        className="app-theme-field min-h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-skyblue"
                      />
                    </label>
                    <label className="block space-y-1 text-xs font-medium">
                      <span>Gross Amount *</span>
                      <input
                        value={draft.amount}
                        onChange={(event) => updateApvLineDraft(draft.key, "amount", event.target.value)}
                        inputMode="decimal"
                        placeholder="0.00"
                        className="app-theme-field min-h-9 w-full rounded-md border px-2.5 text-right text-xs outline-none focus:border-skyblue"
                      />
                    </label>
                  </fieldset>
                ))}
                {accountCreateOptionVisible ? (
                  <p className="text-[11px] text-[color-mix(in_srgb,var(--foreground)_58%,transparent)]">
                    Need a new account?{" "}
                    <a href={chartOfAccountsHref} target="_blank" rel="noopener noreferrer" className="font-medium text-skyblue underline">
                      Add it in Chart of Accounts
                    </a>
                    , then come back. The list refreshes automatically.
                  </p>
                ) : null}
                {isPjLinesFormActive ? (
                  <div className="space-y-1 rounded-md border border-[color-mix(in_srgb,var(--skyblue)_22%,transparent)] bg-[var(--background)] p-2 text-xs font-medium">
                    <span id="pj-payable-account">Payable account (credit) *</span>
                    <ChartAccountDropdown
                      accounts={pjPayableAccountOptions}
                      ariaLabelledBy="pj-payable-account"
                      emptyMessage={pjPayableAccountsLoading ? "Loading payable accounts..." : "No payable accounts found."}
                      value={pjPayableAccount?.accountCode ?? ""}
                      valueField="accountNumber"
                      isClearable
                      placeholder="Select payable account"
                      searchPlaceholder="Search account code or title"
                      onChange={() => undefined}
                      onSelectAccount={(account) => setPjPayableAccount(account)}
                    />
                    <p className="text-[11px] font-normal text-[color-mix(in_srgb,var(--foreground)_62%,transparent)]">
                      One credit line for the total is added here, charged to the Vendor, so the entries balance.
                    </p>
                  </div>
                ) : null}
                {apvLinesError ? (
                  <p className="text-[11px] font-medium text-coralpink" role="alert">
                    {apvLinesError}
                  </p>
                ) : null}
                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={addApvLineDraft}
                    className="rounded-md border border-[color-mix(in_srgb,var(--skyblue)_40%,transparent)] px-3 py-1.5 text-xs font-medium hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,var(--background))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
                  >
                    Add line
                  </button>
                  <button
                    type="submit"
                    className="theme-accent-contrast-text rounded-md bg-skyblue px-3 py-1.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
                  >
                    Open {apvLinesDocumentLabel}
                  </button>
                </div>
              </form>
            ) : null}
            {isDvLinesFormActive ? (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  openDvWithLines();
                }}
                className="space-y-2 rounded-lg border border-[color-mix(in_srgb,var(--skyblue)_28%,transparent)] bg-[color-mix(in_srgb,var(--skyblue)_7%,var(--background))] p-3"
                aria-label={`${dvLinesDocumentLabel} detail lines`}
              >
                <div>
                  <h3 className="text-xs font-semibold">{dvLinesDocumentLabel} detail lines</h3>
                  <p className="mt-1 text-[11px] text-[color-mix(in_srgb,var(--foreground)_62%,transparent)]" aria-live="polite">
                    {dvDisbursementTypesLoading
                      ? "Loading Disbursement Types…"
                      : dvDisbursementTypesError
                        ? "Could not load Disbursement Types. Close and reopen the chat to try again."
                        : "Fill in each line. Blank lines are skipped."}
                  </p>
                </div>
                {dvSummary?.partyName ? (
                  <p className="text-[11px] text-[color-mix(in_srgb,var(--foreground)_70%,transparent)]">
                    Party Name: <span className="font-semibold">{dvSummary.partyName}</span>
                    {dvSummary.projectName ? (
                      <>
                        {" · "}Project: <span className="font-semibold">{dvSummary.projectName}</span>
                      </>
                    ) : null}
                    {dvSummary.responsibilityCenterName ? (
                      <>
                        {" · "}Responsibility Center: <span className="font-semibold">{dvSummary.responsibilityCenterName}</span>
                      </>
                    ) : null}
                  </p>
                ) : null}
                {dvLineDrafts.map((draft, index) => (
                  <fieldset
                    key={draft.key}
                    className="space-y-2 rounded-md border border-[color-mix(in_srgb,var(--skyblue)_22%,transparent)] bg-[var(--background)] p-2"
                  >
                    <div className="flex items-center justify-between">
                      <legend className="text-[11px] font-semibold">Line {index + 1}</legend>
                      <button
                        type="button"
                        onClick={() => removeDvLineDraft(draft.key)}
                        aria-label={`Remove line ${index + 1}`}
                        title="Remove line"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[color-mix(in_srgb,var(--foreground)_58%,transparent)] hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,transparent)] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="space-y-1 text-xs font-medium">
                      <span id={`${draft.key}-disbursement-type`}>Disbursement Type *</span>
                      <ChartAccountDropdown
                        accounts={dvDisbursementTypeOptions}
                        ariaLabelledBy={`${draft.key}-disbursement-type`}
                        showAccountTypeFallback={false}
                        accountCode={draft.accountCode}
                        emptyMessage={dvDisbursementTypesLoading ? "Loading Disbursement Types..." : "No Disbursement Types found."}
                        value={draft.disbursementType}
                        valueField="accountName"
                        isClearable
                        addAction={
                          canCreateDisbursementType
                            ? { label: "Add Disbursement Type", onClick: () => openDisbursementTypeDrawer(draft.key) }
                            : undefined
                        }
                        placeholder="Select Disbursement Type"
                        searchPlaceholder="Search Disbursement Type"
                        onChange={() => undefined}
                        onSelectAccount={(account) => setDvLineDisbursementType(draft.key, account)}
                      />
                    </div>
                    <label className="block space-y-1 text-xs font-medium">
                      <span>Particulars *</span>
                      <input
                        value={draft.particulars}
                        onChange={(event) => updateDvLineDraft(draft.key, "particulars", event.target.value)}
                        maxLength={500}
                        className="app-theme-field min-h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-skyblue"
                      />
                    </label>
                    <label className="block space-y-1 text-xs font-medium">
                      <span>Gross Amount *</span>
                      <input
                        value={draft.amount}
                        onChange={(event) => updateDvLineDraft(draft.key, "amount", event.target.value)}
                        inputMode="decimal"
                        placeholder="0.00"
                        className="app-theme-field min-h-9 w-full rounded-md border px-2.5 text-right text-xs outline-none focus:border-skyblue"
                      />
                    </label>
                  </fieldset>
                ))}
                {dvLinesError ? (
                  <p className="text-[11px] font-medium text-coralpink" role="alert">
                    {dvLinesError}
                  </p>
                ) : null}
                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={addDvLineDraft}
                    className="rounded-md border border-[color-mix(in_srgb,var(--skyblue)_40%,transparent)] px-3 py-1.5 text-xs font-medium hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,var(--background))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
                  >
                    Add line
                  </button>
                  <button
                    type="submit"
                    className="theme-accent-contrast-text rounded-md bg-skyblue px-3 py-1.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
                  >
                    Open {dvLinesDocumentLabel}
                  </button>
                </div>
              </form>
            ) : null}
            {isMissingItemFormActive ? (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void saveMissingItem();
                }}
                className="space-y-2 rounded-lg border border-[color-mix(in_srgb,var(--skyblue)_28%,transparent)] bg-[color-mix(in_srgb,var(--skyblue)_7%,var(--background))] p-3"
              >
                <div>
                  <h3 className="text-xs font-semibold">Add item to Item Management</h3>
                  <p className="mt-0.5 text-[11px] text-[color-mix(in_srgb,var(--foreground)_62%,transparent)]">
                    Review the details before saving this item to your company catalog. Need full product setup?{" "}
                    <a href={itemManagementHref} target="_blank" rel="noopener noreferrer" className="font-medium text-skyblue underline">
                      Open Item Management
                    </a>
                  </p>
                </div>
                <label className="block space-y-1 text-xs font-medium">
                  <span>Item name *</span>
                  <input
                    value={missingItemName}
                    onChange={(event) => setMissingItemName(event.target.value)}
                    maxLength={150}
                    className="app-theme-field min-h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-skyblue"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block space-y-1 text-xs font-medium">
                    <span>Item type *</span>
                    <select
                      value={missingItemType}
                      onChange={(event) => setMissingItemType(event.target.value as typeof missingItemType)}
                      className="app-theme-field min-h-9 w-full rounded-md border px-2 text-xs outline-none focus:border-skyblue"
                    >
                      {itemTypeOptions.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block space-y-1 text-xs font-medium">
                    <span>Unit of measure *</span>
                    <select
                      value={missingItemUomId}
                      onChange={(event) => setMissingItemUomId(event.target.value)}
                      className="app-theme-field min-h-9 w-full rounded-md border px-2 text-xs outline-none focus:border-skyblue"
                    >
                      <option value="">Select unit</option>
                      {itemUomOptions.map((unit) => (
                        <option key={unit.value} value={unit.value}>
                          {unit.name}
                          {unit.description ? ` (${unit.description})` : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                {isMissingUomFormActive ? (
                  <div
                    role="group"
                    aria-label="Add unit of measure"
                    className="space-y-2 rounded-md border border-[color-mix(in_srgb,var(--skyblue)_28%,transparent)] bg-[var(--background)] p-2.5"
                  >
                    <div>
                      <h4 className="text-xs font-semibold">Add unit of measure</h4>
                      <p className="mt-0.5 text-[11px] text-[color-mix(in_srgb,var(--foreground)_62%,transparent)]">
                        Saved to Unit of Measurement and selected for this item.
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="block space-y-1 text-xs font-medium">
                        <span>Unit name *</span>
                        <input
                          value={missingUomValues.name}
                          onChange={(event) => updateMissingUomValue("name", event.target.value)}
                          placeholder="Piece"
                          className="app-theme-field min-h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-skyblue"
                        />
                      </label>
                      <label className="block space-y-1 text-xs font-medium">
                        <span>Symbol *</span>
                        <input
                          value={missingUomValues.symbol}
                          onChange={(event) => updateMissingUomValue("symbol", event.target.value)}
                          placeholder="PC"
                          className="app-theme-field min-h-9 w-full rounded-md border px-2.5 text-xs uppercase outline-none focus:border-skyblue"
                        />
                      </label>
                    </div>
                    <label className="block space-y-1 text-xs font-medium">
                      <span>Quantity type *</span>
                      <select
                        value={missingUomValues.quantityMode}
                        onChange={(event) =>
                          updateMissingUomValue("quantityMode", event.target.value as typeof missingUomValues.quantityMode)
                        }
                        className="app-theme-field min-h-9 w-full rounded-md border px-2 text-xs outline-none focus:border-skyblue"
                      >
                        {missingUomQuantityModeOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    {missingUomError ? (
                      <p role="alert" className="text-xs text-red-600">
                        {missingUomError}
                      </p>
                    ) : null}
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void saveMissingUom()}
                        disabled={missingUomBusy}
                        className="rounded-full bg-skyblue px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                      >
                        {missingUomBusy ? "Saving unit…" : "Save unit"}
                      </button>
                      <button
                        type="button"
                        onClick={closeMissingUomForm}
                        disabled={missingUomBusy}
                        className="rounded-full border px-3 py-1.5 text-xs disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : itemRegistrationCompanyUnavailable ? null : (
                  <button type="button" onClick={openMissingUomForm} className="text-[11px] font-medium text-skyblue underline">
                    + Add a new unit of measure
                  </button>
                )}
                <label className="block space-y-1 text-xs font-medium">
                  <span>Item category *</span>
                  <select
                    value={missingItemCategoryId}
                    onChange={(event) => setMissingItemCategoryId(event.target.value)}
                    className="app-theme-field min-h-9 w-full rounded-md border px-2 text-xs outline-none focus:border-skyblue"
                  >
                    <option value="">Select active category</option>
                    {itemCategoryOptions.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block space-y-1 text-xs font-medium">
                    <span>Standard cost</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={missingItemCost}
                      onChange={(event) => setMissingItemCost(event.target.value)}
                      placeholder="0.00"
                      className="app-theme-field min-h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-skyblue"
                    />
                  </label>
                  <label className="block space-y-1 text-xs font-medium">
                    <span>Wholesale price</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={missingItemWholesalePrice}
                      onChange={(event) => setMissingItemWholesalePrice(event.target.value)}
                      placeholder="0.00"
                      className="app-theme-field min-h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-skyblue"
                    />
                  </label>
                </div>
                {itemRegistrationCompanyUnavailable ? null : itemRegistrationCodeRequired ? (
                  <label className="block space-y-1 text-xs font-medium">
                    <span>Item code *</span>
                    <input
                      value={missingItemCode}
                      onChange={(event) => setMissingItemCode(event.target.value)}
                      maxLength={50}
                      className="app-theme-field min-h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-skyblue"
                    />
                  </label>
                ) : (
                  <p className="text-[11px] text-[color-mix(in_srgb,var(--foreground)_62%,transparent)]">
                    Item code: {itemRegistrationCodePreview || "Generated when saved"}
                  </p>
                )}
                {itemRegistrationLoading ? <p className="text-[11px]">Loading categories and units…</p> : null}
                {itemRegistrationCompanyUnavailable ? (
                  <p role="alert" className="text-xs text-amber-700">
                    Select a company from the header to load its item codes, categories, and units.
                  </p>
                ) : null}
                {itemRegistrationReferenceError ? (
                  <div role="alert" className="space-y-1 text-xs text-red-600">
                    <p>{itemRegistrationReferenceError}</p>
                    <button type="button" onClick={retryItemRegistrationReferences} className="underline">
                      Retry loading options
                    </button>
                  </div>
                ) : null}
                {itemRegistrationMissingCategory || itemRegistrationMissingUom ? (
                  <div role="status" className="space-y-1.5 rounded-md border border-amber-300 bg-amber-50/60 p-2 text-xs text-amber-800">
                    {itemRegistrationMissingCategory ? (
                      <p>
                        No active purchasable item category yet.{" "}
                        <a href={itemCategoryManagementHref} target="_blank" rel="noopener noreferrer" className="font-medium underline">
                          Open Item Management
                        </a>{" "}
                        to create or manage one.
                      </p>
                    ) : null}
                    {itemRegistrationMissingUom ? (
                      <p>
                        No active unit of measure yet.{" "}
                        {isMissingUomFormActive ? null : (
                          <>
                            <button type="button" onClick={openMissingUomForm} className="font-medium underline">
                              Add one here
                            </button>{" "}
                            or{" "}
                          </>
                        )}
                        <a href={unitOfMeasureManagementHref} target="_blank" rel="noopener noreferrer" className="font-medium underline">
                          Open Unit of Measure Management
                        </a>
                        .
                      </p>
                    ) : null}
                    <p className="text-[11px]">
                      These open in a new tab so this draft stays here. Options refresh when you return.{" "}
                      <button
                        type="button"
                        onClick={retryItemRegistrationReferences}
                        disabled={itemRegistrationRefreshing}
                        className="font-medium underline disabled:opacity-50"
                      >
                        {itemRegistrationRefreshing ? "Refreshing…" : "Refresh options"}
                      </button>
                    </p>
                  </div>
                ) : null}
                {itemRegistrationError ? (
                  <p role="alert" className="text-xs text-red-600">
                    {itemRegistrationError}
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={itemRegistrationBusy || itemRegistrationLoading}
                    className="rounded-full bg-skyblue px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {itemRegistrationBusy ? "Saving item…" : "Save item and add to draft"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsMissingItemFormActive(false)}
                    disabled={itemRegistrationBusy}
                    className="rounded-full border px-3 py-1.5 text-xs disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}
            {isMissingPartyFormActive ? (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void saveMissingParty();
                }}
                className="space-y-2 rounded-lg border border-[color-mix(in_srgb,var(--skyblue)_28%,transparent)] bg-[color-mix(in_srgb,var(--skyblue)_7%,var(--background))] p-3"
              >
                <div>
                  <h3 className="text-xs font-semibold">Add {isDvPartyPickerActive ? "party" : "vendor"} to Parties</h3>
                  <p className="mt-0.5 text-[11px] text-[color-mix(in_srgb,var(--foreground)_62%,transparent)]">
                    Review the details before saving. The new active party will be selected for this draft.
                  </p>
                </div>
                <label className="block space-y-1 text-xs font-medium">
                  <span>Party Classification *</span>
                  <select
                    value={missingPartyClassification}
                    onChange={(event) => setMissingPartyClassification(event.target.value as typeof missingPartyClassification)}
                    className="app-theme-field min-h-9 w-full rounded-md border px-2 text-xs outline-none focus:border-skyblue"
                  >
                    {PartyClassificationOptions.map((classification) => (
                      <option key={classification} value={classification}>
                        {classification}
                      </option>
                    ))}
                  </select>
                </label>
                {missingPartyClassification === "Individual" ? (
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block space-y-1 text-xs font-medium">
                      <span>First name *</span>
                      <input
                        value={missingPartyFirstName}
                        onChange={(event) => setMissingPartyFirstName(event.target.value)}
                        className="app-theme-field min-h-9 w-full rounded-md border px-2 text-xs"
                      />
                    </label>
                    <label className="block space-y-1 text-xs font-medium">
                      <span>Last name *</span>
                      <input
                        value={missingPartyLastName}
                        onChange={(event) => setMissingPartyLastName(event.target.value)}
                        className="app-theme-field min-h-9 w-full rounded-md border px-2 text-xs"
                      />
                    </label>
                  </div>
                ) : (
                  <>
                    <label className="block space-y-1 text-xs font-medium">
                      <span>Party name *</span>
                      <input
                        value={missingPartyName}
                        onChange={(event) => setMissingPartyName(event.target.value)}
                        maxLength={255}
                        className="app-theme-field min-h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-skyblue"
                      />
                    </label>
                    <label className="block space-y-1 text-xs font-medium">
                      <span>Party Entity *</span>
                      <select
                        value={missingPartyEntityType}
                        onChange={(event) => setMissingPartyEntityType(event.target.value)}
                        className="app-theme-field min-h-9 w-full rounded-md border px-2 text-xs outline-none focus:border-skyblue"
                      >
                        {partyEntityTypeOptions.map((option) => (
                          <option key={option.name} value={option.name}>
                            {option.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  </>
                )}
                {isDvPartyPickerActive ? (
                  <label className="block space-y-1 text-xs font-medium">
                    <span>Party type *</span>
                    <select
                      value={missingPartyType}
                      onChange={(event) => setMissingPartyType(event.target.value as typeof missingPartyType)}
                      className="app-theme-field min-h-9 w-full rounded-md border px-2 text-xs outline-none focus:border-skyblue"
                    >
                      {missingPartyClassification === "Individual" ? <option value="Employee">Employee</option> : null}
                      <option value="Vendor">Vendor</option>
                      <option value="Customer">Customer</option>
                    </select>
                  </label>
                ) : null}
                {missingPartyType === "Employee" ? (
                  <label className="block space-y-1 text-xs font-medium">
                    <span>Default Employee Payable Account *</span>
                    <select
                      value={missingPartyEmployeePayableAccount}
                      onChange={(event) => setMissingPartyEmployeePayableAccount(event.target.value)}
                      disabled={partyEmployeePayableAccountsLoading}
                      className="app-theme-field min-h-9 w-full rounded-md border px-2 text-xs outline-none focus:border-skyblue"
                    >
                      <option value="">{partyEmployeePayableAccountsLoading ? "Loading accounts…" : "Select an account"}</option>
                      {partyEmployeePayableAccountOptions.map((account) => (
                        <option key={account.id} value={account.id}>
                          {account.accountNumber} – {account.accountTitle}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : null}
                {partyRegistrationCodeRequired ? (
                  <label className="block space-y-1 text-xs font-medium">
                    <span>Party code *</span>
                    <input
                      value={missingPartyCode}
                      onChange={(event) => setMissingPartyCode(event.target.value)}
                      maxLength={50}
                      className="app-theme-field min-h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-skyblue"
                    />
                  </label>
                ) : (
                  <p className="text-[11px] text-[color-mix(in_srgb,var(--foreground)_62%,transparent)]">
                    Party code: {partyRegistrationCodePreview || "Generated when saved"}
                  </p>
                )}
                {!partyRegistrationCanCreate ? (
                  <p className="text-xs text-amber-700">Your role does not have permission to create Party records.</p>
                ) : null}
                {partyRegistrationError ? (
                  <p role="alert" className="text-xs text-red-600">
                    {partyRegistrationError}
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={partyRegistrationBusy || !partyRegistrationCanCreate}
                    className="rounded-full bg-skyblue px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {partyRegistrationBusy ? "Saving party…" : "Save party and use in draft"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsMissingPartyFormActive(false)}
                    disabled={partyRegistrationBusy}
                    className="rounded-full border px-3 py-1.5 text-xs disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}
            {isMissingProjectFormActive ? (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void saveMissingProject();
                }}
                className="space-y-2 rounded-lg border border-[color-mix(in_srgb,var(--skyblue)_28%,transparent)] bg-[color-mix(in_srgb,var(--skyblue)_7%,var(--background))] p-3"
              >
                <div>
                  <h3 className="text-xs font-semibold">Add project to Project Maintenance</h3>
                  <p className="mt-0.5 text-[11px] text-[color-mix(in_srgb,var(--foreground)_62%,transparent)]">
                    The project code is generated when saved.
                  </p>
                </div>
                <label className="block space-y-1 text-xs font-medium">
                  <span>Project name *</span>
                  <input
                    value={missingProjectValues.projectName}
                    onChange={(event) => updateMissingProjectValue("projectName", event.target.value)}
                    maxLength={150}
                    className="app-theme-field min-h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-skyblue"
                  />
                </label>
                <label className="block space-y-1 text-xs font-medium">
                  <span>Project budget</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={missingProjectValues.projectBudget}
                    onChange={(event) => updateMissingProjectValue("projectBudget", event.target.value)}
                    placeholder="0.00"
                    className="app-theme-field min-h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-skyblue"
                  />
                </label>
                <label className="block space-y-1 text-xs font-medium">
                  <span>Address</span>
                  <input
                    value={missingProjectValues.address}
                    onChange={(event) => updateMissingProjectValue("address", event.target.value)}
                    maxLength={500}
                    className="app-theme-field min-h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-skyblue"
                  />
                </label>
                <label className="block space-y-1 text-xs font-medium">
                  <span>Description</span>
                  <input
                    value={missingProjectValues.description}
                    onChange={(event) => updateMissingProjectValue("description", event.target.value)}
                    maxLength={500}
                    className="app-theme-field min-h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-skyblue"
                  />
                </label>
                {missingProjectError ? (
                  <p role="alert" className="text-xs text-red-600">
                    {missingProjectError}
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={missingProjectBusy}
                    className="rounded-full bg-skyblue px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {missingProjectBusy ? "Saving project…" : "Save project and use in draft"}
                  </button>
                  <button
                    type="button"
                    onClick={closeMissingProjectForm}
                    disabled={missingProjectBusy}
                    className="rounded-full border px-3 py-1.5 text-xs disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}
            {isMissingResponsibilityCenterFormActive ? (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void saveMissingResponsibilityCenter();
                }}
                className="space-y-2 rounded-lg border border-[color-mix(in_srgb,var(--skyblue)_28%,transparent)] bg-[color-mix(in_srgb,var(--skyblue)_7%,var(--background))] p-3"
              >
                <div>
                  <h3 className="text-xs font-semibold">Add Responsibility Center</h3>
                  <p className="mt-0.5 text-[11px] text-[color-mix(in_srgb,var(--foreground)_62%,transparent)]">
                    The code is generated from the type when saved.
                  </p>
                </div>
                <label className="block space-y-1 text-xs font-medium">
                  <span>Name *</span>
                  <input
                    value={missingResponsibilityCenterValues.name}
                    onChange={(event) => updateMissingResponsibilityCenterValue("name", event.target.value)}
                    maxLength={150}
                    className="app-theme-field min-h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-skyblue"
                  />
                </label>
                <label className="block space-y-1 text-xs font-medium">
                  <span>Classification *</span>
                  <select
                    value={missingResponsibilityCenterValues.classificationId}
                    onChange={(event) => updateMissingResponsibilityCenterValue("classificationId", event.target.value)}
                    disabled={responsibilityCenterFormOptionsLoading}
                    className="app-theme-field min-h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-skyblue"
                  >
                    <option value="">{responsibilityCenterFormOptionsLoading ? "Loading…" : "Select Classification"}</option>
                    {responsibilityCenterClassificationOptions.map((classification) => (
                      <option key={classification.id} value={classification.id}>
                        {classification.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1 text-xs font-medium">
                  <span>Type *</span>
                  <select
                    value={missingResponsibilityCenterValues.typeId}
                    onChange={(event) => updateMissingResponsibilityCenterValue("typeId", event.target.value)}
                    disabled={!missingResponsibilityCenterValues.classificationId}
                    className="app-theme-field min-h-9 w-full rounded-md border px-2.5 text-xs outline-none focus:border-skyblue"
                  >
                    <option value="">
                      {missingResponsibilityCenterValues.classificationId ? "Select Type" : "Choose a Classification first"}
                    </option>
                    {responsibilityCenterTypeOptions.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))}
                  </select>
                </label>
                {missingResponsibilityCenterError ? (
                  <p role="alert" className="text-xs text-red-600">
                    {missingResponsibilityCenterError}
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={missingResponsibilityCenterBusy}
                    className="rounded-full bg-skyblue px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {missingResponsibilityCenterBusy ? "Saving Responsibility Center…" : "Save and use in draft"}
                  </button>
                  <button
                    type="button"
                    onClick={closeMissingResponsibilityCenterForm}
                    disabled={missingResponsibilityCenterBusy}
                    className="rounded-full border px-3 py-1.5 text-xs disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}
            {canGoBack ? (
              <div className="pl-1">
                <button
                  type="button"
                  onClick={goBack}
                  disabled={isSending}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--skyblue)_40%,transparent)] bg-[var(--background)] px-3 py-1.5 text-xs font-medium text-[color-mix(in_srgb,var(--foreground)_72%,transparent)] transition hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,var(--background))] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Go back
                </button>
              </div>
            ) : null}
            {isSending ? (
              <div className="flex justify-start">
                <p className="inline-flex items-center gap-2 rounded-lg border border-[color-mix(in_srgb,var(--skyblue)_24%,transparent)] bg-[color-mix(in_srgb,var(--skyblue)_10%,var(--background))] px-3 py-2 text-sm text-[color-mix(in_srgb,var(--foreground)_70%,transparent)]">
                  <Loader2 className="h-4 w-4 animate-spin text-skyblue" aria-hidden="true" />
                  Thinking
                </p>
              </div>
            ) : null}
          </div>

          <form onSubmit={submitMessage} className="border-t border-[color-mix(in_srgb,var(--skyblue)_24%,transparent)] px-5 py-3">
            {isDraftMenuOpen ? (
              <div
                id="ai-assistant-draft-menu"
                className="mb-2 rounded-md border border-[color-mix(in_srgb,var(--skyblue)_24%,transparent)] bg-[var(--background)] p-2"
                role="group"
                aria-label={draftMenuGroup ? `Prepare a document: ${draftMenuGroup.label}` : "Prepare a document"}
              >
                {draftMenuGroup ? (
                  <>
                    <button
                      type="button"
                      autoFocus
                      onClick={() => setDraftMenuGroupId(null)}
                      aria-label="Back to all categories"
                      className="mb-1.5 inline-flex items-center gap-1.5 rounded-md px-1 py-1 text-xs font-semibold text-[var(--foreground)] hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,var(--background))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      {draftMenuGroup.label}
                    </button>
                    <div className="grid gap-1.5">
                      {draftMenuGroup.choices.map((choice) => (
                        <button
                          key={choice.value}
                          type="button"
                          onClick={() => {
                            selectSuggestedChoice(choice);
                            setIsDraftMenuOpen(false);
                          }}
                          disabled={isSending}
                          className="rounded-md border border-[color-mix(in_srgb,var(--skyblue)_35%,transparent)] px-2.5 py-1.5 text-left text-xs font-medium text-[var(--foreground)] hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,var(--background))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 disabled:opacity-50"
                        >
                          {choice.label}
                          {choice.description ? (
                            <span className="block text-[11px] font-normal text-[color-mix(in_srgb,var(--foreground)_62%,transparent)]">
                              {choice.description}
                            </span>
                          ) : null}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <p className="px-1 pb-1.5 pt-1 text-xs font-semibold text-[var(--foreground)]">Prepare a document</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {draftMenuGroups.map((group) => (
                        <button
                          key={group.id}
                          type="button"
                          onClick={() => setDraftMenuGroupId(group.id)}
                          className="flex items-center justify-between gap-2 rounded-md border border-[color-mix(in_srgb,var(--skyblue)_35%,transparent)] px-2.5 py-2 text-left text-xs font-medium text-[var(--foreground)] hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,var(--background))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
                        >
                          {group.label}
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-skyblue" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ) : null}
            {speech.isAutomaticModeEnabled || speech.isListening || speech.isTranscribing || speech.speechError ? (
              <div className="mb-2">
                <p
                  className={
                    speech.speechError ? "text-xs text-red-600" : "text-xs text-[color-mix(in_srgb,var(--foreground)_62%,transparent)]"
                  }
                >
                  {speech.speechError ??
                    (speech.isAutomaticModeEnabled
                      ? speech.isTranscribing
                        ? "Automatic mode is transcribing..."
                        : speech.isListening
                          ? "Automatic mode is listening..."
                          : "Automatic mode is waiting..."
                      : speech.isTranscribing
                        ? "Transcribing..."
                        : speech.speechInputProvider === "native"
                          ? "Listening..."
                          : "Recording...")}
                </p>
              </div>
            ) : null}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraftMenuGroupId(null);
                  setIsDraftMenuOpen((open) => !open);
                }}
                aria-label="Draft suggestions"
                aria-expanded={isDraftMenuOpen}
                aria-controls="ai-assistant-draft-menu"
                title="Draft suggestions"
                className="inline-flex h-10 w-9 shrink-0 items-center justify-center rounded-md border border-[color-mix(in_srgb,var(--skyblue)_35%,transparent)] text-[var(--foreground)] hover:bg-[color-mix(in_srgb,var(--skyblue)_12%,var(--background))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={inputPlaceholder ?? AiAssistantInputPlaceholder}
                className="app-theme-field min-h-10 min-w-0 flex-1 rounded-md border px-3 text-sm outline-none transition focus:border-skyblue focus:ring-2 focus:ring-skyblue/20"
              />
              <AiAssistantVoiceControl isSending={isSending} speech={speech} />
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                aria-label="Send message"
                className="theme-accent-contrast-text inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-skyblue transition hover:bg-skyblue/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <SendHorizontal className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      </section>
      <AiAssistantLauncherButton ariaLabel={`Close ${AiAssistantName}`} isOpen launcher={launcher} />
    </DndContext>
  );
}

function GetAiAssistantPanelClassName(corner: AiAssistantLauncherCornerType) {
  const baseClassName =
    "neo-ai-panel fixed z-60 flex h-[min(36rem,calc(100dvh-6rem))] w-[min(27rem,calc(100vw-2rem))] flex-col rounded-lg bg-[var(--background)] text-[var(--foreground)] shadow-[0_24px_80px_rgba(0,0,0,0.24)] sm:h-[min(44rem,calc(100dvh-2rem))] sm:w-[min(27rem,calc(100vw-10rem))]";

  switch (corner) {
    case AiAssistantLauncherCorner.TopLeft:
      return `${baseClassName} neo-ai-panel-top-left left-4 top-20 sm:left-22 sm:top-4`;
    case AiAssistantLauncherCorner.TopRight:
      return `${baseClassName} neo-ai-panel-top-right right-4 top-20 sm:right-22 sm:top-4`;
    case AiAssistantLauncherCorner.BottomLeft:
      return `${baseClassName} neo-ai-panel-bottom-left bottom-20 left-4 sm:bottom-4 sm:left-22`;
    case AiAssistantLauncherCorner.BottomRight:
    default:
      return `${baseClassName} neo-ai-panel-bottom-right bottom-20 right-4 sm:bottom-4 sm:right-22`;
  }
}

function AiAssistantLauncherButton({
  ariaLabel = `Open ${AiAssistantName}`,
  isOpen = false,
  launcher,
}: {
  ariaLabel?: string;
  isOpen?: boolean;
  launcher: DraggableLauncherControls;
}) {
  const { handleClick, isDragging, launcherCorner } = launcher;
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: AiAssistantLauncherDragId,
  });
  const transformStyle = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={handleClick}
      onDragStart={(event) => event.preventDefault()}
      aria-label={ariaLabel}
      data-dragging={isDragging ? "true" : "false"}
      data-state={isOpen ? "open" : "closed"}
      className="neo-ai-launcher fixed z-60 inline-flex h-13 w-13 cursor-grab touch-none select-none items-center justify-center overflow-hidden rounded-full border-2 border-skyblue bg-[var(--background)] shadow-[0_18px_45px_rgba(0,0,0,0.24)] transition-colors active:cursor-grabbing hover:border-skyblue/70 hover:bg-[color-mix(in_srgb,var(--skyblue)_22%,var(--background))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/50"
      style={{ ...GetLauncherPositionStyle(launcherCorner), ...transformStyle }}
      {...attributes}
      {...listeners}
    >
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full">
        <Image
          src={AiAssistantLogoSrc}
          alt=""
          width={36}
          height={36}
          aria-hidden="true"
          draggable={false}
          className="h-9 w-9 rounded-full object-contain"
        />
      </span>
    </button>
  );
}

type DraggableLauncherControls = ReturnType<typeof useAiAssistantLauncher>;

function GetLauncherPositionStyle(corner: AiAssistantLauncherCornerType): CSSProperties {
  switch (corner) {
    case AiAssistantLauncherCorner.TopLeft:
      return {
        left: AiAssistantLauncherMarginPx,
        top: AiAssistantLauncherMarginPx,
      };
    case AiAssistantLauncherCorner.TopRight:
      return {
        right: AiAssistantLauncherMarginPx,
        top: AiAssistantLauncherMarginPx,
      };
    case AiAssistantLauncherCorner.BottomLeft:
      return {
        bottom: AiAssistantLauncherMarginPx,
        left: AiAssistantLauncherMarginPx,
      };
    case AiAssistantLauncherCorner.BottomRight:
      return {
        bottom: AiAssistantLauncherMarginPx,
        right: AiAssistantLauncherMarginPx,
      };
  }
}
