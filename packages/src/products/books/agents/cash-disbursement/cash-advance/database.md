# Cash Advance database

Source: `gr8bookslite-backend/prisma/books/models/accounting.prisma`. Header stores request/employee snapshots, date/term/payment/bank information, requested/approved/cancelled-release totals and audit fields. Default disbursement type/account input materializes in details, not a separate header type/account column.

## CashAdvance

| Field / relation | Prisma type | Attributes / constraints |
| --- | --- | --- |
| `id` | `BigInt` | `@id @default(autoincrement())` |
| `companyId` | `Int` | `@map("company_id")` |
| `branchUnitId` | `Int?` | `@map("branch_unit_id")` |
| `transactionNo` | `String` | `@map("transaction_no") @db.VarChar(80)` |
| `temporaryTransactionNo` | `String?` | `@map("temporary_transaction_no") @db.VarChar(120)` |
| `documentDate` | `DateTime` | `@map("document_date") @db.Date` |
| `liquidationDueDate` | `DateTime?` | `@map("liquidation_due_date") @db.Date` |
| `liquidationTermId` | `BigInt?` | `@map("liquidation_term_id")` |
| `liquidationTermNameSnapshot` | `String?` | `@map("liquidation_term_snapshot") @db.VarChar(150)` |
| `liquidationTermPeriodSnapshot` | `Int?` | `@map("liquidation_term_period_snapshot")` |
| `liquidationTermUnitSnapshot` | `TermDateMode?` | `@map("liquidation_term_unit_snapshot")` |
| `dateNeededAt` | `DateTime?` | `@map("date_needed_at")` |
| `partyId` | `BigInt?` | `@map("party_id")` |
| `partyCodeSnapshot` | `String` | `@map("party_code_snapshot") @db.VarChar(80)` |
| `partyNameSnapshot` | `String` | `@map("party_name_snapshot") @db.VarChar(255)` |
| `responsibilityCenterId` | `BigInt?` | `@map("responsibility_center_id")` |
| `responsibilityCenterCodeSnapshot` | `String?` | `@map("responsibility_center_code_snapshot") @db.VarChar(80)` |
| `responsibilityCenterSnapshot` | `String?` | `@map("responsibility_center_snapshot") @db.VarChar(150)` |
| `projectId` | `BigInt?` | `@map("project_id")` |
| `projectCodeSnapshot` | `String?` | `@map("project_code_snapshot") @db.VarChar(80)` |
| `projectNameSnapshot` | `String?` | `@map("project_name_snapshot") @db.VarChar(255)` |
| `currencyCode` | `String` | `@default("PHP") @map("currency_code") @db.VarChar(10)` |
| `exchangeRate` | `Decimal` | `@default(1.00) @map("exchange_rate") @db.Decimal(18, 6)` |
| `amount` | `Decimal` | `@db.Decimal(18, 2)` |
| `approvedAmount` | `Decimal?` | `@map("approved_amount") @db.Decimal(18, 2)` |
| `paymentMethod` | `String?` | `@map("payment_method") @db.VarChar(255)` |
| `fromBankId` | `BigInt?` | `@map("from_bank_id")` |
| `fromAccountNo` | `String?` | `@map("from_account_no") @db.VarChar(80)` |
| `toBank` | `String?` | `@map("to_bank") @db.VarChar(120)` |
| `toAccountNo` | `String?` | `@map("to_account_no") @db.VarChar(80)` |
| `remarks` | `String?` | `@db.VarChar(500)` |
| `status` | `CashAdvanceStatus` | `@default(DRAFT)` |
| `createdByUserId` | `Int?` | `@map("created_by_user_id")` |
| `createdAt` | `DateTime` | `@default(now()) @map("created_at")` |
| `updatedByUserId` | `Int?` | `@map("updated_by_user_id")` |
| `updatedAt` | `DateTime` | `@updatedAt @map("updated_at")` |
| `returnedForCorrectionAt` | `DateTime?` | `@map("returned_for_correction_at")` |
| `approvedByUserId` | `Int?` | `@map("approved_by_user_id")` |
| `approvedAt` | `DateTime?` | `@map("approved_at")` |
| `disapprovedByUserId` | `Int?` | `@map("disapproved_by_user_id")` |
| `disapprovedAt` | `DateTime?` | `@map("disapproved_at")` |
| `cancelledByUserId` | `Int?` | `@map("cancelled_by_user_id")` |
| `cancelledAt` | `DateTime?` | `@map("cancelled_at")` |
| `postedByUserId` | `Int?` | `@map("posted_by_user_id")` |
| `postedAt` | `DateTime?` | `@map("posted_at")` |
| `deletedAt` | `DateTime?` | `@map("deleted_at")` |
| `party` | `Party?` | `@relation(fields: [partyId], references: [id], onDelete: SetNull)` |
| `responsibilityCenter` | `ResponsibilityCenter?` | `@relation(fields: [responsibilityCenterId], references: [id], onDelete: SetNull)` |
| `project` | `ProjectMaintenance?` | `@relation("CashAdvanceProject", fields: [projectId], references: [id], onDelete: SetNull)` |
| `liquidationTerm` | `Term?` | `@relation("CashAdvanceLiquidationTerm", fields: [liquidationTermId], references: [id], onDelete: SetNull)` |
| `details` | `CashAdvanceDetail[]` | — |
| `settlementDocuments` | `CashAdvanceSettlementDocument[]` | — |
| `cancelledReleaseAmount` | `Decimal` | `@default(0) @map("cancelled_release_amount") @db.Decimal(18, 2)` |

- `@@unique([companyId, transactionNo], map: "cash_advances_company_transaction_no_key")`
- `@@index([branchUnitId])`
- `@@index([liquidationTermId])`
- `@@index([responsibilityCenterId])`
- `@@index([projectId])`
- `@@index([companyId, status], map: "cash_advances_company_status_idx")`
- `@@index([companyId, documentDate], map: "cash_advances_company_document_date_idx")`
- `@@index([partyId], map: "cash_advances_party_id_idx")`
- `@@index([companyId, temporaryTransactionNo], map: "cash_advances_company_temporary_transaction_no_idx")`
- `@@map("cash_advances")`

## CashAdvanceDetail

| Field / relation | Prisma type | Attributes / constraints |
| --- | --- | --- |
| `id` | `BigInt` | `@id @default(autoincrement())` |
| `cashAdvanceId` | `BigInt` | `@map("cash_advance_id")` |
| `companyId` | `Int` | `@map("company_id")` |
| `branchUnitId` | `Int?` | `@map("branch_unit_id")` |
| `lineNumber` | `Int` | `@map("line_number")` |
| `partyId` | `BigInt?` | `@map("party_id")` |
| `partyCodeSnapshot` | `String` | `@map("party_code_snapshot") @db.VarChar(80)` |
| `partyNameSnapshot` | `String` | `@map("party_name_snapshot") @db.VarChar(255)` |
| `disbursementAccountId` | `BigInt?` | `@map("disbursement_account_id")` |
| `accountCodeSnapshot` | `String` | `@default("") @map("account_code_snapshot") @db.VarChar(80)` |
| `accountTitleSnapshot` | `String?` | `@map("account_title_snapshot") @db.VarChar(255)` |
| `disbursementType` | `DefaultAccount?` | `@relation("CashAdvanceDetailDisbursementType", fields: [disbursementTypeId], references: [id], onDelete: SetNull)` |
| `disbursementAccount` | `ChartAccount?` | `@relation("CashAdvanceDetailDisbursementAccount", fields: [disbursementAccountId], references: [id], onDelete: SetNull)` |
| `disbursementTypeId` | `BigInt?` | `@map("disbursement_type_id")` |
| `disbursementTypeSnapshot` | `String?` | `@map("disbursement_type_snapshot") @db.VarChar(250)` |
| `responsibilityCenterId` | `BigInt?` | `@map("responsibility_center_id")` |
| `responsibilityCenterCodeSnapshot` | `String?` | `@map("responsibility_center_code_snapshot") @db.VarChar(80)` |
| `responsibilityCenterSnapshot` | `String?` | `@map("responsibility_center_snapshot") @db.VarChar(150)` |
| `amount` | `Decimal` | `@db.Decimal(18, 2)` |
| `approvedAmount` | `Decimal?` | `@map("approved_amount") @db.Decimal(18, 2)` |
| `particulars` | `String?` | `@db.VarChar(500)` |
| `createdAt` | `DateTime` | `@default(now()) @map("created_at")` |
| `updatedAt` | `DateTime` | `@updatedAt @map("updated_at")` |
| `cashAdvance` | `CashAdvance` | `@relation(fields: [cashAdvanceId], references: [id], onDelete: Cascade)` |
| `cashVoucherAllocations` | `CashVoucherSourceAllocation[]` | — |
| `disbursementVoucherAllocations` | `DisbursementVoucherSourceAllocation[]` | — |
| `party` | `Party?` | `@relation(fields: [partyId], references: [id], onDelete: SetNull)` |
| `responsibilityCenter` | `ResponsibilityCenter?` | `@relation(fields: [responsibilityCenterId], references: [id], onDelete: SetNull)` |

- `@@unique([cashAdvanceId, lineNumber], map: "cash_advance_details_advance_line_key")`
- `@@index([companyId], map: "cash_advance_details_company_idx")`
- `@@index([partyId], map: "cash_advance_details_party_idx")`
- `@@index([disbursementTypeId], map: "cash_advance_details_disbursement_type_idx")`
- `@@index([responsibilityCenterId], map: "cash_advance_details_rc_idx")`
- `@@map("cash_advance_details")`

## CashAdvanceSettlementDocument

| Field / relation | Prisma type | Attributes / constraints |
| --- | --- | --- |
| `cashVoucherId` | `BigInt?` | `@unique @map("cash_voucher_id")` |
| `cashVoucher` | `CashVoucher?` | `@relation(fields: [cashVoucherId], references: [id], onDelete: Restrict)` |
| `disbursementVoucherId` | `BigInt?` | `@unique @map("disbursement_voucher_id")` |
| `disbursementVoucher` | `DisbursementVoucher?` | `@relation(fields: [disbursementVoucherId], references: [id], onDelete: Restrict)` |
| `officialReceiptId` | `BigInt?` | `@unique @map("official_receipt_id")` |
| `officialReceipt` | `OfficialReceipt?` | `@relation(fields: [officialReceiptId], references: [id], onDelete: Restrict)` |
| `acknowledgementReceiptId` | `BigInt?` | `@unique @map("acknowledgement_receipt_id")` |
| `acknowledgementReceipt` | `AcknowledgementReceipt?` | `@relation(fields: [acknowledgementReceiptId], references: [id], onDelete: Restrict)` |
| `collectionReceiptId` | `BigInt?` | `@unique @map("collection_receipt_id")` |
| `collectionReceipt` | `CollectionReceipt?` | `@relation(fields: [collectionReceiptId], references: [id], onDelete: Restrict)` |
| `id` | `BigInt` | `@id @default(autoincrement())` |
| `cashAdvanceId` | `BigInt` | `@map("cash_advance_id")` |
| `companyId` | `Int` | `@map("company_id")` |
| `documentType` | `String` | `@map("document_type") @db.VarChar(2)` |
| `documentId` | `BigInt` | `@map("document_id")` |
| `purpose` | `CashAdvanceSettlementDocumentPurpose` | — |
| `createdAt` | `DateTime` | `@default(now()) @map("created_at")` |
| `cashAdvance` | `CashAdvance` | `@relation(fields: [cashAdvanceId], references: [id], onDelete: Restrict)` |

- `@@unique([documentType, documentId])`
- `@@index([cashAdvanceId, purpose])`
- `@@map("cash_advance_settlement_documents")`

## Release allocations and accounting identity

CV/DV detail source allocations point to stable CA employee detail IDs and applied amounts. Each destination-detail/source-detail pair is unique; source detail FK restricts deletion. Document type/ID is unique for explicit settlement links. Purposes ADVANCE_RELEASE, REFUND and REIMBURSEMENT are distinct. A reimbursement never becomes a release.

Money uses decimal cents; rate uses Decimal(18,6). Company/transaction number remains unique after soft deletion; detail parent/line is unique. Maintenance references retain IDs and snapshots. Core company/branch IDs are scalar references resolved through Core, not Books-local tenant foreign keys.

## Journal Voucher storage

Current JV source/expense rows are normalized `JournalVoucherDetail` records. `journalVoucherSourceDetails()` in `gr8bookslite-backend/src/books/general-journal/journal-voucher/utils/journal-voucher-details.util.ts` maps them to the DTO's source-detail shape. A DTO property named source details is not evidence of JSON persistence.

Migrations `gr8bookslite-backend/prisma/books/migrations/20261109130000_journal_voucher_details/migration.sql` and `gr8bookslite-backend/prisma/books/migrations/20261109140000_remove_journal_voucher_source_details/migration.sql` backfill and remove legacy `source_details`. The latter refuses removal when detail backfill counts are incomplete. These migrations were inspected, not run. JV legacy `cvId`/`dvId` retain primary release links; normalized details preserve additional source relationships.

Ledger evidence is `JournalEntryHeader` plus `JournalEntryDetail` with matching document reference type/ID and posted status. An accounting preview or transaction-number string alone is insufficient.
