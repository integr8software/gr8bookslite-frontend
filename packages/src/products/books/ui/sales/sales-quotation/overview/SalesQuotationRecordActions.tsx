import { FileText } from "lucide-react";
import { SalesQuotationHref } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import type { SalesQuotationRecord } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

type SalesQuotationRecordActionsProps = {
  request: SalesQuotationRecord;
  onDeleteRequest: (request: SalesQuotationRecord) => void;
};

export function SalesQuotationRecordActions({ onDeleteRequest, request }: SalesQuotationRecordActionsProps) {
  return (
    <ModuleTableActions>
      <ModuleTableActionLink
        variant="view"
        href={`${SalesQuotationHref}/view/${request.id}`}
        label={`View sales quotation ${request.transNo}`}
      />
      <ModuleTableActionLink
        variant="edit"
        href={`${SalesQuotationHref}/edit/${request.id}`}
        label={`Edit sales quotation ${request.transNo}`}
      />
      <ModuleTableActionLink
        icon={FileText}
        href={`${SalesQuotationHref}/view/${request.id}?preview=1`}
        label={`Preview sales quotation ${request.transNo}`}
      />
      <ModuleTableActionButton
        variant="delete"
        onClick={() => onDeleteRequest(request)}
        label={`Delete sales quotation ${request.transNo}`}
      />
    </ModuleTableActions>
  );
}
