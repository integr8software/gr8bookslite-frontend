import { z } from "zod";
import type {
  PurchaseOrderFormErrors,
  PurchaseOrderFormValues,
} from "@/app/src/products/accounting/types/purchasing/purchase-order/PurchaseOrderTypes";
import type { PurchaseOrderRecord } from "@/app/src/products/accounting/types/purchasing/purchase-order/PurchaseOrderTypes";
import type { PurchaseRequestRecord } from "@/app/src/products/accounting/types/purchasing/purchase-request/PurchaseRequestTypes";

const requiredText = (message: string) => z.string().trim().min(1, message);

const PurchaseOrderItemSchema = z.object({
  barcode: z.string(),
  brand: z.string(),
  budgetCode: z.string(),
  canvassNo: z.string(),
  color: z.string(),
  cost: z.coerce.number().min(0),
  discountAmount: z.coerce.number().min(0),
  discountRate: z.coerce.number().min(0),
  ewt: z.string(),
  expiryDate: z.string(),
  freightCost: z.coerce.number().min(0),
  id: z.string(),
  itemCategory: z.string(),
  itemCode: z.string(),
  serviceMaintenanceId: z.string().optional(),
  itemName: requiredText("Enter an item name."),
  lotNo: z.string(),
  linePrNo: z.string(),
  model: z.string(),
  prQuantity: z.coerce.number().min(0),
  quantity: z.coerce.number().min(0),
  rateDelivery: z.coerce.number().min(0),
  responsibilityCenter: z.string(),
  size: z.string(),
  uom: z.string(),
  vatAmount: z.coerce.number().min(0),
  vatInclusive: z.string(),
  vatType: z.string(),
  vatable: z.string(),
});

const AccountingEntrySchema = z.object({
  accountCode: z.string(),
  accountTitle: z.string(),
  atcCode: z.string(),
  credit: z.coerce.number().min(0),
  debit: z.coerce.number().min(0),
  id: z.string(),
  partyCode: z.string(),
  partyName: z.string(),
  particulars: z.string(),
  refNo: z.string(),
  responsibilityCenter: z.string(),
  vatType: z.string(),
});

const PurchaseOrderFormSchema = z
  .object({
    accountingEntries: z.array(AccountingEntrySchema),
    address: z.string(),
    contactNo: z.string(),
    currency: requiredText("Select a currency."),
    deliveryDate: z.string(),
    discountAmount: z.coerce.number().min(0),
    documentDate: requiredText("Select a document date."),
    emailAddress: z.string(),
    exchangeRate: z.coerce.number().positive("Enter a valid exchange rate."),
    importationNo: z.string(),
    items: z.array(PurchaseOrderItemSchema).min(1, "Add at least one entry."),
    partialPayment: z.boolean(),
    prNo: z.string(),
    projectName: z.string(),
    projectCode: z.string(),
    purchaseType: requiredText("Select a purchase type."),
    remarks: z.string(),
    status: z.enum(["Draft", "For Approval", "Posted", "Disapproved", "Cancelled"]),
    termsOfPayment: z.string(),
    transNo: requiredText("Enter a transaction number."),
    vatAmount: z.coerce.number().min(0),
    vceCode: z.string(),
    vceName: requiredText("Enter a Party name."),
  })
  .superRefine((values, context) => {
    values.items.forEach((item, index) => {
      if (values.purchaseType.toLowerCase() !== "services" && !item.serviceMaintenanceId && !item.itemCode.trim()) {
        context.addIssue({ code: "custom", message: "Enter an item code.", path: ["items", index, "itemCode"] });
      }

      if (values.purchaseType.toLowerCase() !== "services" && !item.serviceMaintenanceId && !item.uom.trim()) {
        context.addIssue({ code: "custom", message: "Select a UOM.", path: ["items", index, "uom"] });
      }
    });
  });

export function validatePurchaseOrderForm(
  values: PurchaseOrderFormValues,
  purchaseRequests: PurchaseRequestRecord[] = [],
  purchaseOrders: PurchaseOrderRecord[] = [],
  currentOrderId?: string,
  skipFormValidation = false,
): PurchaseOrderFormErrors {
  const result = skipFormValidation ? null : PurchaseOrderFormSchema.safeParse(values);
  const errors: PurchaseOrderFormErrors = {};
  if (result && !result.success) {
    result.error.issues.reduce<PurchaseOrderFormErrors>((currentErrors, issue) => {
        const field = issue.path[0] as keyof PurchaseOrderFormErrors | undefined;
        if (field && !currentErrors[field]) currentErrors[field] = issue.message;
        return currentErrors;
      }, errors);
  }

  const requestedQtyByEntryId = new Map<string, number>();
  values.items.forEach((item) => {
    if (!item.purchaseRequestEntryId) return;
    requestedQtyByEntryId.set(
      item.purchaseRequestEntryId,
      (requestedQtyByEntryId.get(item.purchaseRequestEntryId) ?? 0) + (Number(item.quantity) || 0),
    );
  });

  if (!errors.items && requestedQtyByEntryId.size > 0) {
    const requestLines = new Map(
      purchaseRequests.flatMap((request) => request.items.map((item) => [item.id, { requestNo: request.transNo, quantity: Number(item.quantity) || 0 }] as const)),
    );
    const existingOrderedQty = new Map<string, number>();
    purchaseOrders
      .filter((order) => order.id !== currentOrderId && ["For Approval", "Posted"].includes(order.status))
      .forEach((order) => order.items.forEach((item) => {
        if (!item.purchaseRequestEntryId) return;
        existingOrderedQty.set(item.purchaseRequestEntryId, (existingOrderedQty.get(item.purchaseRequestEntryId) ?? 0) + (Number(item.quantity) || 0));
      }));

    for (const [entryId, orderedQty] of requestedQtyByEntryId) {
      const sourceLine = requestLines.get(entryId);
      const sourceRow = values.items.find((item) => item.purchaseRequestEntryId === entryId);
      const requestedQty = sourceLine?.quantity ?? (Number(sourceRow?.prQuantity) || 0);
      const remainingQty = Math.max(requestedQty - (existingOrderedQty.get(entryId) ?? 0), 0);
      if (orderedQty - remainingQty > 0.000001) {
        errors.items = `PO quantity for ${sourceLine?.requestNo ?? sourceRow?.linePrNo ?? "the linked PR line"} exceeds its remaining PR quantity (${remainingQty}).`;
        break;
      }
    }
  }

  return errors;
}
