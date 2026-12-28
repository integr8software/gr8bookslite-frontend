# Service Invoice upload, import, and export

## Upload on the list (many drafts)

- **Upload** reads one XLSX, CSV, or TSV file, or pasted cells, with a header row and up to 500 data rows. It needs the create permission.
- One row is one service line. Rows with the same **Invoice Group** become one invoice; header values must agree within a group, and a blank header cell takes the group's value.
- Required columns: Invoice Group, Customer Code, SVI Date, Service, Amount, Qty. Dates are `YYYY-MM-DD`, `MM/DD/YYYY`, or Excel dates. VATable defaults to True and VATInc to False.
- Customer details and the EWT rate come from Parties, and journal accounts from setup, using the same functions as the form (`ServiceInvoiceSetupData.ts`). Currency is PHP. Terms win over a typed Due Date.
- `SVI No.` is used, and required, only when the numbering setup is manual.
- A file with any error cannot be saved. An unknown customer is an error here because the API accepts unknown customer codes. A customer without a Default Receivable Account is an error because the API needs the account code.
- Invoices are saved one at a time as drafts through the normal create API. This is not one transaction: invoices saved before a failure stay saved. Retry sends only rejected ones.
- If the server gives no clear answer (timeout or 5xx), the run stops. The user checks the list and says whether that invoice exists before retrying, so it is not created twice.

## Import in Service Details

**Import** uses the same line columns and checks, and appends the lines to the form. Only blank lines are replaced. EWT is not imported; it follows the customer.

## Export

- The list exports all or filtered records to CSV, Excel, or PDF and needs the export permission. The list loads the latest 500 invoices, so a longer list is loaded in full first; if that fails, no file is created.
- Service Details exports the visible columns, filled lines, and totals, also in view mode.
