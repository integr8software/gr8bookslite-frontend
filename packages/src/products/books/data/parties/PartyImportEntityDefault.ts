import type { PartyClassification, PartyEntityType, PartyType } from "@gr8books/frontend/products/books/types/parties/PartiesTypes";

/** Party roles do not identify a legal structure; use the neutral entity type for organizations. */
export function getPartyImportEntityDefault(
  classification: PartyClassification,
  partyTypes: readonly PartyType[],
): PartyEntityType | "" {
  if (classification !== "Non-Individual") return "";
  return partyTypes.includes("Vendor") || partyTypes.includes("Customer") ? "Other" : "";
}
