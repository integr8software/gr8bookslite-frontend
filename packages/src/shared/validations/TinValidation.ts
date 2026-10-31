export const TinPattern = /^\d{3}-\d{3}-\d{3}(?:-\d{5})?$/;
export const TinInvalidMessage = "Please enter a 9-digit TIN or a 14-digit TIN with a branch code.";

export function isValidTin(value: string) {
  return TinPattern.test(value.trim());
}
