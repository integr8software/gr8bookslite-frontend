# Count Sheet database

Source: `gr8bookslite-backend/prisma/books/models/accounting.prisma`. One table family supports both fundType values.

## PettyCashCountSheet

| Field / relation | Prisma type | Attributes / constraints |
| --- | --- | --- |
| `id` | `BigInt` | `@id @default(autoincrement())` |
| `companyId` | `Int` | `@map("company_id")` |
| `branchUnitId` | `Int?` | `@map("branch_unit_id")` |
| `sheetNo` | `String` | `@map("sheet_no") @db.VarChar(80)` |
| `temporarySheetNo` | `String?` | `@map("temporary_sheet_no") @db.VarChar(120)` |
| `countDate` | `DateTime` | `@map("count_date") @db.Date` |
| `countTime` | `String` | `@default("12:00 PM") @map("count_time") @db.VarChar(30)` |
| `fundType` | `String` | `@default("PETTY_CASH") @map("fund_type") @db.VarChar(20)` |
| `pettyCashFundId` | `BigInt?` | `@map("petty_cash_fund_id")` |
| `pettyCashFundName` | `String` | `@default("") @map("petty_cash_fund_name") @db.VarChar(150)` |
| `fundCode` | `String` | `@default("") @map("fund_code") @db.VarChar(50)` |
| `custodianName` | `String` | `@default("") @map("custodian_name") @db.VarChar(150)` |
| `countedBy` | `String` | `@default("") @map("counted_by") @db.VarChar(150)` |
| `location` | `String` | `@default("") @map("location") @db.VarChar(150)` |
| `remarks` | `String?` | `@db.Text` |
| `totalCashOnHand` | `Decimal` | `@default(0) @map("total_cash_on_hand") @db.Decimal(18, 2)` |
| `totalChecksOnHand` | `Decimal` | `@default(0) @map("total_checks_on_hand") @db.Decimal(18, 2)` |
| `totalCashAndChecks` | `Decimal` | `@default(0) @map("total_cash_and_checks") @db.Decimal(18, 2)` |
| `totalOutstandingPcvs` | `Decimal` | `@default(0) @map("total_outstanding_pcvs") @db.Decimal(18, 2)` |
| `actualPettyCashOnHand` | `Decimal` | `@default(0) @map("actual_petty_cash_on_hand") @db.Decimal(18, 2)` |
| `authorizedFundAmount` | `Decimal` | `@default(0) @map("authorized_fund_amount") @db.Decimal(18, 2)` |
| `overShortAmount` | `Decimal` | `@default(0) @map("over_short_amount") @db.Decimal(18, 2)` |
| `status` | `String` | `@default("Draft") @db.VarChar(40)` |
| `preparedByName` | `String?` | `@map("prepared_by_name") @db.VarChar(150)` |
| `preparedByTitle` | `String?` | `@map("prepared_by_title") @db.VarChar(150)` |
| `preparedAt` | `DateTime?` | `@map("prepared_at")` |
| `witnessedByName` | `String?` | `@map("witnessed_by_name") @db.VarChar(150)` |
| `witnessedByTitle` | `String?` | `@map("witnessed_by_title") @db.VarChar(150)` |
| `witnessedAt` | `DateTime?` | `@map("witnessed_at")` |
| `approvedByName` | `String?` | `@map("approved_by_name") @db.VarChar(150)` |
| `approvedByTitle` | `String?` | `@map("approved_by_title") @db.VarChar(150)` |
| `approvedAt` | `DateTime?` | `@map("approved_at")` |
| `createdByUserId` | `Int?` | `@map("created_by_user_id")` |
| `createdAt` | `DateTime` | `@default(now()) @map("created_at")` |
| `updatedByUserId` | `Int?` | `@map("updated_by_user_id")` |
| `updatedAt` | `DateTime` | `@updatedAt @map("updated_at")` |
| `deletedAt` | `DateTime?` | `@map("deleted_at")` |
| `denominations` | `PettyCashCountDenomination[]` | — |
| `checks` | `PettyCashCountCheck[]` | — |
| `vouchers` | `PettyCashCountVoucher[]` | — |

- `@@unique([companyId, sheetNo], map: "petty_cash_count_sheets_company_sheet_no_key")`
- `@@index([companyId, status], map: "petty_cash_count_sheets_company_status_idx")`
- `@@index([companyId, countDate], map: "petty_cash_count_sheets_company_count_date_idx")`
- `@@map("petty_cash_count_sheets")`

## PettyCashCountDenomination

| Field / relation | Prisma type | Attributes / constraints |
| --- | --- | --- |
| `id` | `BigInt` | `@id @default(autoincrement())` |
| `countSheetId` | `BigInt` | `@map("count_sheet_id")` |
| `denomination` | `Decimal` | `@db.Decimal(12, 2)` |
| `quantity` | `Int` | `@default(0)` |
| `amount` | `Decimal` | `@default(0) @db.Decimal(18, 2)` |
| `sortOrder` | `Int` | `@default(0) @map("sort_order")` |
| `countSheet` | `PettyCashCountSheet` | `@relation(fields: [countSheetId], references: [id], onDelete: Cascade)` |

- `@@index([countSheetId], map: "petty_cash_count_denominations_count_sheet_id_idx")`
- `@@map("petty_cash_count_denominations")`

## PettyCashCountCheck

| Field / relation | Prisma type | Attributes / constraints |
| --- | --- | --- |
| `id` | `BigInt` | `@id @default(autoincrement())` |
| `countSheetId` | `BigInt` | `@map("count_sheet_id")` |
| `bankPayee` | `String` | `@map("bank_payee") @db.VarChar(150)` |
| `checkNo` | `String` | `@map("check_no") @db.VarChar(50)` |
| `checkDate` | `DateTime?` | `@map("check_date") @db.Date` |
| `amount` | `Decimal` | `@default(0) @db.Decimal(18, 2)` |
| `sortOrder` | `Int` | `@default(0) @map("sort_order")` |
| `countSheet` | `PettyCashCountSheet` | `@relation(fields: [countSheetId], references: [id], onDelete: Cascade)` |

- `@@index([countSheetId], map: "petty_cash_count_checks_count_sheet_id_idx")`
- `@@map("petty_cash_count_checks")`

## PettyCashCountVoucher

| Field / relation | Prisma type | Attributes / constraints |
| --- | --- | --- |
| `id` | `BigInt` | `@id @default(autoincrement())` |
| `countSheetId` | `BigInt` | `@map("count_sheet_id")` |
| `pcvId` | `BigInt?` | `@map("pcv_id")` |
| `pcvNo` | `String` | `@map("pcv_no") @db.VarChar(80)` |
| `pcvDate` | `DateTime?` | `@map("pcv_date") @db.Date` |
| `payeeParticulars` | `String?` | `@map("payee_particulars") @db.Text` |
| `amount` | `Decimal` | `@default(0) @db.Decimal(18, 2)` |
| `sortOrder` | `Int` | `@default(0) @map("sort_order")` |
| `countSheet` | `PettyCashCountSheet` | `@relation(fields: [countSheetId], references: [id], onDelete: Cascade)` |

- `@@index([countSheetId], map: "petty_cash_count_vouchers_count_sheet_id_idx")`
- `@@map("petty_cash_count_vouchers")`

Header company/sheet number is unique. Children cascade with sheet deletion. Optional pcvId/pettyCashFundId are scalar values without declared source relations; they do not enforce fund ownership or reserve source amounts. RF count evidence reuses pcvNo/pcvDate aliases but does not return a PCV ID. See [known issues](known-issues.md).
