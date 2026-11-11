"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import {
  AiAssistantFallbackErrorMessage,
  AiAssistantChatInputFocusDelayMs,
  AiAssistantChatScrollBottomThresholdPx,
  AiAssistantNavigationStartEvent,
} from "@gr8books/frontend/shared/constants/ai-assistant/AiAssistantConstants";
import {
  LoadAiAssistantChatMessages,
  LoadAiAssistantChatOpenState,
  SaveAiAssistantPurchaseOrderPrefill,
  SaveAiAssistantDisbursementVoucherPrefill,
  SaveAiAssistantChatMessages,
  SaveAiAssistantChatOpenState,
  SaveAiAssistantPurchaseRequestPrefill,
} from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantData";
import { DispatchAiAssistantAction } from "@gr8books/frontend/shared/services/ai-assistant/AiAssistantActionDispatcher";
import { SendAiAssistantMessage } from "@gr8books/frontend/shared/services/ai-assistant/AiAssistantApi";
import { DisbursementVoucherAddLink, DisbursementVoucherCopyFromTarget } from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { AccountsPayableVoucherHref } from "@gr8books/frontend/products/books/constants/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
import { PurchaseOrderHref, PurchaseOrderTypeOptions } from "@gr8books/frontend/products/books/constants/purchasing/purchase-order/PurchaseOrderConstants";
import { PurchaseRequestHref, PurchaseRequestTypeOptions } from "@gr8books/frontend/products/books/constants/purchasing/purchase-request/PurchaseRequestConstants";
import { ItemActiveStatus } from "@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants";
import { PaymentTypeStatuses } from "@gr8books/frontend/products/books/constants/financial-maintenance/payment-type/PaymentTypeConstants";
import { PartyInformationActiveStatus } from "@gr8books/frontend/products/books/constants/party-management/PartyManagementConstants";
import { ProjectMaintenanceStatuses } from "@gr8books/frontend/products/books/constants/project-maintenance/ProjectMaintenanceConstants";
import { fetchPartyLookupOptions, fetchVendorLookupOptions } from "@gr8books/frontend/products/books/services/party-management/PartyLookupApi";
import { PartyManagementQueryKeys } from "@gr8books/frontend/products/books/services/party-management/PartyManagementQueryKeys";
import { fetchPaymentTypes } from "@gr8books/frontend/products/books/services/financial-maintenance/payment-type/PaymentTypeApi";
import { PaymentTypeQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/payment-type/PaymentTypeQueryKeys";
import { fetchAccountsPayableVoucherCopyFromCandidates } from "@gr8books/frontend/products/books/services/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherApi";
import { AccountsPayableVoucherQueryKeys } from "@gr8books/frontend/products/books/services/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherQueryKeys";
import type { AccountsPayableVoucherCopyFromCandidate } from "@gr8books/frontend/products/books/services/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherApi";
import { ItemManagementQueryKeys } from "@gr8books/frontend/products/books/services/item-management/items/ItemManagementQueryKeys";
import { fetchItems } from "@gr8books/frontend/products/books/services/item-management/items/ItemManagementApi";
import { PurchaseOrderQueryKeys } from "@gr8books/frontend/products/books/services/purchasing/purchase-order/PurchaseOrderQueryKeys";
import { fetchPurchaseOrders } from "@gr8books/frontend/products/books/services/purchasing/purchase-order/PurchaseOrderApi";
import { fetchProjectOptions } from "@gr8books/frontend/products/books/services/project-maintenance/ProjectMaintenanceApi";
import { ProjectMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/project-maintenance/ProjectMaintenanceQueryKeys";
import type { PurchaseOrderRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import type {
  AiAssistantChatMessage,
  AiAssistantPurchaseRequestItemPrefill,
  AiAssistantSuggestedChoice,
} from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { PartyLookupOption } from "@gr8books/frontend/products/books/types/party-management/PartyLookupTypes";
import type { PaymentTypeRecord } from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";
import type { ProjectMaintenanceLookupOption } from "@gr8books/frontend/products/books/types/project-maintenance/ProjectMaintenanceTypes";

const QuickStartChoices: AiAssistantSuggestedChoice[] = [
  { label: "Prepare PR / PO / APV / DV", value: "prepare_purchase_documents", document: "choose_purchase_document" },
  { label: "Open Purchase Request", value: "Open Purchase Request" },
  { label: "Open Disbursement Voucher", value: "Open Disbursement Voucher" },
];

const GuidedDocuments = {
  PurchaseRequest: "purchase_request",
  PurchaseOrder: "purchase_order",
  AccountsPayableVoucher: "accounts_payable_voucher",
  DisbursementVoucher: "disbursement_voucher",
} as const;

const PurchaseDocumentChoices: AiAssistantSuggestedChoice[] = [
  { label: "Purchase Request", value: "prepare_purchase_request", document: GuidedDocuments.PurchaseRequest },
  { label: "Purchase Order", value: "prepare_purchase_order", document: GuidedDocuments.PurchaseOrder },
  { label: "Accounts Payable Voucher", value: "prepare_accounts_payable_voucher", document: GuidedDocuments.AccountsPayableVoucher },
  { label: "Disbursement Voucher", value: "prepare_disbursement_voucher", document: GuidedDocuments.DisbursementVoucher },
];

const GuidedSteps = {
  PurchaseType: "purchase_type",
  ItemDescription: "item_description",
  ItemDescriptionCustom: "item_description_custom",
  Quantity: "quantity",
  Uom: "uom",
  Cost: "cost",
  ItemReview: "item_review",
  Supplier: "supplier",
  SupplierCustom: "supplier_custom",
  PurchaseOrderSupplier: "po_supplier",
  Project: "project",
  Department: "department",
  PurchaseRequestConfirm: "purchase_request_confirm",
  PurchaseOrderConfirm: "purchase_order_confirm",
  ApvSourceChoice: "apv_source_choice",
  SelectPurchaseOrder: "select_purchase_order",
  DvSourceChoice: "dv_source_choice",
  SelectApv: "select_apv",
  DvPayee: "dv_payee",
  DvPaymentMethod: "dv_payment_method",
  DisbursementVoucherConfirm: "disbursement_voucher_confirm",
} as const;

type GuidedDocument = (typeof GuidedDocuments)[keyof typeof GuidedDocuments];
type GuidedStep = (typeof GuidedSteps)[keyof typeof GuidedSteps];

type GuidedFlow = {
  document: GuidedDocument;
  step: GuidedStep;
  purchaseType?: string;
  description?: string;
  itemId?: string;
  itemCode?: string;
  barcode?: string;
  quantity?: number;
  uom?: string;
  cost?: number;
  items?: AiAssistantPurchaseRequestItemPrefill[];
  supplierName?: string;
  supplierId?: string;
  supplierCode?: string;
  department?: string;
  projectId?: string;
  projectCode?: string;
  projectName?: string;
  partyId?: string;
  partyCode?: string;
  partyName?: string;
  defaultPaymentTypeId?: string;
  defaultPaymentTypeName?: string;
  paymentMethod?: string;
};

type GuidedSourceRecord = NonNullable<AiAssistantSuggestedChoice["record"]>;
type GuidedParty = NonNullable<AiAssistantSuggestedChoice["party"]>;
type GuidedProject = NonNullable<AiAssistantSuggestedChoice["project"]>;

export function useAiAssistantChat() {
  const router = useRouter();
  const pathname = usePathname();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const savedScrollTopRef = useRef(0);
  const shouldStickToBottomRef = useRef(true);
  const [isOpen, setIsOpen] = useState(() => LoadAiAssistantChatOpenState());
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<AiAssistantChatMessage[]>(() =>
    LoadAiAssistantChatMessages(),
  );
  const [guidedFlow, setGuidedFlow] = useState<GuidedFlow | null>(null);
  const [suggestedChoices, setSuggestedChoices] = useState<AiAssistantSuggestedChoice[]>(QuickStartChoices);
  const [itemSearchText, setItemSearchText] = useState("");
  const [sourceSearchText, setSourceSearchText] = useState("");
  const [guidedLookupSearchText, setGuidedLookupSearchText] = useState("");
  const isItemPickerActive =
    (guidedFlow?.document === GuidedDocuments.PurchaseRequest || guidedFlow?.document === GuidedDocuments.PurchaseOrder) &&
    guidedFlow.step === GuidedSteps.ItemDescription &&
    guidedFlow.purchaseType !== "Services";
  const isPurchaseOrderSourcePickerActive = guidedFlow?.step === GuidedSteps.SelectPurchaseOrder;
  const isApvSourcePickerActive = guidedFlow?.step === GuidedSteps.SelectApv;
  const isPartyPickerActive = guidedFlow?.step === GuidedSteps.Supplier || guidedFlow?.step === GuidedSteps.PurchaseOrderSupplier;
  const isProjectPickerActive = guidedFlow?.step === GuidedSteps.Project;
  const isDvPartyPickerActive = guidedFlow?.document === GuidedDocuments.DisbursementVoucher && guidedFlow.step === GuidedSteps.DvPayee;
  const isPaymentMethodPickerActive = guidedFlow?.document === GuidedDocuments.DisbursementVoucher && guidedFlow.step === GuidedSteps.DvPaymentMethod;
  const purchasableItemsQuery = useQuery({
    queryKey: ItemManagementQueryKeys.items(activeCompanyId),
    queryFn: fetchItems,
    enabled: isItemPickerActive && activeCompanyId !== null,
    staleTime: 60_000,
    retry: false,
  });
  const sourcePurchaseOrdersQuery = useQuery({
    queryKey: PurchaseOrderQueryKeys.orders(),
    queryFn: fetchPurchaseOrders,
    enabled: isPurchaseOrderSourcePickerActive && activeCompanyId !== null,
    staleTime: 30_000,
    retry: false,
  });
  const sourceApvCandidatesQuery = useQuery({
    queryKey: AccountsPayableVoucherQueryKeys.copyFromCandidates(
      DisbursementVoucherCopyFromTarget,
      activeCompanyId,
      activeBranchId,
      undefined,
      undefined,
      sourceSearchText.trim(),
    ),
    queryFn: () => fetchAccountsPayableVoucherCopyFromCandidates({
      branchUnitId: activeBranchId,
      search: sourceSearchText.trim() || undefined,
      target: DisbursementVoucherCopyFromTarget,
    }),
    enabled: isApvSourcePickerActive && activeCompanyId !== null,
    staleTime: 30_000,
    retry: false,
  });
  const vendorLookupQuery = useQuery({
    queryKey: [
      ...PartyManagementQueryKeys.lookups({
        detail: "complete",
        partyType: "VENDOR",
        search: guidedLookupSearchText.trim(),
      }),
      activeCompanyId,
    ],
    queryFn: () => fetchVendorLookupOptions({ search: guidedLookupSearchText.trim() || undefined }),
    enabled: isPartyPickerActive && activeCompanyId !== null,
    staleTime: 60_000,
    retry: false,
  });
  const dvPartyLookupQuery = useQuery({
    queryKey: [
      ...PartyManagementQueryKeys.lookups({
        detail: "complete",
        partyType: "ALL",
        search: guidedLookupSearchText.trim(),
      }),
      activeCompanyId,
    ],
    queryFn: () => fetchPartyLookupOptions({
      detail: "complete",
      partyType: "ALL",
      search: guidedLookupSearchText.trim() || undefined,
    }),
    enabled: isDvPartyPickerActive && activeCompanyId !== null,
    staleTime: 60_000,
    retry: false,
  });
  const paymentTypesQuery = useQuery({
    queryKey: [...PaymentTypeQueryKeys.paymentTypes({ status: PaymentTypeStatuses.Active }), activeCompanyId],
    queryFn: async () => (await fetchPaymentTypes({ status: PaymentTypeStatuses.Active })).paymentTypes,
    enabled: isPaymentMethodPickerActive && activeCompanyId !== null,
    staleTime: 60_000,
    retry: false,
  });
  const projectLookupQuery = useQuery({
    queryKey: ProjectMaintenanceQueryKeys.options(activeCompanyId),
    queryFn: fetchProjectOptions,
    enabled: isProjectPickerActive && activeCompanyId !== null,
    staleTime: 60_000,
    retry: false,
  });
  const matchingPurchaseRequestItems = useMemo(() => {
    const search = itemSearchText.trim().toLocaleLowerCase();

    return (purchasableItemsQuery.data ?? [])
      .filter((item) => item.status === ItemActiveStatus && item.purchasable && !item.service)
      .filter((item) => {
        if (!search) {
          return true;
        }

        return [item.name, item.code, item.skuCode, item.barcode, item.description]
          .some((value) => value?.toLocaleLowerCase().includes(search));
      })
      .sort((left, right) => left.name.localeCompare(right.name));
  }, [itemSearchText, purchasableItemsQuery.data]);
  const itemPickerChoices = useMemo<AiAssistantSuggestedChoice[]>(
    () => [
      ...matchingPurchaseRequestItems.slice(0, 3).map(createPurchaseRequestItemChoice),
      { label: "Type my own", value: "__enter_item__" },
    ],
    [matchingPurchaseRequestItems],
  );
  const sourcePickerChoices = useMemo<AiAssistantSuggestedChoice[]>(() => {
    if (isPurchaseOrderSourcePickerActive) {
      const search = sourceSearchText.trim().toLocaleLowerCase();
      return (sourcePurchaseOrdersQuery.data ?? [])
        .filter((order) => order.status === "Closed")
        .filter((order) => !search || [order.transNo, order.vceName].some((value) => value.toLocaleLowerCase().includes(search)))
        .sort((left, right) => right.documentDate.localeCompare(left.documentDate))
        .slice(0, 3)
        .map((order) => createPurchaseOrderSourceChoice(order));
    }

    if (isApvSourcePickerActive) {
      return (sourceApvCandidatesQuery.data ?? [])
        .filter((candidate) => Number(candidate.availableAmount) > 0)
        .slice(0, 3)
        .map((candidate) => createApvSourceChoice(candidate));
    }

    return [];
  }, [
    isApvSourcePickerActive,
    isPurchaseOrderSourcePickerActive,
    sourceApvCandidatesQuery.data,
    sourcePurchaseOrdersQuery.data,
    sourceSearchText,
  ]);
  const guidedLookupChoices = useMemo<AiAssistantSuggestedChoice[]>(() => {
    const search = guidedLookupSearchText.trim().toLocaleLowerCase();

    if (isDvPartyPickerActive) {
      return (dvPartyLookupQuery.data ?? [])
        .filter((party) => party.status === PartyInformationActiveStatus)
        .filter((party) => !search || [party.partyName, party.partyCode, party.name, party.value]
          .some((value) => String(value ?? "").toLocaleLowerCase().includes(search)))
        .slice(0, 4)
        .map(createPartyChoice);
    }

    if (isPaymentMethodPickerActive) {
      const defaultTypeId = guidedFlow?.defaultPaymentTypeId?.trim().toLocaleLowerCase();
      const defaultTypeName = guidedFlow?.defaultPaymentTypeName?.trim().toLocaleLowerCase();
      return (paymentTypesQuery.data ?? [])
        .filter(isDisbursementVoucherPaymentType)
        .filter((paymentType) => !search || [paymentType.paymentType, paymentType.type]
          .some((value) => value.toLocaleLowerCase().includes(search)))
        .sort((left, right) => {
          const leftIsDefault = left.id.toLocaleLowerCase() === defaultTypeId || left.paymentType.toLocaleLowerCase() === defaultTypeName;
          const rightIsDefault = right.id.toLocaleLowerCase() === defaultTypeId || right.paymentType.toLocaleLowerCase() === defaultTypeName;
          return Number(rightIsDefault) - Number(leftIsDefault) || left.sortOrder - right.sortOrder || left.paymentType.localeCompare(right.paymentType);
        })
        .slice(0, 3)
        .map((paymentType) => createPaymentMethodChoice(paymentType, isDefaultPaymentType(paymentType, defaultTypeId, defaultTypeName)));
    }

    if (isPartyPickerActive) {
      const limit = guidedFlow?.step === GuidedSteps.Supplier ? 2 : 4;
      return (vendorLookupQuery.data ?? [])
        .filter((party) => party.status === PartyInformationActiveStatus)
        .filter((party) => !party.partyTypes?.length || party.partyTypes.some((type) => type.trim().toUpperCase() === "VENDOR"))
        .filter((party) => !search || [party.partyName, party.partyCode, party.name, party.value]
          .some((value) => String(value ?? "").toLocaleLowerCase().includes(search)))
        .slice(0, limit)
        .map(createVendorChoice);
    }

    if (isProjectPickerActive) {
      return (projectLookupQuery.data ?? [])
        .filter((project) => project.status === ProjectMaintenanceStatuses.Active)
        .filter((project) => !search || [project.projectName, project.projectCode, project.name]
          .some((value) => value.toLocaleLowerCase().includes(search)))
        .slice(0, 3)
        .map(createProjectChoice);
    }

    return [];
  }, [
    guidedFlow?.step,
    guidedFlow?.defaultPaymentTypeId,
    guidedFlow?.defaultPaymentTypeName,
    guidedLookupSearchText,
    isDvPartyPickerActive,
    isPaymentMethodPickerActive,
    isPartyPickerActive,
    isProjectPickerActive,
    dvPartyLookupQuery.data,
    paymentTypesQuery.data,
    projectLookupQuery.data,
    vendorLookupQuery.data,
  ]);
  const guidedLookupLoading = isDvPartyPickerActive
    ? dvPartyLookupQuery.isLoading
    : isPaymentMethodPickerActive
      ? paymentTypesQuery.isLoading
      : isPartyPickerActive
        ? vendorLookupQuery.isLoading
        : isProjectPickerActive && projectLookupQuery.isLoading;
  const guidedLookupError = isDvPartyPickerActive
    ? Boolean(dvPartyLookupQuery.error)
    : isPaymentMethodPickerActive
      ? Boolean(paymentTypesQuery.error)
      : isPartyPickerActive
        ? Boolean(vendorLookupQuery.error)
        : isProjectPickerActive && Boolean(projectLookupQuery.error);
  const guidedLookupCompanyUnavailable = activeCompanyId === null;
  const guidedLookupNoMatches = !guidedLookupLoading && guidedLookupChoices.length === 0;
  const guidedLookupSearchPlaceholder = isDvPartyPickerActive
    ? "Search Parties by name or code"
    : isPaymentMethodPickerActive
      ? "Search Payment Methods"
      : isPartyPickerActive
        ? "Search Vendors by name or code"
        : "Search Projects by name or code";

  useEffect(() => {
    SaveAiAssistantChatMessages(messages);
  }, [messages]);

  useEffect(() => {
    SaveAiAssistantChatOpenState(isOpen);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    window.requestAnimationFrame(() => {
      const messagesContainer = messagesContainerRef.current;

      if (!messagesContainer) {
        return;
      }

      messagesContainer.scrollTop = Math.min(
        savedScrollTopRef.current,
        getMaxScrollTop(messagesContainer),
      );
    });
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !shouldStickToBottomRef.current) {
      return;
    }

    window.requestAnimationFrame(() => {
      const messagesContainer = messagesContainerRef.current;

      if (!messagesContainer) {
        return;
      }

      messagesContainer.scrollTop = messagesContainer.scrollHeight;
      saveMessagesScroll(messagesContainer);
    });
  }, [isOpen, isSending, messages.length]);

  function openChat() {
    setIsOpen(true);
    window.setTimeout(() => inputRef.current?.focus(), AiAssistantChatInputFocusDelayMs);
  }

  function closeChat() {
    const messagesContainer = messagesContainerRef.current;

    if (messagesContainer) {
      saveMessagesScroll(messagesContainer);
    }

    setIsOpen(false);
  }

  function saveMessagesScroll(messagesContainer: HTMLDivElement) {
    savedScrollTopRef.current = messagesContainer.scrollTop;
    shouldStickToBottomRef.current = isScrolledNearBottom(messagesContainer);
  }

  async function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextInput = input.trim();

    if (!nextInput || isSending) {
      return;
    }

    await submitMessageText(nextInput);
  }

  async function submitMessageText(message: string) {
    const nextInput = message.trim();

    if (!nextInput || isSending) {
      return;
    }

    if (guidedFlow) {
      handleGuidedResponse(nextInput, nextInput);
      return;
    }

    const nextMessages: AiAssistantChatMessage[] = [
      ...messages,
      { role: "user", content: nextInput },
    ];

    setMessages(nextMessages);
    setSuggestedChoices([]);
    setInput("");
    setIsSending(true);

    try {
      const response = await SendAiAssistantMessage({
        currentPath: pathname,
        history: messages,
        message: nextInput,
      });

      setMessages((current) => [...current, { role: "assistant", content: response.message }]);
      setSuggestedChoices(QuickStartChoices);
      DispatchAiAssistantAction({
        action: response.action,
        currentPath: pathname,
        navigate: (route) => router.push(route),
      });
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: error instanceof Error ? error.message : AiAssistantFallbackErrorMessage,
        },
      ]);
      setSuggestedChoices(QuickStartChoices);
    } finally {
      setIsSending(false);
    }
  }

  function selectSuggestedChoice(choice: AiAssistantSuggestedChoice) {
    if (choice.document === "choose_purchase_document") {
      setMessages((current) => [
        ...current,
        { role: "user", content: choice.label },
        { role: "assistant", content: "Which draft should I prepare?" },
      ]);
      setSuggestedChoices(PurchaseDocumentChoices);
      return;
    }

    if (choice.document) {
      startGuidedSession(choice.document, choice.label);
      return;
    }

    if (guidedFlow) {
      handleGuidedResponse(choice.value, choice.label, choice.item, choice.record, choice.party, choice.project);
      return;
    }

    void submitMessageText(choice.value);
  }

  function goBack() {
    if (!guidedFlow) {
      return;
    }

    const previousFlow = getPreviousGuidedFlow(guidedFlow);
    setInput("");
    setMessages((current) => [
      ...current,
      { role: "user", content: "Go back" },
      {
        role: "assistant",
        content: previousFlow ? getGuidedQuestion(previousFlow).message : "Which draft should I prepare?",
      },
    ]);

    if (!previousFlow) {
      setGuidedFlow(null);
      setSuggestedChoices(PurchaseDocumentChoices);
      setSourceSearchText("");
      setGuidedLookupSearchText("");
      return;
    }

    setGuidedFlow(previousFlow);
    setSuggestedChoices(getGuidedQuestion(previousFlow).choices);
    setGuidedLookupSearchText("");
    if (previousFlow.step === GuidedSteps.ItemDescription) {
      setItemSearchText("");
    }
    if (previousFlow.step === GuidedSteps.SelectPurchaseOrder || previousFlow.step === GuidedSteps.SelectApv) {
      setSourceSearchText("");
    }
  }

  function startGuidedSession(document: GuidedDocument, userLabel: string) {
    const nextFlow: GuidedFlow = document === GuidedDocuments.PurchaseRequest || document === GuidedDocuments.PurchaseOrder
      ? { document, step: GuidedSteps.PurchaseType }
      : document === GuidedDocuments.AccountsPayableVoucher
        ? { document, step: GuidedSteps.ApvSourceChoice }
        : { document, step: GuidedSteps.DvSourceChoice };
    const assistantMessage = getGuidedQuestion(nextFlow);

    setInput("");
    setItemSearchText("");
    setSourceSearchText("");
    setGuidedLookupSearchText("");
    setGuidedFlow(nextFlow);
    setSuggestedChoices(assistantMessage.choices);
    setMessages((current) => [
      ...current,
      { role: "user", content: userLabel },
      { role: "assistant", content: assistantMessage.message },
    ]);
  }

  function handleGuidedResponse(
    value: string,
    displayText: string,
    selectedItem?: AiAssistantSuggestedChoice["item"],
    selectedRecord?: GuidedSourceRecord,
    selectedParty?: GuidedParty,
    selectedProject?: GuidedProject,
  ) {
    const activeFlow = guidedFlow;

    if (!activeFlow) {
      return;
    }

    const normalized = value.trim().toLowerCase();
    const appendAssistant = (message: string, choices: AiAssistantSuggestedChoice[] = []) => {
      setMessages((current) => [...current, { role: "user", content: displayText }, { role: "assistant", content: message }]);
      setSuggestedChoices(choices);
    };

    setInput("");

    if (normalized === "cancel" || normalized === "__cancel__") {
      setGuidedFlow(null);
      appendAssistant("Canceled. You can start another draft or ask me a question.", QuickStartChoices);
      return;
    }

    const matchingSource = selectedRecord ?? sourcePickerChoices.find((choice) => choice.value.trim().toLowerCase() === normalized)?.record;
    const matchingGuidedChoice = guidedLookupChoices.find((choice) =>
      [choice.value, choice.label, choice.party?.code, choice.party?.name]
        .some((candidate) => candidate?.trim().toLocaleLowerCase() === normalized),
    );
    const matchingParty = selectedParty ?? matchingGuidedChoice?.party;
    const matchingProject = selectedProject ?? matchingGuidedChoice?.project;

    if (activeFlow.document === GuidedDocuments.PurchaseRequest || activeFlow.document === GuidedDocuments.PurchaseOrder) {
      handlePurchaseRequestGuidedResponse(activeFlow, value, normalized, selectedItem, matchingParty, matchingProject, appendAssistant);
      return;
    }

    if (activeFlow.document === GuidedDocuments.AccountsPayableVoucher) {
      handleAccountsPayableVoucherGuidedResponse(activeFlow, normalized, matchingSource, appendAssistant);
      return;
    }

    handleDisbursementVoucherGuidedResponse(activeFlow, normalized, matchingSource, matchingParty, appendAssistant);
  }

  function handlePurchaseRequestGuidedResponse(
    flow: GuidedFlow,
    value: string,
    normalized: string,
    selectedItem: AiAssistantSuggestedChoice["item"],
    selectedParty: GuidedParty | undefined,
    selectedProject: GuidedProject | undefined,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    let nextFlow: GuidedFlow = { ...flow };
    const purchaseTypes = flow.document === GuidedDocuments.PurchaseOrder ? PurchaseOrderTypeOptions : PurchaseRequestTypeOptions;

    switch (flow.step) {
      case GuidedSteps.PurchaseType:
        if (!purchaseTypes.some((purchaseType) => purchaseType.toLowerCase() === normalized)) {
          appendAssistant(`Choose the ${flow.document === GuidedDocuments.PurchaseOrder ? "Purchase Order" : "Purchase Request"} type to continue.`, toChoices(purchaseTypes));
          return;
        }
        nextFlow = { ...flow, purchaseType: purchaseTypes.find((purchaseType) => purchaseType.toLowerCase() === normalized), step: GuidedSteps.ItemDescription };
        break;
      case GuidedSteps.ItemDescription:
        if (normalized === "__enter_item__") {
          setItemSearchText("");
          setGuidedFlow({ ...flow, step: GuidedSteps.ItemDescriptionCustom });
          appendAssistant("Type the item or service you want to request.");
          return;
        }
        if (!value.trim()) {
          appendAssistant("Please enter an item or service description.");
          return;
        }
        nextFlow = selectedItem
          ? {
              ...flow,
              description: selectedItem.description || value.trim(),
              itemId: selectedItem.itemId,
              itemCode: selectedItem.itemCode,
              barcode: selectedItem.barcode,
              uom: selectedItem.uom || undefined,
              cost: Number(selectedItem.cost) || 0,
              step: GuidedSteps.Quantity,
            }
          : { ...flow, description: value.trim(), step: GuidedSteps.Quantity };
        setItemSearchText("");
        break;
      case GuidedSteps.ItemDescriptionCustom:
        if (!value.trim()) {
          appendAssistant("Please enter an item or service description.");
          return;
        }
        nextFlow = { ...flow, description: value.trim(), step: GuidedSteps.Quantity };
        break;
      case GuidedSteps.Quantity: {
        if (normalized === "enter another quantity") {
          appendAssistant("Type the quantity you need.");
          return;
        }
        const quantity = Number(value.replace(/,/g, ""));
        if (!Number.isFinite(quantity) || quantity <= 0) {
          appendAssistant("Enter a quantity greater than zero.", toChoices(["1", "5", "10", "Enter another quantity"]));
          return;
        }
        nextFlow = { ...flow, quantity, step: flow.itemId ? GuidedSteps.ItemReview : GuidedSteps.Uom };
        break;
      }
      case GuidedSteps.Uom:
        if (normalized === "other") {
          appendAssistant("Type the unit of measure.");
          return;
        }
        if (!value.trim()) {
          appendAssistant("Choose or enter a unit of measure.", toChoices(["PC", "BOX", "KG", "Other"]));
          return;
        }
        nextFlow = { ...flow, uom: value.trim().toUpperCase(), step: GuidedSteps.Cost };
        break;
      case GuidedSteps.Cost: {
        if (normalized === "__skip__" || normalized === "skip" || normalized === "skip price") {
          nextFlow = { ...flow, cost: 0, step: GuidedSteps.ItemReview };
          break;
        }
        if (normalized === "__enter__") {
          appendAssistant("Type the unit price, or choose Skip price.", [
            { label: "Skip price", value: "__skip__" },
          ]);
          return;
        }
        const cost = Number(value.replace(/php|pesos?/gi, "").replace(/[₱,$\s]/g, ""));
        if (!Number.isFinite(cost) || cost < 0) {
          appendAssistant("Enter a valid unit price, or choose Skip price.", [
            { label: "Skip price", value: "__skip__" },
          ]);
          return;
        }
        nextFlow = { ...flow, cost, step: GuidedSteps.ItemReview };
        break;
      }
      case GuidedSteps.ItemReview: {
        if (normalized === "__add_item__") {
          nextFlow = {
            ...flow,
            items: [...(flow.items ?? []), createGuidedPurchaseRequestItem(flow)],
            description: undefined,
            itemId: undefined,
            itemCode: undefined,
            barcode: undefined,
            quantity: undefined,
            uom: undefined,
            cost: undefined,
            step: GuidedSteps.ItemDescription,
          };
          setItemSearchText("");
          break;
        }
        if (normalized === "__finish_items__") {
          nextFlow = {
            ...flow,
            items: [...(flow.items ?? []), createGuidedPurchaseRequestItem(flow)],
            step: flow.document === GuidedDocuments.PurchaseOrder ? GuidedSteps.PurchaseOrderSupplier : GuidedSteps.Supplier,
          };
          setGuidedLookupSearchText("");
          break;
        }
        appendAssistant("Choose whether to add another item or continue.", getGuidedQuestion(flow).choices);
        return;
      }
      case GuidedSteps.Supplier:
        if (normalized === "__type_supplier__") {
          nextFlow = { ...flow, step: GuidedSteps.SupplierCustom };
          break;
        }
        if (normalized === "__skip_supplier__" || normalized === "__skip__" || normalized === "skip" || normalized === "skip supplier") {
          nextFlow = { ...flow, supplierId: undefined, supplierCode: undefined, supplierName: "", step: GuidedSteps.Project };
          setGuidedLookupSearchText("");
          break;
        }
        if (selectedParty) {
          nextFlow = {
            ...flow,
            supplierId: selectedParty.id,
            supplierCode: selectedParty.code,
            supplierName: selectedParty.name,
            step: GuidedSteps.Project,
          };
          setGuidedLookupSearchText("");
          break;
        }
        if (!value.trim()) {
          appendAssistant("Choose a Vendor, type a supplier suggestion, or skip this optional field.", getGuidedQuestion(flow).choices);
          return;
        }
        nextFlow = {
          ...flow,
          supplierName: value.trim(),
          supplierId: undefined,
          supplierCode: undefined,
          step: GuidedSteps.Project,
        };
        setGuidedLookupSearchText("");
        break;
      case GuidedSteps.SupplierCustom:
        if (!value.trim()) {
          appendAssistant("Type a supplier name to keep as a suggestion.");
          return;
        }
        nextFlow = { ...flow, supplierId: undefined, supplierCode: undefined, supplierName: value.trim(), step: GuidedSteps.Project };
        setGuidedLookupSearchText("");
        break;
      case GuidedSteps.PurchaseOrderSupplier:
        if (!selectedParty) {
          appendAssistant("Choose an active Vendor to continue.", getGuidedQuestion(flow).choices);
          return;
        }
        nextFlow = {
          ...flow,
          supplierId: selectedParty.id,
          supplierCode: selectedParty.code,
          supplierName: selectedParty.name,
          step: GuidedSteps.Project,
        };
        setGuidedLookupSearchText("");
        break;
      case GuidedSteps.Project:
        if (normalized === "__skip_project__" || normalized === "skip project" || normalized === "skip") {
          nextFlow = {
            ...flow,
            projectId: undefined,
            projectCode: undefined,
            projectName: "",
            step: flow.document === GuidedDocuments.PurchaseOrder ? GuidedSteps.PurchaseOrderConfirm : GuidedSteps.Department,
          };
          setGuidedLookupSearchText("");
          break;
        }
        if (!selectedProject) {
          appendAssistant("Choose an active Project or skip this field.", getGuidedQuestion(flow).choices);
          return;
        }
        nextFlow = {
          ...flow,
          projectId: selectedProject.id,
          projectCode: selectedProject.code,
          projectName: selectedProject.name,
          step: flow.document === GuidedDocuments.PurchaseOrder ? GuidedSteps.PurchaseOrderConfirm : GuidedSteps.Department,
        };
        setGuidedLookupSearchText("");
        break;
      case GuidedSteps.Department:
        if (normalized === "__enter__") {
          appendAssistant("Type the department, or choose Skip department.", [
            { label: "Skip department", value: "__skip__" },
          ]);
          return;
        }
        nextFlow = {
          ...flow,
          department: normalized === "__skip__" || normalized === "skip" || normalized === "skip department" ? "" : value.trim(),
          step: GuidedSteps.PurchaseRequestConfirm,
        };
        break;
      case GuidedSteps.PurchaseRequestConfirm:
        if (normalized === "__prepare__") {
          preparePurchaseRequestDraft(flow, appendAssistant);
          return;
        }
        if (normalized === "__restart__") {
          startGuidedSession(GuidedDocuments.PurchaseRequest, "Start a new Purchase Request");
          return;
        }
        if (normalized !== "__cancel__") {
          appendAssistant("Choose whether to prepare the draft, start over, or cancel.", getGuidedQuestion(flow).choices);
          return;
        }
        setGuidedFlow(null);
        appendAssistant("Canceled. You can start another draft or ask me a question.", QuickStartChoices);
        return;
      case GuidedSteps.PurchaseOrderConfirm:
        if (normalized === "__prepare__") {
          preparePurchaseOrderDraft(flow, appendAssistant);
          return;
        }
        if (normalized === "__restart__") {
          startGuidedSession(GuidedDocuments.PurchaseOrder, "Start a new Purchase Order");
          return;
        }
        if (normalized !== "__cancel__") {
          appendAssistant("Choose whether to prepare the draft, start over, or cancel.", getGuidedQuestion(flow).choices);
          return;
        }
        setGuidedFlow(null);
        appendAssistant("Canceled. You can start another draft or ask me a question.", QuickStartChoices);
        return;
      default:
        return;
    }

    setGuidedFlow(nextFlow);
    const nextPrompt = getGuidedQuestion(nextFlow);
    appendAssistant(nextPrompt.message, nextPrompt.choices);
  }

  function handleAccountsPayableVoucherGuidedResponse(
    flow: GuidedFlow,
    normalized: string,
    source: GuidedSourceRecord | undefined,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    if (flow.step === GuidedSteps.ApvSourceChoice) {
      if (normalized === "__choose_po__") {
        setSourceSearchText("");
        const nextFlow = { ...flow, step: GuidedSteps.SelectPurchaseOrder };
        setGuidedFlow(nextFlow);
        const nextPrompt = getGuidedQuestion(nextFlow);
        appendAssistant(nextPrompt.message, nextPrompt.choices);
        return;
      }
      if (normalized === "__blank_apv__") {
        setGuidedFlow(null);
        appendAssistant("I opened a new Accounts Payable Voucher. Complete the supplier and expense details before saving.");
        window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
        router.push(`${AccountsPayableVoucherHref}/add`);
        return;
      }
      appendAssistant("Choose a Purchase Order to copy, or start a blank Accounts Payable Voucher.", getGuidedQuestion(flow).choices);
      return;
    }

    if (flow.step === GuidedSteps.SelectPurchaseOrder) {
      if (normalized === "__blank_apv__") {
        setGuidedFlow(null);
        appendAssistant("I opened a new Accounts Payable Voucher. Complete the supplier and expense details before saving.");
        window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
        router.push(`${AccountsPayableVoucherHref}/add`);
        return;
      }
      if (source?.kind !== GuidedDocuments.PurchaseOrder) {
        appendAssistant("Choose a closed Purchase Order from the results, or start a blank Accounts Payable Voucher.", getGuidedQuestion(flow).choices);
        return;
      }
      setGuidedFlow(null);
      appendAssistant(
        `I opened an Accounts Payable Voucher prefilled from ${source.transactionNo}. The supplier, expense lines, amounts, currency, terms, and references are carried over. Review any rows that need an expense type, then complete and save the voucher.`,
      );
      window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
      router.push(`${AccountsPayableVoucherHref}/add?sourcePurchaseOrderId=${encodeURIComponent(source.id)}&sourcePurchaseOrderNo=${encodeURIComponent(source.transactionNo)}`);
    }
  }

  function handleDisbursementVoucherGuidedResponse(
    flow: GuidedFlow,
    normalized: string,
    source: GuidedSourceRecord | undefined,
    selectedParty: GuidedParty | undefined,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    let nextFlow: GuidedFlow = { ...flow };

    switch (flow.step) {
      case GuidedSteps.DvSourceChoice:
        if (normalized === "__choose_apv__") {
          nextFlow = { ...flow, step: GuidedSteps.SelectApv };
          setSourceSearchText("");
          break;
        }
        if (normalized === "__blank_dv__") {
          setGuidedLookupSearchText("");
          nextFlow = { ...flow, step: GuidedSteps.DvPayee };
          break;
        }
        appendAssistant("Choose an APV to copy from, or start a blank Disbursement Voucher.", getGuidedQuestion(flow).choices);
        return;
      case GuidedSteps.SelectApv: {
        if (normalized === "__blank_dv__") {
          setGuidedLookupSearchText("");
          nextFlow = { ...flow, step: GuidedSteps.DvPayee };
          break;
        }
        if (source?.kind !== GuidedDocuments.AccountsPayableVoucher) {
          appendAssistant("Choose an Accounts Payable Voucher from the results, or start a blank Disbursement Voucher.", getGuidedQuestion(flow).choices);
          return;
        }
        setGuidedFlow(null);
        appendAssistant(
          `I’ll prepare a Disbursement Voucher from ${source.transactionNo}. Review the copied payable details in the form before saving.`,
        );
        window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
        router.push(`${DisbursementVoucherAddLink}?sourceApvId=${encodeURIComponent(source.id)}&sourceApvNo=${encodeURIComponent(source.transactionNo)}`);
        return;
      }
      case GuidedSteps.DvPayee: {
        const party = selectedParty ?? guidedLookupChoices.find((choice) =>
          [choice.value, choice.label, choice.party?.code, choice.party?.name]
            .some((candidate) => candidate?.trim().toLocaleLowerCase() === normalized),
        )?.party;
        if (!party) {
          appendAssistant("Choose an active Party from the suggestions. Search by its name or code.");
          return;
        }
        setGuidedLookupSearchText("");
        nextFlow = {
          ...flow,
          partyId: party.id,
          partyCode: party.code,
          partyName: party.name,
          defaultPaymentTypeId: party.defaultPaymentTypeId,
          defaultPaymentTypeName: party.defaultPaymentTypeName,
          step: GuidedSteps.DvPaymentMethod,
        };
        break;
      }
      case GuidedSteps.DvPaymentMethod: {
        if (normalized === "__skip_payment_method__") {
          setGuidedLookupSearchText("");
          nextFlow = { ...flow, paymentMethod: undefined, step: GuidedSteps.DisbursementVoucherConfirm };
          break;
        }
        const selectedPaymentType = (paymentTypesQuery.data ?? []).find((paymentType) =>
          isDisbursementVoucherPaymentType(paymentType) &&
          paymentType.paymentType.trim().toLocaleLowerCase() === normalized,
        );
        if (!selectedPaymentType) {
          appendAssistant("Choose an active Payment Method from the suggestions, or choose to finish it in the form.", getGuidedQuestion(flow).choices);
          return;
        }
        setGuidedLookupSearchText("");
        nextFlow = { ...flow, paymentMethod: selectedPaymentType.paymentType, step: GuidedSteps.DisbursementVoucherConfirm };
        break;
      }
      case GuidedSteps.DisbursementVoucherConfirm:
        if (normalized === "__prepare__") {
          prepareDisbursementVoucherDraft(flow, appendAssistant);
          return;
        }
        if (normalized === "__restart__") {
          startGuidedSession(GuidedDocuments.DisbursementVoucher, "Start a new Disbursement Voucher");
          return;
        }
        if (normalized !== "__cancel__") {
          appendAssistant("Choose whether to prepare the draft, start over, or cancel.", getGuidedQuestion(flow).choices);
          return;
        }
        setGuidedFlow(null);
        appendAssistant("Canceled. You can start another draft or ask me a question.", QuickStartChoices);
        return;
      default:
        return;
    }

    setGuidedFlow(nextFlow);
    const nextPrompt = getGuidedQuestion(nextFlow);
    appendAssistant(nextPrompt.message, nextPrompt.choices);
  }

  function preparePurchaseRequestDraft(
    flow: GuidedFlow,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    SaveAiAssistantPurchaseRequestPrefill({
      purchaseType: flow.purchaseType,
      supplierName: flow.supplierName,
      supplierId: flow.supplierId,
      supplierCode: flow.supplierCode,
      department: flow.department,
      projectId: flow.projectId,
      projectCode: flow.projectCode,
      projectName: flow.projectName,
      remarks: "Prepared by Neo AI. Please review before saving.",
      items: flow.items?.length ? flow.items : [createGuidedPurchaseRequestItem(flow)],
    });
    setGuidedFlow(null);
    appendAssistant("Your Purchase Request draft is ready. Review the details in the form before saving.");
    window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
    router.push(`${PurchaseRequestHref}/add?assistant=1`);
  }

  function preparePurchaseOrderDraft(
    flow: GuidedFlow,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    SaveAiAssistantPurchaseOrderPrefill({
      purchaseType: flow.purchaseType,
      partyId: flow.supplierId,
      partyCode: flow.supplierCode,
      partyName: flow.supplierName,
      projectId: flow.projectId,
      projectCode: flow.projectCode,
      projectName: flow.projectName,
      remarks: "Prepared by Neo AI. Please review before saving.",
      items: flow.items?.length ? flow.items : [createGuidedPurchaseRequestItem(flow)],
    });
    setGuidedFlow(null);
    appendAssistant("Your Purchase Order draft is ready. Review the Vendor, project, and item rows in the form before saving.");
    window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
    router.push(`${PurchaseOrderHref}/add?assistant=1`);
  }

  function prepareDisbursementVoucherDraft(
    flow: GuidedFlow,
    appendAssistant: (message: string, choices?: AiAssistantSuggestedChoice[]) => void,
  ) {
    SaveAiAssistantDisbursementVoucherPrefill({
      partyCode: flow.partyCode,
      partyName: flow.partyName,
      paymentMethod: flow.paymentMethod,
    });
    setGuidedFlow(null);
    appendAssistant(
      flow.paymentMethod
        ? "I added the selected Party, payee, and Payment Method to a new Disbursement Voucher. Review it and complete the accounting details before saving."
        : "I added the selected Party and payee to a new Disbursement Voucher. Choose a Payment Method and complete the accounting details before saving.",
    );
    window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
    router.push(`${DisbursementVoucherAddLink}?assistant=1`);
  }

  return {
    closeChat,
    input,
    inputPlaceholder: isDvPartyPickerActive
      ? "Search active Parties above..."
      : isPaymentMethodPickerActive
        ? "Choose a Payment Method above..."
        : isPartyPickerActive
      ? guidedFlow?.step === GuidedSteps.Supplier
        ? "Or type a supplier suggestion..."
        : "Choose an active Vendor above..."
      : isProjectPickerActive
        ? "Choose a Project above or skip..."
        : guidedFlow
          ? "Type your answer..."
          : undefined,
    inputRef,
    isOpen,
    isSending,
    canGoBack: guidedFlow !== null,
    goBack,
    isGuidedLookupActive: isDvPartyPickerActive || isPaymentMethodPickerActive || isPartyPickerActive || isProjectPickerActive,
    guidedLookupChoices,
    guidedLookupSearchText,
    guidedLookupSearchPlaceholder,
    guidedLookupLoading,
    guidedLookupError,
    guidedLookupNoMatches,
    guidedLookupCompanyUnavailable,
    guidedLookupKind: isDvPartyPickerActive
      ? "party"
      : isPaymentMethodPickerActive
        ? "payment_method"
        : isPartyPickerActive
          ? "vendor"
          : GuidedSteps.Project,
    setGuidedLookupSearchText,
    isItemPickerActive,
    itemPickerChoices,
    itemSearchText,
    itemSearchLoading: isItemPickerActive && activeCompanyId !== null && purchasableItemsQuery.isLoading,
    itemSearchError: Boolean(purchasableItemsQuery.error),
    itemSearchMatchCount: matchingPurchaseRequestItems.length,
    itemSearchCompanyUnavailable: activeCompanyId === null,
    isSourcePickerActive: isPurchaseOrderSourcePickerActive || isApvSourcePickerActive,
    sourcePickerChoices,
    sourcePickerSearchText: sourceSearchText,
    sourcePickerSearchPlaceholder: isPurchaseOrderSourcePickerActive
      ? "Search closed POs by number or supplier"
      : "Search APVs by voucher number or supplier",
    sourcePickerLoading: isPurchaseOrderSourcePickerActive
      ? sourcePurchaseOrdersQuery.isLoading
      : isApvSourcePickerActive && sourceApvCandidatesQuery.isLoading,
    sourcePickerError: isPurchaseOrderSourcePickerActive
      ? Boolean(sourcePurchaseOrdersQuery.error)
      : isApvSourcePickerActive && Boolean(sourceApvCandidatesQuery.error),
    sourcePickerCompanyUnavailable: activeCompanyId === null,
    sourcePickerNoMatches: !sourcePickerChoices.length,
    messages,
    messagesContainerRef,
    openChat,
    saveMessagesScroll,
    selectSuggestedChoice,
    suggestedChoices,
    setItemSearchText,
    setSourcePickerSearchText: setSourceSearchText,
    setInput,
    submitMessage,
    submitMessageText,
  };
}

function getGuidedQuestion(flow: GuidedFlow) {
  switch (flow.step) {
    case GuidedSteps.PurchaseType:
      return {
        message: `What kind of ${flow.document === GuidedDocuments.PurchaseOrder ? "Purchase Order" : "Purchase Request"} should I prepare?`,
        choices: toChoices(flow.document === GuidedDocuments.PurchaseOrder ? PurchaseOrderTypeOptions : PurchaseRequestTypeOptions),
      };
    case GuidedSteps.ItemDescription:
      return {
        message: flow.purchaseType === "Services"
          ? flow.items?.length
            ? `What other service should I add to this ${flow.document === GuidedDocuments.PurchaseOrder ? "Purchase Order" : "Purchase Request"}? Type its description; you can select the service record in the form.`
            : `What service should I add to this ${flow.document === GuidedDocuments.PurchaseOrder ? "Purchase Order" : "Purchase Request"}? Type its description; you can select the service record in the form.`
          : flow.items?.length
            ? `What is the next item you want to add? Search the catalog or type your own.`
            : `What item should I add? Search your active purchasable items or type one yourself.`,
        choices: [],
      };
    case GuidedSteps.ItemDescriptionCustom:
      return {
        message: flow.items?.length ? "Type the next item or service you want to request." : "Type the item or service you want to request.",
        choices: [],
      };
    case GuidedSteps.Quantity:
      return {
        message: flow.itemId
          ? "How many do you need? I’ll use the item’s saved unit and cost as starting values."
          : "How many do you need?",
        choices: toChoices(["1", "5", "10", "Enter another quantity"]),
      };
    case GuidedSteps.Uom:
      return { message: "What unit of measure should I use?", choices: toChoices(["PC", "BOX", "KG", "Other"]) };
    case GuidedSteps.Cost:
      return {
        message: "What is the unit price? You can skip it and fill it in on the form.",
        choices: [
          { label: "Skip price", value: "__skip__" },
          { label: "Enter price", value: "__enter__" },
        ],
      };
    case GuidedSteps.ItemReview: {
      const currentItem = createGuidedPurchaseRequestItem(flow);
      const itemLabel = flow.purchaseType === "Services" ? "service" : "item";
      return {
        message: `Added ${currentItem.quantity ?? 1} ${currentItem.uom ?? ""} ${currentItem.description ?? ""}${currentItem.cost ? ` at PHP ${currentItem.cost} each` : ""}. Add another ${itemLabel}?`,
        choices: [
          { label: `Add another ${itemLabel}`, value: "__add_item__" },
          { label: "Continue", value: "__finish_items__" },
        ],
      };
    }
    case GuidedSteps.Supplier:
      return {
        message: "Choose a Vendor for this Purchase Request, type a supplier suggestion, or skip it. You can search by name or code.",
        choices: [
          { label: "Type supplier suggestion", value: "__type_supplier__" },
          { label: "Skip supplier", value: "__skip_supplier__" },
        ],
      };
    case GuidedSteps.SupplierCustom:
      return { message: "Type the supplier name you want to keep as a suggestion.", choices: [] };
    case GuidedSteps.PurchaseOrderSupplier:
      return { message: "Choose an active Vendor for the Purchase Order. Search by name or code.", choices: [] };
    case GuidedSteps.Project:
      return {
        message: "Choose a Project for this document, or skip it. Search by project name or code.",
        choices: [{ label: "Skip project", value: "__skip_project__" }],
      };
    case GuidedSteps.Department:
      return {
        message: "Do you want to add a department now?",
        choices: [
          { label: "Enter department", value: "__enter__" },
          { label: "Skip department", value: "__skip__" },
        ],
      };
    case GuidedSteps.PurchaseRequestConfirm: {
      const supplierSummary = flow.supplierName
        ? flow.supplierId
          ? ` and Vendor ${flow.supplierName}`
          : ` and supplier suggestion ${flow.supplierName}`
        : "";
      return {
        message: `Ready to prepare a Purchase Request with ${formatPurchaseRequestItems(flow.items ?? [])}${supplierSummary}${flow.projectName ? ` for project ${formatProjectName(flow.projectName, flow.projectCode)}` : ""}?`,
        choices: getConfirmChoices(),
      };
    }
    case GuidedSteps.PurchaseOrderConfirm: {
      return {
        message: `Ready to prepare a Purchase Order with ${formatPurchaseRequestItems(flow.items ?? [])}${flow.supplierName ? ` for Vendor ${flow.supplierName}` : ""}${flow.projectName ? ` for project ${formatProjectName(flow.projectName, flow.projectCode)}` : ""}?`,
        choices: getConfirmChoices(),
      };
    }
    case GuidedSteps.ApvSourceChoice:
      return {
        message: "Choose a closed Purchase Order to prefill the APV with its supplier, expense lines, amounts, currency, terms, and references. Or start a blank Accounts Payable Voucher.",
        choices: [
          { label: "Choose Purchase Order", value: "__choose_po__" },
          { label: "Start blank APV", value: "__blank_apv__" },
        ],
      };
    case GuidedSteps.SelectPurchaseOrder:
      return {
        message: "Choose a closed Purchase Order. I’ll carry its supplier, expense lines, amounts, currency, terms, and references into the APV. Search by PO number or supplier.",
        choices: [{ label: "Start blank APV", value: "__blank_apv__" }],
      };
    case GuidedSteps.DvSourceChoice:
      return {
        message: "Would you like to prepare the DV from an Accounts Payable Voucher, or start a blank Disbursement Voucher?",
        choices: [
          { label: "Choose APV", value: "__choose_apv__" },
          { label: "Start blank DV", value: "__blank_dv__" },
        ],
      };
    case GuidedSteps.SelectApv:
      return {
        message: "Choose an APV with a remaining payable balance, or search by voucher number or supplier.",
        choices: [{ label: "Start blank DV", value: "__blank_dv__" }],
      };
    case GuidedSteps.DvPayee:
      return {
        message: "Choose an active Party for this Disbursement Voucher. I’ll use the selected Party as the payee and suggest its saved Payment Method when available. Search by name or code.",
        choices: [],
      };
    case GuidedSteps.DvPaymentMethod:
      return {
        message: flow.defaultPaymentTypeName
          ? `Choose a Payment Method for ${flow.partyName}. The Party’s saved default, ${flow.defaultPaymentTypeName}, will be suggested first when it is active for DVs.`
          : `Choose a Payment Method for ${flow.partyName}. Search active DV payment methods, or finish this choice in the form.`,
        choices: [{ label: "Choose later in the form", value: "__skip_payment_method__" }],
      };
    case GuidedSteps.DisbursementVoucherConfirm:
      return {
        message: `I’ll prepare a Disbursement Voucher for ${flow.partyName ?? ""}${flow.paymentMethod ? ` using ${flow.paymentMethod}` : ""}. Should I prepare the voucher form?`,
        choices: getConfirmChoices(),
      };
  }
}

function getPreviousGuidedFlow(flow: GuidedFlow): GuidedFlow | null {
  switch (flow.step) {
    case GuidedSteps.PurchaseType:
    case GuidedSteps.ApvSourceChoice:
    case GuidedSteps.DvSourceChoice:
      return null;
    case GuidedSteps.ItemDescription:
      if (flow.items?.length && !flow.description) {
        const previousItem = flow.items[flow.items.length - 1];
        return {
          ...flow,
          items: flow.items.slice(0, -1),
          description: previousItem.description,
          itemId: previousItem.itemId,
          itemCode: previousItem.itemCode,
          barcode: previousItem.barcode,
          quantity: previousItem.quantity,
          uom: previousItem.uom,
          cost: previousItem.cost,
          step: GuidedSteps.ItemReview,
        };
      }
      return { ...flow, step: GuidedSteps.PurchaseType };
    case GuidedSteps.ItemDescriptionCustom:
      return { ...flow, step: GuidedSteps.ItemDescription };
    case GuidedSteps.Quantity:
      return {
        ...flow,
        description: undefined,
        itemId: undefined,
        itemCode: undefined,
        barcode: undefined,
        quantity: undefined,
        uom: undefined,
        cost: undefined,
        step: GuidedSteps.ItemDescription,
      };
    case GuidedSteps.Uom:
      return { ...flow, step: GuidedSteps.Quantity };
    case GuidedSteps.Cost:
      return { ...flow, step: GuidedSteps.Uom };
    case GuidedSteps.ItemReview:
      return { ...flow, step: GuidedSteps.Cost };
    case GuidedSteps.Supplier:
      return { ...flow, items: flow.items?.slice(0, -1), step: GuidedSteps.ItemReview };
    case GuidedSteps.SupplierCustom:
      return { ...flow, step: GuidedSteps.Supplier };
    case GuidedSteps.PurchaseOrderSupplier:
      return { ...flow, items: flow.items?.slice(0, -1), step: GuidedSteps.ItemReview };
    case GuidedSteps.Project:
      return { ...flow, step: flow.document === GuidedDocuments.PurchaseOrder ? GuidedSteps.PurchaseOrderSupplier : GuidedSteps.Supplier };
    case GuidedSteps.Department:
      return { ...flow, step: GuidedSteps.Project };
    case GuidedSteps.PurchaseRequestConfirm:
      return { ...flow, step: GuidedSteps.Department };
    case GuidedSteps.PurchaseOrderConfirm:
      return { ...flow, step: GuidedSteps.Project };
    case GuidedSteps.SelectPurchaseOrder:
      return { ...flow, step: GuidedSteps.ApvSourceChoice };
    case GuidedSteps.SelectApv:
      return { ...flow, step: GuidedSteps.DvSourceChoice };
    case GuidedSteps.DvPayee:
      return { ...flow, step: GuidedSteps.DvSourceChoice };
    case GuidedSteps.DvPaymentMethod:
      return { ...flow, step: GuidedSteps.DvPayee };
    case GuidedSteps.DisbursementVoucherConfirm:
      return { ...flow, step: GuidedSteps.DvPaymentMethod };
  }
}

function getConfirmChoices(): AiAssistantSuggestedChoice[] {
  return [
    { label: "Prepare draft", value: "__prepare__" },
    { label: "Start over", value: "__restart__" },
    { label: "Cancel", value: "__cancel__" },
  ];
}

function toChoices(values: readonly string[]): AiAssistantSuggestedChoice[] {
  return values.map((value) => ({ label: value, value }));
}

function createPurchaseRequestItemChoice(item: ItemRecord): AiAssistantSuggestedChoice {
  const description = item.name.trim();
  const itemCode = item.code.trim();

  return {
    label: itemCode ? `${description} · ${itemCode}` : description,
    value: description,
    item: {
      itemId: item.id,
      itemCode,
      barcode: item.barcode,
      description,
      uom: item.uom,
      cost: item.costPrice,
    },
  };
}

function createVendorChoice(party: PartyLookupOption): AiAssistantSuggestedChoice {
  return {
    label: `${party.partyName} · ${party.partyCode}`,
    value: party.partyCode,
    party: createGuidedParty(party),
  };
}

function createPartyChoice(party: PartyLookupOption): AiAssistantSuggestedChoice {
  return {
    label: `${party.partyName} · ${party.partyCode}${party.defaultPaymentTypeName ? ` · Default: ${party.defaultPaymentTypeName}` : ""}`,
    value: party.partyCode,
    party: createGuidedParty(party),
  };
}

function createGuidedParty(party: PartyLookupOption): GuidedParty {
  return {
    id: party.partyId,
    code: party.partyCode,
    name: party.partyName,
    defaultPaymentTypeId: party.defaultPaymentTypeId,
    defaultPaymentTypeName: party.defaultPaymentTypeName,
  };
}

function createPaymentMethodChoice(paymentType: PaymentTypeRecord, isDefault: boolean): AiAssistantSuggestedChoice {
  return {
    label: isDefault ? `Suggested · ${paymentType.paymentType}` : paymentType.paymentType,
    value: paymentType.paymentType,
  };
}

function isDisbursementVoucherPaymentType(paymentType: PaymentTypeRecord) {
  return paymentType.status === PaymentTypeStatuses.Active &&
    (paymentType.type === "Bank Transfer" || paymentType.type === "Check" || paymentType.type === "Debit Memo");
}

function isDefaultPaymentType(
  paymentType: PaymentTypeRecord,
  defaultTypeId?: string,
  defaultTypeName?: string,
) {
  return paymentType.id.toLocaleLowerCase() === defaultTypeId ||
    paymentType.paymentType.toLocaleLowerCase() === defaultTypeName;
}

function createProjectChoice(project: ProjectMaintenanceLookupOption): AiAssistantSuggestedChoice {
  return {
    label: project.projectCode ? `${project.projectName} · ${project.projectCode}` : project.projectName,
    value: project.projectCode || project.projectName,
    project: {
      id: project.id,
      code: project.projectCode,
      name: project.projectName,
    },
  };
}

function createPurchaseOrderSourceChoice(order: PurchaseOrderRecord): AiAssistantSuggestedChoice {
  return {
    label: `${order.transNo} · ${order.vceName}`,
    value: order.transNo,
    record: {
      id: order.id,
      transactionNo: order.transNo,
      kind: GuidedDocuments.PurchaseOrder,
    },
  };
}

function createApvSourceChoice(candidate: AccountsPayableVoucherCopyFromCandidate): AiAssistantSuggestedChoice {
  const availableAmount = Number(candidate.availableAmount) || 0;
  const formattedAmount = availableAmount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return {
    label: `${candidate.transactionNo} · ${candidate.partyName} · ${candidate.currency} ${formattedAmount}`,
    value: candidate.transactionNo,
    record: {
      id: candidate.id,
      transactionNo: candidate.transactionNo,
      kind: GuidedDocuments.AccountsPayableVoucher,
    },
  };
}

function createGuidedPurchaseRequestItem(flow: GuidedFlow): AiAssistantPurchaseRequestItemPrefill {
  return {
    itemId: flow.itemId,
    itemCode: flow.itemCode,
    barcode: flow.barcode,
    description: flow.description,
    quantity: flow.quantity,
    uom: flow.uom,
    cost: flow.cost,
  };
}

function formatPurchaseRequestItems(items: AiAssistantPurchaseRequestItemPrefill[]) {
  const itemSummary = items
    .slice(0, 4)
    .map((item) => `${item.quantity ?? 1} ${item.uom ?? ""} ${item.description ?? ""}`.trim())
    .join("; ");
  const moreItems = items.length > 4 ? `; and ${items.length - 4} more` : "";

  return `${items.length} item${items.length === 1 ? "" : "s"}: ${itemSummary}${moreItems}`;
}

function formatProjectName(projectName: string, projectCode?: string) {
  return projectCode ? `${projectName} (${projectCode})` : projectName;
}

function getMaxScrollTop(element: HTMLDivElement) {
  return Math.max(0, element.scrollHeight - element.clientHeight);
}

function isScrolledNearBottom(element: HTMLDivElement) {
  return getMaxScrollTop(element) - element.scrollTop <= AiAssistantChatScrollBottomThresholdPx;
}
