# Plan-based Item Master

Approved 2026-12-19. Frontend only.

## Intent

Companies on an Accounting plan see only Item Master. Companies whose plan includes inventory also see Inventory Item Master.
Item Master is a short, one-page form.

## Decisions

- The plan decides, not roles. `activeAccess.enabledModules` containing `WM` (Warehouses) means the plan includes inventory.
- Without it: no tab bar, and Add, View, Edit and the New Item drawer always use the simple form, whatever the URL says.
- With it: both tabs show, and `?type=basic` carries the Item Master tab through Add, View, Edit and Back.
- The simple form drops SKU, Barcode, Brand, External Reference Code, Description, Status and Tags, and shows Pricing below Basic Information without tabs.
- Dropped fields are hidden only: saved values are kept and new items start Active. The Item Master list drops SKU and keeps Status.
- Edits from the simple form do not send suppliers, because a hidden inactive supplier would otherwise block the save.
- Both tabs share one item list, so this controls screens, not API access.

## Known effect

All plans map to the `ACCOUNTING` system in the accounting-only release, so every company sees only Item Master until the
inventory plans are restored in the backend's `prisma/core/seeds/seedSubscriptionPlans.ts`.

## Approaches

1. Read the plan's enabled modules (chosen): no database change, follows upgrades automatically.
2. A role permission: does not follow the plan.
3. A separate module: needs seed and sidebar changes for the same result.
