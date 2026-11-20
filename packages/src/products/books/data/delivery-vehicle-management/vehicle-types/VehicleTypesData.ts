import type {
  VehicleTypeFormValues,
  VehicleTypeOption,
  VehicleTypeRecord,
} from "@gr8books/frontend/products/books/types/delivery-vehicle-management/vehicle-types/VehicleTypesTypes";

export const VehicleTypeInitialFormValues: VehicleTypeFormValues = {
  code: "",
  name: "",
  description: "",
  status: "Active",
};

export function createVehicleTypeFormValues(vehicleType: VehicleTypeRecord): VehicleTypeFormValues {
  return {
    code: vehicleType.code,
    name: vehicleType.name,
    description: vehicleType.description,
    status: vehicleType.status,
  };
}

export function formatVehicleTypeOptionLabel(option: Pick<VehicleTypeOption, "code" | "name">) {
  return option.code ? `${option.code} - ${option.name}` : option.name;
}

export function getVehicleTypesTableMinWidthClassName(visibleColumnCount: number) {
  if (visibleColumnCount >= 9) return "min-w-[110rem]";
  if (visibleColumnCount >= 7) return "min-w-[90rem]";
  return "min-w-[56rem]";
}
