# Revolving Fund Replenishment database

Source: `gr8bookslite-backend/prisma/books/models/accounting.prisma`. Tables: `revolving_fund_replenishments` and the detail model's mapped table below. Header amount means detail-derived net payable replenishment; gross evidence remains separately stored.

Header company/transaction number is unique even after soft deletion. Services require an active company branch although the schema branch is nullable for historical records. Money is Decimal(18,2), rate Decimal(18,6), tax rates Decimal(8,4). Core company/branch references are scalar IDs, not Books-local company/branch foreign keys.

## RevolvingFundReplenishment

| Field / relation | Prisma type | Attributes / constraints |
| --- | --- | --- |
| `id` | `BigInt` | `@id @default(autoincrement())` |
| `companyId` | `Int` | `@map("company_id")` |
| `branchUnitId` | `Int?` | `@map("branch_unit_id")` |
| `transactionNo` | `String` | `@map("transaction_no") @db.VarChar(80)` |
| `temporaryTransactionNo` | `String?` | `@map("temporary_transaction_no") @db.VarChar(120)` |
| `documentDate` | `DateTime` | `@map("document_date") @db.Date` |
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
| `amount` | `Decimal` | `@default(0) @db.Decimal(18, 2)` |
| `remarks` | `String?` | `@db.VarChar(500)` |
| `status` | `RevolvingFundReplenishmentStatus` | `@default(DRAFT)` |
| `createdByUserId` | `Int?` | `@map("created_by_user_id")` |
| `createdAt` | `DateTime` | `@default(now()) @map("created_at")` |
| `updatedByUserId` | `Int?` | `@map("updated_by_user_id")` |
| `updatedAt` | `DateTime` | `@updatedAt @map("updated_at")` |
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
| `project` | `ProjectMaintenance?` | `@relation("RevolvingFundReplenishmentProject", fields: [projectId], references: [id], onDelete: SetNull)` |
| `responsibilityCenter` | `ResponsibilityCenter?` | `@relation(fields: [responsibilityCenterId], references: [id], onDelete: SetNull)` |
| `details` | `RevolvingFundReplenishmentDetail[]` | — |

- `@@unique([companyId, transactionNo], map: "revolving_fund_replenishments_company_transaction_no_key")`
- `@@index([companyId, status], map: "revolving_fund_replenishments_company_status_idx")`
- `@@index([companyId, documentDate], map: "revolving_fund_replenishments_company_document_date_idx")`
- `@@index([partyId], map: "revolving_fund_replenishments_party_id_idx")`
- `@@index([projectId], map: "revolving_fund_replenishments_project_id_idx")`
- `@@index([companyId, temporaryTransactionNo], map: "rfr_company_temp_transaction_no_idx")`
- `@@map("revolving_fund_replenishments")`

## RevolvingFundReplenishmentDetail

| Field / relation | Prisma type | Attributes / constraints |
| --- | --- | --- |
| `id` | `BigInt` | `@id @default(autoincrement())` |
| `replenishmentId` | `BigInt` | `@map("replenishment_id")` |
| `companyId` | `Int` | `@map("company_id")` |
| `branchUnitId` | `Int?` | `@map("branch_unit_id")` |
| `lineNumber` | `Int` | `@map("line_number")` |
| `revolvingFundDate` | `DateTime?` | `@map("revolving_fund_date") @db.Date` |
| `revolvingFundNo` | `String?` | `@map("revolving_fund_no") @db.VarChar(80)` |
| `revolvingFundId` | `BigInt?` | `@map("revolving_fund_id")` |
| `custodianPartyId` | `BigInt?` | `@map("custodian_party_id")` |
| `custodianCodeSnapshot` | `String?` | `@map("custodian_code_snapshot") @db.VarChar(80)` |
| `custodianNameSnapshot` | `String?` | `@map("custodian_name_snapshot") @db.VarChar(255)` |
| `supplierPartyId` | `BigInt?` | `@map("supplier_party_id")` |
| `supplierCodeSnapshot` | `String?` | `@map("supplier_code_snapshot") @db.VarChar(80)` |
| `supplierNameSnapshot` | `String?` | `@map("supplier_name_snapshot") @db.VarChar(255)` |
| `disbursementTypeId` | `BigInt?` | `@map("disbursement_type_id")` |
| `disbursementTypeSnapshot` | `String?` | `@map("disbursement_type_snapshot") @db.VarChar(250)` |
| `disbursementAccountId` | `BigInt?` | `@map("disbursement_account_id")` |
| `accountCodeSnapshot` | `String?` | `@map("account_code_snapshot") @db.VarChar(80)` |
| `accountTitleSnapshot` | `String?` | `@map("account_title_snapshot") @db.VarChar(250)` |
| `responsibilityCenterId` | `BigInt?` | `@map("responsibility_center_id")` |
| `responsibilityCenterCodeSnapshot` | `String?` | `@map("responsibility_center_code_snapshot") @db.VarChar(80)` |
| `responsibilityCenterSnapshot` | `String?` | `@map("responsibility_center_snapshot") @db.VarChar(150)` |
| `grossAmount` | `Decimal` | `@default(0) @map("gross_amount") @db.Decimal(18, 2)` |
| `vatTypeId` | `Int?` | `@map("vat_type_id")` |
| `vatPercent` | `Decimal` | `@default(0) @map("vat_percent") @db.Decimal(8, 4)` |
| `vatAmount` | `Decimal` | `@default(0) @map("vat_amount") @db.Decimal(18, 2)` |
| `netOfVatAmount` | `Decimal` | `@default(0) @map("net_of_vat_amount") @db.Decimal(18, 2)` |
| `atcId` | `Int?` | `@map("atc_id")` |
| `atcTreatment` | `String` | `@default("None") @map("atc_treatment") @db.VarChar(20)` |
| `atcRate` | `Decimal` | `@default(0) @map("atc_rate") @db.Decimal(8, 4)` |
| `atcAmount` | `Decimal` | `@default(0) @map("atc_amount") @db.Decimal(18, 2)` |
| `netPayableAmount` | `Decimal` | `@default(0) @map("net_payable_amount") @db.Decimal(18, 2)` |
| `particulars` | `String?` | `@db.VarChar(500)` |
| `createdAt` | `DateTime` | `@default(now()) @map("created_at")` |
| `updatedAt` | `DateTime` | `@updatedAt @map("updated_at")` |
| `replenishment` | `RevolvingFundReplenishment` | `@relation(fields: [replenishmentId], references: [id], onDelete: Cascade)` |
| `revolvingFund` | `RevolvingFund?` | `@relation(fields: [revolvingFundId], references: [id], onDelete: Restrict, map: "revolving_fund_replenishment_details_rf_id_fkey")` |
| `custodianParty` | `Party?` | `@relation("RevolvingFundReplenishmentDetailCustodian", fields: [custodianPartyId], references: [id], onDelete: SetNull)` |
| `supplierParty` | `Party?` | `@relation("RevolvingFundReplenishmentDetailSupplier", fields: [supplierPartyId], references: [id], onDelete: SetNull)` |
| `disbursementType` | `DefaultAccount?` | `@relation("RevolvingFundReplenishmentDetailDisbursementType", fields: [disbursementTypeId], references: [id], onDelete: SetNull)` |
| `disbursementAccount` | `ChartAccount?` | `@relation("RevolvingFundReplenishmentDetailDisbursementAccount", fields: [disbursementAccountId], references: [id], onDelete: SetNull)` |
| `responsibilityCenter` | `ResponsibilityCenter?` | `@relation(fields: [responsibilityCenterId], references: [id], onDelete: SetNull)` |
| `vatTypeTax` | `Tax?` | `@relation("RevolvingFundReplenishmentVatTax", fields: [vatTypeId], references: [id], onDelete: SetNull)` |
| `atcTax` | `Tax?` | `@relation("RevolvingFundReplenishmentAtcTax", fields: [atcId], references: [id], onDelete: SetNull)` |

- `@@unique([replenishmentId, lineNumber], map: "revolving_fund_replenishment_details_rep_line_key")`
- `@@index([revolvingFundId], map: "revolving_fund_replenishment_details_rf_id_idx")`
- `@@index([vatTypeId])`
- `@@index([atcId])`
- `@@index([companyId], map: "revolving_fund_replenishment_details_company_idx")`
- `@@index([custodianPartyId], map: "revolving_fund_replenishment_details_custodian_party_id_idx")`
- `@@index([supplierPartyId], map: "revolving_fund_replenishment_details_supplier_party_id_idx")`
- `@@index([disbursementTypeId], map: "revolving_fund_replenishment_details_disbursement_type_id_idx")`
- `@@index([disbursementAccountId], map: "revolving_fund_replenishment_details_disbursement_account_idx")`
- `@@map("revolving_fund_replenishment_details")`

## Identity and relational constraints

Detail parent deletion cascades. Maintenance relations use nullable IDs with saved snapshots and generally SetNull. Disbursement Type is DefaultAccount; its linked Disbursement Account is ChartAccount. They are not interchangeable IDs. Header/detail party, supplier/custodian, account and tax snapshots are not stable allocation keys.

The source FK is `revolvingFundId` to RF with Restrict deletion. Source text and source FK can resolve differently in validation; see known issues. There is no Prisma unique source-number constraint. Duplicate prefixed RF rejection is application logic, not a database unique key. Payment references are CV/DV detail `referenceId` plus voucher `referenceModule`, not a dedicated replenishment allocation join table. Canonical payment reference is `RFR:<transactionNo>`; numeric legacy IDs remain accepted.
