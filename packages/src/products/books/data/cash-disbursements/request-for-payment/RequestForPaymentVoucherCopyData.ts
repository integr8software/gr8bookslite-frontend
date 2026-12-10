import type {
  RequestForPaymentVoucherCandidate,
  RequestForPaymentVoucherCandidateLine,
} from "@gr8books/frontend/products/books/services/cash-disbursements/request-for-payment/RequestForPaymentVoucherSourceService";
import type { AtcTreatment } from "@gr8books/frontend/shared/types/tax/TaxTypes";

/** One Cash/Disbursement Voucher line paying what is left of a Request for Payment line. */
export type RequestForPaymentVoucherCopyLine = {
  /** The copied RFP line; the backend applies the payment to it. */
  requestForPaymentDetailId: string;
  /** Display-only Ref ID (the request number). */
  refId: string;
  accountCode: string;
  accountName: string;
  disbursementType: string;
  particulars: string;
  partyCode: string;
  partyName: string;
  responsibilityCenter: string;
  vatType: string;
  vatTypeId?: string;
  vatPercent: number;
  atcCode: string;
  atcId?: string;
  atcTreatment: AtcTreatment;
  atcPercent: number;
  /** Net payable taken from the line (its remaining balance). */
  disburseAmount: number;
  grossAmount: number;
  netAmount: number;
  vatAmount: number;
  atcAmount: number;
};

const round = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

/**
 * Lines a voucher copies from a Request for Payment: each line with a remaining balance pays that
 * balance, and its gross, VAT and EWT are scaled by the same share of the line's net payable.
 */
export function getRequestForPaymentVoucherCopyLines(request: RequestForPaymentVoucherCandidate): RequestForPaymentVoucherCopyLine[] {
  return request.details.flatMap((line: RequestForPaymentVoucherCandidateLine) => {
    const available = round(Number(line.availableAmount || 0));
    const netPayable = Number(line.netPayableAmount || 0);
    if (available <= 0) return [];
    const ratio = netPayable > 0 ? Math.min(1, available / netPayable) : 1;
    const treatment = line.atcTreatment === "Inclusive" || line.atcTreatment === "Gross Up" ? line.atcTreatment : "None";
    return [
      {
        requestForPaymentDetailId: line.id,
        refId: request.transactionNo,
        accountCode: line.accountCode ?? "",
        accountName: line.accountTitle ?? "",
        disbursementType: line.disbursementType ?? "",
        particulars: line.particulars ?? "",
        partyCode: line.supplierCode || request.partyCode,
        partyName: line.supplierName || request.partyName,
        responsibilityCenter: line.responsibilityCenter ?? "",
        vatType: line.vatType ?? "",
        vatTypeId: line.vatTypeId == null ? undefined : String(line.vatTypeId),
        vatPercent: Number(line.vatPercent || 0),
        atcCode: line.atcCode ?? "",
        atcId: line.atcId == null ? undefined : String(line.atcId),
        atcTreatment: treatment,
        atcPercent: Number(line.atcRate || 0),
        disburseAmount: available,
        grossAmount: round(Number(line.grossAmount || 0) * ratio),
        netAmount: round(Number(line.netOfVatAmount || 0) * ratio),
        vatAmount: round(Number(line.vatAmount || 0) * ratio),
        atcAmount: round(Number(line.atcAmount || 0) * ratio),
      },
    ];
  });
}

/** Voucher Reference No. for the header link (the backend resolves it to the request). */
export function getRequestForPaymentVoucherReference(request: Pick<RequestForPaymentVoucherCandidate, "transactionNo">) {
  return request.transactionNo;
}

/** A voucher already holding copied lines for another payee cannot also pay this request (the backend checks the header payee). */
export function isOtherRequestForPaymentPayee(
  form: { partyCode?: string | null; sourceModule?: string | null },
  request: Pick<RequestForPaymentVoucherCandidate, "partyCode">,
) {
  const currentPartyCode = form.partyCode?.trim().toUpperCase() ?? "";
  const requestPartyCode = request.partyCode?.trim().toUpperCase() ?? "";
  return Boolean(form.sourceModule && currentPartyCode && requestPartyCode && currentPartyCode !== requestPartyCode);
}
