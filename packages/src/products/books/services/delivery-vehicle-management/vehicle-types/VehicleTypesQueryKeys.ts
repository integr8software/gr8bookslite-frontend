export const VehicleTypesQueryKeys = {
  all: () => ["vehicleTypes"] as const,
  list: () => [...VehicleTypesQueryKeys.all(), "list"] as const,
  options: () => [...VehicleTypesQueryKeys.all(), "options"] as const,
};
