import { redirect } from "next/navigation";
import { PurchaseRequestHref } from "@gr8books/frontend/products/books/constants/purchasing/purchase-request/PurchaseRequestConstants";

export default function PurchasingPage() {
	redirect(PurchaseRequestHref);
}
