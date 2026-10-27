import type {
  PurchaseRequestFieldUpdater,
  PurchaseRequestFormValues,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { PurchaseRequestSupplierFields } from "@gr8books/frontend/products/books/ui/purchasing/purchase-request/form/PurchaseRequestField";

type PurchaseRequestDetailsFormProps = {
  isReadonly: boolean;
  isCopyLocked?: boolean;
  isTransactionNumberReadonly: boolean;
  partyOptions: AppAdvancedDropdownOption[];
  purchaseTypeOptions: readonly string[];
  projectOptions: AppAdvancedDropdownOption[];
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  values: PurchaseRequestFormValues;
  onOpenPartyDrawer: () => void;
  onOpenProjectDrawer: () => void;
  onOpenResponsibilityCenterDrawer: () => void;
  onSelectParty: (partyCode: string, partyName: string) => void;
  onSelectProject: (projectCode: string, projectName: string) => void;
  onSelectResponsibilityCenter: (centerId: string, centerName: string) => void;
  onUpdateField: PurchaseRequestFieldUpdater<PurchaseRequestFormValues>;
};

export function PurchaseRequestDetailsForm({
  isReadonly,
  isCopyLocked = false,
  isTransactionNumberReadonly,
  onOpenPartyDrawer,
  onOpenProjectDrawer,
  onOpenResponsibilityCenterDrawer,
  onSelectParty,
  onSelectProject,
  onSelectResponsibilityCenter,
  onUpdateField,
  partyOptions,
  purchaseTypeOptions,
  projectOptions,
  responsibilityCenterOptions,
  values,
}: PurchaseRequestDetailsFormProps) {
  return (
    <PurchaseRequestSupplierFields
        isReadonly={isReadonly}
        isCopyLocked={isCopyLocked}
        isTransactionNumberReadonly={isTransactionNumberReadonly}
        partyOptions={partyOptions}
        purchaseTypeOptions={purchaseTypeOptions}
        projectOptions={projectOptions}
        responsibilityCenterOptions={responsibilityCenterOptions}
        values={values}
        onOpenPartyDrawer={onOpenPartyDrawer}
        onOpenProjectDrawer={onOpenProjectDrawer}
        onOpenResponsibilityCenterDrawer={onOpenResponsibilityCenterDrawer}
        onSelectParty={onSelectParty}
        onSelectProject={onSelectProject}
        onSelectResponsibilityCenter={onSelectResponsibilityCenter}
        onUpdateField={onUpdateField}
    />
  );
}
