import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type {
  ResponsibilityCenterLookupOption,
  ResponsibilityCenterLookupQuery,
} from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterLookupTypes";

type ResponsibilityCenterBackendResponse = {
  id: string;
  code: string;
  name: string;
  typeName?: string;
  classificationName?: string;
  [key: string]: unknown;
};

export async function fetchResponsibilityCenterLookupOptions(
  query: ResponsibilityCenterLookupQuery = {},
): Promise<ResponsibilityCenterLookupOption[]> {
  const response = await ApiClient.get<{ responsibilityCenters: ResponsibilityCenterBackendResponse[] }>(
    "/maintenance/financial-management/responsibility-centers/options",
    { params: query },
  );

  return (response.data.responsibilityCenters ?? []).map(mapCenterToLookupOption);
}

export async function fetchResponsibilityCenterLookupOptionsByType(
  typeId: string,
  query: Omit<ResponsibilityCenterLookupQuery, "typeId"> = {},
): Promise<ResponsibilityCenterLookupOption[]> {
  const response = await ApiClient.get<{ responsibilityCenters: ResponsibilityCenterBackendResponse[] }>(
    `/maintenance/financial-management/responsibility-centers/options/${encodeURIComponent(typeId)}`,
    { params: query },
  );

  return (response.data.responsibilityCenters ?? []).map(mapCenterToLookupOption);
}

function mapCenterToLookupOption(center: ResponsibilityCenterBackendResponse): ResponsibilityCenterLookupOption {
  const centerType = center.typeName || center.classificationName || "";

  return {
    ...center,
    name: center.name,
    label: center.code,
    value: center.code,
    description: centerType,
    selectedDetails: center.code,
    centerId: center.id,
    code: center.code,
    typeName: center.typeName,
    classificationName: center.classificationName,
  };
}
