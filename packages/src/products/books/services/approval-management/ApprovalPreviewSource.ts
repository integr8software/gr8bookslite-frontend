import { fetchPurchaseOrder } from "@gr8books/frontend/products/books/services/purchasing/purchase-order/PurchaseOrderApi";
import { fetchSalesQuotations } from "@gr8books/frontend/products/books/services/sales/sales-quotation/SalesQuotationApi";
import { fetchDeliveryReceipt } from "@gr8books/frontend/products/books/services/inventory/delivery-receipt/DeliveryReceiptApi";
import { fetchJournalVoucher } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";
import { fetchBilling } from "@gr8books/frontend/products/books/services/sales/billing/BillingApi";
import { fetchBillingInvoice } from "@gr8books/frontend/products/books/services/sales/billing-invoice/BillingInvoiceApi";
import { fetchCashVoucherById } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-voucher/CashVoucherApi";
import { fetchRevolvingFundById } from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund/RevolvingFundApi";
import { fetchRevolvingFundReplenishmentById } from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentApi";
import { fetchAdvancesToSuppliersById } from "@gr8books/frontend/products/books/services/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersApi";
import { createCashVoucherFormValues } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherData";
import { createAdvancesToSuppliersFormValues } from "@gr8books/frontend/products/books/data/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersData";
import { fetchOfficialReceipt } from "@gr8books/frontend/products/books/services/cash-receipts/official-receipt/OfficialReceiptApi";
import { fetchCollectionReceipt } from "@gr8books/frontend/products/books/services/cash-receipts/collection-receipt/CollectionReceiptApi";
import { fetchAcknowledgementReceipt } from "@gr8books/frontend/products/books/services/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptApi";
import { fetchProvisionalReceipt } from "@gr8books/frontend/products/books/services/cash-receipts/provisional-receipt/ProvisionalReceiptApi";
import { fetchSalesOrders } from "@gr8books/frontend/products/books/services/sales/sales-order/SalesOrderApi";
import { fetchAccountsPayableVoucher } from "@gr8books/frontend/products/books/services/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherApi";
import { fetchDisbursementVoucherById } from "@gr8books/frontend/products/books/services/cash-disbursements/disbursement-voucher/DisbursementVoucherApi";
import { fetchPettyCashVoucherById } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-voucher/PettyCashVoucherApi";
import { fetchPettyCashReplenishmentById } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentApi";
import { createDisbursementVoucherFormValues } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherData";
import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import type { PreviewableAttachment } from "@gr8books/frontend/shared/ui/modules/attachments/AttachmentPreviewDialog";

export type ApprovalPreviewAttachment = PreviewableAttachment & {
  purpose?: string;
  size?: number;
  sizeLabel?: string;
};

export type ApprovalPreviewSource = {
  attachments: ApprovalPreviewAttachment[];
  documentNo: string;
  createPdfBlob: (context: { companyName?: string; companyAddress?: string; companyLogoUrl?: string; workspaceCompany?: WorkspaceCompanyRecord }) => Promise<Blob>;
};

export const ConnectedApprovalPreviewScopes = ["PO", "SQ", "DR", "JV", "B", "BI", "CV", "RF", "RFR", "ATS", "OR", "CR", "AR", "PVR", "SO", "APV", "DV", "PCV", "PCR"] as const;

export function hasConnectedApprovalPreview(moduleScope: string): moduleScope is (typeof ConnectedApprovalPreviewScopes)[number] {
  return (ConnectedApprovalPreviewScopes as readonly string[]).includes(moduleScope);
}

// The Purchase Order API currently returns no persisted attachments.
export function hasConnectedApprovalAttachments(moduleScope: string) {
  return moduleScope === "SQ" || moduleScope === "DR" || moduleScope === "JV" || moduleScope === "B" || moduleScope === "BI" || moduleScope === "SO" || moduleScope === "DV";
}

export async function fetchApprovalPreviewSource(moduleScope: string, referenceId: string): Promise<ApprovalPreviewSource> {
  if (moduleScope === "PO") {
    const record = await fetchPurchaseOrder(referenceId);
    return {
      attachments: record.attachments ?? [],
      documentNo: record.transNo,
      createPdfBlob: async (context) => {
        const { createPurchaseOrderCustomizedReportPdfBlob } = await import("@gr8books/frontend/products/books/ui/purchasing/purchase-order/reports/PurchaseOrderCustomizedReport");
        return createPurchaseOrderCustomizedReportPdfBlob(record, record.branchUnitId, context);
      },
    };
  }

  if (moduleScope === "SQ") {
    const records = await fetchSalesQuotations();
    const record = records.find((item) => item.id === referenceId);
    if (!record) throw new Error("Sales Quotation record not found.");
    return {
      attachments: record.attachments ?? [],
      documentNo: record.transNo,
      createPdfBlob: async () => {
        const { createSalesQuotationPdfBlob } = await import("@gr8books/frontend/products/books/ui/sales/sales-quotation/reports/SalesQuotationPdf");
        return createSalesQuotationPdfBlob(record);
      },
    };
  }

  if (moduleScope === "SO") {
    const { orders } = await fetchSalesOrders();
    const record = orders.find((item) => item.id === referenceId);
    if (!record) throw new Error("Sales Order record not found.");
    return {
      attachments: record.attachments ?? [],
      documentNo: record.transNo,
      createPdfBlob: async () => {
        const { createSalesQuotationPdfBlob } = await import("@gr8books/frontend/products/books/ui/sales/sales-quotation/reports/SalesQuotationPdf");
        return createSalesQuotationPdfBlob(record, "order");
      },
    };
  }

  if (moduleScope === "APV") {
    const record = await fetchAccountsPayableVoucher(referenceId);
    return {
      attachments: [],
      documentNo: record.transactionNo,
      createPdfBlob: async (context) => {
        const { createAccountsPayableVoucherCustomizedReportPdfBlob } = await import("@gr8books/frontend/products/books/ui/accounts-payable/accounts-payable-voucher/reports/AccountsPayableVoucherCustomizedReport");
        return createAccountsPayableVoucherCustomizedReportPdfBlob(record, record.branchUnitId, {
          companyName: context.companyName,
          companyAddress: context.companyAddress,
          companyLogoUrl: context.companyLogoUrl,
          companyTin: context.workspaceCompany?.tin,
          companyContactNumber: context.workspaceCompany?.contactNumber,
          companyWebsite: context.workspaceCompany?.website,
        });
      },
    };
  }

  if (moduleScope === "DV") {
    const record = await fetchDisbursementVoucherById(referenceId);
    const values = createDisbursementVoucherFormValues(undefined, record);
    return {
      attachments: record.attachments ?? [],
      documentNo: record.voucherNo,
      createPdfBlob: async (context) => {
        const { createDisbursementVoucherCustomizedPdfBlob, loadDisbursementVoucherLayout } = await import("@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/reports/DisbursementVoucherCustomizedReport");
        const layout = await loadDisbursementVoucherLayout(record.branchUnitId);
        return createDisbursementVoucherCustomizedPdfBlob(values, layout, {
          companyName: context.companyName,
          companyAddress: context.companyAddress,
          companyLogoUrl: context.companyLogoUrl,
          companyTin: context.workspaceCompany?.tin,
          companyContactNumber: context.workspaceCompany?.contactNumber,
          companyWebsite: context.workspaceCompany?.website,
        });
      },
    };
  }

  if (moduleScope === "PCV") {
    const record = await fetchPettyCashVoucherById(referenceId);
    if (!record.formValues) throw new Error("Petty Cash Voucher document data is unavailable.");
    return {
      attachments: [],
      documentNo: record.transactionNo,
      createPdfBlob: async (context) => {
        const { createPettyCashVoucherCustomizedPdfBlob, loadPettyCashVoucherLayout } = await import("@gr8books/frontend/products/books/ui/cash-disbursements/petty-cash-voucher/reports/PettyCashVoucherCustomizedReport");
        const layout = await loadPettyCashVoucherLayout(record.branchUnitId);
        return createPettyCashVoucherCustomizedPdfBlob(record.formValues!, layout, context.workspaceCompany, record);
      },
    };
  }

  if (moduleScope === "PCR") {
    const record = await fetchPettyCashReplenishmentById(referenceId);
    if (!record.formValues) throw new Error("Petty Cash Replenishment document data is unavailable.");
    return {
      attachments: [],
      documentNo: record.transactionNo,
      createPdfBlob: async (context) => {
        const { createPettyCashReplenishmentCustomizedPdfBlob, loadPettyCashReplenishmentLayout } = await import("@gr8books/frontend/products/books/ui/cash-disbursements/petty-cash-replenishment/reports/PettyCashReplenishmentCustomizedReport");
        const layout = await loadPettyCashReplenishmentLayout(record.branchUnitId);
        return createPettyCashReplenishmentCustomizedPdfBlob(record.formValues!, layout, context.workspaceCompany);
      },
    };
  }

  if (moduleScope === "DR") {
    const record = await fetchDeliveryReceipt(referenceId);
    if (!record.formValues) throw new Error("Delivery Receipt document data is unavailable.");
    return {
      attachments: record.formValues.attachments ?? [],
      documentNo: record.transactionNo,
      createPdfBlob: async () => {
        const { createDeliveryReceiptPdfBlob } = await import("@gr8books/frontend/products/books/ui/inventory/delivery-receipt/reports/DeliveryReceiptPdf");
        return createDeliveryReceiptPdfBlob(record.formValues!);
      },
    };
  }

  if (moduleScope === "JV") {
    const record = await fetchJournalVoucher(referenceId);
    return {
      attachments: record.attachments ?? [],
      documentNo: record.transactionNo,
      createPdfBlob: async () => {
        const { createJournalVoucherPdfBlob } = await import("@gr8books/frontend/products/books/ui/general-journal/journal-voucher/reports/JournalVoucherPdf");
        return createJournalVoucherPdfBlob(record);
      },
    };
  }

  if (moduleScope === "B") {
    const record = await fetchBilling(referenceId);
    if (!record.formValues) throw new Error("Billing document data is unavailable.");
    return {
      attachments: record.formValues.attachments ?? [],
      documentNo: record.transactionNo,
      createPdfBlob: async () => {
        const { createBillingPdfBlob } = await import("@gr8books/frontend/products/books/ui/sales/billing/reports/BillingPdf");
        return createBillingPdfBlob(record.formValues!);
      },
    };
  }

  if (moduleScope === "BI") {
    const record = await fetchBillingInvoice(referenceId);
    if (!record.formValues) throw new Error("Billing Invoice document data is unavailable.");
    return {
      attachments: record.formValues.attachments ?? [],
      documentNo: record.transactionNo,
      createPdfBlob: async () => {
        const { createBillingInvoicePdfBlob } = await import("@gr8books/frontend/products/books/ui/sales/billing-invoice/reports/BillingInvoicePdf");
        return createBillingInvoicePdfBlob(record.formValues!);
      },
    };
  }

  if (moduleScope === "CV") {
    const record = await fetchCashVoucherById(referenceId);
    const values = createCashVoucherFormValues(undefined, record);
    return {
      attachments: [],
      documentNo: record.voucherNo,
      createPdfBlob: async () => {
        const { createCashVoucherPdfBlob } = await import("@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/reports/CashVoucherPdf");
        return createCashVoucherPdfBlob(values);
      },
    };
  }

  if (moduleScope === "RF") {
    const record = await fetchRevolvingFundById(referenceId);
    if (!record.formValues) throw new Error("Revolving Fund document data is unavailable.");
    return {
      attachments: [],
      documentNo: record.transactionNo,
      createPdfBlob: async () => {
        const { createRevolvingFundPdfBlob } = await import("@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund/reports/RevolvingFundPdf");
        return createRevolvingFundPdfBlob(record.formValues!);
      },
    };
  }

  if (moduleScope === "RFR") {
    const record = await fetchRevolvingFundReplenishmentById(referenceId);
    if (!record.formValues) throw new Error("Revolving Fund Replenishment document data is unavailable.");
    return {
      attachments: [],
      documentNo: record.transactionNo,
      createPdfBlob: async (context) => {
        const { createRevolvingFundReplenishmentPdfBlob } = await import("@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund-replenishment/reports/RevolvingFundReplenishmentPdf");
        return createRevolvingFundReplenishmentPdfBlob(record.formValues!, [], context.workspaceCompany);
      },
    };
  }

  if (moduleScope === "ATS") {
    const record = await fetchAdvancesToSuppliersById(referenceId);
    const values = createAdvancesToSuppliersFormValues(record);
    return {
      attachments: [],
      documentNo: record.transactionNo,
      createPdfBlob: async () => {
        const { createAdvancesToSuppliersPdfBlob } = await import("@gr8books/frontend/products/books/ui/cash-disbursements/advances-to-suppliers/reports/AdvancesToSuppliersPdf");
        return createAdvancesToSuppliersPdfBlob(values);
      },
    };
  }

  if (moduleScope === "OR") {
    const record = await fetchOfficialReceipt(referenceId);
    if (!record.formValues) throw new Error("Official Receipt document data is unavailable.");
    return {
      attachments: [],
      documentNo: record.receiptNo,
      createPdfBlob: async () => {
        const { createOfficialReceiptPdfBlob } = await import("@gr8books/frontend/products/books/ui/cash-receipts/official-receipt/reports/OfficialReceiptPdf");
        return createOfficialReceiptPdfBlob(record.formValues!);
      },
    };
  }

  if (moduleScope === "CR") {
    const record = await fetchCollectionReceipt(referenceId);
    if (!record.formValues) throw new Error("Collection Receipt document data is unavailable.");
    return {
      attachments: [],
      documentNo: record.receiptNo,
      createPdfBlob: async () => {
        const { createCollectionReceiptPdfBlob } = await import("@gr8books/frontend/products/books/ui/cash-receipts/collection-receipt/reports/CollectionReceiptPdf");
        return createCollectionReceiptPdfBlob(record.formValues!);
      },
    };
  }

  if (moduleScope === "AR") {
    const record = await fetchAcknowledgementReceipt(referenceId);
    if (!record.formValues) throw new Error("Acknowledgement Receipt document data is unavailable.");
    return {
      attachments: [],
      documentNo: record.receiptNo,
      createPdfBlob: async () => {
        const { createAcknowledgementReceiptPdfBlob } = await import("@gr8books/frontend/products/books/ui/cash-receipts/acknowledgement-receipt/reports/AcknowledgementReceiptPdf");
        return createAcknowledgementReceiptPdfBlob(record.formValues!);
      },
    };
  }

  if (moduleScope === "PVR") {
    const record = await fetchProvisionalReceipt(referenceId);
    if (!record.formValues) throw new Error("Provisional Receipt document data is unavailable.");
    return {
      attachments: [],
      documentNo: record.receiptNo,
      createPdfBlob: async () => {
        const { createProvisionalReceiptPdfBlob } = await import("@gr8books/frontend/products/books/ui/cash-receipts/provisional-receipt/reports/ProvisionalReceiptPdf");
        return createProvisionalReceiptPdfBlob(record.formValues!);
      },
    };
  }

  throw new Error(`Document preview is not connected for ${moduleScope}.`);
}
