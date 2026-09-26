import type {
  PurchaseOrderFieldUpdater,
  PurchaseOrderFormValues,
} from "@/app/src/types/modules/purchasing/purchase-order/PurchaseOrderTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import { PurchaseOrderSupplierFields } from "@/app/src/ui/modules/purchasing/purchase-order/form/PurchaseOrderField";

type PurchaseOrderDetailsFormProps = {
  isReadonly: boolean;
  isTransactionNumberReadonly: boolean;
  partyOptions: AppAdvancedDropdownOption[];
  projectOptions: AppAdvancedDropdownOption[];
  values: PurchaseOrderFormValues;
  onSelectParty: (partyCode: string) => void;
  onSelectProject: (projectCode: string) => void;
  onUpdateField: PurchaseOrderFieldUpdater<PurchaseOrderFormValues>;
  onUpdateVatInclusiveMode?: (mode: "VAT Inc" | "VAT Ex") => void;
};

export function PurchaseOrderDetailsForm({
  isReadonly,
  isTransactionNumberReadonly,
  partyOptions,
  projectOptions,
  onSelectProject,
  onSelectParty,
  onUpdateField,
  onUpdateVatInclusiveMode,
  values,
}: PurchaseOrderDetailsFormProps) {
  return (
    <PurchaseOrderSupplierFields
        isReadonly={isReadonly}
        isTransactionNumberReadonly={isTransactionNumberReadonly}
        isCopyLocked={Boolean(values.copyFromSource)}
        partyOptions={partyOptions}
        projectOptions={projectOptions}
        values={values}
        onSelectParty={onSelectParty}
        onSelectProject={onSelectProject}
        onUpdateField={onUpdateField}
        onUpdateVatInclusiveMode={onUpdateVatInclusiveMode}
    />
  );
}
