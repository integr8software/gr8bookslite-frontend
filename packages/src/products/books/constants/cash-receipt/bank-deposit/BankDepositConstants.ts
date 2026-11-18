import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";

export const BankDepositHref = getModuleRoute("BD");
export const BankDepositApiPath = "/cash-receipt/bank-deposit";
export const BankDepositSourceTypeLabels = {
  OFFICIAL_RECEIPT: "Official Receipt",
  COLLECTION_RECEIPT: "Collection Receipt",
  ACKNOWLEDGEMENT_RECEIPT: "Acknowledgement Receipt",
  PROVISIONAL_RECEIPT: "Provisional Receipt",
} as const;

export const BankDepositSourceRoutes = {
  OFFICIAL_RECEIPT: getModuleRoute("OR"),
  COLLECTION_RECEIPT: getModuleRoute("CR"),
  ACKNOWLEDGEMENT_RECEIPT: getModuleRoute("AR"),
  PROVISIONAL_RECEIPT: getModuleRoute("PVR"),
} as const;
