export const TinPattern = /^\d{3}-\d{3}-\d{3}(?:-\d{5})?$/;
export const TinInvalidMessage = "Enter a TIN in the format 123-456-789 or 123-456-789-00000.";

export function isValidTin(value: string) {
  return TinPattern.test(value.trim());
}
