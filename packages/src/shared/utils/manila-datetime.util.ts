// Asia/Manila is UTC+8 with no DST, so a fixed offset is exact.
const ManilaOffsetMs = 8 * 60 * 60 * 1000;

/** `YYYY-MM-DDTHH:mm` (Manila wall time, as a datetime-local input gives it) -> ISO UTC, or null when invalid. */
export function manilaInputToIso(value: string): string | null {
  const ms = Date.parse(`${value}:00+08:00`);

  return Number.isNaN(ms) ? null : new Date(ms).toISOString();
}

/** ISO UTC -> `YYYY-MM-DDTHH:mm` Manila wall time for a datetime-local input; "" when empty or invalid. */
export function isoToManilaInput(iso: string | null | undefined): string {
  const ms = iso ? Date.parse(iso) : Number.NaN;

  return Number.isNaN(ms) ? "" : new Date(ms + ManilaOffsetMs).toISOString().slice(0, 16);
}
