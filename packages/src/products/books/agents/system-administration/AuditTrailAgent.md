# Audit Trail

The System Administration Audit Trail page reads the persisted workspace audit log API. It does not use seeded or browser-only activity. The page refreshes while open so new creation events can appear without navigation.

Workspace log actions are shown using the shared `Create`, `Update`, `Delete`, and other API labels. The module filter uses the Books catalog key for known modules, including Sales Quotation, Sales Order, Delivery Receipt, Sales Invoice, and Collection Receipt. Other logged modules remain visible by name.

The backend writes transaction audit events. The frontend should not post an extra activity event after a successful persisted transaction save.
