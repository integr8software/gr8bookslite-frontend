import { AppMaxFileUploadSizeBytes } from "@gr8books/frontend/shared/constants/app/AppConstants";

/** Limits for forms that send attachments inside the save request. */
export const TransactionAttachmentMaxFileSizeBytes = AppMaxFileUploadSizeBytes;
/** All files of one record together. As base64 this fits the backend's 15 MB request limit. */
export const TransactionAttachmentMaxTotalSizeBytes = 10 * 1024 * 1024;
