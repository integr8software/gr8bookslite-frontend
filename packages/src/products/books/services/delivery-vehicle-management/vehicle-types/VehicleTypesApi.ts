import {
  vehicleTypeControllerCreateV1,
  vehicleTypeControllerFindAllV1,
  vehicleTypeControllerFindOptionsV1,
  vehicleTypeControllerUpdateStatusV1,
  vehicleTypeControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/vehicle-types/vehicle-types";
import type { CreateVehicleTypeDto, VehicleTypeResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  VehicleTypeFormValues,
  VehicleTypeListResult,
  VehicleTypeOption,
  VehicleTypeRecord,
  VehicleTypeStatus,
} from "@gr8books/frontend/products/books/types/delivery-vehicle-management/vehicle-types/VehicleTypesTypes";

const MaxListLimit = 500;

export async function fetchVehicleTypes(): Promise<VehicleTypeListResult> {
  const response = await vehicleTypeControllerFindAllV1({ limit: MaxListLimit });

  return {
    vehicleTypes: response.vehicleTypes.map(mapApiVehicleType),
    statistics: response.statistics,
    permissions: response.permissions,
  };
}

export async function fetchVehicleTypeOptions(): Promise<VehicleTypeOption[]> {
  const response = await vehicleTypeControllerFindOptionsV1();
  return response.vehicleTypes.map((option) => ({ id: option.id, code: option.code, name: option.name }));
}

export async function createVehicleType(values: VehicleTypeFormValues): Promise<VehicleTypeRecord> {
  const response = await vehicleTypeControllerCreateV1(toApiPayload(values));
  return mapApiVehicleType(response.vehicleType);
}

export async function updateVehicleType(id: string, values: VehicleTypeFormValues): Promise<VehicleTypeRecord> {
  const response = await vehicleTypeControllerUpdateV1(id, toApiPayload(values));
  return mapApiVehicleType(response.vehicleType);
}

export async function updateVehicleTypeStatus(id: string, status: VehicleTypeStatus): Promise<VehicleTypeRecord> {
  const response = await vehicleTypeControllerUpdateStatusV1(id, { status: status === "Active" ? "ACTIVE" : "INACTIVE" });
  return mapApiVehicleType(response.vehicleType);
}

function mapApiVehicleType(vehicleType: VehicleTypeResponseDto): VehicleTypeRecord {
  return {
    id: vehicleType.id,
    code: vehicleType.code,
    name: vehicleType.name,
    description: vehicleType.description ?? "",
    status: vehicleType.status === "ACTIVE" ? "Active" : "Inactive",
    createdBy: vehicleType.createdBy,
    createdAt: vehicleType.createdAt,
    updatedBy: vehicleType.updatedBy,
    updatedAt: vehicleType.updatedAt,
  };
}

function toApiPayload(values: VehicleTypeFormValues): CreateVehicleTypeDto {
  return {
    code: values.code.trim().toUpperCase(),
    name: values.name.trim(),
    description: values.description.trim(),
    status: values.status === "Active" ? "ACTIVE" : "INACTIVE",
  };
}
