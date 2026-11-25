# Approval Transaction document and attachment preview

## Implemented connections

The Approval Transactions drawer loads the saved source record by approval `moduleScope` and `referenceId`. PR keeps its customized report PDF and saved attachments. PO, SQ, DR, JV, B, BI, CV, RF, RFR, ATS, OR, CR, AR, PVR, SO, APV, DV, PCV, and PCR now use their existing printable PDF layouts in an inline viewer. SQ, DR, JV, B, BI, SO, and DV also show attachments from the saved source record. The SO PDF and HTML print preview label the document as a Sales Order.

PO's saved record API does not currently return attachments. APV, CV, RF, RFR, ATS, OR, CR, AR, PVR, PCV, and PCR likewise have no persisted attachment payload in their current record mappers. Their approval PDFs are connected, but their Attachments tabs remain unavailable rather than showing an incorrect empty list.

The PDF viewer creates an object URL for the generated Blob and revokes it when the source record or company context changes or the viewer closes. A failed source fetch or PDF generation shows an error instead of another transaction's document.

## Remaining work

The other approval source scopes still need source-specific loaders and PDF Blob generation. Before adding an attachment connection, verify that the backend actually persists and returns the files; a form type with an `attachments` field alone is insufficient. RFR, PCV, and PCR receive the active workspace company context; their optional signatory rows are not loaded by this preview yet.

The SQ and SO loaders currently use their existing list endpoints because there are no single-record frontend fetch methods. If either list becomes paginated, add a single-record endpoint before relying on it for approval preview.

## Verification

TypeScript and targeted ESLint passed after this batch. Production builds were attempted: Turbopack stopped while processing `app/globals.css` because its child process exited before connecting; webpack stopped on an `EPERM` error creating `.next/server/app/(platform)/workspace/billing-and-transactions`. Live approval records were not available for an end-to-end browser check.
