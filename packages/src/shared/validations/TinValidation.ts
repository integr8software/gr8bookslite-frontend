export const TinPattern = /^(?:\d{3}-\d{3}-\d{3}(?:-\d{3,6})?|\d{9}|\d{12,15})$/;
export const TinInvalidMessage = "Please enter a valid TIN (9, 12, or up to 15 digits).";

export function isValidTin(value: string) {
  return TinPattern.test(value.trim());
}
