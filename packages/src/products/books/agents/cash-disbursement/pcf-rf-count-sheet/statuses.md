# Count Sheet statuses

UI uses Draft and Submitted, stored as a string; DTO does not constrain status to an enum/transition table. Draft uses temporary sheet number and Submitted triggers final numbering. Submitted does not imply Approval Management or an immutable posted count. Current update/delete do not lock by Submitted status.

Owner: `gr8bookslite-backend/src/books/cash-disbursement/count-sheet/count-sheet.service.ts` create/update/delete, adjacent DTOs. This lifecycle differs from CA/PCV/PCR/RF/RFR. Do not impose another module's status semantics by changing labels alone.
