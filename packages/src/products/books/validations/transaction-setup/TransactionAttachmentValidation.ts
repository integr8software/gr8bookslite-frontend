import { z } from "zod";

export function isTransactionAttachmentWithinSizeLimit(file: File, maxFileSizeBytes: number) {
  return z.number().nonnegative().max(maxFileSizeBytes).safeParse(file.size).success;
}
