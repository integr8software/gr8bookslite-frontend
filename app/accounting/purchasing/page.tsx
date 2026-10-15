import { redirect } from "next/navigation";
import { PurchaseRequestHref } from "@/app/src/products/accounting/constants/purchasing/purchase-request/PurchaseRequestConstants";

export default function PurchasingPage() {
	redirect(PurchaseRequestHref);
}
