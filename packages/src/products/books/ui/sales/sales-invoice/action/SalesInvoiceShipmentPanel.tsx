import Link from "next/link";
import { DeliveryReceiptHref } from "@gr8books/frontend/products/books/constants/inventory/delivery-receipt/DeliveryReceiptConstants";
import { createDeliveryReceiptFormValuesFromRecord } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptData";
import type { DeliveryReceiptRecord } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";

const headerClassName = "border border-skyblue/20 bg-skyblue/14 px-3 py-2 text-left font-semibold";
const cellClassName = "app-theme-field border px-3 py-2 align-middle";

// Read-only shipment details from the linked Delivery Receipt(s). The SI does not store shipment fields.
export function SalesInvoiceShipmentPanel({ receipts }: { receipts: DeliveryReceiptRecord[] }) {
  if (receipts.length === 0) {
    return <p className="p-3 text-sm text-darknavy/55 sm:p-4">No linked Delivery Receipt. Copy from a Delivery Receipt to show shipment details.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[48rem] border-separate border-spacing-0 text-sm text-darknavy">
        <thead>
          <tr>
            {["DR No.", "Delivery Date", "Ship-to Address", "Vehicle Type", "Driver", "Plate No."].map((label) => (
              <th key={label} className={headerClassName}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {receipts.map((receipt) => {
            const values = createDeliveryReceiptFormValuesFromRecord(receipt);
            return (
              <tr key={receipt.id}>
                <td className={cellClassName}>
                  <Link href={`${DeliveryReceiptHref}/view/${receipt.id}`} className="font-semibold text-skyblue hover:text-darknavy hover:underline">
                    {receipt.transactionNo}
                  </Link>
                </td>
                <td className={cellClassName}>{values.deliveryDate || receipt.deliveryDate || "-"}</td>
                <td className={cellClassName}>{values.address || "-"}</td>
                <td className={cellClassName}>{values.vehicleType || "-"}</td>
                <td className={cellClassName}>{values.driverName || "-"}</td>
                <td className={cellClassName}>{values.plateNo || "-"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
