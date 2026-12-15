import {
  PartyInformationDescription,
  PartyInformationTitle,
  PartiesHref,
  PartiesParentLabel,
} from "@gr8books/frontend/products/books/constants/parties/PartiesConstants";
import type { PartyInformationHeaderProps } from "@gr8books/frontend/products/books/types/parties/PartiesTypes";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { Building2, Plus, Upload } from "lucide-react";
import Link from "next/link";

export function PartyInformationHeader({
  canCreate,
  canImport,
  onImport,
}: PartyInformationHeaderProps) {
  return (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      title={PartyInformationTitle}
      description={PartyInformationDescription}
      actionsClassName="w-full justify-start sm:ml-auto sm:w-auto sm:justify-end sm:self-start"
      eyebrow={
        <>
          <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
          {PartiesParentLabel}
        </>
      }
      actions={
        <>
          {canImport ? (
          <button
            type="button"
            onClick={onImport}
            className={`${moduleHeaderActionClassNames.secondary} order-2 sm:order-1`}
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            Import
          </button>
          ) : null}
          {canCreate ? (
          <Link
            href={`${PartiesHref}/add`}
            className={`${moduleHeaderActionClassNames.primary} order-1 sm:order-2`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Party
          </Link>
          ) : null}
        </>
      }
    />
  );
}
