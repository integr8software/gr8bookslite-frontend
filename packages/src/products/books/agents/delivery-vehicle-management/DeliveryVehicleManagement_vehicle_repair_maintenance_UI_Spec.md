# Vehicle Repair and Maintenance (`DVMR`)

## Definition and Use

Vehicle Repair and Maintenance plans preventive service and manages corrective or emergency work that affects vehicle readiness.

## Current State

The route currently renders a heading-only shell. Work orders, schedules, costs, availability effects, and persistence are not implemented.

## Main Data

- Work order number, vehicle, type, trigger, and priority
- Description/diagnosis and service provider
- Scheduled/actual start and end
- Odometer
- Parts, labor, estimated/actual cost
- Warranty/reference, status, and release approval

## Types

- Preventive
- Corrective
- Emergency
- Inspection Repair
- Tire
- Registration/Compliance

## Statuses

`Draft -> Scheduled -> In Progress -> Waiting for Parts -> Completed -> Released`

`Cancelled` applies when work is not performed.

## Rules

- In-progress and safety-related work makes the vehicle unavailable.
- Scheduled work blocks overlapping assignments according to policy.
- Completed work does not restore dispatch eligibility until required release/inspection passes.
- Preventive service can be triggered by date, odometer, or whichever occurs first.
- Costs remain linked to the vehicle and work order.

## Connections

Failed inspections/incidents may create work orders. Availability consumes maintenance state. Purchasing/Payables may supply parts/services.

## UI Requirements

- Due/scheduled work board, work-order list/form, parts/labor grid, attachments, cost summary, status actions, inspection/release link, and service history.

## Acceptance

Maintenance restrictions affect availability predictably, and release is supported by completed work and required inspection evidence.


## Detailed UI Implementation Contract

This section is the build contract for the UI. It must be implemented with the shared module patterns in `packages/src/shared/ui/modules/` and the feature separation rules in `AGENTS.md`.

### Screen composition

- Render a shared `ModuleHeader` with the module title, one-sentence purpose, breadcrumb/context, and the primary action only when the user has create/execute permission.
- Render `ModuleStatisticCards` for the counts listed in this document. Cards must be derived from the same filtered dataset/query as the table and must not use hard-coded demo totals.
- Place scope selectors before the table/form: active company is implicit, warehouse/branch/date/time context is explicit where required.
- Use `ModuleTable` for dense lists. Keep filters, columns, sorting, pagination keys, hrefs, and option lists in feature constants; keep table state and query orchestration in hooks.
- Use drawers or the standard add/edit/view routes for records. Keep route files thin and render the feature UI from `packages/src/products/books/ui/...`.

### List and workspace behavior

- Provide search, the documented filters, sortable columns, pagination, column visibility where useful, and export only when the permission response allows it.
- Preserve filter and pagination state per company/module using a feature-specific storage key; clear or revalidate it when company context changes.
- Use stable row keys from persisted IDs. Do not use array indexes for records that can be inserted, removed, or reordered.
- Keep row actions in a feature action component. Disable actions with an explanatory tooltip when a status, permission, availability, or warehouse context prevents them.
- Show a detail drawer or linked view for the complete record, related documents, status history, and audit fields without duplicating editable state in the table.

### Create, edit, and view behavior

- Create forms start with documented defaults and an empty state; edit forms load the persisted record before enabling fields; view forms are read-only and show the same field labels and calculated values.
- Mark required fields with `*`, use real labels, and display field-level errors next to the invalid control. Use advanced dropdowns for searchable company, branch, warehouse, user, item, location, vehicle, document, and party references.
- Keep form state, dirty state, submit orchestration, and navigation in a feature hook. Keep Zod schemas and cross-field rules in `packages/src/products/books/validations/...`; keep pure defaults/mappers in `packages/src/products/books/data/...`.
- Disable submit while a mutation is pending, prevent duplicate submission, preserve entered values on validation/API failure, and invalidate the feature query after a successful save.
- Confirm destructive or irreversible actions with an App Dialog. Ask for a reason for blocking, adjustment, cancellation, override, incident closure, or other action identified by the module rules.

### Validation and permissions

- Enforce company scope, branch availability, warehouse access, status transitions, uniqueness, references, quantities, dates, capacity, and conflicts in the UI for immediate feedback and again on the backend as the source of truth.
- Do not show inactive, blocked, retired, expired, or incompatible options as valid choices. If historical records display one, mark it clearly and explain why it cannot be selected.
- Map backend validation errors to the relevant field or line and show a non-field error summary for conflicts that involve multiple records.
- Hide or disable create, edit, post, approve, dispatch, revoke, export, and status actions according to returned permissions; never rely on the UI alone for authorization.

### Loading, empty, error, and accessibility states

- Provide skeleton/loading states for the header, statistics, filters, table, and detail panels; do not flash an empty state while a query is loading.
- Provide a useful empty state with the next action, a filtered-empty state with a clear-filters action, an API error state with retry, and a permission-denied state with no mutation controls.
- Keep keyboard focus in dialogs, announce async success/error feedback, use semantic headings/table headers, and do not communicate status by color alone.
- Display dates/times in the user's timezone while preserving precise backend timestamps; display units and number precision consistently with the company settings.

### Data and integration behavior

- Read from the feature service/API through query keys that include company and scope context. Runtime screens must not use mock/demo data after the module is connected.
- Link related warehouse, inventory, sales, purchasing, party, vehicle, trip, inspection, incident, and maintenance records rather than copying their authoritative fields into a second editable record.
- Invalidate related query keys after mutations and show the returned persisted record, not the optimistic draft, as the source of the success state.
- Keep an audit panel for creator, updater, approver/poster, status changes, timestamps, and reasons. Posted/final records are immutable in the UI and use reversal/exception actions where defined.

### UI verification checklist

- Verify desktop, tablet, and narrow mobile layouts at the actual route.
- Verify loading, empty, filtered-empty, API error, permission-denied, inactive/blocked, and mutation-pending states.
- Verify keyboard navigation, focus management, labels, table semantics, and non-color status cues.
- Verify refresh/relogin persistence, company switching, access filtering, duplicate-submit protection, status transitions, and direct links to related records.
- Verify that every displayed total, status, availability result, and capacity result comes from the documented data rules and reconciles with its related detail view.
