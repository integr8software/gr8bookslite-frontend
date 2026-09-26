import { redirect } from "next/navigation";
import { PurchaseRequestHref } from "@/app/src/constants/modules/purchasing/purchase-request/PurchaseRequestConstants";

export default function PurchasingPage() {
	redirect(PurchaseRequestHref);
}
