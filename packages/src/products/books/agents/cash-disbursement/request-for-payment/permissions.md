# Request for Payment permissions and isolation

- **Current Implementation.** Module code `RFP`. The service checks VIEW, CREATE, UPDATE and CANCEL through `ensureModuleAction`; cancelling a status requires CANCEL.
- Records are scoped to the active company. Branch is resolved from the request or the default branch unit.
- New line references (party, disbursement type, taxes) are looked up within the company, so a request cannot use another company's records.
- The "Add Supplier/Payee", "Add Disbursement Type" and "Add Responsibility Center" row actions show only when the user can create those records.
